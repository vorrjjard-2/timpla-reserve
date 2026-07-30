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
        <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              Upcoming open dates and their seatings
            </caption>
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
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const seats = occupancy(d.taken, d.capacity);
                return (
                  <tr
                    key={d.id}
                    className="relative border-b border-stone-100 transition-colors last:border-0 hover:bg-stone-50 focus-within:bg-stone-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-body-sm font-medium text-stone-900">
                        {formatDateLong(d.date)}
                      </p>
                      {d.notes && (
                        <p className="mt-0.5 text-meta text-stone-500">
                          {d.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-body-sm tabular-nums text-stone-700">
                      {d.seatings === 0 ? (
                        <span className="text-meta font-medium text-amber-700">
                          None yet
                        </span>
                      ) : (
                        d.seatings
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {d.seatings === 0 ? (
                        <span className="text-meta text-stone-500">
                          &mdash;
                        </span>
                      ) : (
                        <span className={seats.cls}>{seats.label}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-body-sm tabular-nums text-stone-700">
                      {d.reservations}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Stretched link: clicking anywhere in the row opens it. */}
                        <Link
                          href={`/admin/dates/${d.date}`}
                          aria-label={`Manage seatings for ${formatDateLong(
                            d.date
                          )}`}
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded text-meta font-medium text-emerald-700 after:absolute after:inset-0 after:content-[''] hover:underline ${focusRing}`}
                        >
                          Manage
                          <ChevronRightIcon className="size-3.5" />
                        </Link>
                        {/* Raised above the stretched link so it stays clickable. */}
                        <ActionForm
                          action={deleteOpenDate}
                          confirmMessage={`Close ${d.date}? Its seatings will be removed.`}
                          className="relative z-10"
                        >
                          <input type="hidden" name="openDateId" value={d.id} />
                          <button type="submit" className={dangerBtnCls}>
                            Delete
                          </button>
                        </ActionForm>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
