
import { useAuth } from "../context/AuthContext"

interface DashboardProps {
  onOpenDailyWord: () => void
}

export default function Dashboard({
  onOpenDailyWord,
}: DashboardProps) {
  const { user, logout } = useAuth()

  return (
    <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5 py-12">
      <section className="w-full max-w-2xl rounded-2xl bg-yoke-navy px-8 py-16 text-center text-yoke-cream shadow-xl sm:px-16">
        <p className="mb-6 text-sm font-semibold uppercase tracking-[0.3em] text-yoke-gold">
          Lamentations 3:27
        </p>

        <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl">
          THE YOKE
        </h1>

        <div className="mx-auto mb-8 h-px w-20 bg-yoke-gold" />

        <h2 className="text-2xl font-semibold">
          Welcome, {user?.first_name}.
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-yoke-cream/70">
          Your journey of intentional growth continues here.
        </p>

        <div className="mt-10 rounded-xl border border-yoke-cream/15 p-5">
          <p className="text-xs uppercase tracking-widest text-yoke-gold">
            Signed in as
          </p>

          <p className="mt-2 text-sm">{user?.email}</p>
        </div>

        <button
          type="button"
          onClick={onOpenDailyWord}
          className="mt-10 w-full rounded-lg bg-yoke-gold px-6 py-4 text-sm font-bold text-yoke-navy transition hover:bg-yoke-gold/90"
        >
          Open Daily Word
        </button>

        <button
          type="button"
          onClick={logout}
          className="mt-4 rounded-lg border border-yoke-gold px-6 py-3 text-sm font-semibold text-yoke-gold transition hover:bg-yoke-gold hover:text-yoke-navy"
        >
          Sign out
        </button>
      </section>
    </main>
  )
}
