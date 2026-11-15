import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/db";
import { products, user } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin — Aterlier Store",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <main id="main" className="flex-1">
      <div className="container-page section">
        <h1 className="label-caps text-ink-muted">Admin</h1>
        <Suspense fallback={<div aria-hidden className="mt-4 h-10 w-64 animate-pulse bg-surface" />}>
          <AdminOverview />
        </Suspense>
      </div>
    </main>
  );
}

// requireAdmin() runs here, before any data is read. Every future admin page,
// Server Action and Route Handler must call it too — a layout check is not enough.
async function AdminOverview() {
  const admin = await requireAdmin();
  const [activeProducts, customers] = await Promise.all([
    db.$count(products, eq(products.isActive, true)),
    db.$count(user, eq(user.role, "customer")),
  ]);

  return (
    <>
      <p className="mt-4 text-title">Signed in as {admin.name}</p>
      <dl className="mt-12 grid max-w-xl grid-cols-2 border-t border-l">
        <Stat term="Active products" detail={activeProducts} />
        <Stat term="Customers" detail={customers} />
      </dl>
    </>
  );
}

function Stat({ term, detail }: { term: string; detail: number }) {
  return (
    <div className="flex flex-col-reverse gap-2 border-r border-b p-6">
      <dt className="label-caps text-ink-muted">{term}</dt>
      <dd className="text-title tabular-nums">{detail}</dd>
    </div>
  );
}
