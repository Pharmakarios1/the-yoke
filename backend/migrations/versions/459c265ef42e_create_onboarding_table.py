
"""create onboarding table

Revision ID: 459c265ef42e
Revises: 153c70e06e2f
Create Date: 2026-12-09 15:50:40.676634

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '459c265ef42e'
down_revision: Union[str, Sequence[str], None] = '153c70e06e2f'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create onboarding preferences table."""
    op.create_table(
        'onboarding',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('user_id', sa.Uuid(), nullable=False),
        sa.Column(
            'growth_goals',
            postgresql.ARRAY(sa.String(length=50)),
            nullable=False,
        ),
        sa.Column(
            'daily_commitment_minutes',
            sa.Integer(),
            nullable=False,
        ),
        sa.Column(
            'completed_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False,
        ),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False,
        ),
        sa.Column(
            'updated_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False,
        ),
        sa.CheckConstraint(
            'cardinality(growth_goals) >= 1',
            name='ck_onboarding_growth_goals_not_empty',
        ),
        sa.CheckConstraint(
            'daily_commitment_minutes BETWEEN 5 AND 20',
            name='ck_onboarding_daily_commitment',
        ),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['users.id'],
            ondelete='CASCADE',
        ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id'),
    )


def downgrade() -> None:
    """Remove onboarding preferences table."""
    op.drop_table('onboarding')
