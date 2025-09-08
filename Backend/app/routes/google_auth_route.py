from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import RedirectResponse, JSONResponse
from app.services.google_service import GoogleService
from app.services.auth_service import AuthService
from app.models import User
from app.db import get_db
from sqlalchemy.orm import Session
from datetime import datetime
from app.constants import UserRole


router = APIRouter(prefix="/auth/google", tags=["Google SSO"])

@router.get("/login")
async def google_login():
    """Initiate Google OAuth flow"""
    auth_url = GoogleService.get_authorization_url()
    print(auth_url)
    return RedirectResponse(url=auth_url)

@router.get("/callback")
async def google_callback(code: str, db: Session = Depends(get_db)):
    """Handle Google OAuth callback"""
    try:
        access_token = GoogleService.exchange_code_for_token(code)
        
        user_info = GoogleService.get_user_info(access_token)
        email = user_info.email
        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Microsoft")

        db_user = db.query(User).filter(User.email == email).first()

        if not db_user:
            # Create new user
            db_user = User(
                email=email,
                email_verified=True,
                first_name=user_info.first_name,
                last_name=user_info.last_name,
                display_name=user_info.display_name,
                profile_picture=user_info.profile_picture, 
                oauth_provider=user_info.provider,
                oauth_provider_id=user_info.id,
                role=UserRole.USER.value,
                is_active=True,
                last_login=datetime.utcnow()
            )
            db.add(db_user)
        else:
            # Update last login
            db_user.last_login = datetime.utcnow()

        db.commit()
        db.refresh(db_user)

        token = AuthService.create_user_token(db_user)

        response_data = AuthService.create_user_response(db_user, token)

        return JSONResponse(content=response_data)
        
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Google authentication failed: {str(e)}"
        )
