from fastapi import FastAPI

from app.core.config import settings
from app.modules.auth.router import router as auth_router


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="A Christian youth spiritual-growth platform.",
)


app.include_router(
    auth_router,
    prefix="/v1",
)


@app.get("/")
async def root():
    return {
        "message": "Welcome to THE YOKE API",
        "version": settings.app_version,
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": settings.app_name,
    }


@app.get("/v1")
async def application_info():
    return {
        "application": settings.app_name,
        "version": settings.app_version,
        "message": "Growing in discipline and purpose.",
    }