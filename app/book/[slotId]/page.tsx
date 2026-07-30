import Link from "next/link";
import { notFound } from "next/navigation";
import BookingClient from "@/components/BookingClient";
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
    <div className="dining-page min-h-screen text-stone-300">
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10">
        <Link
          href="/"
          className="animate-fade-in text-[11px] font-semibold uppercase tracking-[0.3em] text-stone-500 transition-colors hover:text-gold"
        >
          &larr; All Evenings
        </Link>

        <header className="mb-12 mt-8 text-center">
          <p className="animate-fade-in text-[11px] font-semibold uppercase tracking-[0.45em] text-gold">
            Choose Your Seats
          </p>
          <h1
            className="animate-fade-up mt-4 font-serif text-4xl text-stone-50 sm:text-5xl"
            style={{ animationDelay: "100ms" }}
          >
            {formatDateLong(slot.openDate.date)}
          </h1>
          <p
            className="animate-fade-up mt-3 text-sm tracking-[0.2em] text-gold-bright"
            style={{ animationDelay: "220ms" }}
          >
            {formatTime(slot.time)} · PHILIPPINE TIME
          </p>
          <div className="animate-hairline mx-auto mt-7 h-px w-32 bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        </header>

        {hasPassed ? (
          <div className="animate-fade-up mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
            <p className="font-serif text-2xl italic text-stone-200">
              This evening has passed.
            </p>
            <p className="mt-3 text-sm text-stone-500">
              <Link href="/" className="text-gold hover:underline">
                Browse the upcoming dates
              </Link>{" "}
              to reserve your seats.
            </p>
          </div>
        ) : tables.length === 0 ? (
          <div className="animate-fade-up mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center">
            <p className="font-serif text-2xl italic text-stone-200">
              No tables are set for this hour.
            </p>
          </div>
        ) : (
          <BookingClient slotId={slot.id} tables={tables} />
        )}
      </main>
    </div>
  );
}
