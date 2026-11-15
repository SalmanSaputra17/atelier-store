import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import type { AuthMode } from "@/lib/auth-validation";
import { getCurrentUser, safeNext } from "@/lib/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Shared shell for /sign-in and /sign-up. The form is part of the static shell (it reads
// ?next= on the client), so it's interactive immediately and never swapped out mid-typing.
// Only the "already signed in" check waits on request data, in its own empty boundary.
export function AuthPage({
  mode,
  title,
  intro,
  searchParams,
}: {
  mode: AuthMode;
  title: string;
  intro: string;
  searchParams: SearchParams;
}) {
  return (
    <main id="main" className="flex-1">
      <div className="container-prose section max-w-md">
        <h1 className="text-title">{title}</h1>
        <p className="mt-4 text-body-lg text-ink-muted">{intro}</p>
        <div className="mt-10">
          <AuthForm mode={mode} />
        </div>
        <Suspense fallback={null}>
          <RedirectIfSignedIn searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function RedirectIfSignedIn({ searchParams }: { searchParams: SearchParams }) {
  if (await getCurrentUser()) {
    const raw = (await searchParams).next;
    redirect(safeNext(Array.isArray(raw) ? raw[0] : raw));
  }
  return null;
}
