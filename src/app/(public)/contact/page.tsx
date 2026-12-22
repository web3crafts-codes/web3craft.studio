import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Web3Craft.",
};

export default function ContactPage() {
  return (
    <section className="py-10 sm:py-12">
      <Container>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Contact</Eyebrow>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
              Let’s talk about your project.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Share what you’re building or improving. No fabricated street
              address or unverified contact channels are displayed until owner
              approval.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3 rounded-[12px] border border-border-subtle bg-white p-4">
                <Mail className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <div className="text-sm font-bold text-ink">Verified Email</div>
                  <div className="text-xs text-muted">
                    Pending official agency domain configuration
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-[12px] border border-border-subtle bg-white p-4">
                <MessageSquare className="mt-0.5 h-5 w-5 text-forest" />
                <div>
                  <div className="text-sm font-bold text-ink">Direct Enquiry</div>
                  <div className="text-xs text-muted">
                    Use the contact form or Start a Project flow
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
