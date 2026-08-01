import { prisma } from "@/lib/prisma";
import { manilaToday, isBookingClosed } from "@/lib/time";

/** Upcoming open dates (Manila-today onward) with their slots. */
export async function getUpcomingOpenDates() {
  return prisma.openDate.findMany({
    where: { date: { gte: manilaToday() } },
    orderBy: { date: "asc" },
    include: {
      slots: {
        orderBy: { time: "asc" },
        include: { _count: { select: { seatsTaken: true } } },
      },
    },
  });
}

export type SeatMapSeat = {
  id: string;
  label: string;
  taken: boolean;
  occupant?: string;
};

export type SeatMapTable = {
  id: string;
  label: string;
  seats: SeatMapSeat[];
};

/**
 * Full seat-map data for one slot: every seat of every table open for that
 * slot, flagged taken where a confirmed reservation holds it.
 */
export async function getSlotSeatMap(slotId: string, withOccupants = false) {
  const slot = await prisma.slot.findUnique({
    where: { id: slotId },
    include: {
      openDate: true,
      tables: {
        include: {
          table: {
            include: { seats: { orderBy: [{ sortOrder: "asc" }, { label: "asc" }] } },
          },
        },
      },
      seatsTaken: {
        include: { reservation: { select: { guestName: true, status: true } } },
      },
    },
  });
  if (!slot) return null;

  const takenBySeat = new Map(
    slot.seatsTaken.map((rs) => [rs.seatId, rs.reservation.guestName])
  );

  const tables: SeatMapTable[] = slot.tables
    .map((st) => st.table)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label))
    .map((t) => ({
      id: t.id,
      label: t.label,
      seats: t.seats.map((s) => ({
        id: s.id,
        label: s.label,
        taken: takenBySeat.has(s.id),
        ...(withOccupants && takenBySeat.has(s.id)
          ? { occupant: takenBySeat.get(s.id) }
          : {}),
      })),
    }));

  return {
    slot,
    tables,
    hasPassed: slot.startsAt.getTime() < Date.now(),
    bookingClosed: isBookingClosed(slot.openDate.date),
  };
}

export function generateReservationCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}
