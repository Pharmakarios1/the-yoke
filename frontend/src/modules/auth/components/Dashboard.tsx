
import { useAuth } from "../context/AuthContext"

interface DashboardProps {
  onOpenDailyWord: () => void
}

const goalLabels: Record<string, string> = {
  scripture_study: "Scripture Study",
  prayer_consistency: "Prayer Consistency",
  personal_discipline: "Personal Discipline",
  character_development: "Character Development",
  purpose_and_direction: "Purpose & Direction",
  spiritual_reflection: "Spiritual Reflection",
}

const upcomingFeatures = [
  {
    number: "01",
    title: "Daily Discipline",
    description:
      "Build consistency through intentional daily habits and practical commitments.",
    label: "Habit Tracker",
  },
  {
    number: "02",
    title: "Personal Reflection",
    description:
      "Create space to examine your thoughts, record lessons and reflect on your growth.",
    label: "Private Journal",
  },
  {
    number: "03",
    title: "Growth Challenges",
    description:
      "Take intentional steps through guided challenges designed to strengthen your character.",
    label: "Guided Growth",
  },
]

export default function Dashboard({
  onOpenDailyWord,
}: DashboardProps) {
  const { user, onboarding, logout } = useAuth()

  const firstName = user?.first_name || "there"
  const goals = onboarding?.growth_goals ?? []
  const commitment = onboarding?.daily_commitment_minutes ?? 10

  return (
    <main className="min-h-screen bg-[#F5F0E6] text-[#111C2E]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-72 shrink-0 flex-col border-r border-[#111C2E]/10 bg-[#111C2E] px-7 py-8 text-[#F5F0E6] md:flex">
          <div>
            <p className="text-2xl font-bold tracking-[0.18em]">
              THE YOKE
            </p>
            <p className="mt-2 text-xs tracking-[0.2em] text-[#B99A5B]">
              PURPOSEFUL GROWTH
            </p>
          </div>

          <div className="my-10 h-px bg-white/10" />

          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white/40">
            Workspace
          </p>

          <nav className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl bg-[#B99A5B]/15 px-4 py-3 text-sm font-semibold text-[#D8BD87]">
              <span>◈</span>
              Overview
            </div>

            <button
              type="button"
              onClick={onOpenDailyWord}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <span>✧</span>
              Daily Word
            </button>

            <div className="flex items-center gap-3 px-4 py-3 text-sm text-white/35">
              <span>◷</span>
              Daily Discipline
              <span className="ml-auto text-[9px] uppercase tracking-wider">
                Soon
              </span>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 text-sm text-white/35">
              <span>▤</span>
              Reflection
              <span className="ml-auto text-[9px] uppercase tracking-wider">
                Soon
              </span>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 text-sm text-white/35">
              <span>◇</span>
              Challenges
              <span className="ml-auto text-[9px] uppercase tracking-wider">
                Soon
              </span>
            </div>
          </nav>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B99A5B]">
              Our foundation
            </p>
            <p className="mt-3 text-sm leading-6 text-white/80">
              "It is good for a man that he bear the yoke in his youth."
            </p>
            <p className="mt-3 text-xs text-white/40">
              Lamentations 3:27 · KJV
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-6 rounded-xl border border-white/10 px-4 py-3 text-left text-sm text-white/65 transition hover:border-[#B99A5B] hover:text-[#D8BD87]"
          >
            Sign out →
          </button>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Top navigation */}
          <header className="flex items-center justify-between border-b border-[#111C2E]/10 px-5 py-5 sm:px-8 lg:px-12">
            <div className="md:hidden">
              <p className="text-lg font-bold tracking-[0.16em]">
                THE YOKE
              </p>
              <p className="text-[9px] tracking-[0.2em] text-[#B99A5B]">
                PURPOSEFUL GROWTH
              </p>
            </div>

            <div className="hidden md:block">
              <p className="text-sm text-[#111C2E]/50">
                Your personal growth space
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{firstName}</p>
                <p className="text-xs text-[#111C2E]/45">
                  Your growth journey
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111C2E] text-sm font-bold text-[#D8BD87]">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-[#111C2E]/55 hover:text-[#111C2E] md:hidden"
              >
                Sign out
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
            {/* Welcome */}
            <section className="mb-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#A17E3E]">
                YOUR JOURNEY CONTINUES
              </p>

              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Welcome back, {firstName}.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#111C2E]/60 sm:text-base">
                Growth is intentional. Every day is an opportunity
                to become more disciplined, more grounded in
                Scripture, and more purposeful in how you live.
              </p>
            </section>

            {/* Daily Word feature */}
            <section className="relative overflow-hidden rounded-3xl bg-[#111C2E] p-7 text-[#F5F0E6] sm:p-10 lg:p-12">
              <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-[#B99A5B]/20" />
              <div className="pointer-events-none absolute -right-5 -top-9 h-52 w-52 rounded-full border border-[#B99A5B]/20" />

              <div className="relative max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D8BD87]">
                  ✧ &nbsp; START WITH THE WORD
                </p>

                <h2 className="mt-6 text-3xl font-semibold leading-tight sm:text-4xl">
                  Make room for
                  <br />
                  the Word today.
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-7 text-white/60 sm:text-base">
                  Take time to read, reflect and apply biblical
                  truth to the way you live.
                </p>

                <button
                  type="button"
                  onClick={onOpenDailyWord}
                  className="mt-8 inline-flex items-center gap-4 rounded-xl bg-[#B99A5B] px-6 py-4 text-sm font-bold text-[#111C2E] transition hover:bg-[#D8BD87]"
                >
                  Read Daily Word
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              <p className="relative mt-10 border-t border-white/10 pt-5 text-xs tracking-widest text-white/40">
                SCRIPTURE BEFORE MOTIVATION.
              </p>
            </section>

            {/* Growth overview */}
            <section className="mt-12">
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A17E3E]">
                  YOUR FOUNDATION
                </p>
                <h2 className="mt-2 text-2xl font-semibold">
                  Your growth plan
                </h2>
              </div>

              <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
                <div className="rounded-2xl border border-[#111C2E]/10 bg-white/60 p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#111C2E]/45">
                    Daily commitment
                  </p>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="text-5xl font-semibold tracking-tight">
                      {commitment}
                    </span>
                    <span className="mb-1 text-sm text-[#111C2E]/50">
                      minutes / day
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-[#111C2E]/55">
                    A daily commitment to intentional spiritual
                    growth. Start small. Stay consistent.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#111C2E]/10 bg-white/60 p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#111C2E]/45">
                    Your selected growth areas
                  </p>

                  {goals.length > 0 ? (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {goals.map((goal) => (
                        <span
                          key={goal}
                          className="rounded-full border border-[#B99A5B]/40 bg-[#B99A5B]/10 px-4 py-2 text-xs font-medium text-[#111C2E]"
                        >
                          {goalLabels[goal] ?? goal}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 text-sm text-[#111C2E]/50">
                      Your growth preferences will appear here.
                    </p>
                  )}

                  <p className="mt-5 text-xs text-[#111C2E]/45">
                    Your journey is personal. Focus on the areas
                    you have chosen to develop.
                  </p>
                </div>
              </div>
            </section>

            {/* Platform features */}
            <section className="mt-12">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A17E3E]">
                    THE YOKE EXPERIENCE
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    Grow with intention.
                  </h2>
                </div>

                <p className="text-xs text-[#111C2E]/45">
                  More tools for your journey
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {upcomingFeatures.map((feature) => (
                  <article
                    key={feature.number}
                    className="rounded-2xl border border-[#111C2E]/10 bg-white/50 p-6 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#B99A5B]">
                        {feature.number}
                      </span>
                      <span className="rounded-full bg-[#111C2E]/5 px-3 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#111C2E]/45">
                        Coming soon
                      </span>
                    </div>

                    <h3 className="mt-8 text-xl font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 min-h-20 text-sm leading-6 text-[#111C2E]/55">
                      {feature.description}
                    </p>

                    <p className="mt-6 border-t border-[#111C2E]/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A17E3E]">
                      {feature.label}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Closing statement */}
            <footer className="mt-14 border-t border-[#111C2E]/10 py-8">
              <p className="text-center text-xs leading-6 text-[#111C2E]/45">
                Built on the conviction that growth is intentional.
                <br />
                THE YOKE · Lamentations 3:27 · KJV
              </p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  )
}
