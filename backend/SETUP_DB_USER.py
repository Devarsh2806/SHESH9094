import asyncio
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

# ── DIAMOND DB INITIALIZER ──
# This script uses your known 'postgres' credentials to create the necessary 'admindev' role.

async def setup():
    # We connect to the default 'postgres' database to perform administrative actions
    ADMIN_URL = "postgresql+asyncpg://postgres:sheshdev1846@localhost:5432/postgres"
    engine = create_async_engine(ADMIN_URL)
    
    print("====================================================")
    print("SHESH9094: DATABASE USER INITIALIZER")
    print("====================================================")
    
    async with engine.begin() as conn:
        try:
            # 1. Create the role if it doesn't exist
            print("[+] Creating 'admindev' role...")
            await conn.execute(text("DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'admindev') THEN CREATE ROLE admindev WITH LOGIN PASSWORD 'sheshdev1846' SUPERUSER; END IF; END $$;"))
            
            # 2. Grant ownership (requires the database to exist)
            print("[+] Assigning ownership of 'shesh9094'...")
            # Note: ALTER DATABASE cannot run inside a transaction block in some versions
            # But we'll try it here
            await conn.execute(text("ALTER DATABASE shesh9094 OWNER TO admindev;"))
            
            print("\n✅ SUCCESS: 'admindev' is now active and authorized.")
            print("You can now login to the platform successfully.")
            
        except Exception as e:
            print(f"\n❌ ERROR: {str(e)}")
            print("\nTIP: If you get a 'password authentication failed' error here, please double-check your 'postgres' password.")

    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(setup())
