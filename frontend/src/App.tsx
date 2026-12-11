
import { useState } from "react"

import { useAuth } from "./modules/auth/context/AuthContext"
import AuthPage from "./modules/auth/components/AuthPage"
import Dashboard from "./modules/auth/components/Dashboard"
import OnboardingPage from "./modules/onboarding/components/OnboardingPage"
import DailyWordPage from "./modules/devotionals/components/DailyWordPage"
import DevotionalDetailPage from "./modules/devotionals/components/DevotionalDetailPage"

type AppView = "dashboard" | "daily-word"

function App() {
  const { isAuthenticated, onboarding, isLoading } = useAuth()

  const [currentView, setCurrentView] =
    useState<AppView>("dashboard")

  const [selectedDevotionalSlug, setSelectedDevotionalSlug] =
    useState<string | null>(null)

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-yoke-cream px-5">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-yoke-navy">
            THE YOKE
          </h1>
          <p className="mt-3 text-sm text-yoke-navy/60">
            Preparing your journey...
          </p>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <AuthPage />
  }

  if (!onboarding) {
    return <OnboardingPage />
  }

  if (selectedDevotionalSlug) {
    return (
      <DevotionalDetailPage
        slug={selectedDevotionalSlug}
        onBack={() => setSelectedDevotionalSlug(null)}
      />
    )
  }

  if (currentView === "daily-word") {
    return (
      <DailyWordPage
        onOpenDevotional={setSelectedDevotionalSlug}
      />
    )
  }

  return (
    <Dashboard
      onOpenDailyWord={() => setCurrentView("daily-word")}
    />
  )
}

export default App
