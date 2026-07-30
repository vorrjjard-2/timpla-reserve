"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { focusRing } from "@/lib/ui";

/**
 * Admin nav item. Marks the current section with aria-current plus weight and
 * colour, so "where am I" is answered for both sighted and assistive users.
 */
export default function AdminNavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // /admin must match exactly; the sections match their own subtree.
  const active = href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded text-body-sm transition-colors ${focusRing} ${
        active
          ? "font-semibold text-emerald-700"
          : "text-stone-600 hover:text-stone-900"
      }`}
    >
      {children}
    </Link>
  );
}
