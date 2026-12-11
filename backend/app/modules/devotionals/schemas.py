
from datetime import datetime
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"


def strip_string(value):
    return value.strip() if isinstance(value, str) else value


def normalize_slug(value):
    return value.strip().lower() if isinstance(value, str) else value


def reject_null(value):
    if value is None:
        raise ValueError("This field cannot be null.")
    return value


class DevotionalScriptureInput(BaseModel):
    reference: str = Field(min_length=2, max_length=150)
    scripture_text: str = Field(min_length=1)
    is_primary: bool = False
    display_order: int = Field(default=0, ge=0)

    @field_validator("reference", "scripture_text", mode="before")
    @classmethod
    def strip_scripture_strings(cls, value):
        return strip_string(value)


class DevotionalCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    slug: str = Field(
        min_length=3,
        max_length=220,
        pattern=SLUG_PATTERN,
    )
    reflection: str = Field(min_length=1)
    practical_application: str = Field(min_length=1)
    prayer: str = Field(min_length=1)
    scriptures: list[DevotionalScriptureInput] = Field(min_length=1)

    @field_validator(
        "title",
        "reflection",
        "practical_application",
        "prayer",
        mode="before",
    )
    @classmethod
    def strip_content(cls, value):
        return strip_string(value)

    @field_validator("slug", mode="before")
    @classmethod
    def normalize_slug_field(cls, value):
        return normalize_slug(value)

    @model_validator(mode="after")
    def validate_primary_scripture(self):
        primary_count = sum(
            scripture.is_primary
            for scripture in self.scriptures
        )

        if primary_count != 1:
            raise ValueError(
                "A devotional must have exactly one primary Scripture passage."
            )

        return self


class DevotionalUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    slug: str | None = Field(
        default=None,
        min_length=3,
        max_length=220,
        pattern=SLUG_PATTERN,
    )
    reflection: str | None = Field(default=None, min_length=1)
    practical_application: str | None = Field(default=None, min_length=1)
    prayer: str | None = Field(default=None, min_length=1)
    scriptures: list[DevotionalScriptureInput] | None = Field(
        default=None,
        min_length=1,
    )

    @field_validator(
        "title",
        "reflection",
        "practical_application",
        "prayer",
        mode="before",
    )
    @classmethod
    def validate_content(cls, value):
        return strip_string(reject_null(value))

    @field_validator("slug", mode="before")
    @classmethod
    def validate_slug(cls, value):
        return normalize_slug(reject_null(value))

    @field_validator("scriptures", mode="before")
    @classmethod
    def validate_scriptures(cls, value):
        return reject_null(value)

    @model_validator(mode="after")
    def validate_primary_scripture(self):
        if self.scriptures is not None:
            primary_count = sum(
                scripture.is_primary
                for scripture in self.scriptures
            )

            if primary_count != 1:
                raise ValueError(
                    "A devotional must have exactly one primary Scripture passage."
                )

        return self


class DevotionalScriptureResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    reference: str
    scripture_text: str
    translation: str
    is_primary: bool
    display_order: int


class DevotionalResponse(BaseModel):
    """Internal response for authors and editorial users."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    reflection: str
    practical_application: str
    prayer: str
    status: str
    author_id: UUID
    reviewer_id: UUID | None
    scripture_verified: bool
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime
    scriptures: list[DevotionalScriptureResponse]


class DevotionalReviewDecision(BaseModel):
    approved: bool
    scripture_verified: bool = False


class PublishedDevotionalResponse(BaseModel):
    """Public response without internal editorial information."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    reflection: str
    practical_application: str
    prayer: str
    published_at: datetime
    scriptures: list[DevotionalScriptureResponse]
