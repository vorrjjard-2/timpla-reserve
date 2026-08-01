import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ChevronRightIcon } from "@/components/icons";
import { manilaToday, formatDateLong } from "@/lib/time";
import { occupancy, focusRing } from "@/lib/ui";

export const dynamic = "force-dynamic";

type DateRow = {
  id: string;
  date: string;
  notes: string | null;
  seatings: number;
  capacity: number;
  taken: number;
  reservations: number;
};

function DateTable({ rows, caption }: { rows: DateRow[]; caption: string }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-stone-200 text-meta uppercase text-stone-500">
            <th scope="col" className="px-5 py-3 font-semibold">
              Date
            </th>
            <th scope="col" className="px-5 py-3 font-semibold">
              Seatings
            </th>
            <th scope="col" className="px-5 py-3 font-semibold">
              Seats
            </th>
            <th scope="col" className="px-5 py-3 font-semibold">
              Parties
            </th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => {
            const seats = occupancy(d.taken, d.capacity);
            return (
              // One stretched link per row: the whole row is clickable, but
              // assistive tech still sees a single, clearly named link.
              <tr
                key={d.id}
                className="relative border-b border-stone-100 transition-colors last:border-0 hover:bg-stone-50 focus-within:bg-stone-50"
              >
                <td className="px-5 py-4">
                  <p className="text-body-sm font-medium text-stone-900">
                    {formatDateLong(d.date)}
                  </p>
                  {d.notes && (
                    <p className="mt-0.5 text-meta text-stone-500">{d.notes}</p>
                  )}
                </td>
                <td className="px-5 py-4 text-body-sm tabular-nums text-stone-700">
                  {d.seatings}
                </td>
                <td className="px-5 py-4">
                  {d.seatings === 0 ? (
                    <span className="text-meta text-stone-500">&mdash;</span>
                  ) : (
                    <span className={seats.cls}>{seats.label}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-body-sm tabular-nums text-stone-700">
                  {d.reservations}
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/admin/reservations?date=${d.date}`}
                    aria-label={`View reservations for ${formatDateLong(d.date)}`}
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded text-meta font-medium text-emerald-700 after:absolute after:inset-0 after:content-[''] hover:underline ${focusRing}`}
                  >
                    View reservations
                    <ChevronRightIcon className="size-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminHomePage() {
  const today = manilaToday();

  const [allDates] = await Promise.all([
    prisma.openDate.findMany({
      orderBy: { date: "asc" },
      include: {
        slots: {
          include: {
            _count: { select: { seatsTaken: true } },
            tables: {
              include: {
                table: { include: { _count: { select: { seats: true } } } },
              },
            },
            reservations: {
              where: { status: "confirmed" },
              select: { id: true },
            },
          },
        },
      },
    }),
  ]);

  const rows: DateRow[] = allDates.map((d) => ({
    id: d.id,
    date: d.date,
    notes: d.notes,
    seatings: d.slots.length,
    capacity: d.slots.reduce(
      (n, s) => n + s.tables.reduce((m, st) => m + st.table._count.seats, 0),
      0
    ),
    taken: d.slots.reduce((n, s) => n + s._count.seatsTaken, 0),
    reservations: d.slots.reduce((n, s) => n + s.reservations.length, 0),
  }));

  const upcoming = rows.filter((d) => d.date >= today);
  // Newest first: recent history is what staff look back at.
  const past = rows.filter((d) => d.date < today).reverse();

  const upcomingReservations = upcoming.reduce((n, d) => n + d.reservations, 0);

  // What is actually happening today — the first thing staff need on arrival.
  const todayRow = rows.find((d) => d.date === today);

  const stats = [
    {
      label: "Seatings today",
      value: todayRow?.seatings ?? 0,
      href: todayRow ? `/admin/reservations?date=${today}` : "#open-dates",
    },
    {
      label: "Upcoming open dates",
      value: upcoming.length,
      href: "/admin/dates",
    },
    {
      label: "Upcoming reservations",
      value: upcomingReservations,
      href: "#open-dates",
    },
  ];

  return (
    <main>
      <h1 className="text-title font-bold text-stone-900">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-600 ${focusRing}`}
          >
            <p className="text-headline font-bold tabular-nums text-stone-900">
              {s.value}
            </p>
            <p className="mt-1 text-meta text-stone-500">{s.label}</p>
          </Link>
        ))}
      </div>

      <section id="open-dates" className="mt-10 scroll-mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-subtitle font-semibold text-stone-900">
            Open dates
          </h2>
          <Link
            href="/admin/dates"
            className={`rounded text-body-sm text-emerald-700 hover:underline ${focusRing}`}
          >
            Manage dates &amp; seatings
          </Link>
        </div>

        {rows.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-body-sm text-stone-500">
            No open dates yet.{" "}
            <Link
              href="/admin/dates"
              className={`rounded text-emerald-700 hover:underline ${focusRing}`}
            >
              Open one now
            </Link>
            .
          </p>
        ) : (
          <>
            <h3 className="mt-5 text-label font-semibold uppercase text-stone-500">
              Upcoming
            </h3>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-body-sm text-stone-500">
                No upcoming dates.{" "}
                <Link
                  href="/admin/dates"
                  className={`rounded text-emerald-700 hover:underline ${focusRing}`}
                >
                  Open one now
                </Link>
                .
              </p>
            ) : (
              <DateTable rows={upcoming} caption="Upcoming open dates" />
            )}

            {past.length > 0 && (
              <>
                <h3 className="mt-8 text-label font-semibold uppercase text-stone-500">
                  Past
                </h3>
                <DateTable rows={past} caption="Past open dates" />
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
