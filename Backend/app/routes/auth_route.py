from fastapi import APIRouter, Depends
from app.DTO.user import User
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.get("/me")
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current authenticated user information"""
    return current_user

@router.get("/providers")
async def get_auth_providers():
    """Get available authentication providers"""
    return {
        "providers": [
            {
                "name": "microsoft",
                "display_name": "Microsoft",
                "login_url": "/auth/microsoft/login"
            },
            {
                "name": "google",
                "display_name": "Google", 
                "login_url": "/auth/google/login"
            }
        ]
    }

@router.post("/logout")
async def logout():
    """Logout endpoint"""
    return {"message": "Logged out successfully"}
