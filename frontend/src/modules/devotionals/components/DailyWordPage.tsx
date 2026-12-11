
import { useEffect, useState } from "react"

import { getPublishedDevotionals } from "../api"

import type { PublishedDevotional } from "../types"

interface DailyWordPageProps {
  onOpenDevotional: (slug: string) => void
}

export default function DailyWordPage({
  onOpenDevotional,
}: DailyWordPageProps) {
  const [devotionals, setDevotionals] = useState<
    PublishedDevotional[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isActive = true

    async function loadDevotionals() {
      try {
        setIsLoading(true)
        setError(null)

        const data = await getPublishedDevotionals()

        if (isActive) {
          const sortedDevotionals = [...data].sort(
            (first, second) =>
              new Date(second.published_at).getTime() -
              new Date(first.published_at).getTime()
          )

          setDevotionals(sortedDevotionals)
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load today's Word."
          )
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadDevotionals()

    return () => {
      isActive = false
    }
  }, [])

  const latestDevotional = devotionals[0]

  const primaryScripture =
    latestDevotional?.scriptures.find(
      (scripture) => scripture.is_primary
    )

  const supportingScriptures =
    latestDevotional?.scriptures.filter(
      (scripture) => !scripture.is_primary
    ) ?? []

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-yoke-navy/20 border-t-yoke-gold" />

          <p className="mt-4 text-sm text-yoke-navy/60">
            Preparing today's Word...
          </p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-yoke-navy">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-yoke-navy px-6 py-3 text-sm font-semibold text-yoke-cream transition hover:bg-yoke-navy/90"
          >
            Try again
          </button>
        </section>
      </main>
    )
  }

  if (!latestDevotional) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <section className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-yoke-gold">
            THE YOKE
          </p>

          <h1 className="mt-5 text-3xl font-bold text-yoke-navy">
            Your Daily Word
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-yoke-navy/60">
            There are no published devotionals available right now.
            Check back soon as we prepare the next word for your
            journey.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-yoke-cream px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex flex-col gap-4 border-b border-yoke-navy/10 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-yoke-gold">
              THE YOKE
            </p>

            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-yoke-navy/50">
              Growing in discipline. Walking in purpose.
            </p>
          </div>

          <p className="text-sm font-medium text-yoke-navy/60">
            Daily Word
          </p>
        </header>

        <section className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-yoke-gold">
            YOUR TIME IN THE WORD
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight text-yoke-navy sm:text-5xl">
            Today's Word
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-yoke-navy/60">
            Take a moment to reflect on Scripture, grow in
            understanding, and put God's Word into practice.
          </p>
        </section>

        <article className="overflow-hidden rounded-2xl bg-yoke-navy shadow-xl">
          <div className="px-6 py-10 text-yoke-cream sm:px-12 sm:py-14">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-yoke-gold">
              FEATURED DEVOTIONAL
            </p>

            <h2 className="mt-5 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
              {latestDevotional.title}
            </h2>

            {primaryScripture && (
              <div className="mt-10 border-l-2 border-yoke-gold pl-5 sm:pl-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-yoke-gold">
                  {primaryScripture.reference}
                </p>

                <blockquote className="mt-4 text-xl leading-relaxed sm:text-2xl">
                  "{primaryScripture.scripture_text}"
                </blockquote>

                <p className="mt-4 text-xs font-medium uppercase tracking-widest text-yoke-cream/50">
                  {primaryScripture.translation}
                </p>
              </div>
            )}

            {supportingScriptures.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-yoke-gold">
                  Supporting Scriptures
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {supportingScriptures.map((scripture) => (
                    <span
                      key={scripture.id}
                      className="rounded-full border border-yoke-cream/20 px-4 py-2 text-xs text-yoke-cream/80"
                    >
                      {scripture.reference}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white px-6 py-10 sm:px-12 sm:py-12">
            <section>
              <h3 className="text-xl font-bold text-yoke-navy">
                Reflection
              </h3>

              <div className="mt-5 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
                {latestDevotional.reflection}
              </div>
            </section>

            <div className="my-10 h-px bg-yoke-navy/10" />

            <section>
              <h3 className="text-xl font-bold text-yoke-navy">
                Put the Word into Practice
              </h3>

              <div className="mt-5 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
                {latestDevotional.practical_application}
              </div>
            </section>

            <div className="my-10 h-px bg-yoke-navy/10" />

            <section className="rounded-xl bg-yoke-cream p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-yoke-gold">
                A MOMENT OF PRAYER
              </p>

              <h3 className="mt-3 text-xl font-bold text-yoke-navy">
                Let us pray
              </h3>

              <p className="mt-4 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
                {latestDevotional.prayer}
              </p>
            </section>

            <button
              type="button"
              onClick={() =>
                onOpenDevotional(latestDevotional.slug)
              }
              className="mt-10 w-full rounded-lg bg-yoke-navy px-6 py-4 text-sm font-semibold text-yoke-cream transition hover:bg-yoke-navy/90 sm:w-auto"
            >
              Read full devotional
            </button>
          </div>
        </article>

        <footer className="mt-12 border-t border-yoke-navy/10 pt-6 text-center">
          <p className="text-xs leading-relaxed text-yoke-navy/50">
            "It is good for a man that he bear the yoke in his youth."
          </p>

          <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-yoke-gold">
            Lamentations 3:27 KJV
          </p>
        </footer>
      </div>
    </main>
  )
}
