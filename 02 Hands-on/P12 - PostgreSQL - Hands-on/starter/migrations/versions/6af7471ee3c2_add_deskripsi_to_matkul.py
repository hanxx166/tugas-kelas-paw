"""add deskripsi to matkul

Revision ID: 6af7471ee3c2
Revises: ae43f4f18f9b
Create Date: 2026-12-08 00:09:37.895885

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "6af7471ee3c2"
down_revision: Union[str, Sequence[str], None] = "ae43f4f18f9b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column(
        "matkul",
        sa.Column("deskripsi", sa.Text(), nullable=True),
    )


def downgrade():
    op.drop_column("matkul", "deskripsi")
