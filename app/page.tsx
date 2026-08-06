import Link from "next/link";
import Image from "next/image";
import { getUpcomingOpenDates } from "@/lib/booking";
import GuestFooter from "@/components/GuestFooter";
import WelcomeTerms from "@/components/WelcomeTerms";
import { formatDateLong, formatTime, isBookingClosed } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dates = await getUpcomingOpenDates();

  return (
    <main className="animate-fade-up mx-auto max-w-3xl px-4 pb-20 pt-20 sm:pt-28">
      <header className="text-center">
        {/* The wordmark is artwork, so it carries the h1 through its alt text
            rather than sitting beside a duplicate heading. Its own black field
            is kept and given the card radius used elsewhere, so it reads as a
            framed mark on the stone canvas rather than a stray screenshot.

            The source is 4:5, so the square comes from a centred cover crop:
            it trims 135px of empty black from the top and bottom of a 1350px
            image, well clear of the lettering. */}
        <h1 className="mx-auto w-48 sm:w-56">
          <Image
            src="/timpla-logo.webp"
            alt="timpla"
            width={1080}
            height={1350}
            priority
            className="aspect-square w-full rounded-2xl object-cover object-center"
          />
        </h1>
        <p className="mx-auto mt-6 max-w-md text-pretty text-body text-stone-600">
Every dish is seasoned by memory before it is seasoned by salt.

        </p>
      </header>

      <section className="mt-16">
        {dates.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
            <p className="font-serif text-title text-stone-900">
              The next dates are being set.
            </p>
            <p className="mt-3 text-pretty text-body text-stone-500">
              No evenings are open for reservation yet — please return soon.
            </p>
          </div>
        ) : (
          <ul className="space-y-5">
            {dates.map((d) => {
              const closed = isBookingClosed(d.date);
              return (
              <li
                key={d.id}
                className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition-colors hover:border-emerald-600"
              >
                <h2 className="text-balance font-serif text-title text-stone-900">
                  {formatDateLong(d.date)}
                </h2>
                {d.notes && (
                  <p className="mt-1.5 text-body text-stone-500">{d.notes}</p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  {d.slots.length === 0 ? (
                    <span className="text-body text-stone-500">
                      Seatings to be announced.
                    </span>
                  ) : closed ? (
                    <span className="text-body text-stone-500">
                      Reservations closed &mdash;{" "}
                      {d.slots.map((s) => formatTime(s.time)).join(", ")}
                    </span>
                  ) : (
                    d.slots.map((s) => (
                      <Link
                        key={s.id}
                        href={`/book/${s.id}`}
                        className="rounded-full border border-emerald-600 px-5 py-2 text-body font-medium tabular-nums text-emerald-700 transition-colors hover:bg-emerald-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      >
                        {formatTime(s.time)}
                      </Link>
                    ))
                  )}
                </div>
              </li>
              );
            })}
          </ul>
        )}
      </section>

      <GuestFooter className="mt-20" />

      <WelcomeTerms />
    </main>
  );
}
