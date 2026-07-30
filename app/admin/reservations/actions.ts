"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import type { ActionResult } from "@/app/admin/tables/actions";

export async function cancelReservation(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();
  const reservationId = String(formData.get("reservationId") ?? "");

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });
  if (!reservation) return { ok: false, error: "Reservation not found." };
  if (reservation.status === "cancelled") {
    return { ok: false, error: "Already cancelled." };
  }

  // Atomically mark cancelled and free the seats (delete the seat claims so
  // the UNIQUE (slotId, seatId) rows no longer block new bookings).
  await prisma.$transaction([
    prisma.reservation.update({
      where: { id: reservationId },
      data: { status: "cancelled" },
    }),
    prisma.reservationSeat.deleteMany({ where: { reservationId } }),
  ]);

  revalidatePath("/admin/reservations");
  return { ok: true };
}
