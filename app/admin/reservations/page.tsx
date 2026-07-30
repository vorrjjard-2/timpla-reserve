import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SeatMap from "@/components/SeatMap";
import ActionForm from "@/components/ActionForm";
import { getSlotSeatMap } from "@/lib/booking";
import { formatDateLong, formatTime, formatInstant, manilaToday } from "@/lib/time";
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

  return (
    <main>
      <h1 className="text-2xl font-bold text-stone-900">Reservations</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {allDates.length === 0 && (
          <p className="text-sm text-stone-500">
            No open dates yet.{" "}
            <Link href="/admin/dates" className="text-emerald-700 hover:underline">
              Open one
            </Link>
            .
          </p>
        )}
        {allDates.map((d) => (
          <Link
            key={d.date}
            href={`/admin/reservations?date=${d.date}`}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              d.date === selectedDate
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-300 bg-white text-stone-600 hover:border-stone-500"
            }`}
          >
            {d.date}
          </Link>
        ))}
      </div>

      {openDate && (
        <h2 className="mt-8 text-lg font-semibold text-stone-900">
          {formatDateLong(openDate.date)}
          {openDate.notes && (
            <span className="ml-2 text-sm font-normal text-stone-500">
              — {openDate.notes}
            </span>
          )}
        </h2>
      )}

      <div className="mt-4 space-y-8">
        {slotMaps.map(({ slot, map, reservations }) => (
          <section
            key={slot.id}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-semibold text-stone-900">
              {formatTime(slot.time)}
            </h3>

            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <div>
                {map && map.tables.length > 0 ? (
                  <SeatMap tables={map.tables} showOccupants />
                ) : (
                  <p className="text-sm text-stone-400">
                    No tables assigned to this slot.
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
                  Reservations
                </h4>
                {reservations.length === 0 ? (
                  <p className="mt-2 text-sm text-stone-400">None yet.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-stone-100">
                    {reservations.map((r) => (
                      <li key={r.id} className="flex items-start justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-medium text-stone-900">
                            {r.guestName}{" "}
                            <span className="font-mono text-xs text-stone-400">
                              {r.code}
                            </span>
                            {r.status === "cancelled" && (
                              <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-stone-500">
                                Cancelled
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-stone-500">{r.contact}</p>
                          <p
                            className={`mt-0.5 text-xs ${
                              r.status === "cancelled"
                                ? "text-stone-400 line-through"
                                : "text-emerald-700"
                            }`}
                          >
                            {r.seatLabels}
                          </p>
                          <p className="mt-0.5 text-[10px] text-stone-400">
                            Booked {formatInstant(r.createdAt)}
                          </p>
                        </div>
                        {r.status === "confirmed" && (
                          <ActionForm
                            action={cancelReservation}
                            confirmMessage={`Cancel ${r.guestName}'s reservation (${r.seatLabels})? This frees the seats.`}
                          >
                            <input type="hidden" name="reservationId" value={r.id} />
                            <button
                              type="submit"
                              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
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
