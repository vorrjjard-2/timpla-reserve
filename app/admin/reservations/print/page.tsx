import { Fragment } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PrintButton from "@/components/PrintButton";
import { getSlotSeatMap } from "@/lib/booking";
import { formatDateLong, formatTime, formatInstant, manilaToday } from "@/lib/time";
import { smallBtnCls } from "@/lib/ui";

export const dynamic = "force-dynamic";

/** An empty box the host ticks as each party arrives. */
function TickBox() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 shrink-0 border border-stone-900 align-middle"
    />
  );
}

export default async function PrintSheetPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date: requestedDate } = await searchParams;

  const allDates = await prisma.openDate.findMany({
    orderBy: { date: "desc" },
    select: { date: true },
  });

  const today = manilaToday();
  const selectedDate =
    requestedDate && allDates.some((d) => d.date === requestedDate)
      ? requestedDate
      : (allDates.filter((d) => d.date >= today).at(-1)?.date ??
        allDates[0]?.date);

  const openDate = selectedDate
    ? await prisma.openDate.findUnique({
        where: { date: selectedDate },
        include: { slots: { orderBy: { time: "asc" } } },
      })
    : null;

  const seatings = openDate
    ? await Promise.all(
        openDate.slots.map(async (slot) => ({
          slot,
          map: await getSlotSeatMap(slot.id, true),
          // The door sheet lists who is actually coming: cancelled seats are
          // freed and may already belong to someone else.
          reservations: await prisma.reservation.findMany({
            where: { slotId: slot.id, status: "confirmed" },
            orderBy: { guestName: "asc" },
          }),
          cancelledCount: await prisma.reservation.count({
            where: { slotId: slot.id, status: "cancelled" },
          }),
        }))
      )
    : [];

  const totalGuests = seatings.reduce((n, s) => n + s.reservations.length, 0);
  const totalSeats = seatings.reduce(
    (n, s) => n + s.reservations.reduce((m, r) => m + r.seatLabels.split(", ").length, 0),
    0
  );

  if (!openDate) {
    return (
      <main>
        <h1 className="text-title font-bold text-stone-900">Door sheet</h1>
        <p className="mt-3 text-body-sm text-stone-500">
          No open dates yet.{" "}
          <Link
            href="/admin/dates"
            className="rounded text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Open one
          </Link>
          .
        </p>
      </main>
    );
  }

  return (
    <main className="print:text-black">
      {/* Screen-only toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-title font-bold text-stone-900">Door sheet</h1>
          <p className="mt-1 text-body-sm text-stone-500">
            Confirmed arrivals for one date, ready to print or save as PDF.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/admin/reservations?date=${openDate.date}`} className={smallBtnCls}>
            Back to reservations
          </Link>
          <PrintButton />
        </div>
      </div>

      {/* ---------- The sheet ---------- */}
      <article className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-stone-900 pb-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-serif italic text-title text-stone-900">timpla</p>
              <h2 className="mt-1 text-balance font-semibold text-subtitle text-stone-900">
                {formatDateLong(openDate.date)}
              </h2>
              {openDate.notes && (
                <p className="mt-1 text-body-sm text-stone-600">{openDate.notes}</p>
              )}
            </div>
            <dl className="text-right text-meta text-stone-600">
              <div className="flex justify-end gap-2">
                <dt>Parties</dt>
                <dd className="w-8 font-semibold tabular-nums text-stone-900">
                  {totalGuests}
                </dd>
              </div>
              <div className="flex justify-end gap-2">
                <dt>Seats</dt>
                <dd className="w-8 font-semibold tabular-nums text-stone-900">
                  {totalSeats}
                </dd>
              </div>
              <div className="flex justify-end gap-2">
                <dt>Seatings</dt>
                <dd className="w-8 font-semibold tabular-nums text-stone-900">
                  {seatings.length}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        {seatings.length === 0 && (
          <p className="py-8 text-body-sm text-stone-600">
            No seatings on this date yet.
          </p>
        )}

        {seatings.map(({ slot, map, reservations, cancelledCount }) => {
          const capacity =
            map?.tables.reduce((n, t) => n + t.seats.length, 0) ?? 0;
          const taken =
            map?.tables.reduce(
              (n, t) => n + t.seats.filter((s) => s.taken).length,
              0
            ) ?? 0;
          const allergyCount = reservations.filter((r) => r.allergens).length;

          return (
            <section
              key={slot.id}
              className="mt-8 break-inside-avoid first:mt-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-400 pb-1.5">
                <h3 className="font-semibold tabular-nums text-subtitle text-stone-900">
                  {formatTime(slot.time)}
                </h3>
                <p className="text-meta tabular-nums text-stone-600">
                  {taken} of {capacity} seats taken · {reservations.length}{" "}
                  {reservations.length === 1 ? "party" : "parties"}
                  {cancelledCount > 0 && ` · ${cancelledCount} cancelled`}
                  {allergyCount > 0 && (
                    <span className="font-semibold text-stone-900">
                      {" "}
                      · {allergyCount} with allergies
                    </span>
                  )}
                </p>
              </div>

              {reservations.length === 0 ? (
                <p className="mt-3 text-body-sm text-stone-600">
                  No confirmed reservations for this seating.
                </p>
              ) : (
                <table className="mt-3 w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-stone-300 text-meta uppercase text-stone-600">
                      <th scope="col" className="w-8 py-1.5 font-semibold">
                        <span className="sr-only">Arrived</span>
                      </th>
                      <th scope="col" className="py-1.5 font-semibold">
                        Guest
                      </th>
                      <th scope="col" className="py-1.5 font-semibold">
                        Seats
                      </th>
                      <th scope="col" className="py-1.5 font-semibold">
                        Contact
                      </th>
                      <th scope="col" className="py-1.5 text-right font-semibold">
                        Code
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <Fragment key={r.id}>
                        <tr
                          className={`break-inside-avoid align-top ${
                            r.allergens ? "" : "border-b border-stone-200"
                          }`}
                        >
                          <td className="py-2.5">
                            <TickBox />
                          </td>
                          <td className="py-2.5 pr-3 text-body-sm font-semibold text-stone-900">
                            {r.guestName}
                          </td>
                          <td className="py-2.5 pr-3 text-body-sm tabular-nums text-stone-900">
                            {r.seatLabels}
                          </td>
                          <td className="py-2.5 pr-3 text-body-sm text-stone-700">
                            {r.contact}
                          </td>
                          <td className="py-2.5 text-right text-meta font-medium tabular-nums tracking-wide text-stone-700">
                            {r.code}
                          </td>
                        </tr>
                        {r.allergens && (
                          // Boxed, bold and capitalised rather than coloured:
                          // this has to carry on a black-and-white printer.
                          <tr className="break-inside-avoid border-b border-stone-200">
                            <td />
                            <td colSpan={4} className="pb-2.5">
                              <p className="border border-stone-900 px-2 py-1 text-body-sm text-stone-900">
                                <span className="font-bold uppercase tracking-wide">
                                  Allergies
                                </span>{" "}
                                — {r.allergens}
                              </p>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Seat-by-seat manifest, so the host can find a seat directly. */}
              {map && map.tables.length > 0 && (
                <div className="mt-4 break-inside-avoid">
                  <h4 className="text-meta font-semibold uppercase text-stone-600">
                    Seat manifest
                  </h4>
                  <div className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {map.tables.map((t) => (
                      <div key={t.id} className="break-inside-avoid">
                        <p className="text-body-sm font-semibold text-stone-900">
                          {t.label}
                        </p>
                        <ul className="mt-1">
                          {t.seats.map((s) => (
                            <li
                              key={s.id}
                              className="flex justify-between gap-3 border-b border-dotted border-stone-300 py-1 text-meta"
                            >
                              <span className="font-medium tabular-nums text-stone-900">
                                {s.label}
                              </span>
                              <span
                                className={
                                  s.taken
                                    ? "truncate text-stone-900"
                                    : "text-stone-500"
                                }
                              >
                                {s.occupant ?? "free"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}

        <footer className="mt-8 border-t border-stone-300 pt-3 text-meta text-stone-500">
          Printed {formatInstant(new Date())} · all times Philippine Time
          (Asia/Manila)
        </footer>
      </article>
    </main>
  );
}
