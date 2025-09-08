from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.DTO.user import UserInfo
from app.utils.jwt_utils import verify_access_token

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserInfo:
    """Get current authenticated user from JWT token"""
    token_data = verify_access_token(credentials.credentials)
    
    return UserInfo(
        id=token_data.get("provider_id"),
        display_name=token_data.get("display_name"),
        email=token_data.get("email"),
        provider=token_data.get("provider"),
        profile_picture=token_data.get("profile_picture")
    )
