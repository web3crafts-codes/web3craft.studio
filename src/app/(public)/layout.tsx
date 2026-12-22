import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { getPublicSiteSettings } from "@/lib/data/public-queries";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSiteSettings();

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter
        agencyName={settings.agencyName}
        socialLinks={settings.socialLinks}
      />
    </div>
  );
}
