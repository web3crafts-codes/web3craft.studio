"use client";

import { Container } from "@/components/ui/primitives";
import { Button, LinkButton } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center bg-ivory py-16">
      <Container className="max-w-lg text-center">
        <div className="text-sm font-bold uppercase tracking-widest text-forest">
          Something went wrong
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-ink">
          An unexpected error occurred.
        </h1>
        <p className="mt-3 text-sm text-muted">
          Please try again or return to the homepage. No technical details are
          exposed for security.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={() => reset()}>
            Try Again
          </Button>
          <LinkButton href="/" variant="secondary">
            Back to Home
          </LinkButton>
        </div>
      </Container>
    </div>
  );
}
