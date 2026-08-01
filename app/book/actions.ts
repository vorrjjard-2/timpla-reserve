"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateReservationCode } from "@/lib/booking";

export type BookingResult =
  | { ok: true; code: string }
  | { ok: false; error: string; conflict?: boolean };

const ALLERGENS_MAX = 500;

export async function createReservation(input: {
  slotId: string;
  seatIds: string[];
  guestName: string;
  contact: string;
  allergens?: string;
  acceptedTerms?: boolean;
}): Promise<BookingResult> {
  const guestName = input.guestName.trim();
  const contact = input.contact.trim();
  const allergens = (input.allergens ?? "").trim();
  const seatIds = [...new Set(input.seatIds)];

  if (!guestName || !contact) {
    return { ok: false, error: "Please provide your name and contact details." };
  }
  if (seatIds.length === 0) {
    return { ok: false, error: "Please select at least one seat." };
  }
  if (seatIds.length > 20) {
    return { ok: false, error: "Too many seats selected." };
  }
  if (!input.acceptedTerms) {
    return {
      ok: false,
      error: "Please confirm you have read the terms and conditions.",
    };
  }
  if (allergens.length > ALLERGENS_MAX) {
    return {
      ok: false,
      error: `Please keep allergy notes under ${ALLERGENS_MAX} characters.`,
    };
  }

  const slot = await prisma.slot.findUnique({
    where: { id: input.slotId },
    include: {
      tables: { include: { table: { include: { seats: true } } } },
    },
  });
  if (!slot) return { ok: false, error: "This time slot no longer exists." };
  if (slot.startsAt.getTime() < Date.now()) {
    return { ok: false, error: "This time slot has already passed." };
  }

  // Seats must belong to a table that is open for this slot.
  const seatById = new Map(
    slot.tables.flatMap((st) =>
      st.table.seats.map((s) => [s.id, { ...s, tableLabel: st.table.label }] as const)
    )
  );
  const chosen = seatIds.map((id) => seatById.get(id));
  if (chosen.some((s) => s === undefined)) {
    return { ok: false, error: "One of the selected seats is not available for this slot." };
  }
  const seatLabels = chosen
    .map((s) => `${s!.tableLabel} ${s!.label}`)
    .sort()
    .join(", ");

  try {
    // Atomic: the reservation and all its seat claims commit together. If any
    // seat was grabbed concurrently, the UNIQUE (slotId, seatId) constraint
    // fires, the whole transaction rolls back, and nothing is booked.
    const reservation = await prisma.$transaction(async (tx) => {
      const r = await tx.reservation.create({
        data: {
          code: generateReservationCode(),
          slotId: slot.id,
          guestName,
          contact,
          allergens: allergens || null,
          termsAcceptedAt: new Date(),
          seatLabels,
        },
      });
      await tx.reservationSeat.createMany({
        data: seatIds.map((seatId) => ({
          reservationId: r.id,
          seatId,
          slotId: slot.id,
        })),
      });
      return r;
    });
    return { ok: true, code: reservation.code };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return {
        ok: false,
        conflict: true,
        error:
          "Sorry — one or more of your seats was just booked by someone else. The map has been refreshed; please pick again.",
      };
    }
    throw e;
  }
}
