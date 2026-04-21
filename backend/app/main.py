from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import hcps, materials, interactions, samples
from app.exceptions import register_exception_handlers

app = FastAPI(title="HCP CRM API")

# Register exception handlers
register_exception_handlers(app)

# Enable CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(hcps.router, prefix="/hcps", tags=["hcps"])
app.include_router(materials.router, prefix="/materials", tags=["materials"])
app.include_router(interactions.router, prefix="/interactions", tags=["interactions"])
app.include_router(samples.router, prefix="/samples", tags=["samples"])


@app.get("/")
async def health_check():
    return {"status": "ok", "version": "1.0.0"}
