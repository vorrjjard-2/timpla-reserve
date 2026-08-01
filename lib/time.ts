// All business time is Asia/Manila (UTC+8, no DST). Timestamps are stored in
// UTC and only formatted for display through these helpers — never with the
// browser's local timezone.

export const TIMEZONE = "Asia/Manila";
const MANILA_UTC_OFFSET = "+08:00";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidDateString(date: string): boolean {
  if (!DATE_RE.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
}

export function isValidTimeString(time: string): boolean {
  return TIME_RE.test(time);
}

/** Manila wall-clock date+time -> the UTC instant it refers to. */
export function manilaToUtc(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${MANILA_UTC_OFFSET}`);
}

/** Today's calendar date in Manila, as YYYY-MM-DD. */
export function manilaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(
    new Date()
  );
}

/** "2026-08-01" -> "Saturday, August 1, 2026" */
export function formatDateLong(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(manilaToUtc(date, "12:00"));
}

/** "18:30" -> "6:30 PM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
}

/**
 * Reservations close at the start of the day before the event, giving the
 * kitchen a locked guest count to shop and prep against.
 */
export const BOOKING_CLOSES_DAYS_BEFORE = 1;

/** Shift a YYYY-MM-DD Manila date by whole days. */
export function addDays(date: string, days: number): string {
  // Noon UTC keeps the arithmetic clear of any offset edge.
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The last Manila date on which this event can still be booked. */
export function bookingClosesAfter(date: string): string {
  return addDays(date, -BOOKING_CLOSES_DAYS_BEFORE - 1);
}

/** True once bookings for this Manila date have closed. */
export function isBookingClosed(date: string): boolean {
  return manilaToday() > bookingClosesAfter(date);
}

/** Format a UTC instant as a full Manila date+time, for admin views. */
export function formatInstant(d: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}
