
from datetime import datetime
from enum import Enum
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class GrowthGoal(str, Enum):
    SCRIPTURE_STUDY = "scripture_study"
    PRAYER_CONSISTENCY = "prayer_consistency"
    PERSONAL_DISCIPLINE = "personal_discipline"
    CHARACTER_DEVELOPMENT = "character_development"
    PURPOSE_AND_DIRECTION = "purpose_and_direction"
    SPIRITUAL_REFLECTION = "spiritual_reflection"


class OnboardingPreferences(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    growth_goals: list[GrowthGoal] = Field(
        min_length=1,
        max_length=6,
    )

    daily_commitment_minutes: Literal[5, 10, 15, 20]

    @field_validator("growth_goals")
    @classmethod
    def validate_unique_growth_goals(cls, goals):
        if len(goals) != len(set(goals)):
            raise ValueError("Growth goals must not contain duplicates.")

        return goals


class OnboardingCreate(OnboardingPreferences):
    pass


class OnboardingUpdate(OnboardingPreferences):
    pass


class OnboardingResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        use_enum_values=True,
    )

    id: UUID
    user_id: UUID
    growth_goals: list[GrowthGoal]
    daily_commitment_minutes: int
    completed_at: datetime
    created_at: datetime
    updated_at: datetime
