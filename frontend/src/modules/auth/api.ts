
import type {
  TokenResponse,
  User,
  UserLogin,
  UserRegistration,
} from "./types"

const API_BASE_URL = "/api/v1"

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ?? "Something went wrong. Please try again."
    )
  }

  return response.json() as Promise<T>
}

export async function registerUser(
  registrationData: UserRegistration
): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(registrationData),
  })

  return handleResponse<User>(response)
}

export async function loginUser(
  loginData: UserLogin
): Promise<TokenResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  })

  return handleResponse<TokenResponse>(response)
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse<User>(response)
}
