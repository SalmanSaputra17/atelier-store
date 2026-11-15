import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DetailList, DetailRow } from "@/components/account/detail-list";
import { formatMonthYear } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account details — Aterlier Store",
};

export default function AccountDetailsPage() {
  return (
    <>
      <h1 className="text-title">Account details</h1>
      <p className="mt-3 text-body-lg text-ink-muted">The information we hold for your account.</p>
      <div className="mt-10 md:mt-12">
        <Suspense fallback={<DetailsSkeleton />}>
          <Details />
        </Suspense>
      </div>
    </>
  );
}

async function Details() {
  const user = await requireUser("/account/details");

  return (
    <>
      <DetailList>
        <DetailRow term="Full name">{user.name}</DetailRow>
        <DetailRow term="Email address">{user.email}</DetailRow>
        <DetailRow term="Member since">{formatMonthYear(user.createdAt)}</DetailRow>
      </DetailList>

      {/* Editing isn't self-serve yet, so point people to someone who can help. */}
      <div className="mt-10 bg-surface p-6 md:p-8">
        <h2 className="label-caps">Need to change something?</h2>
        <p className="mt-3 text-body text-ink-muted">
          To update your name or email address, contact client services and an advisor will make
          the change for you.
        </p>
        <Link href="/client-services" className="link mt-5 inline-block label-caps">
          Contact client services
        </Link>
      </div>
    </>
  );
}

function DetailsSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse border-t">
      {[0, 1, 2].map((row) => (
        <div key={row} className="border-b py-6">
          <div className="h-4 w-64 max-w-full bg-surface" />
        </div>
      ))}
    </div>
  );
}
