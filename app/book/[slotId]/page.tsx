import Link from "next/link";
import { notFound } from "next/navigation";
import BookingClient from "@/components/BookingClient";
import GuestFooter from "@/components/GuestFooter";
import { getSlotSeatMap } from "@/lib/booking";
import { formatDateLong, formatTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function BookSlotPage({
  params,
}: {
  params: Promise<{ slotId: string }>;
}) {
  const { slotId } = await params;
  const data = await getSlotSeatMap(slotId);
  if (!data) notFound();

  const { slot, tables, hasPassed } = data;

  return (
    <main className="animate-fade-up mx-auto max-w-5xl px-4 pb-20 pt-10">
      <Link
        href="/"
        className="rounded text-body-sm text-emerald-700 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        &larr; All evenings
      </Link>

      <header className="mb-10 mt-8 text-center">
        <h1 className="text-balance font-serif text-headline text-stone-900">
          {formatDateLong(slot.openDate.date)}
        </h1>
        <p className="mt-3 text-body tabular-nums text-stone-500">
          {formatTime(slot.time)} · Philippine Time
        </p>
      </header>

      {hasPassed ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
          <p className="font-serif text-title text-stone-900">
            This evening has passed.
          </p>
          <p className="mt-3 text-pretty text-body text-stone-500">
            <Link href="/" className="rounded text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              Browse the upcoming dates
            </Link>{" "}
            to reserve your seats.
          </p>
        </div>
      ) : tables.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
          <p className="font-serif text-title text-stone-900">
            No tables are set for this hour.
          </p>
        </div>
      ) : (
        <BookingClient slotId={slot.id} tables={tables} />
      )}

      <GuestFooter className="mt-16" />
    </main>
  );
}
