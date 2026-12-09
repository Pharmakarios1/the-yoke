
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react"

import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../api"

import type {
  User,
  UserLogin,
  UserRegistration,
} from "../types"

import {
  createOnboarding,
  getOnboarding,
  OnboardingNotFoundError,
} from "../../onboarding/api"

import type {
  OnboardingPreferences,
  OnboardingResponse,
} from "../../onboarding/types"

interface AuthContextType {
  user: User | null
  token: string | null
  onboarding: OnboardingResponse | null
  isAuthenticated: boolean
  isLoading: boolean
  register: (data: UserRegistration) => Promise<User>
  login: (data: UserLogin) => Promise<void>
  completeOnboarding: (
    preferences: OnboardingPreferences
  ) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [onboarding, setOnboarding] =
    useState<OnboardingResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function register(data: UserRegistration): Promise<User> {
    return registerUser(data)
  }

  async function login(data: UserLogin): Promise<void> {
    setIsLoading(true)

    try {
      const tokenResponse = await loginUser(data)
      const accessToken = tokenResponse.access_token

      const authenticatedUser = await getCurrentUser(accessToken)

      let onboardingData: OnboardingResponse | null

      try {
        onboardingData = await getOnboarding(accessToken)
      } catch (error) {
        if (error instanceof OnboardingNotFoundError) {
          onboardingData = null
        } else {
          throw error
        }
      }

      setToken(accessToken)
      setUser(authenticatedUser)
      setOnboarding(onboardingData)
    } finally {
      setIsLoading(false)
    }
  }

  async function completeOnboarding(
    preferences: OnboardingPreferences
  ): Promise<void> {
    if (!token) {
      throw new Error("You must be signed in to complete onboarding.")
    }

    setIsLoading(true)

    try {
      const onboardingData = await createOnboarding(token, preferences)
      setOnboarding(onboardingData)
    } finally {
      setIsLoading(false)
    }
  }

  function logout() {
    setUser(null)
    setToken(null)
    setOnboarding(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        onboarding,
        isAuthenticated: Boolean(user && token),
        isLoading,
        register,
        login,
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
