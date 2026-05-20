"""
One-shot migration: add columns that exist in the SQLAlchemy model but are missing from the DB.
Run once: python migrate_add_missing_cols.py
"""
import asyncio
import sys
sys.path.insert(0, '.')

MIGRATIONS = [
    # users table
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_super_admin BOOLEAN NOT NULL DEFAULT FALSE",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_premium BOOLEAN NOT NULL DEFAULT FALSE",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS role_clearance VARCHAR(50) NOT NULL DEFAULT 'INITIALIZING_NODE'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code VARCHAR(10) DEFAULT 'IN'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS state_focus VARCHAR(50)",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(50) DEFAULT 'English'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS current_streak INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS highest_streak INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE",
    # user_profiles table
    "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS selected_goal VARCHAR(200)",
    "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS interest_map TEXT",
    "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS language_matrix TEXT",
    "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS exam_focus VARCHAR(100)",
    "ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS state_focus VARCHAR(100)",
    # user_settings table
    "ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS focus_mode BOOLEAN NOT NULL DEFAULT FALSE",
    "ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS ai_summary_level VARCHAR(20) DEFAULT 'adaptive'",
]

async def run():
    from app.core.database import engine
    from sqlalchemy import text
    async with engine.begin() as conn:
        for sql in MIGRATIONS:
            try:
                await conn.execute(text(sql))
                print(f"OK: {sql[:70]}...")
            except Exception as e:
                print(f"SKIP/ERR: {sql[:70]}... => {e}")
    print("\nMigration complete.")

asyncio.run(run())
