import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountSkeleton } from "@/components/account/account-skeleton";
import { formatMonthYear } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your account — Aterlier Store",
};

export default function AccountOverviewPage() {
  return (
    <Suspense fallback={<AccountSkeleton rows={2} />}>
      <Overview />
    </Suspense>
  );
}

// The authoritative check. The proxy only screens out visitors with no session cookie.
async function Overview() {
  const user = await requireUser("/account");
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <>
      <h1 className="text-title">Hello, {firstName}</h1>
      <p className="mt-3 text-body-lg text-ink-muted">
        Member since {formatMonthYear(user.createdAt)}
      </p>

      {/* Hairline grid: 1px gaps over a line-coloured backdrop draw the dividers. */}
      <div className="mt-10 grid gap-px border bg-line md:mt-12 md:grid-cols-2">
        <Panel title="Account details" titleId="overview-details">
          <p className="text-body-lg break-words">{user.name}</p>
          <p className="mt-1 text-body text-ink-muted break-words">{user.email}</p>
          <PanelLink href="/account/details" describedBy="overview-details">
            View details
          </PanelLink>
        </Panel>

        <Panel title="Client services" titleId="overview-services">
          <p className="text-body text-ink-muted">
            Our advisors can help with sizing, gifting and appointments, in store or online.
          </p>
          <PanelLink href="/client-services" describedBy="overview-services">
            Contact us
          </PanelLink>
        </Panel>
      </div>

      <p className="mt-10 text-body text-ink-muted">
        Looking for something new?{" "}
        <Link href="/collections/new-in" className="link text-ink">
          Discover new arrivals
        </Link>
      </p>
    </>
  );
}

function Panel({ title, titleId, children }: { title: string; titleId: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={titleId} className="flex flex-col bg-canvas p-6 md:p-8">
      <h2 id={titleId} className="label-caps text-ink-muted">
        {title}
      </h2>
      <div className="mt-4 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

function PanelLink({ href, describedBy, children }: { href: string; describedBy: string; children: string }) {
  return (
    <p className="mt-auto pt-6">
      <Link href={href} aria-describedby={describedBy} className="link label-caps">
        {children}
      </Link>
    </p>
  );
}
