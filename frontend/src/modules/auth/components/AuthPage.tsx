
import { useState, type FormEvent } from "react"
import { useAuth } from "../context/AuthContext"

type AuthMode = "login" | "register"

export default function AuthPage() {
  const { login, register, isLoading } = useAuth()

  const [mode, setMode] = useState<AuthMode>("login")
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
        await register({
          first_name: firstName.trim(),
          last_name: lastName.trim() || undefined,
          email: email.trim(),
          password,
        })

        setMode("login")
        setPassword("")
        setSuccess("Your account has been created. You can now sign in.")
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

  return (
    <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5 py-12">
      <section className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-yoke-gold">
            Lamentations 3:27
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-yoke-navy">
            THE YOKE
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-yoke-navy/65">
            Building discipline. Growing in wisdom. Walking in purpose.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-xl sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-semibold text-yoke-navy">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>

            <p className="mt-2 text-sm text-yoke-navy/60">
              {mode === "login"
                ? "Continue your journey of intentional growth."
                : "Take your first step towards intentional growth."}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-lg bg-yoke-cream p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                mode === "login"
                  ? "bg-yoke-navy text-yoke-cream shadow"
                  : "text-yoke-navy/65 hover:text-yoke-navy"
              }`}
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                mode === "register"
                  ? "bg-yoke-navy text-yoke-cream shadow"
                  : "text-yoke-navy/65 hover:text-yoke-navy"
              }`}
            >
              Create account
            </button>
          </div>

          {success && (
            <p
              role="status"
              className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-800"
            >
              {success}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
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
                    className="mb-2 block text-sm font-medium text-yoke-navy"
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
                    className="w-full rounded-lg border border-yoke-navy/15 px-4 py-3 text-sm outline-none transition focus:border-yoke-gold focus:ring-2 focus:ring-yoke-gold/20"
                    placeholder="Your first name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-sm font-medium text-yoke-navy"
                  >
                    Last name <span className="font-normal text-yoke-navy/45">(optional)</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    maxLength={100}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="w-full rounded-lg border border-yoke-navy/15 px-4 py-3 text-sm outline-none transition focus:border-yoke-gold focus:ring-2 focus:ring-yoke-gold/20"
                    placeholder="Your last name"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-yoke-navy"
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
                className="w-full rounded-lg border border-yoke-navy/15 px-4 py-3 text-sm outline-none transition focus:border-yoke-gold focus:ring-2 focus:ring-yoke-gold/20"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-yoke-navy"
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
                className="w-full rounded-lg border border-yoke-navy/15 px-4 py-3 text-sm outline-none transition focus:border-yoke-gold focus:ring-2 focus:ring-yoke-gold/20"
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
              disabled={submitting || isLoading}
              className="w-full rounded-lg bg-yoke-navy px-4 py-3 font-semibold text-yoke-cream transition hover:bg-yoke-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting || isLoading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-7 text-center text-xs leading-relaxed text-yoke-navy/50">
          It is good for a man that he bear the yoke in his youth.
          <span className="mt-2 block text-yoke-gold">Lamentations 3:27 (KJV)</span>
        </p>
      </section>
    </main>
  )
}
