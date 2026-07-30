import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateLong, formatTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const reservation = await prisma.reservation.findUnique({
    where: { code: code.toUpperCase() },
    include: { slot: { include: { openDate: true } } },
  });
  if (!reservation) notFound();

  const cancelled = reservation.status === "cancelled";
  const seatList = reservation.seatLabels.split(", ");

  return (
    <div className="dining-page flex min-h-screen items-center justify-center px-4 py-16 text-stone-300">
      <main className="w-full max-w-lg">
        <div className="animate-scale-in rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
          {cancelled ? (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-stone-500">
                Reservation Cancelled
              </p>
              <h1 className="mt-4 font-serif text-3xl italic text-stone-200">
                Until another evening
              </h1>
              <p className="mt-3 text-sm text-stone-500">
                This reservation has been cancelled and its seats released.
              </p>
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 64 64"
                className="mx-auto h-16 w-16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="29"
                  stroke="#c9a96a"
                  strokeWidth="1.5"
                  className="draw-stroke"
                  style={{ strokeDasharray: 200, strokeDashoffset: 200 }}
                />
                <path
                  d="M21 33.5 28.5 41 43 25"
                  stroke="#e3c887"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="draw-stroke"
                />
              </svg>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.45em] text-gold">
                Reservation Confirmed
              </p>
              <h1
                className="animate-fade-up mt-4 font-serif text-4xl text-stone-50"
                style={{ animationDelay: "300ms" }}
              >
                Your table awaits
              </h1>
              <p
                className="animate-fade-up mt-3 text-sm text-stone-500"
                style={{ animationDelay: "420ms" }}
              >
                Present this confirmation upon arrival.
              </p>
            </>
          )}

          <div className="animate-hairline mx-auto mt-8 h-px w-full bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

          <dl
            className="animate-fade-up mt-8 space-y-4 text-left text-sm"
            style={{ animationDelay: "500ms" }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                Code
              </dt>
              <dd className="font-mono text-lg tracking-[0.2em] text-gold-bright">
                {reservation.code}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                Guest
              </dt>
              <dd className="font-medium text-stone-100">
                {reservation.guestName}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                Evening
              </dt>
              <dd className="text-right font-serif text-base text-stone-100">
                {formatDateLong(reservation.slot.openDate.date)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                Seating
              </dt>
              <dd className="text-stone-100">
                {formatTime(reservation.slot.time)}{" "}
                <span className="text-xs text-stone-500">PHT</span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="pt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-stone-500">
                Seats
              </dt>
              <dd>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {seatList.map((s, i) => (
                    <span
                      key={s}
                      className={`animate-scale-in rounded-full border px-3 py-1 text-xs tracking-wide ${
                        cancelled
                          ? "border-white/10 text-stone-600 line-through"
                          : "border-gold/40 bg-gold/10 text-gold-bright"
                      }`}
                      style={{ animationDelay: `${600 + i * 80}ms` }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </dd>
            </div>
          </dl>
        </div>

        <p
          className="animate-fade-in mt-8 text-center"
          style={{ animationDelay: "800ms" }}
        >
          <Link
            href="/"
            className="text-[11px] font-semibold uppercase tracking-[0.3em] text-stone-500 transition-colors hover:text-gold"
          >
            &larr; All Evenings
          </Link>
        </p>
      </main>
    </div>
  );
}
