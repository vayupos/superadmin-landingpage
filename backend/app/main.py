from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
import time

# Import routers (we will create/update these)
from app.api.v1.landing import router as landing_router
from app.api.v1.admin import router as admin_router
from app.api.v1.onboarding import router as onboarding_router

app = FastAPI(
    title="Vayu POS API", 
    version="2.0.0",
    description="Backend API for Vayu POS - Restaurant Management System"
)

# CORS Setup
origins = [
    "https://vayupos.com",
    "https://admin.vayupos.com",
    "https://app.vayupos.com",
    "https://vyoma-vayupos.pages.dev",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://localhost:5175",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception Handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "message": "Validation error",
            "code": "VALIDATION_ERROR",
            "details": exc.errors()
        },
    )

# Middleware for logging and performance
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    print(f"{request.method} {request.url.path} - {response.status_code} - {duration:.2f}s")
    return response

# Include Routers
app.include_router(landing_router, prefix="/api/v1/landing", tags=["Landing Page"])
app.include_router(admin_router, prefix="/api/v1/admin", tags=["Superadmin Portal"])
app.include_router(onboarding_router, prefix="/api/v1/onboarding", tags=["Onboarding"])

# Global Leads route as requested: POST /api/v1/leads
from app.api.v1.landing import post_lead_router
app.include_router(post_lead_router, prefix="/api/v1", tags=["Leads"])

@app.get("/health")
async def health_check():
    return {"status": "ok", "timestamp": time.time()}
