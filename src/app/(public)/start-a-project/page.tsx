import { Suspense } from "react";
import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProjectEnquiryForm } from "@/components/public/project-enquiry-form";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Share your project goals with Web3Craft.",
};

export default function StartProjectPage() {
  return (
    <section className="py-10 sm:py-12">
      <Container className="max-w-[920px]">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Start a Project" }]}
        />
        <Eyebrow>Project Enquiry</Eyebrow>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-[42px]">
          Start a project with Web3Craft.
        </h1>
        <p className="mt-3 text-base text-muted">
          Select the services you need and outline your goals. Our team reviews
          every enquiry directly.
        </p>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-80 animate-pulse rounded-[18px] border border-border-subtle bg-white" />
            }
          >
            <ProjectEnquiryForm />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
