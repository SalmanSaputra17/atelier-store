"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { signOut } from "@/app/(auth)/actions";

const accountNavigation = [
  { label: "Overview", href: "/account" },
  { label: "Account details", href: "/account/details" },
] as const;

// Tabs along a hairline on small screens; a vertical list with a left rule from lg.
const itemClass =
  "block whitespace-nowrap border-b py-3 label-caps transition-colors lg:mb-0 lg:border-b-0 lg:border-l lg:py-2.5 lg:pl-4";

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account">
      <p className="label-caps text-ink-muted">Your account</p>
      {/* Bleeds to the screen edge on mobile so long tab rows scroll instead of wrapping. The
          baseline is an inset shadow, not a border: overflow scrolling would clip a tab border
          overlapping it, and the active tab's own border paints on top of the shadow. */}
      <ul className="-mx-gutter mt-4 flex scrollbar-none gap-7 overflow-x-auto px-gutter shadow-[inset_0_-1px_0_var(--color-line)] lg:mx-0 lg:mt-6 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:shadow-none">
        {accountNavigation.map((item) => {
          const current = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`${itemClass} ${
                  current
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li className="ml-auto lg:ml-0 lg:mt-6 lg:border-t lg:pt-6">
          <form action={signOut}>
            <SignOutButton />
          </form>
        </li>
      </ul>
    </nav>
  );
}

function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${itemClass} cursor-pointer border-transparent text-ink-muted hover:text-ink disabled:cursor-wait`}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
