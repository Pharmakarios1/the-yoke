
import type { PublishedDevotional } from "./types"

const API_BASE_URL = "/api/v1"

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail ?? "Unable to load devotionals. Please try again."
    )
  }

  return response.json() as Promise<T>
}

export async function getPublishedDevotionals(): Promise<
  PublishedDevotional[]
> {
  const response = await fetch(`${API_BASE_URL}/devotionals`)

  return handleResponse<PublishedDevotional[]>(response)
}

export async function getPublishedDevotional(
  slug: string
): Promise<PublishedDevotional> {
  const response = await fetch(
    `${API_BASE_URL}/devotionals/${encodeURIComponent(slug)}`
  )

  return handleResponse<PublishedDevotional>(response)
}
