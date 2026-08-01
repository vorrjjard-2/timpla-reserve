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

/**
 * Each row IS the link, laid out on a grid. The previous version stretched a
 * pseudo-element over a `position: relative` table row, which WebKit does not
 * reliably treat as a containing block — the overlay escaped its row and one
 * date's link swallowed taps meant for the others.
 */
function DateList({ rows, caption }: { rows: DateRow[]; caption: string }) {
  const cols =
    "sm:grid-cols-[minmax(0,1fr)_5rem_9rem_5rem_1.25rem] sm:gap-4";

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <h4 className="sr-only">{caption}</h4>

      {/* Column headings, wide screens only */}
      <div
        className={`hidden border-b border-stone-200 px-5 py-3 text-meta font-semibold uppercase text-stone-500 sm:grid sm:items-center ${cols}`}
        aria-hidden="true"
      >
        <span>Date</span>
        <span>Seatings</span>
        <span>Seats</span>
        <span>Parties</span>
        <span />
      </div>

      <ul className="divide-y divide-stone-100">
        {rows.map((d) => {
          const seats = occupancy(d.taken, d.capacity);
          return (
            <li key={d.id}>
              <Link
                href={`/admin/reservations?date=${d.date}`}
                aria-label={`View reservations for ${formatDateLong(d.date)}`}
                className={`grid grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-4 px-5 py-4 transition-colors hover:bg-stone-50 ${cols} ${focusRing}`}
              >
                <span className="min-w-0">
                  <span className="block text-body-sm font-medium text-stone-900">
                    {formatDateLong(d.date)}
                  </span>
                  {d.notes && (
                    <span className="mt-0.5 block text-meta text-stone-500">
                      {d.notes}
                    </span>
                  )}
                  {/* Narrow screens get the same facts on one line */}
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 sm:hidden">
                    {d.seatings === 0 ? (
                      <span className="text-meta font-medium text-amber-700">
                        No seatings yet
                      </span>
                    ) : (
                      <>
                        <span className={seats.cls}>{seats.label}</span>
                        <span className="text-meta tabular-nums text-stone-500">
                          {d.seatings}{" "}
                          {d.seatings === 1 ? "seating" : "seatings"} ·{" "}
                          {d.reservations}{" "}
                          {d.reservations === 1 ? "party" : "parties"}
                        </span>
                      </>
                    )}
                  </span>
                </span>

                <span className="hidden text-body-sm tabular-nums text-stone-700 sm:block">
                  {d.seatings}
                </span>
                <span className="hidden sm:block">
                  {d.seatings === 0 ? (
                    <span className="text-meta text-stone-500">&mdash;</span>
                  ) : (
                    <span className={seats.cls}>{seats.label}</span>
                  )}
                </span>
                <span className="hidden text-body-sm tabular-nums text-stone-700 sm:block">
                  {d.reservations}
                </span>

                <ChevronRightIcon className="size-4 shrink-0 justify-self-end text-stone-500" />
              </Link>
            </li>
          );
        })}
      </ul>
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
              <DateList rows={upcoming} caption="Upcoming open dates" />
            )}

            {past.length > 0 && (
              <>
                <h3 className="mt-8 text-label font-semibold uppercase text-stone-500">
                  Past
                </h3>
                <DateList rows={past} caption="Past open dates" />
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
