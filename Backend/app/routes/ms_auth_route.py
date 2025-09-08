from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import RedirectResponse, JSONResponse
from sqlalchemy.orm import Session
from datetime import datetime
from app.services.microsoft_service import MicrosoftService
from app.services.auth_service import AuthService
from app.db import get_db
from app.models.user_model import User
from app.constants import UserRole
router = APIRouter(prefix="/auth/microsoft", tags=["Microsoft SSO"])


@router.get("/login")
async def microsoft_login():
    """Initiate Microsoft OAuth flow"""
    auth_url = MicrosoftService.get_authorization_url()
    print(auth_url)
    return RedirectResponse(url=auth_url)


@router.get("/callback")
async def microsoft_callback(code: str, db: Session = Depends(get_db)):
    """Handle Microsoft OAuth callback"""
    try:
        # 1. Exchange code for access token
        access_token = MicrosoftService.exchange_code_for_token(code)

        # 2. Get user info from Microsoft
        user_info = MicrosoftService.get_user_info(access_token)

        email = user_info.email
        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Microsoft")

        # 3. Check if user exists in DB
        db_user = db.query(User).filter(User.email == email).first()

        if not db_user:
            # Create new user
            db_user = User(
                email=email,
                email_verified=True,
                first_name=user_info.first_name,
                last_name=user_info.last_name,
                display_name=user_info.display_name,
                profile_picture=user_info.profile_picture,  # You can fetch MS profile photo separately if needed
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

        # 4. Create JWT token
        token = AuthService.create_user_token(db_user)

        # 5. Create response
        response_data = AuthService.create_user_response(db_user, token)

        return JSONResponse(content=response_data)

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Microsoft authentication failed: {str(e)}"
        )
