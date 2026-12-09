export type GrowthGoal =
  | "scripture_study"
  | "prayer_consistency"
  | "personal_discipline"
  | "character_development"
  | "purpose_and_direction"
  | "spiritual_reflection"

export interface OnboardingPreferences {
  growth_goals: GrowthGoal[]
  daily_commitment_minutes: 5 | 10 | 15 | 20
}

export interface OnboardingResponse extends OnboardingPreferences {
  id: string
  user_id: string
  completed_at: string
  created_at: string
  updated_at: string
}