from app.database import SessionLocal
from app.models.pricing import PricingBundle

db = SessionLocal()
count = db.query(PricingBundle).count()
print(f"Total Bundles: {count}")
bundles = db.query(PricingBundle).all()
for b in bundles:
    print(f"- {b.name}: ₹{b.final_price}, Modules: {b.modules}")
db.close()
