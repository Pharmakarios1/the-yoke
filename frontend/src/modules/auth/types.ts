export interface UserRegistration {
  email: string
  password: string
  first_name: string
  last_name?: string
}

export interface UserLogin {
  email: string
  password: string
}

export interface User {
  id: string
  email: string
  first_name: string
  last_name: string | null
  role: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}
