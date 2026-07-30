"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, parseSeatSpec } from "@/lib/admin";

export type ActionResult = { ok: boolean; error?: string };

function fail(error: string): ActionResult {
  return { ok: false, error };
}

export async function createTable(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const label = String(formData.get("label") ?? "").trim();
  const seatSpec = String(formData.get("seatSpec") ?? "").trim();
  if (!label) return fail("Table label is required.");

  let seatLabels: string[];
  try {
    seatLabels = seatSpec ? parseSeatSpec(seatSpec) : [];
  } catch (e) {
    return fail((e as Error).message);
  }

  try {
    const maxOrder = await prisma.table.aggregate({ _max: { sortOrder: true } });
    await prisma.table.create({
      data: {
        label,
        sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
        seats: {
          create: seatLabels.map((l, i) => ({ label: l, sortOrder: i })),
        },
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fail(`A table named "${label}" already exists.`);
    }
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function renameTable(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const tableId = String(formData.get("tableId") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  if (!label) return fail("Table label is required.");
  try {
    await prisma.table.update({ where: { id: tableId }, data: { label } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return fail(`A table named "${label}" already exists.`);
    }
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function addSeats(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const tableId = String(formData.get("tableId") ?? "");
  const seatSpec = String(formData.get("seatSpec") ?? "").trim();
  if (!seatSpec) return fail("Enter seat labels to add.");

  let seatLabels: string[];
  try {
    seatLabels = parseSeatSpec(seatSpec);
  } catch (e) {
    return fail((e as Error).message);
  }

  const existing = await prisma.seat.findMany({
    where: { tableId },
    select: { label: true },
    orderBy: { sortOrder: "desc" },
  });
  const existingLabels = new Set(existing.map((s) => s.label));
  const dupes = seatLabels.filter((l) => existingLabels.has(l));
  if (dupes.length > 0) {
    return fail(`Seat(s) already exist: ${dupes.join(", ")}`);
  }

  const startOrder = existing.length;
  await prisma.seat.createMany({
    data: seatLabels.map((l, i) => ({
      tableId,
      label: l,
      sortOrder: startOrder + i,
    })),
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteSeat(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const seatId = String(formData.get("seatId") ?? "");
  const bookings = await prisma.reservationSeat.count({ where: { seatId } });
  if (bookings > 0) {
    return fail(
      "This seat has reservations. Cancel those reservations before deleting it."
    );
  }
  await prisma.seat.delete({ where: { id: seatId } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteTable(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const tableId = String(formData.get("tableId") ?? "");
  const bookings = await prisma.reservationSeat.count({
    where: { seat: { tableId } },
  });
  if (bookings > 0) {
    return fail(
      "This table has seats with reservations. Cancel them before deleting the table."
    );
  }
  await prisma.table.delete({ where: { id: tableId } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
