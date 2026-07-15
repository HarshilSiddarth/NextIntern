"""initial migration

Revision ID: 0001_initial
Revises: 
Create Date: 2026-04-06 00:00:00.000000
"""

# revision identifiers, used by Alembic.
revision = '0001_initial'
down_revision = None
branch_labels = None
depends_on = None

from alembic import op
import sqlalchemy as sa


def upgrade():
    # create enum types
    applicationstatus = sa.Enum('Applied', 'Selected', 'Rejected', name='applicationstatus')
    applicationstatus.create(op.get_bind(), checkfirst=True)

    # Create students table
    op.create_table(
        'students',
        sa.Column('student_id', sa.Integer(), primary_key=True),
        sa.Column('email', sa.String(), nullable=False, unique=True),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('full_name', sa.String(), nullable=True),
        sa.Column('university', sa.String(), nullable=True),
        sa.Column('cgpa', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
    )

    # Create companies table
    op.create_table(
        'companies',
        sa.Column('company_id', sa.Integer(), primary_key=True),
        sa.Column('email', sa.String(), nullable=False, unique=True),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=True),
    )

    # Create internships table
    op.create_table(
        'internships',
        sa.Column('internship_id', sa.Integer(), primary_key=True),
        sa.Column('company_id', sa.Integer(), sa.ForeignKey('companies.company_id'), nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('duration_months', sa.Integer(), nullable=True),
        sa.Column('stipend', sa.Float(), nullable=True),
        sa.Column('min_cgpa', sa.Float(), nullable=True),
    )

    # Create applications table
    op.create_table(
        'applications',
        sa.Column('application_id', sa.Integer(), primary_key=True),
        sa.Column('internship_id', sa.Integer(), sa.ForeignKey('internships.internship_id'), nullable=False),
        sa.Column('student_id', sa.Integer(), sa.ForeignKey('students.student_id'), nullable=False),
        sa.Column('applied_at', sa.DateTime(), nullable=True),
        sa.Column('status', applicationstatus, nullable=False, server_default='Applied'),
    )


def downgrade():
    op.drop_table('applications')
    op.drop_table('internships')
    op.drop_table('companies')
    op.drop_table('students')
    applicationstatus = sa.Enum('Applied', 'Selected', 'Rejected', name='applicationstatus')
    applicationstatus.drop(op.get_bind(), checkfirst=True)

