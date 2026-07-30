import Link from "next/link";
import { getUpcomingOpenDates } from "@/lib/booking";
import { formatDateLong, formatTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dates = await getUpcomingOpenDates();

  return (
    <div className="dining-page min-h-screen text-stone-300">
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-20 sm:pt-28">
        <header className="text-center">
          <p className="animate-fade-in text-[11px] font-semibold uppercase tracking-[0.45em] text-gold">
            Nathan Reserve
          </p>
          <h1
            className="animate-fade-up mt-6 font-serif text-5xl leading-tight text-stone-50 sm:text-6xl"
            style={{ animationDelay: "120ms" }}
          >
            An Evening,
            <br />
            <span className="italic text-gold-bright">Seated Just So</span>
          </h1>
          <div className="animate-hairline mx-auto mt-8 h-px w-40 bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
          <p
            className="animate-fade-up mx-auto mt-8 max-w-md text-sm leading-relaxed text-stone-400"
            style={{ animationDelay: "280ms" }}
          >
            Two tables. Twenty seats. One unhurried night of private dining.
            Choose your date, your hour, and the very chair you&rsquo;ll dine
            in.
          </p>
        </header>

        <section className="mt-16">
          {dates.length === 0 ? (
            <div
              className="animate-fade-up rounded-2xl border border-white/10 bg-white/[0.03] p-12 text-center"
              style={{ animationDelay: "400ms" }}
            >
              <p className="font-serif text-2xl italic text-stone-200">
                The next dates are being set.
              </p>
              <p className="mt-3 text-sm text-stone-500">
                No evenings are open for reservation just yet — please return
                soon.
              </p>
            </div>
          ) : (
            <>
              <p
                className="animate-fade-up mb-6 text-center text-[11px] font-semibold uppercase tracking-[0.35em] text-stone-500"
                style={{ animationDelay: "400ms" }}
              >
                Upcoming Evenings
              </p>
              <ul className="space-y-5">
                {dates.map((d, i) => (
                  <li
                    key={d.id}
                    className="animate-fade-up group rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-colors duration-500 hover:border-gold/50 hover:bg-white/[0.05]"
                    style={{ animationDelay: `${480 + i * 130}ms` }}
                  >
                    <h2 className="font-serif text-2xl text-stone-100">
                      {formatDateLong(d.date)}
                    </h2>
                    {d.notes && (
                      <p className="mt-1.5 text-sm italic text-gold/80">
                        {d.notes}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {d.slots.length === 0 ? (
                        <span className="text-sm text-stone-600">
                          Seatings to be announced.
                        </span>
                      ) : (
                        d.slots.map((s) => (
                          <Link
                            key={s.id}
                            href={`/book/${s.id}`}
                            className="rounded-full border border-gold/40 px-5 py-2 text-sm tracking-wide text-gold transition-all duration-300 hover:border-gold hover:bg-gold hover:text-ink hover:shadow-[0_0_24px_rgba(201,169,106,0.35)]"
                          >
                            {formatTime(s.time)}
                          </Link>
                        ))
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <footer className="mt-20 text-center text-[11px] uppercase tracking-[0.3em] text-stone-600">
          All times Philippine Time · Asia/Manila
        </footer>
      </main>
    </div>
  );
}
