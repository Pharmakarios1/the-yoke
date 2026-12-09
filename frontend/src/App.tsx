
import { useAuth } from "./modules/auth/context/AuthContext"
import AuthPage from "./modules/auth/components/AuthPage"
import Dashboard from "./modules/auth/components/Dashboard"
import OnboardingPage from "./modules/onboarding/components/OnboardingPage"

function App() {
  const { isAuthenticated, onboarding, isLoading } = useAuth()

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

  return <Dashboard />
}

export default App
