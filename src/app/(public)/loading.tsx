import { Container } from "@/components/ui/primitives";

export default function PublicLoading() {
  return (
    <div className="py-12">
      <Container>
        <div className="space-y-4">
          <div className="h-5 w-32 animate-pulse rounded bg-mint/70" />
          <div className="h-10 w-2/3 max-w-lg animate-pulse rounded-lg bg-border-subtle/70" />
          <div className="h-4 w-1/2 max-w-md animate-pulse rounded bg-border-subtle/50" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-[12px] border border-border-subtle bg-white"
              />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
