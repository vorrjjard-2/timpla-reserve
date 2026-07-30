import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen">
      <nav className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="mr-2 font-bold text-stone-900">Admin</span>
          <Link href="/admin" className="text-sm text-stone-600 hover:text-stone-900">
            Dashboard
          </Link>
          <Link href="/admin/tables" className="text-sm text-stone-600 hover:text-stone-900">
            Tables &amp; Seats
          </Link>
          <Link href="/admin/dates" className="text-sm text-stone-600 hover:text-stone-900">
            Dates &amp; Slots
          </Link>
          <Link
            href="/admin/reservations"
            className="text-sm text-stone-600 hover:text-stone-900"
          >
            Reservations
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-stone-400 sm:inline">
              {session.user.email}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button
                type="submit"
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>
      <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
    </div>
  );
}
