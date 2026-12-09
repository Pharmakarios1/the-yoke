
import { useEffect, useState } from "react"

interface ApplicationInfo {
  application: string
  version: string
  message: string
}

function App() {
  const [applicationInfo, setApplicationInfo] =
    useState<ApplicationInfo | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchApplicationInfo() {
      try {
        const response = await fetch("/api/v1", {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error("Unable to retrieve application information.")
        }

        const data: ApplicationInfo = await response.json()

        setApplicationInfo(data)
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchApplicationInfo()

    return () => controller.abort()
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-6 py-12">
      <section className="w-full max-w-2xl rounded-2xl bg-yoke-navy px-8 py-16 text-center text-yoke-cream shadow-xl sm:px-16">
        <p className="mb-6 text-sm font-semibold uppercase tracking-[0.3em] text-yoke-gold">
          Lamentations 3:27
        </p>

        <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-7xl">
          THE YOKE
        </h1>

        <p className="mx-auto mb-8 max-w-lg text-lg leading-relaxed text-yoke-cream/80">
          It is good for a man that he bear the yoke in his youth.
        </p>

        <div className="mx-auto mb-8 h-px w-20 bg-yoke-gold" />

        <p className="text-sm leading-relaxed text-yoke-cream/70">
          Building discipline. Growing in wisdom. Walking in purpose.
        </p>

        <div className="mt-10 border-t border-yoke-cream/20 pt-8">
          {loading && (
            <p className="text-sm text-yoke-cream/70">
              Connecting to THE YOKE...
            </p>
          )}

          {error && (
            <p className="text-sm text-red-300" role="alert">
              {error}
            </p>
          )}

          {applicationInfo && (
            <div>
              <p className="text-base font-medium text-yoke-gold">
                {applicationInfo.message}
              </p>

              <p className="mt-3 text-xs text-yoke-cream/50">
                {applicationInfo.application} · Version{" "}
                {applicationInfo.version}
              </p>
            </div>
          )}
        </div>

        <p className="mt-10 text-xs font-medium uppercase tracking-widest text-yoke-gold">
          A journey of intentional growth
        </p>
      </section>
    </main>
  )
}

export default App
