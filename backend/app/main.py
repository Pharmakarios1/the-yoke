from fastapi import FastAPI

from app.core.config import settings


# --------------------------------------------------------------
# ROUTES IMPORTS
# ----------------------------------------------------------------
from app.modules.auth.router import router as auth_router
from app.modules.onboarding.router import router as onboarding_router
from app.modules.devotionals.router import router as devotionals_router


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="A Christian youth spiritual-growth platform.",
)


# --------------------------------------------------------------------------------
# Routes
# ------------------------------------------------------------------------------



app.include_router(
    auth_router,
    prefix="/v1",
)

app.include_router(
    onboarding_router,
    prefix="/v1",
)
app.include_router(
    devotionals_router,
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