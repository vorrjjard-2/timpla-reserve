import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SeatMap from "@/components/SeatMap";
import ActionForm from "@/components/ActionForm";
import { getSlotSeatMap } from "@/lib/booking";
import { formatDateLong, formatTime, formatInstant, manilaToday } from "@/lib/time";
import { PrinterIcon, ChevronLeftIcon } from "@/components/icons";
import { badgeCls, dangerBtnCls, primaryBtnCls, focusRing } from "@/lib/ui";
import { cancelReservation } from "@/app/admin/reservations/actions";

export const dynamic = "force-dynamic";

export default async function ReservationsPage({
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

  const slotMaps = openDate
    ? await Promise.all(
        openDate.slots.map(async (slot) => ({
          slot,
          map: await getSlotSeatMap(slot.id, true),
          reservations: await prisma.reservation.findMany({
            where: { slotId: slot.id },
            orderBy: { createdAt: "asc" },
          }),
        }))
      )
    : [];

  const isPast = openDate ? openDate.date < today : false;

  if (!openDate) {
    return (
      <main>
        <h1 className="text-title font-bold text-stone-900">Reservations</h1>
        <p className="mt-3 text-body-sm text-stone-500">
          No open dates yet.{" "}
          <Link
            href="/admin/dates"
            className={`rounded text-emerald-700 hover:underline ${focusRing}`}
          >
            Open one
          </Link>
          .
        </p>
      </main>
    );
  }

  return (
    <main>
      {/* This page is a detail view: the dashboard is the index of dates. */}
      <Link
        href="/admin#open-dates"
        className={`inline-flex items-center gap-1 rounded text-body-sm text-emerald-700 hover:underline ${focusRing}`}
      >
        <ChevronLeftIcon className="size-3.5" />
        All open dates
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-balance text-title font-bold text-stone-900">
            {formatDateLong(openDate.date)}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-stone-500">
            <span>Reservations</span>
            {openDate.notes && (
              <>
                <span aria-hidden="true">·</span>
                <span>{openDate.notes}</span>
              </>
            )}
            {isPast && (
              <span className={badgeCls.cancelled}>Past date</span>
            )}
          </p>
        </div>
        <Link
          href={`/admin/reservations/print?date=${openDate.date}`}
          className={`inline-flex items-center gap-2 ${primaryBtnCls}`}
        >
          <PrinterIcon className="size-4" />
          Print door sheet
        </Link>
      </div>

      <div className="mt-6 space-y-8">
        {slotMaps.map(({ slot, map, reservations }) => (
          <section
            key={slot.id}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-subtitle font-semibold tabular-nums text-stone-900">
              {formatTime(slot.time)}
            </h3>

            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <div>
                {map && map.tables.length > 0 ? (
                  <SeatMap tables={map.tables} showOccupants />
                ) : (
                  <p className="text-body-sm text-stone-500">
                    No tables assigned to this slot.
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-label font-semibold uppercase text-stone-500">
                  Reservations
                </h4>
                {reservations.length === 0 ? (
                  <p className="mt-2 text-body-sm text-stone-500">None yet.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-stone-100">
                    {reservations.map((r) => (
                      <li key={r.id} className="flex items-start justify-between gap-3 py-3">
                        <div>
                          <p className="text-body-sm font-medium text-stone-900">
                            {r.guestName}{" "}
                            <span className="text-meta font-medium tabular-nums tracking-wide text-stone-500">
                              {r.code}
                            </span>
                            {r.status === "cancelled" && (
                              <span className={`ml-2 ${badgeCls.cancelled}`}>
                                Cancelled
                              </span>
                            )}
                          </p>
                          <p className="text-meta text-stone-500">{r.contact}</p>
                          <p
                            className={`mt-0.5 text-meta ${
                              r.status === "cancelled"
                                ? "text-stone-500 line-through"
                                : "font-medium text-emerald-700"
                            }`}
                          >
                            {r.seatLabels}
                          </p>
                          {r.allergens && (
                            <p className="mt-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-meta text-amber-900">
                              <span className="font-semibold uppercase tracking-wide">
                                Allergies
                              </span>{" "}
                              — {r.allergens}
                            </p>
                          )}
                          <p className="mt-0.5 text-meta text-stone-500">
                            Booked {formatInstant(r.createdAt)}
                          </p>
                        </div>
                        {r.status === "confirmed" && (
                          <ActionForm
                            action={cancelReservation}
                            confirmMessage={`Cancel ${r.guestName}'s reservation (${r.seatLabels})? This frees the seats.`}
                          >
                            <input type="hidden" name="reservationId" value={r.id} />
                            <button type="submit" className={dangerBtnCls}>
                              Cancel
                            </button>
                          </ActionForm>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
