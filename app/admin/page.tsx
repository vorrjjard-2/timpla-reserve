import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { manilaToday, formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const today = manilaToday();
  const [tableCount, seatCount, upcomingDates, activeReservations] =
    await Promise.all([
      prisma.table.count(),
      prisma.seat.count(),
      prisma.openDate.count({ where: { date: { gte: today } } }),
      prisma.reservation.count({
        where: { status: "confirmed", slot: { openDate: { date: { gte: today } } } },
      }),
    ]);

  const nextDates = await prisma.openDate.findMany({
    where: { date: { gte: today } },
    orderBy: { date: "asc" },
    take: 5,
    include: {
      slots: {
        orderBy: { time: "asc" },
        include: { _count: { select: { seatsTaken: true } } },
      },
    },
  });

  const stats = [
    { label: "Tables", value: tableCount, href: "/admin/tables" },
    { label: "Seats", value: seatCount, href: "/admin/tables" },
    { label: "Upcoming open dates", value: upcomingDates, href: "/admin/dates" },
    { label: "Upcoming reservations", value: activeReservations, href: "/admin/reservations" },
  ];

  return (
    <main>
      <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-400"
          >
            <p className="text-3xl font-bold text-stone-900">{s.value}</p>
            <p className="mt-1 text-xs text-stone-500">{s.label}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-stone-900">
        Next open dates
      </h2>
      {nextDates.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">
          No upcoming open dates.{" "}
          <Link href="/admin/dates" className="text-emerald-700 hover:underline">
            Open one now
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {nextDates.map((d) => (
            <li
              key={d.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium text-stone-900">
                  {formatDateLong(d.date)}
                </p>
                <Link
                  href={`/admin/reservations?date=${d.date}`}
                  className="text-sm text-emerald-700 hover:underline"
                >
                  View reservations
                </Link>
              </div>
              <p className="mt-1 text-sm text-stone-500">
                {d.slots.length === 0
                  ? "No slots yet"
                  : d.slots
                      .map((s) => `${s.time} (${s._count.seatsTaken} seats taken)`)
                      .join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
