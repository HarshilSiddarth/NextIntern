import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
import os
from app.api.api_v1.api import api_router
from app.core.config import settings
from app.db.session import init_db, validate_database_connection

logger = logging.getLogger("uvicorn.error")
app = FastAPI(title=settings.APP_NAME)

# Configure CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory if it doesn't exist
os.makedirs("uploads/resumes", exist_ok=True)

# Serve uploaded resume files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def root():
    return {"message": settings.APP_NAME}

@app.get("/health")
async def health_check():
    try:
        validate_database_connection(retries=1, delay=0)
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "database": "unavailable", "detail": str(exc)},
        )

@app.on_event("startup")
def on_startup():
    logger.info("Starting %s in %s environment", settings.APP_NAME, settings.ENVIRONMENT)
    try:
        validate_database_connection()
        init_db()
        logger.info("Connected to database: %s", settings.DATABASE_URL)
        logger.info("Startup completed successfully")
    except Exception as exc:
        logger.error("Startup failed: %s", exc)
        raise RuntimeError(str(exc)) from None
