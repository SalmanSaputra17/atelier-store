// Placeholder for account pages while the session streams in. Mirrors the heading + rows rhythm.
export function AccountSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-10 w-72 max-w-full bg-surface md:h-12" />
      <div className="mt-4 h-4 w-48 bg-surface" />
      <div className="mt-10 border-t">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="border-b py-6">
            <div className="h-4 w-56 max-w-full bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
