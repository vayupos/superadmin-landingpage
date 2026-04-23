import asyncio
from sqlalchemy import inspect
from app.database import engine
from app.models import Base

async def check_tables():
    async with engine.connect() as conn:
        tables = await conn.run_sync(lambda sync_conn: inspect(sync_conn).get_table_names())
        print(f"Existing tables: {tables}")
        
        # Create missing tables
        print("Creating missing tables...")
        await conn.run_sync(Base.metadata.create_all)
        
        new_tables = await conn.run_sync(lambda sync_conn: inspect(sync_conn).get_table_names())
        print(f"Tables after creation: {new_tables}")

if __name__ == "__main__":
    asyncio.run(check_tables())
