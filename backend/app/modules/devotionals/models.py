import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Devotional(Base):
    __tablename__ = "devotionals"
    __table_args__ = (
        CheckConstraint(
            "status IN ('draft', 'in_review', 'approved', 'published', 'archived')",
            name="ck_devotionals_status",
        ),
        Index(
            "uq_devotionals_slug",
            "slug",
            unique=True,
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
    )

    slug: Mapped[str] = mapped_column(
        String(220),
        nullable=False,
    )

    reflection: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    practical_application: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    prayer: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="draft",
        server_default="draft",
    )

    author_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
    )

    reviewer_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    published_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    
    scripture_verified: Mapped[bool] = mapped_column(
    Boolean,
    nullable=False,
    default=False,
    server_default="false",
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    scriptures: Mapped[list["DevotionalScripture"]] = relationship(
        back_populates="devotional",
        cascade="all, delete-orphan",
        order_by="DevotionalScripture.display_order",
    )


class DevotionalScripture(Base):
    __tablename__ = "devotional_scriptures"
    __table_args__ = (
        CheckConstraint(
            "translation = 'KJV'",
            name="ck_devotional_scriptures_translation",
        ),
        CheckConstraint(
            "display_order >= 0",
            name="ck_devotional_scriptures_display_order",
        ),
        Index(
            "uq_devotional_scriptures_one_primary",
            "devotional_id",
            unique=True,
            postgresql_where=text("is_primary IS TRUE"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )

    devotional_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("devotionals.id", ondelete="CASCADE"),
        nullable=False,
    )

    reference: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    scripture_text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    translation: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        default="KJV",
        server_default="KJV",
    )

    is_primary: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )

    devotional: Mapped["Devotional"] = relationship(
        back_populates="scriptures",
    )