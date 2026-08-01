import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/ActionForm";
import { ChevronRightIcon } from "@/components/icons";
import { formatDateLong, manilaToday } from "@/lib/time";
import {
  inputCls,
  primaryBtnCls,
  dangerBtnCls,
  focusRing,
  occupancy,
} from "@/lib/ui";
import { createOpenDate, deleteOpenDate } from "@/app/admin/dates/actions";

export const dynamic = "force-dynamic";

export default async function DatesPage() {
  const today = manilaToday();

  // Only upcoming dates are managed here; past dates stay readable on the
  // dashboard, where history belongs.
  const dates = await prisma.openDate.findMany({
    orderBy: { date: "asc" },
    where: { date: { gte: today } },
    include: {
      slots: {
        include: {
          _count: { select: { seatsTaken: true } },
          tables: {
            include: {
              table: { include: { _count: { select: { seats: true } } } },
            },
          },
          reservations: { where: { status: "confirmed" }, select: { id: true } },
        },
      },
    },
  });

  const rows = dates.map((d) => ({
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

  return (
    <main>
      <h1 className="text-title font-bold text-stone-900">
        Dates &amp; Seatings
      </h1>
      <p className="mt-1 text-body-sm text-stone-500">
        Upcoming dates open for booking. Open a date here, then manage its
        seatings. All times are Philippine Time.
      </p>

      {/* ---------- Open a date ---------- */}
      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-subtitle font-semibold text-stone-900">
          Open a date
        </h2>
        <ActionForm
          action={createOpenDate}
          className="mt-4 flex flex-wrap items-end gap-4"
        >
          <label className="text-label font-medium text-stone-700">
            Date
            <input
              type="date"
              name="date"
              required
              min={today}
              className={`mt-1.5 block ${inputCls}`}
            />
          </label>
          <label className="flex-1 text-label font-medium text-stone-700 sm:max-w-xs">
            Notes <span className="font-normal text-stone-500">(optional)</span>
            <input
              name="notes"
              placeholder="Wine pairing night"
              className={`mt-1.5 block w-full ${inputCls}`}
            />
          </label>
          <button type="submit" className={primaryBtnCls}>
            Open date
          </button>
        </ActionForm>
      </section>

      {/* ---------- Upcoming dates ---------- */}
      <h2 className="mt-10 text-subtitle font-semibold text-stone-900">
        Upcoming dates
      </h2>

      {rows.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-body-sm text-stone-500">
          No upcoming open dates. Open one above to start taking reservations.
        </p>
      ) : (
        // Row = link, with Delete as a sibling rather than an overlay. No
        // stretched pseudo-element, so nothing can escape its row.
        <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div
            className="hidden border-b border-stone-200 py-3 pl-5 pr-4 text-meta font-semibold uppercase text-stone-500 sm:grid sm:grid-cols-[minmax(0,1fr)_5rem_9rem_5rem_1.25rem] sm:items-center sm:gap-4"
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
                <li key={d.id} className="flex items-stretch">
                  <Link
                    href={`/admin/dates/${d.date}`}
                    aria-label={`Manage seatings for ${formatDateLong(d.date)}`}
                    className={`grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-4 py-4 pl-5 pr-2 transition-colors hover:bg-stone-50 sm:grid-cols-[minmax(0,1fr)_5rem_9rem_5rem_1.25rem] sm:gap-4 ${focusRing}`}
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
                      {d.seatings === 0 ? (
                        <span className="text-meta font-medium text-amber-700">
                          None
                        </span>
                      ) : (
                        d.seatings
                      )}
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

                  <ActionForm
                    action={deleteOpenDate}
                    confirmMessage={`Close ${d.date}? Its seatings will be removed.`}
                    className="flex items-center pl-2 pr-5"
                  >
                    <input type="hidden" name="openDateId" value={d.id} />
                    <button type="submit" className={dangerBtnCls}>
                      Delete
                    </button>
                  </ActionForm>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
