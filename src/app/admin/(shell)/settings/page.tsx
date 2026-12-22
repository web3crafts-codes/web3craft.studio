"use client";

import * as React from "react";
import { AdminPageHeader, AdminToast } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";

interface SocialLinksForm {
  linkedin: string;
  instagram: string;
  youtube: string;
  x: string;
}

const EMPTY_SOCIAL_LINKS: SocialLinksForm = {
  linkedin: "",
  instagram: "",
  youtube: "",
  x: "",
};

export default function AdminSettingsPage() {
  const [agencyName, setAgencyName] = React.useState("Web3Craft");
  const [contactEmail, setContactEmail] = React.useState("");
  const [socialLinks, setSocialLinks] = React.useState<SocialLinksForm>(EMPTY_SOCIAL_LINKS);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/v1/admin/settings")
      .then((r) => r.json())
      .then(
        (json: {
          data?: {
            key: string;
            validated_value: {
              agencyName?: string;
              publicContactEmail?: string;
              socialLinks?: Partial<SocialLinksForm>;
            };
          }[];
        }) => {
          const profile = json.data?.find((s) => s.key === "agency_profile");
          if (profile?.validated_value) {
            if (profile.validated_value.agencyName) {
              setAgencyName(profile.validated_value.agencyName);
            }
            if (profile.validated_value.publicContactEmail) {
              setContactEmail(profile.validated_value.publicContactEmail);
            }
            if (profile.validated_value.socialLinks) {
              setSocialLinks({
                linkedin: profile.validated_value.socialLinks.linkedin ?? "",
                instagram: profile.validated_value.socialLinks.instagram ?? "",
                youtube: profile.validated_value.socialLinks.youtube ?? "",
                x: profile.validated_value.socialLinks.x ?? "",
              });
            }
          }
        }
      );
  }, []);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyName,
          publicContactEmail: contactEmail,
          socialLinks,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (res.ok) {
        setToast("Saved agency & footer social links to Supabase.");
      } else {
        setToast(json?.error?.message ?? "Unable to save settings.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Agency Settings"
        description="Live allowlisted site settings stored in Supabase. Production secrets are never editable here."
      />
      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <form
        onSubmit={onSave}
        className="max-w-2xl space-y-5 rounded-[12px] border border-border-subtle bg-white p-6 shadow-card"
      >
        <div>
          <label htmlFor="agency-name" className="block text-xs font-bold text-ink">
            Agency Name
          </label>
          <input
            id="agency-name"
            type="text"
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            required
            className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-bold text-ink">
            Verified Public Contact Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Pending official domain configuration"
            className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
          />
        </div>

        <div className="border-t border-border-subtle pt-4">
          <h2 className="text-sm font-bold text-ink">Footer Social Media Links</h2>
          <p className="mt-0.5 text-xs text-muted">
            Paste full https:// URLs for each platform shown in the public website footer. Leave blank to keep a fallback link to Contact.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="social-linkedin" className="block text-xs font-bold text-ink">
                LinkedIn URL
              </label>
              <input
                id="social-linkedin"
                type="url"
                value={socialLinks.linkedin}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, linkedin: e.target.value }))
                }
                placeholder="https://www.linkedin.com/company/web3craft"
                className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="social-instagram" className="block text-xs font-bold text-ink">
                Instagram URL
              </label>
              <input
                id="social-instagram"
                type="url"
                value={socialLinks.instagram}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, instagram: e.target.value }))
                }
                placeholder="https://www.instagram.com/web3craft"
                className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="social-youtube" className="block text-xs font-bold text-ink">
                YouTube URL
              </label>
              <input
                id="social-youtube"
                type="url"
                value={socialLinks.youtube}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, youtube: e.target.value }))
                }
                placeholder="https://www.youtube.com/@web3craft"
                className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="social-x" className="block text-xs font-bold text-ink">
                X (Twitter) URL
              </label>
              <input
                id="social-x"
                type="url"
                value={socialLinks.x}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, x: e.target.value }))
                }
                placeholder="https://x.com/web3craft"
                className="mt-1 h-10 w-full rounded-[8px] border border-border-subtle bg-ivory px-3 text-sm"
              />
            </div>
          </div>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
