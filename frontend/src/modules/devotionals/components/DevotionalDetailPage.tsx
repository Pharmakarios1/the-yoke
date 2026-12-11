
import { useEffect, useState } from "react"

import { getPublishedDevotional } from "../api"

import type { PublishedDevotional } from "../types"

interface DevotionalDetailPageProps {
  slug: string
  onBack: () => void
}

export default function DevotionalDetailPage({
  slug,
  onBack,
}: DevotionalDetailPageProps) {
  const [devotional, setDevotional] =
    useState<PublishedDevotional | null>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isActive = true

    async function loadDevotional() {
      try {
        setIsLoading(true)
        setError(null)
        setDevotional(null)

        const data = await getPublishedDevotional(slug)

        if (isActive) {
          setDevotional(data)
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load this devotional."
          )
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadDevotional()

    return () => {
      isActive = false
    }
  }, [slug])

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-yoke-navy/20 border-t-yoke-gold" />

          <p className="mt-4 text-sm text-yoke-navy/60">
            Opening devotional...
          </p>
        </div>
      </main>
    )
  }

  if (error || !devotional) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-yoke-navy">
            Devotional unavailable
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-yoke-navy/60">
            {error ?? "We could not find this devotional."}
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-6 rounded-lg bg-yoke-navy px-6 py-3 text-sm font-semibold text-yoke-cream transition hover:bg-yoke-navy/90"
          >
            Back to Daily Word
          </button>
        </section>
      </main>
    )
  }

  const scriptures = [...devotional.scriptures].sort(
    (first, second) => first.display_order - second.display_order
  )

  return (
    <main className="min-h-screen bg-yoke-cream px-5 py-10 sm:px-8 lg:px-12">
      <article className="mx-auto max-w-4xl">
        <header className="mb-10 flex items-center justify-between border-b border-yoke-navy/10 pb-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-yoke-gold">
              THE YOKE
            </p>

            <p className="mt-2 text-xs uppercase tracking-widest text-yoke-navy/50">
              Daily Word
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-yoke-navy/20 px-4 py-2 text-sm font-semibold text-yoke-navy transition hover:bg-yoke-navy hover:text-yoke-cream"
          >
            Back
          </button>
        </header>

        <section className="rounded-2xl bg-yoke-navy px-6 py-10 text-yoke-cream shadow-xl sm:px-12 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-yoke-gold">
            DEVOTIONAL
          </p>

          <h1 className="mt-5 text-3xl font-bold leading-tight sm:text-5xl">
            {devotional.title}
          </h1>

          <p className="mt-5 text-sm text-yoke-cream/50">
            Published{" "}
            {new Date(devotional.published_at).toLocaleDateString(
              undefined,
              {
                year: "numeric",
                month: "long",
                day: "numeric",
              }
            )}
          </p>
        </section>

        <section className="mt-8 space-y-5">
          {scriptures.map((scripture) => (
            <div
              key={scripture.id}
              className={`rounded-xl p-6 sm:p-8 ${
                scripture.is_primary
                  ? "bg-white shadow-sm"
                  : "border border-yoke-navy/10 bg-yoke-cream"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-yoke-gold">
                {scripture.is_primary
                  ? "Primary Scripture"
                  : "Supporting Scripture"}
              </p>

              <h2 className="mt-3 text-lg font-bold text-yoke-navy">
                {scripture.reference}
              </h2>

              <blockquote className="mt-4 text-base leading-8 text-yoke-navy/75">
                {scripture.scripture_text}
              </blockquote>

              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-yoke-navy/40">
                {scripture.translation}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-2xl bg-white px-6 py-10 shadow-sm sm:px-10">
          <h2 className="text-2xl font-bold text-yoke-navy">
            Reflection
          </h2>

          <p className="mt-6 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
            {devotional.reflection}
          </p>

          <div className="my-10 h-px bg-yoke-navy/10" />

          <h2 className="text-2xl font-bold text-yoke-navy">
            Put the Word into Practice
          </h2>

          <p className="mt-6 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
            {devotional.practical_application}
          </p>

          <div className="my-10 h-px bg-yoke-navy/10" />

          <section className="rounded-xl bg-yoke-cream p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-yoke-gold">
              A MOMENT OF PRAYER
            </p>

            <h2 className="mt-3 text-2xl font-bold text-yoke-navy">
              Let us pray
            </h2>

            <p className="mt-5 whitespace-pre-line text-base leading-8 text-yoke-navy/75">
              {devotional.prayer}
            </p>
          </section>
        </section>

        <footer className="py-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-yoke-gold">
            Lamentations 3:27
          </p>

          <p className="mt-2 text-xs text-yoke-navy/50">
            Growing in discipline. Walking in purpose.
          </p>
        </footer>
      </article>
    </main>
  )
}
