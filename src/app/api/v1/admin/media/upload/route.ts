import crypto from "node:crypto";
import { requireActiveStaff } from "@/lib/auth/session";
import { apiError, assertSameOrigin, ok } from "@/lib/security/http";
import { createSupabasePrivilegedClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function detectImageMimeFromBytes(
  buf: Uint8Array
): "image/jpeg" | "image/png" | "image/webp" | "image/avif" | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  const riff = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
  const webp = String.fromCharCode(buf[8], buf[9], buf[10], buf[11]);
  if (riff === "RIFF" && webp === "WEBP") {
    return "image/webp";
  }
  // AVIF: ....ftypavif / ....ftypavis
  const ftyp = String.fromCharCode(buf[4], buf[5], buf[6], buf[7], buf[8], buf[9], buf[10], buf[11]);
  if (ftyp === "ftypavif" || ftyp === "ftypavis") {
    return "image/avif";
  }
  return null;
}

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return apiError(403, "CSRF_ORIGIN_MISMATCH", "Invalid origin.");
  }

  const auth = await requireActiveStaff({ permission: "content.create" });
  if (!auth.ok) {
    return apiError(auth.status, auth.code, auth.message);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError(400, "INVALID_FORM_DATA", "Expected multipart/form-data.");
  }

  const file = formData.get("file");
  const alt = String(formData.get("alt") ?? "").trim().slice(0, 250);
  const visibility =
    formData.get("visibility") === "public" ? "public" : "private";

  if (!(file instanceof File)) {
    return apiError(422, "MISSING_FILE", "No image file provided.");
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return apiError(413, "FILE_TOO_LARGE", "Image must be between 1B and 10MB.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectImageMimeFromBytes(bytes);
  if (!detectedMime) {
    return apiError(
      422,
      "UNSUPPORTED_MEDIA_TYPE",
      "Only validated JPEG, PNG, WebP, or AVIF images are allowed (SVG and scripts are rejected)."
    );
  }

  const bucket = visibility === "public" ? "public-assets" : "private-assets";
  const ext = EXT_BY_MIME[detectedMime];
  const objectPath = `uploads/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;

  const storageAdmin = createSupabasePrivilegedClient();
  // Ensure target bucket exists in dev Supabase
  const { data: buckets } = await storageAdmin.storage.listBuckets();
  if (!buckets?.some((b) => b.name === bucket)) {
    await storageAdmin.storage.createBucket(bucket, {
      public: visibility === "public",
      fileSizeLimit: MAX_BYTES,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    });
  }

  const { error: uploadErr } = await storageAdmin.storage
    .from(bucket)
    .upload(objectPath, bytes, {
      contentType: detectedMime,
      upsert: false,
    });

  if (uploadErr) {
    return apiError(500, "UPLOAD_FAILED", "Unable to store image in Supabase Storage.");
  }

  const publicUrl =
    visibility === "public"
      ? storageAdmin.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl
      : objectPath;

  const supabase = await createSupabaseServerClient();
  const { data: asset, error: dbErr } = await supabase
    .from("media_assets")
    .insert({
      bucket,
      object_key: publicUrl,
      mime: detectedMime,
      bytes: file.size,
      alt,
      visibility,
      owner_id: auth.staff.userId,
      scan_status: "validated",
    })
    .select("id, bucket, object_key, mime, bytes, alt, visibility, scan_status")
    .single();

  if (dbErr || !asset) {
    return apiError(500, "DB_RECORD_FAILED", "Uploaded file but failed to record metadata.");
  }

  return ok(asset, undefined, 201);
}
