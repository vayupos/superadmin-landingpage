from app.database import SessionLocal
from app.models.pricing import PricingModule

db = SessionLocal()
count = db.query(PricingModule).count()
print(f"Total Pricing Modules: {count}")
modules = db.query(PricingModule).all()
for m in modules:
    print(f"- {m.name}: {m.price} (Base: {m.is_base})")
db.close()
