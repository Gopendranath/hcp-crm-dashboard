"""initial migration

Revision ID: 001
Revises: 
Create Date: 2025-01-01 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '001'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Drop existing tables to remove dummy data
    op.execute('DROP TABLE IF EXISTS samples_distributed CASCADE')
    op.execute('DROP TABLE IF EXISTS interactions CASCADE')
    op.execute('DROP TABLE IF EXISTS materials CASCADE')
    op.execute('DROP TABLE IF EXISTS hcps CASCADE')
    
    # Create hcps table
    op.create_table(
        'hcps',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('specialization', sa.String(), nullable=True),
        sa.Column('hospital', sa.String(), nullable=True),
        sa.Column('email', sa.String(), nullable=True),
        sa.Column('phone', sa.String(), nullable=True),
        sa.Column('territory', sa.String(), nullable=True),
        sa.Column('created_at', sa.String(), nullable=True),
    )
    op.create_index(op.f('ix_hcps_email'), 'hcps', ['email'], unique=True)
    
    # Create materials table
    op.create_table(
        'materials',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('type', sa.String(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
    )
    
    # Create interactions table
    op.create_table(
        'interactions',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('hcp_id', sa.String(), nullable=False),
        sa.Column('interaction_type', sa.String(), nullable=False),
        sa.Column('date', sa.String(), nullable=True),
        sa.Column('time', sa.String(), nullable=True),
        sa.Column('attendees', sa.String(), nullable=True),
        sa.Column('topics_discussed', sa.Text(), nullable=True),
        sa.Column('materials_shared', sa.String(), nullable=True),
        sa.Column('sentiment', sa.String(), nullable=True),
        sa.Column('outcomes', sa.Text(), nullable=True),
        sa.Column('follow_up_actions', sa.Text(), nullable=True),
        sa.Column('ai_suggested_followups', sa.Text(), nullable=True),
        sa.Column('created_at', sa.String(), nullable=True),
        sa.Column('updated_at', sa.String(), nullable=True),
        sa.ForeignKeyConstraint(['hcp_id'], ['hcps.id'], ),
    )
    
    # Create samples_distributed table
    op.create_table(
        'samples_distributed',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('interaction_id', sa.String(), nullable=False),
        sa.Column('material_id', sa.String(), nullable=False),
        sa.Column('quantity', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['interaction_id'], ['interactions.id'], ),
        sa.ForeignKeyConstraint(['material_id'], ['materials.id'], ),
    )


def downgrade() -> None:
    op.drop_table('samples_distributed')
    op.drop_table('interactions')
    op.drop_table('materials')
    op.drop_table('hcps')
