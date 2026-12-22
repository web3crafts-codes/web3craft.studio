"use client";

import * as React from "react";
import { Trash2, Upload } from "lucide-react";
import { AdminPageHeader, AdminToast, StatusPill } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface LiveMedia {
  id: string;
  bucket: string;
  object_key: string;
  mime: string;
  bytes: number;
  alt: string;
  visibility: string;
  scan_status: string;
}

export default function AdminMediaPage() {
  const [media, setMedia] = React.useState<LiveMedia[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [alt, setAlt] = React.useState("");
  const [visibility, setVisibility] = React.useState<"public" | "private">("public");
  const [toast, setToast] = React.useState<string | null>(null);
  const [variant, setVariant] = React.useState<"success" | "warning">("success");
  const fileRef = React.useRef<HTMLInputElement>(null);

  async function loadMedia() {
    const res = await fetch("/api/v1/admin/media");
    const json = (await res.json()) as { data?: LiveMedia[] };
    if (Array.isArray(json.data)) setMedia(json.data);
    setLoading(false);
  }

  React.useEffect(() => {
    loadMedia();
  }, []);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setVariant("warning");
      setToast("Select a JPEG, PNG, WebP, or AVIF image first.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("alt", alt);
      form.append("visibility", visibility);

      const res = await fetch("/api/v1/admin/media/upload", {
        method: "POST",
        body: form,
      });
      const json = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setVariant("warning");
        setToast(json.error?.message ?? "Upload failed.");
        return;
      }

      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
      setVariant("success");
      setToast("Image validated and uploaded to Supabase Storage.");
      await loadMedia();
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(item: LiveMedia) {
    const res = await fetch(`/api/v1/admin/media?id=${item.id}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: { message?: string } };
    if (!res.ok) {
      setVariant("warning");
      setToast(json.error?.message ?? "Cannot delete referenced media.");
      return;
    }
    setVariant("success");
    setToast(`Deleted unused asset "${item.object_key}".`);
    await loadMedia();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Media Library"
        description="Supabase Storage uploads (max 10MB, magic-byte validated JPEG/PNG/WebP/AVIF; SVG rejected). Deleting referenced assets is blocked."
      />
      <AdminToast message={toast} variant={variant} onDismiss={() => setToast(null)} />

      <form
        onSubmit={handleUpload}
        className="grid gap-3 rounded-[12px] border border-border-subtle bg-white p-4 shadow-card sm:grid-cols-4 sm:items-center"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="text-xs text-muted file:mr-3 file:rounded-[8px] file:border file:border-border-subtle file:bg-ivory file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-ink"
        />
        <input
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Descriptive alt text"
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs"
        />
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as "public" | "private")}
          className="h-9 rounded-[8px] border border-border-subtle bg-ivory px-3 text-xs font-semibold"
        >
          <option value="public">Public Asset</option>
          <option value="private">Private Asset</option>
        </select>
        <Button type="submit" variant="primary" size="sm" disabled={uploading}>
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload Image"}
        </Button>
      </form>

      {loading ? (
        <div className="rounded-[12px] border border-border-subtle bg-white p-8 text-center text-sm text-muted">
          Loading media assets...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-[12px] border border-border-subtle bg-white shadow-card"
            >
              <div className="bg-ivory">
                <img
                  src={item.object_key}
                  alt={item.alt || item.object_key}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ink">{item.object_key}</div>
                    <div className="text-[11px] text-muted">
                      {item.mime} • {(item.bytes / 1024).toFixed(0)} KB • {item.visibility}
                    </div>
                  </div>
                  <StatusPill status={item.scan_status} />
                </div>
                <div className="flex justify-end pt-1">
                  <Button variant="secondary" size="sm" onClick={() => handleDelete(item)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
