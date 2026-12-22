import Link from "next/link";
import { BrandLogo } from "@/components/public/brand-logo";
import { Container } from "@/components/ui/primitives";
import type { PublicSocialLinks } from "@/lib/data/public-queries";

const FOOTER_LINKS = [
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </svg>
  );
}

function YouTubeLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

interface SiteFooterProps {
  agencyName?: string;
  socialLinks?: PublicSocialLinks;
}

export function SiteFooter({
  agencyName = "Web3Craft",
  socialLinks,
}: SiteFooterProps) {
  const socialItems = [
    {
      key: "linkedin",
      label: "LinkedIn",
      href: socialLinks?.linkedin ?? "",
      icon: <LinkedInLogo />,
      hoverClass: "hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white",
    },
    {
      key: "instagram",
      label: "Instagram",
      href: socialLinks?.instagram ?? "",
      icon: <InstagramLogo />,
      hoverClass: "hover:border-[#E1306C] hover:bg-[#E1306C] hover:text-white",
    },
    {
      key: "youtube",
      label: "YouTube",
      href: socialLinks?.youtube ?? "",
      icon: <YouTubeLogo />,
      hoverClass: "hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white",
    },
    {
      key: "x",
      label: "X",
      href: socialLinks?.x ?? "",
      icon: <XLogo />,
      hoverClass: "hover:border-ink hover:bg-ink hover:text-white",
    },
  ];

  return (
    <footer className="border-t border-border-subtle bg-ivory py-8">
      <Container>
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <BrandLogo size="sm" />

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-ink transition-colors hover:text-forest"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 text-ink" aria-label="Social links">
            {socialItems.map((item) =>
              item.href ? (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-white text-ink transition-colors ${item.hoverClass}`}
                >
                  {item.icon}
                </a>
              ) : (
                <Link
                  key={item.key}
                  href="/contact"
                  aria-label={`${item.label} (link not configured)`}
                  title={`${item.label} — configure URL in Admin Settings`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-white text-muted transition-colors hover:border-forest hover:bg-mint hover:text-deep-green"
                >
                  {item.icon}
                </Link>
              )
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border-subtle/80 pt-4 text-xs text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {agencyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/industries" className="hover:text-forest">
              Industries
            </Link>
            <Link href="/team" className="hover:text-forest">
              Team
            </Link>
            <Link href="/privacy" className="hover:text-forest">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-forest">
              Terms
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
