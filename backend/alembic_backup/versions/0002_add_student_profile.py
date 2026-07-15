"""add student profile fields

Revision ID: 0002_add_student_profile
Revises: 0001_initial
Create Date: 2026-04-19 00:00:00.000000
"""

# revision identifiers, used by Alembic.
revision = '0002_add_student_profile'
down_revision = '0001_initial'
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa


def upgrade():
    # Add new columns to students table
    op.add_column('students', sa.Column('branch', sa.String(), nullable=True))
    op.add_column('students', sa.Column('graduation_year', sa.Integer(), nullable=True))
    op.add_column('students', sa.Column('skills', sa.String(), nullable=True))
    op.add_column('students', sa.Column('projects', sa.Text(), nullable=True))
    op.add_column('students', sa.Column('linkedin_url', sa.String(), nullable=True))
    op.add_column('students', sa.Column('github_url', sa.String(), nullable=True))


def downgrade():
    # Remove columns from students table
    op.drop_column('students', 'github_url')
    op.drop_column('students', 'linkedin_url')
    op.drop_column('students', 'projects')
    op.drop_column('students', 'skills')
    op.drop_column('students', 'graduation_year')
    op.drop_column('students', 'branch')
