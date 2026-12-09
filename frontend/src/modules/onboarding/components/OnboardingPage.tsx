
import { useState, type FormEvent } from "react"
import { useAuth } from "../../auth/context/AuthContext"
import type { GrowthGoal } from "../types"

const growthGoalOptions: {
  value: GrowthGoal
  label: string
  description: string
}[] = [
  {
    value: "scripture_study",
    label: "Scripture study",
    description: "Build a consistent habit of studying God's Word.",
  },
  {
    value: "prayer_consistency",
    label: "Prayer consistency",
    description: "Develop a more intentional prayer life.",
  },
  {
    value: "personal_discipline",
    label: "Personal discipline",
    description: "Become more consistent in your daily habits.",
  },
  {
    value: "character_development",
    label: "Character development",
    description: "Grow in godly character and integrity.",
  },
  {
    value: "purpose_and_direction",
    label: "Purpose and direction",
    description: "Seek clarity and direction for your life.",
  },
  {
    value: "spiritual_reflection",
    label: "Spiritual reflection",
    description: "Make time to reflect on your walk with God.",
  },
]

const commitmentOptions = [5, 10, 15, 20] as const

export default function OnboardingPage() {
  const { completeOnboarding, isLoading } = useAuth()

  const [selectedGoals, setSelectedGoals] = useState<GrowthGoal[]>([])
  const [commitment, setCommitment] = useState<5 | 10 | 15 | 20>(10)
  const [error, setError] = useState<string | null>(null)

  function toggleGoal(goal: GrowthGoal) {
    setSelectedGoals((currentGoals) =>
      currentGoals.includes(goal)
        ? currentGoals.filter((item) => item !== goal)
        : [...currentGoals, goal]
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (selectedGoals.length === 0) {
      setError("Please select at least one growth goal.")
      return
    }

    try {
      await completeOnboarding({
        growth_goals: selectedGoals,
        daily_commitment_minutes: commitment,
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your preferences. Please try again."
      )
    }
  }

  return (
    <main className="min-h-screen bg-yoke-cream px-5 py-12">
      <section className="mx-auto w-full max-w-2xl">
        <header className="mb-8 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-yoke-gold">
            Lamentations 3:27
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-yoke-navy">
            THE YOKE
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-yoke-navy/65">
            Growth begins with intentional choices.
          </p>
        </header>

        <div className="rounded-2xl bg-white p-6 shadow-xl sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-yoke-gold">
              Your first step
            </p>

            <h2 className="text-2xl font-semibold text-yoke-navy">
              What would you like to grow in?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-yoke-navy/60">
              Choose the areas you want to be intentional about.
              You can select more than one.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <fieldset>
              <legend className="mb-4 text-sm font-semibold text-yoke-navy">
                My growth goals
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                {growthGoalOptions.map((goal) => {
                  const isSelected = selectedGoals.includes(goal.value)

                  return (
                    <label
                      key={goal.value}
                      className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${
                        isSelected
                          ? "border-yoke-gold bg-yoke-cream"
                          : "border-yoke-navy/10 hover:border-yoke-gold/60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleGoal(goal.value)}
                        className="mt-1 size-4 shrink-0 accent-yoke-navy"
                      />

                      <span>
                        <span className="block text-sm font-semibold text-yoke-navy">
                          {goal.label}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-yoke-navy/60">
                          {goal.description}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>

              <p className="mt-3 text-xs text-yoke-navy/50">
                {selectedGoals.length} goal
                {selectedGoals.length === 1 ? "" : "s"} selected
              </p>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-yoke-navy">
                Daily commitment
              </legend>

              <p className="mb-4 text-xs leading-relaxed text-yoke-navy/60">
                How much time can you intentionally set aside each day?
              </p>

              <div className="grid grid-cols-4 gap-2">
                {commitmentOptions.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    aria-pressed={commitment === minutes}
                    onClick={() => setCommitment(minutes)}
                    className={`rounded-lg border px-2 py-4 text-center transition ${
                      commitment === minutes
                        ? "border-yoke-navy bg-yoke-navy text-yoke-cream"
                        : "border-yoke-navy/15 text-yoke-navy hover:border-yoke-gold"
                    }`}
                  >
                    <span className="block text-xl font-semibold">
                      {minutes}
                    </span>
                    <span className="text-xs opacity-75">minutes</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="border-t border-yoke-navy/10 pt-6">
              <p className="mb-5 text-xs leading-relaxed text-yoke-navy/55">
                Start with a commitment you can sustain. This is about
                consistency and growth, not comparison.
              </p>

              <button
                type="submit"
                disabled={isLoading || selectedGoals.length === 0}
                className="w-full rounded-lg bg-yoke-navy px-4 py-3 font-semibold text-yoke-cream transition hover:bg-yoke-navy/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Saving your preferences..." : "Continue"}
              </button>
            </div>
          </form>
        </div>

        <p className="mt-7 text-center text-xs leading-relaxed text-yoke-navy/50">
          It is good for a man that he bear the yoke in his youth.
          <span className="mt-2 block text-yoke-gold">
            Lamentations 3:27 (KJV)
          </span>
        </p>
      </section>
    </main>
  )
}
