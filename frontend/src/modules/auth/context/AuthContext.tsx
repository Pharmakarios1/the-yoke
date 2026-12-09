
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

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  register: (data: UserRegistration) => Promise<User>
  login: (data: UserLogin) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function register(data: UserRegistration): Promise<User> {
    return registerUser(data)
  }

  async function login(data: UserLogin): Promise<void> {
    setIsLoading(true)

    try {
      const tokenResponse = await loginUser(data)
      const authenticatedUser = await getCurrentUser(
        tokenResponse.access_token
      )

      setToken(tokenResponse.access_token)
      setUser(authenticatedUser)
    } finally {
      setIsLoading(false)
    }
  }

  function logout() {
    setUser(null)
    setToken(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        register,
        login,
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
