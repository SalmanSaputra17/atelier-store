import type { ReactNode } from "react";

// Hairline-ruled definition list: label column beside the value from sm, stacked below.
export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="border-t">{children}</dl>;
}

export function DetailRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5 border-b py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
      <dt className="label-caps text-ink-muted sm:pt-1">{term}</dt>
      <dd className="text-body-lg break-words">{children}</dd>
    </div>
  );
}
