
import type {
  OnboardingPreferences,
  OnboardingResponse,
} from "./types"

const API_BASE_URL = "/api/v1"

export class OnboardingNotFoundError extends Error {
  constructor() {
    super("Onboarding has not been completed.")
    this.name = "OnboardingNotFoundError"
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ?? "Something went wrong. Please try again."
    )
  }

  return response.json() as Promise<T>
}

export async function getOnboarding(
  token: string
): Promise<OnboardingResponse> {
  const response = await fetch(`${API_BASE_URL}/onboarding`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 404) {
    throw new OnboardingNotFoundError()
  }

  return handleResponse<OnboardingResponse>(response)
}

export async function createOnboarding(
  token: string,
  preferences: OnboardingPreferences
): Promise<OnboardingResponse> {
  const response = await fetch(`${API_BASE_URL}/onboarding`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(preferences),
  })

  return handleResponse<OnboardingResponse>(response)
}

export async function updateOnboarding(
  token: string,
  preferences: OnboardingPreferences
): Promise<OnboardingResponse> {
  const response = await fetch(`${API_BASE_URL}/onboarding`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(preferences),
  })

  return handleResponse<OnboardingResponse>(response)
}
