
import { useState } from "react"
import missionVisual from "../../../assets/mission-visual.png"



interface LandingPageProps {
  onSignIn: () => void
  onGetStarted: () => void
}

const features = [
  {
    number: "01",
    title: "Daily Word",
    description:
      "Ground your day in Scripture through thoughtful devotionals, reflection and prayer.",
  },
  {
    number: "02",
    title: "Daily Discipline",
    description:
      "Build meaningful routines through small, intentional actions and consistent practice.",
  },
  {
    number: "03",
    title: "Personal Reflection",
    description:
      "Make room to examine your thoughts, record lessons and reflect on your journey.",
  },
  {
    number: "04",
    title: "Growth Challenges",
    description:
      "Take purposeful steps towards developing godly character and lasting discipline.",
  },
]

const principles = [
  "Scripture before motivation.",
  "Discipline without condemnation.",
  "Growth without unhealthy competition.",
  "Progress without pretending to be perfect.",
]

export default function LandingPage({
  onSignIn,
  onGetStarted,
}: LandingPageProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function closeMenu() {
    setIsMenuOpen(false)
  }

  function handleSignIn() {
    closeMenu()
    onSignIn()
  }

  function handleGetStarted() {
    closeMenu()
    onGetStarted()
  }

  return (
    <main className="min-h-screen overflow-hidden bg-yoke-cream text-yoke-navy">
      {/* Navigation */}
      <header className="absolute inset-x-0 top-0 z-30">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-6 lg:px-10"
        >
          {/* Brand */}
          <a
            href="#home"
            onClick={closeMenu}
            className="text-xl font-bold tracking-[0.16em] text-yoke-cream"
          >
            THE YOKE<span className="text-yoke-gold">.</span>
          </a>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-9 text-sm font-medium text-yoke-cream/75 md:flex">
            <a
              href="#mission"
              className="transition hover:text-yoke-gold"
            >
              Our mission
            </a>
            <a
              href="#features"
              className="transition hover:text-yoke-gold"
            >
              What we offer
            </a>
            <a
              href="#principles"
              className="transition hover:text-yoke-gold"
            >
              Our principles
            </a>
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-full px-4 py-2 text-sm font-semibold text-yoke-cream transition hover:text-yoke-gold"
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={onGetStarted}
              className="rounded-full bg-yoke-gold px-5 py-2.5 text-sm font-semibold text-yoke-navy transition hover:bg-yoke-gold/85"
            >
              Get started
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label={
              isMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-lg border border-yoke-cream/20 text-yoke-cream transition hover:border-yoke-gold md:hidden"
          >
            <span
              className={`h-0.5 w-5 bg-current transition-transform ${
                isMenuOpen ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 bg-current transition-opacity ${
                isMenuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-0.5 w-5 bg-current transition-transform ${
                isMenuOpen ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </button>
        </nav>

        {/* Mobile navigation panel */}
        {isMenuOpen && (
          <div
            id="mobile-navigation"
            className="mx-4 mt-1 rounded-2xl border border-yoke-cream/10 bg-yoke-navy p-5 shadow-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              <a
                href="#mission"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-yoke-cream/80 transition hover:bg-white/5 hover:text-yoke-gold"
              >
                Our mission
              </a>

              <a
                href="#features"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-yoke-cream/80 transition hover:bg-white/5 hover:text-yoke-gold"
              >
                What we offer
              </a>

              <a
                href="#principles"
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm text-yoke-cream/80 transition hover:bg-white/5 hover:text-yoke-gold"
              >
                Our principles
              </a>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-yoke-cream/10 pt-4">
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="rounded-full border border-yoke-cream/20 px-4 py-3 text-sm font-semibold text-yoke-cream transition hover:border-yoke-gold"
                >
                  Sign in
                </button>

                <button
                  type="button"
                  onClick={handleGetStarted}
                  className="rounded-full bg-yoke-gold px-4 py-3 text-sm font-semibold text-yoke-navy transition hover:bg-yoke-gold/85"
                >
                  Get started
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative isolate flex min-h-[720px] items-center bg-yoke-navy px-5 pb-24 pt-36 sm:px-6 lg:min-h-[790px] lg:px-10"
      >
        <div
          aria-hidden="true"
          className="absolute -right-40 top-24 h-[520px] w-[520px] rounded-full border border-yoke-gold/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 top-44 h-[360px] w-[360px] rounded-full border border-yoke-gold/15"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-yoke-gold/40 to-transparent"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="max-w-3xl">
            <p className="mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-yoke-gold">
              <span className="h-px w-9 bg-yoke-gold" />
              A journey of intentional growth
            </p>

            <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight text-yoke-cream sm:text-6xl lg:text-7xl">
              Grow with
              <span className="block font-serif italic font-normal text-yoke-gold">
                purpose.
              </span>
              Live with discipline.
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-yoke-cream/65 sm:text-lg">
              Build a life shaped by God&apos;s Word, strengthened through
              discipline and directed by purpose. One intentional day at a
              time.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onGetStarted}
                className="rounded-full bg-yoke-gold px-7 py-4 text-sm font-bold text-yoke-navy transition hover:-translate-y-0.5 hover:bg-yoke-cream"
              >
                Begin your journey{" "}
                <span aria-hidden="true">→</span>
              </button>

              <a
                href="#mission"
                className="rounded-full border border-yoke-cream/25 px-7 py-4 text-center text-sm font-semibold text-yoke-cream transition hover:border-yoke-gold hover:text-yoke-gold"
              >
                Discover our vision
              </a>
            </div>
          </div>

          {/* Foundation scripture */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-3 rounded-[2rem] border border-yoke-gold/20 sm:-inset-5" />

            <div className="relative rounded-[1.7rem] border border-yoke-gold/20 bg-white/[0.04] p-7 shadow-2xl backdrop-blur-sm sm:p-11">
              <span className="text-xs font-semibold uppercase tracking-[0.28em] text-yoke-gold">
                Our foundation
              </span>

              <div className="my-9 h-px w-14 bg-yoke-gold" />

              <blockquote className="font-serif text-3xl leading-relaxed text-yoke-cream sm:text-4xl">
                &ldquo;It is good for a man that he bear the yoke in his
                youth.&rdquo;
              </blockquote>

              <p className="mt-8 text-sm font-semibold tracking-[0.16em] text-yoke-gold">
                LAMENTATIONS 3:27 · KJV
              </p>

              <p className="mt-10 border-t border-yoke-cream/10 pt-6 text-sm leading-7 text-yoke-cream/55">
                A foundation for a life of faith, intentional discipline and
                purposeful growth.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section
        id="mission"
        className="px-5 py-20 sm:px-6 sm:py-28 lg:px-10"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-yoke-gold">
              Why THE YOKE exists
            </p>

            <h2 className="mt-6 max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              More than motivation. A life of intentional growth.
            </h2>

            <p className="mt-7 text-lg leading-9 text-yoke-navy/70">
              Growth does not happen by accident. It takes a willing heart,
              a commitment to God&apos;s Word and the discipline to keep
              showing up.
            </p>

            <p className="mt-5 leading-8 text-yoke-navy/60">
              THE YOKE is a space designed to help young people translate
              biblical truth into everyday habits, thoughtful reflection and
              purposeful living. Not through pressure or comparison, but
              through steady, intentional growth.
            </p>

            <div className="mt-8 flex items-center gap-4">
              <span className="h-px w-12 bg-yoke-gold" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-yoke-navy/55">
                Faith. Discipline. Purpose.
              </p>
            </div>
          </div>

          {/* Mission image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-3 rounded-[2rem] border border-yoke-gold/30" />

            <img
              src={missionVisual}
              alt="A young man studying the Bible at sunset and a peaceful devotional study space"
              className="relative aspect-[3/2] w-full rounded-[1.7rem] object-cover shadow-xl"
              loading="lazy"
            />

            <div className="absolute -bottom-5 left-5 rounded-xl bg-yoke-navy px-5 py-4 text-yoke-cream shadow-lg sm:left-8">
              <p className="text-xs uppercase tracking-[0.2em] text-yoke-gold">
                Our foundation
              </p>
              <p className="mt-1 font-serif text-lg">
                Lamentations 3:27
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="bg-white px-5 py-20 sm:px-6 sm:py-28 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-yoke-gold">
              Your growth journey
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Practical tools for purposeful living.
            </h2>

            <p className="mt-6 leading-8 text-yoke-navy/60">
              Turn what you learn into how you live. Build a consistent
              rhythm of spiritual growth through intentional practices.
            </p>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-yoke-navy/10 bg-yoke-navy/10 sm:mt-16 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="bg-white p-7 transition hover:bg-yoke-cream/60 sm:p-10"
              >
                <span className="text-sm font-semibold tracking-widest text-yoke-gold">
                  {feature.number}
                </span>

                <h3 className="mt-8 text-2xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-4 max-w-md leading-7 text-yoke-navy/60">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section
        id="principles"
        className="bg-yoke-navy px-5 py-20 text-yoke-cream sm:px-6 sm:py-28 lg:px-10"
      >
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-yoke-gold">
              What guides us
            </p>

            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Growth with the right foundation.
            </h2>

            <p className="mt-6 max-w-lg leading-8 text-yoke-cream/60">
              We believe spiritual maturity is not a competition. It is a
              lifelong journey of learning, obedience, grace and becoming.
            </p>
          </div>

          <ul className="space-y-0">
            {principles.map((principle, index) => (
              <li
                key={principle}
                className="flex items-center gap-5 border-b border-yoke-cream/15 py-6"
              >
                <span className="text-sm text-yoke-gold">
                  0{index + 1}
                </span>

                <span className="text-base font-medium sm:text-xl">
                  {principle}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-5 py-20 text-center sm:px-6 sm:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-yoke-gold">
          The journey begins with a decision
        </p>

        <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Start building a life of faith, discipline and purpose.
        </h2>

        <p className="mx-auto mt-6 max-w-xl leading-8 text-yoke-navy/60">
          You do not have to have everything figured out. Start with one
          intentional step.
        </p>

        <button
          type="button"
          onClick={onGetStarted}
          className="mt-9 rounded-full bg-yoke-navy px-8 py-4 text-sm font-bold text-yoke-cream transition hover:-translate-y-0.5 hover:bg-yoke-gold hover:text-yoke-navy"
        >
          Begin your journey <span aria-hidden="true">→</span>
        </button>
      </section>

      {/* Footer */}
      <footer className="bg-yoke-navy px-5 py-10 text-yoke-cream sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold tracking-[0.16em]">
              THE YOKE<span className="text-yoke-gold">.</span>
            </p>

            <p className="mt-2 text-xs text-yoke-cream/50">
              Building according to God&apos;s Word.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-yoke-cream/65">
            <a
              href="#mission"
              className="transition hover:text-yoke-gold"
            >
              Our mission
            </a>

            <a
              href="#features"
              className="transition hover:text-yoke-gold"
            >
              Features
            </a>

            <button
              type="button"
              onClick={onSignIn}
              className="transition hover:text-yoke-gold"
            >
              Sign in
            </button>
          </div>

          <p className="text-xs text-yoke-cream/40">
            © {new Date().getFullYear()} THE YOKE. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  )
}
