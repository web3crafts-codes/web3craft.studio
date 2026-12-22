import { Container } from "@/components/ui/primitives";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center bg-ivory py-16">
      <Container className="max-w-lg text-center">
        <div className="text-sm font-bold uppercase tracking-widest text-forest">
          404 — Page Not Found
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-ink">
          We couldn’t find that page.
        </h1>
        <p className="mt-3 text-sm text-muted">
          The page you’re looking for may have moved or is not published yet.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <LinkButton href="/" variant="primary">
            Back to Home
          </LinkButton>
          <LinkButton href="/services" variant="secondary">
            Explore Services
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}
