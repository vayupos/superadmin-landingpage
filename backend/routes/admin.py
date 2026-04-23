from fastapi import APIRouter
from datetime import datetime

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/leads")
async def get_leads():
    # Return mock data as requested
    return [
        {
            "id": 1,
            "ownerName": "Mock Owner",
            "hotelName": "Mock Hotel",
            "phone": "9876543210",
            "email": "mock@example.com",
            "city": "Hyderabad",
            "branches": 3,
            "message": "Interested in Vayu POS",
            "licenseNumber": "LIC-MOCK-123",
            "created_at": datetime.now().isoformat()
        }
    ]
