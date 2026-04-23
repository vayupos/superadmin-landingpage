import asyncio
from sqlalchemy import text
from app.database import engine

async def add_columns():
    async with engine.connect() as conn:
        # Add columns to leads
        columns_to_add = [
            ("leads", "source", "VARCHAR(100) DEFAULT 'website_contact_form'"),
            ("leads", "is_duplicate_flagged", "BOOLEAN DEFAULT FALSE"),
            ("leads", "is_deleted", "BOOLEAN DEFAULT FALSE"),
            ("leads", "assigned_admin_id", "INTEGER"),
            ("leads", "rejection_reason", "TEXT"),
            ("leads", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"),
            
            ("clients", "org_code", "VARCHAR(50) UNIQUE"),
            ("clients", "plan_id", "INTEGER"),
            ("clients", "is_verified", "BOOLEAN DEFAULT FALSE"),
            ("clients", "verified_at", "TIMESTAMP"),
            ("clients", "verified_by", "INTEGER"),
            ("clients", "documents", "JSON"),
            ("clients", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"),
            
            ("users", "client_id", "INTEGER"),
        ]
        
        for table, col, col_type in columns_to_add:
            try:
                await conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))
                print(f"Added column {col} to {table}")
            except Exception as e:
                print(f"Column {col} in {table} already exists or error: {e}")
        
        await conn.commit()

if __name__ == "__main__":
    asyncio.run(add_columns())
