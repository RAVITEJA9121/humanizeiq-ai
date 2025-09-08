from datetime import timedelta
from typing import Dict, Any
from app.DTO.user import UserInfo
from app.DTO.auth import Token
from app.utils.jwt_utils import create_access_token
from app.config.settings import settings

class AuthService:
    @staticmethod
    def create_user_token(user_info: UserInfo) -> Token:
        """Create JWT token for authenticated user"""
        token_data = {
            "sub": str(user_info.id),
            "provider_id": str(user_info.id),
            "display_name": user_info.display_name,
            "email": user_info.email,
            "provider": user_info.oauth_provider,
            "profile_picture": user_info.profile_picture,
            "first_name": user_info.first_name,
            "last_name": user_info.last_name
        }
        
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data=token_data, 
            expires_delta=access_token_expires
        )
        
        return Token(access_token=access_token, token_type="bearer")
    
    @staticmethod
    def create_user_response(user_info: UserInfo, token: Token) -> Dict[str, Any]:
        """Create standardized user response"""
        return {
            "access_token": token.access_token,
            "token_type": token.token_type,
            "user": {
                "id": str(user_info.id),
                "display_name": user_info.display_name,
                "email": user_info.email,
                "provider": user_info.oauth_provider,
                "profile_picture": user_info.profile_picture,
                "first_name": user_info.first_name,
                "last_name": user_info.last_name
            }
        }
