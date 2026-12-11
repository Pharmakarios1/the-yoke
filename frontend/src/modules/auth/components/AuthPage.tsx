
import { useState, type FormEvent } from "react"
import { useAuth } from "../context/AuthContext"

type AuthMode = "login" | "register"

interface AuthPageProps {
  initialMode: AuthMode
  onBackToLanding: () => void
}

export default function AuthPage({
  initialMode,
  onBackToLanding,
}: AuthPageProps) {
  const { login, register, isLoading } = useAuth()

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError(null)
    setSuccess(null)
    setSubmitting(true)

    try {
      if (mode === "register") {
        const credentials = {
          email: email.trim(),
          password,
        }

        await register({
          first_name: firstName.trim(),
          last_name: lastName.trim() || undefined,
          ...credentials,
        })

        // Registration succeeded. Authenticate the new account.
        await login(credentials)
      } else {
        await login({
          email: email.trim(),
          password,
        })
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError(null)
    setSuccess(null)
    setPassword("")
  }

  const isBusy = submitting || isLoading

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-yoke-cream px-5 py-12">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full border border-yoke-gold/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 h-[30rem] w-[30rem] rounded-full border border-yoke-gold/20"
      />

      <section className="relative z-10 w-full max-w-md">
        {/* Back navigation */}
        <button
          type="button"
          onClick={onBackToLanding}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-yoke-navy/60 transition hover:text-yoke-gold"
        >
          <span aria-hidden="true">←</span>
          Back to THE YOKE
        </button>

        {/* Brand */}
        <div className="mb-9 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-yoke-gold">
            Lamentations 3:27
          </p>

          <h1 className="text-4xl font-bold tracking-[0.12em] text-yoke-navy">
            THE YOKE<span className="text-yoke-gold">.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xs text-sm leading-7 text-yoke-navy/60">
            Building discipline. Growing in wisdom. Walking in purpose.
          </p>
        </div>

        {/* Authentication card */}
        <div className="rounded-3xl border border-yoke-navy/5 bg-white p-7 shadow-[0_20px_60px_rgba(17,28,46,0.08)] sm:p-9">
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-yoke-gold">
              {mode === "login" ? "Welcome back" : "Your journey starts here"}
            </p>

            <h2 className="text-2xl font-semibold tracking-tight text-yoke-navy">
              {mode === "login" ? "Sign in to continue" : "Create your account"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-yoke-navy/55">
              {mode === "login"
                ? "Continue your journey of intentional growth."
                : "Take your first step towards a life of intentional growth."}
            </p>
          </div>

          {/* Authentication mode selector */}
          <div className="mb-7 grid grid-cols-2 rounded-xl bg-yoke-cream p-1.5">
            <button
              type="button"
              onClick={() => switchMode("login")}
              aria-pressed={mode === "login"}
              className={`rounded-lg px-3 py-3 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-yoke-navy text-yoke-cream shadow-sm"
                  : "text-yoke-navy/60 hover:text-yoke-navy"
              }`}
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              aria-pressed={mode === "register"}
              className={`rounded-lg px-3 py-3 text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-yoke-navy text-yoke-cream shadow-sm"
                  : "text-yoke-navy/60 hover:text-yoke-navy"
              }`}
            >
              Create account
            </button>
          </div>

          {success && (
            <p
              role="status"
              className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-800"
            >
              {success}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <>
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-sm font-semibold text-yoke-navy"
                  >
                    First name
                  </label>

                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    className="w-full rounded-xl border border-yoke-navy/15 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-yoke-navy/30 focus:border-yoke-gold focus:ring-4 focus:ring-yoke-gold/10"
                    placeholder="Your first name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-sm font-semibold text-yoke-navy"
                  >
                    Last name{" "}
                    <span className="font-normal text-yoke-navy/45">
                      (optional)
                    </span>
                  </label>

                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    maxLength={100}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="w-full rounded-xl border border-yoke-navy/15 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-yoke-navy/30 focus:border-yoke-gold focus:ring-4 focus:ring-yoke-gold/10"
                    placeholder="Your last name"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-yoke-navy"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-xl border border-yoke-navy/15 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-yoke-navy/30 focus:border-yoke-gold focus:ring-4 focus:ring-yoke-gold/10"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-yoke-navy"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                minLength={mode === "register" ? 8 : undefined}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-yoke-navy/15 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-yoke-navy/30 focus:border-yoke-gold focus:ring-4 focus:ring-yoke-gold/10"
                placeholder="Enter your password"
              />

              {mode === "register" && (
                <p className="mt-2 text-xs text-yoke-navy/50">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="mt-3 w-full rounded-xl bg-yoke-navy px-4 py-4 text-sm font-bold text-yoke-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-yoke-navy/90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isBusy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in to your account"
                  : "Create your account"}
            </button>
          </form>

          <p className="mt-7 text-center text-xs leading-6 text-yoke-navy/45">
            By continuing, you are taking an intentional step towards
            purposeful growth.
          </p>
        </div>

        {/* Scripture footer */}
        <p className="mx-auto mt-8 max-w-sm text-center text-xs leading-6 text-yoke-navy/50">
          &ldquo;It is good for a man that he bear the yoke in his youth.&rdquo;
          <span className="mt-2 block font-semibold tracking-wider text-yoke-gold">
            LAMENTATIONS 3:27 · KJV
          </span>
        </p>
      </section>
    </main>
  )
}
