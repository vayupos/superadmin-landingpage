from sqlalchemy import text
from app.database import engine

def migrate():
    with engine.connect() as conn:
        print("Checking for missing columns in 'leads' table...")
        try:
            # Add selected_plan column to leads if missing
            conn.execute(text("ALTER TABLE leads ADD COLUMN IF NOT EXISTS selected_plan VARCHAR(100);"))
            # Add missing columns to clients table
            conn.execute(text("ALTER TABLE clients ADD COLUMN IF NOT EXISTS selected_plan VARCHAR(100);"))
            conn.execute(text("ALTER TABLE clients ADD COLUMN IF NOT EXISTS is_deleted INTEGER DEFAULT 0;"))
            conn.commit()
            print("Successfully updated 'leads' and 'clients' tables with missing columns!")
        except Exception as e:
            print(f"Error adding 'selected_plan' column: {e}")

if __name__ == "__main__":
    migrate()
