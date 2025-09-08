from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import ms_auth_route, google_auth_route, auth_route, file_router, folder_router
from app.utils.dependencies import get_current_user
from app.DTO.user import User
from app.config.settings import settings

# Create FastAPI app
app = FastAPI(
    title="Modular SSO Authentication API",
    description="FastAPI application with modular Microsoft and Google SSO",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(ms_auth_route.router)
app.include_router(google_auth_route.router) 
app.include_router(auth_route.router)
app.include_router(file_router)
app.include_router(folder_router)

@app.get("/")
async def root():
    """Root endpoint with available authentication options"""
    return {
        "message": "Modular SSO Authentication API",
        "environment": settings.ENVIRONMENT,
        "login_options": {
            "microsoft": "/auth/microsoft/login",
            "google": "/auth/google/login"
        },
        "endpoints": {
            "auth_info": "/auth/me",
            "providers": "/auth/providers",
            "logout": "/auth/logout"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "environment": settings.ENVIRONMENT}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=settings.ENVIRONMENT == "development")