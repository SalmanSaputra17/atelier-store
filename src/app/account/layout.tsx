import type { Metadata } from "next";
import { AccountNav } from "@/components/account/account-nav";

export const metadata: Metadata = {
  robots: { index: false },
};

// Static chrome only. Layouts don't re-render on client navigation, so the session check
// (requireUser) lives in each page, inside <Suspense>; src/proxy.ts screens out signed-out visitors.
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <main id="main" className="flex-1">
      <div className="container-page section">
        <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-20">
          <AccountNav />
          <div className="min-w-0 max-w-3xl">{children}</div>
        </div>
      </div>
    </main>
  );
}
