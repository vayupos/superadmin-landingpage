import asyncio
from sqlalchemy import inspect
from app.database import engine

async def inspect_db():
    async with engine.connect() as conn:
        def get_cols(sync_conn):
            inspector = inspect(sync_conn)
            res = {}
            for table_name in ['leads', 'clients', 'users', 'admins']:
                try:
                    res[table_name] = inspector.get_columns(table_name)
                except Exception:
                    res[table_name] = []
            return res
        
        tables_info = await conn.run_sync(get_cols)
        for table, columns in tables_info.items():
            print(f"Table: {table}")
            for col in columns:
                print(f"  {col['name']}: {col['type']}")

if __name__ == "__main__":
    asyncio.run(inspect_db())
