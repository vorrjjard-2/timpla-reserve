import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateLong, formatTime } from "@/lib/time";
import GuestFooter from "@/components/GuestFooter";
import { badgeCls } from "@/lib/ui";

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
    <main className="animate-fade-up mx-auto flex w-full max-w-lg flex-col justify-center px-4 py-16">
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
        {cancelled ? (
          <>
            <h1 className="text-balance font-serif text-headline text-stone-900">
              Reservation cancelled
            </h1>
            <p className="mt-3 text-pretty text-body text-stone-500">
              This reservation has been cancelled and its seats released.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-balance font-serif text-headline text-stone-900">
              Reservation confirmed
            </h1>
            <p className="mt-3 text-pretty text-body text-stone-500">
              Present this confirmation upon arrival.
            </p>
          </>
        )}

        <dl className="mt-8 space-y-4 border-t border-stone-200 pt-8 text-left">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-meta font-medium text-stone-500">Code</dt>
            <dd className="text-code font-medium tabular-nums text-stone-900">
              {reservation.code}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-meta font-medium text-stone-500">Status</dt>
            <dd>
              <span
                className={cancelled ? badgeCls.cancelled : badgeCls.confirmed}
              >
                {cancelled ? "Cancelled" : "Confirmed"}
              </span>
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-meta font-medium text-stone-500">Guest</dt>
            <dd className="text-body font-medium text-stone-900">
              {reservation.guestName}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-meta font-medium text-stone-500">Evening</dt>
            <dd className="text-right text-body text-stone-900">
              {formatDateLong(reservation.slot.openDate.date)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-meta font-medium text-stone-500">Seating</dt>
            <dd className="text-body tabular-nums text-stone-900">
              {formatTime(reservation.slot.time)}{" "}
              <span className="text-meta text-stone-500">PHT</span>
            </dd>
          </div>
          {reservation.allergens && (
            <div className="flex items-start justify-between gap-4">
              <dt className="pt-0.5 text-meta font-medium text-stone-500">
                Allergies
              </dt>
              <dd className="max-w-[60%] whitespace-pre-line text-right text-body-sm text-stone-900">
                {reservation.allergens}
              </dd>
            </div>
          )}
          <div className="flex items-start justify-between gap-4">
            <dt className="pt-1 text-meta font-medium text-stone-500">Seats</dt>
            <dd>
              <div className="flex flex-wrap justify-end gap-1.5">
                {seatList.map((s) => (
                  <span
                    key={s}
                    className={`rounded-full border px-3 py-1 text-meta font-medium ${
                      cancelled
                        ? "border-stone-200 bg-stone-100 text-stone-500 line-through"
                        : "border-emerald-600 bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </dd>
          </div>
        </dl>
      </div>

      <p className="mt-8 text-center">
        <Link
          href="/"
          className="rounded text-body-sm text-emerald-700 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          &larr; All evenings
        </Link>
      </p>

      <GuestFooter className="mt-10" />
    </main>
  );
}
