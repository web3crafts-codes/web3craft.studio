import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";

export function CtaBanner({
  title = "Let’s build something great together.",
  subtitle = "Have a project in mind? Tell us about it and let’s explore the possibilities.",
  ctaLabel = "Start a Project",
  ctaHref = "/start-a-project",
}: {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section aria-label="Project call to action" className="py-10 sm:py-12">
      <Container>
        <div className="deep-green-band flex flex-col items-center justify-between gap-6 rounded-[18px] px-6 py-9 text-center text-white shadow-card sm:px-10 md:flex-row md:text-left">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-[30px]">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-[#D7E6DF] sm:text-[15px]">
              {subtitle}
            </p>
          </div>
          <LinkButton
            href={ctaHref}
            variant="amber"
            size="lg"
            className="w-full justify-center px-7 font-bold sm:w-auto"
          >
            {ctaLabel}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </LinkButton>
        </div>
      </Container>
    </section>
  );
}
