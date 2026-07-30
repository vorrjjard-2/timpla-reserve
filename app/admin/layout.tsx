import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import AdminNavLink from "@/components/AdminNavLink";
import { smallBtnCls } from "@/lib/ui";

// Reservations are reached per-date from the dashboard, so they are not a
// top-level section.
const sections = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/tables", label: "Tables & Seats" },
  { href: "/admin/dates", label: "Dates & Seatings" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen">
      <nav
        aria-label="Admin"
        className="border-b border-stone-200 bg-white print:hidden"
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="mr-2 font-bold text-stone-900">Admin</span>
          {sections.map((s) => (
            <AdminNavLink key={s.href} href={s.href}>
              {s.label}
            </AdminNavLink>
          ))}
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-meta text-stone-500 sm:inline">
              {(session.user as { username?: string }).username}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button type="submit" className={smallBtnCls}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>
      <div className="mx-auto max-w-5xl px-4 py-8 print:max-w-none print:px-0 print:py-0">
        {children}
      </div>
    </div>
  );
}
