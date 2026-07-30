"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { isValidDateString, isValidTimeString, manilaToUtc } from "@/lib/time";
import type { ActionResult } from "@/app/admin/tables/actions";

function fail(error: string): ActionResult {
  return { ok: false, error };
}

export async function createOpenDate(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const date = String(formData.get("date") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  if (!isValidDateString(date)) return fail("Enter a valid date.");

  try {
    await prisma.openDate.create({
      data: { date, notes: notes || null },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fail("That date is already open.");
    }
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function updateNotes(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const openDateId = String(formData.get("openDateId") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  await prisma.openDate.update({
    where: { id: openDateId },
    data: { notes: notes || null },
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteOpenDate(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const openDateId = String(formData.get("openDateId") ?? "");
  const reservations = await prisma.reservation.count({
    where: { slot: { openDateId }, status: "confirmed" },
  });
  if (reservations > 0) {
    return fail(
      `This date has ${reservations} confirmed reservation(s). Cancel them first.`
    );
  }
  await prisma.openDate.delete({ where: { id: openDateId } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function createSlot(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const openDateId = String(formData.get("openDateId") ?? "");
  const time = String(formData.get("time") ?? "").trim();
  const tableIds = formData.getAll("tableIds").map(String);

  if (!isValidTimeString(time)) return fail("Enter a valid time (HH:MM).");
  if (tableIds.length === 0) {
    return fail("Select at least one table for this slot.");
  }

  const openDate = await prisma.openDate.findUnique({ where: { id: openDateId } });
  if (!openDate) return fail("Open date not found.");

  try {
    await prisma.slot.create({
      data: {
        openDateId,
        time,
        startsAt: manilaToUtc(openDate.date, time),
        tables: { create: tableIds.map((tableId) => ({ tableId })) },
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fail(`A slot at ${time} already exists for this date.`);
    }
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function updateSlotTables(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const slotId = String(formData.get("slotId") ?? "");
  const tableIds = formData.getAll("tableIds").map(String);
  if (tableIds.length === 0) {
    return fail("A slot needs at least one table.");
  }

  // Don't allow removing a table whose seats are already booked for this slot.
  const bookedElsewhere = await prisma.reservationSeat.count({
    where: { slotId, seat: { tableId: { notIn: tableIds } } },
  });
  if (bookedElsewhere > 0) {
    return fail(
      "A table you're removing already has booked seats in this slot. Cancel those reservations first."
    );
  }

  await prisma.$transaction([
    prisma.slotTable.deleteMany({ where: { slotId, tableId: { notIn: tableIds } } }),
    ...tableIds.map((tableId) =>
      prisma.slotTable.upsert({
        where: { slotId_tableId: { slotId, tableId } },
        create: { slotId, tableId },
        update: {},
      })
    ),
  ]);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteSlot(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const slotId = String(formData.get("slotId") ?? "");
  const reservations = await prisma.reservation.count({
    where: { slotId, status: "confirmed" },
  });
  if (reservations > 0) {
    return fail(
      `This slot has ${reservations} confirmed reservation(s). Cancel them first.`
    );
  }
  await prisma.slot.delete({ where: { id: slotId } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
