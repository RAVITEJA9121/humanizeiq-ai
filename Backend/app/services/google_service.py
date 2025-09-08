
import requests
import urllib.parse
from app.DTO.user import UserInfo
from app.config.settings import settings
from app.core.exceptions import TokenExchangeError, UserInfoError

class GoogleService:
    @staticmethod
    def get_authorization_url() -> str:
        """Generate Google authorization URL"""
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "response_type": "code",
            "scope": "openid profile email",
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "access_type": "offline",
            "prompt": "consent"
        }
        return f"{settings.google_authorize_url}?{urllib.parse.urlencode(params)}"
    
    @staticmethod
    def exchange_code_for_token(code: str) -> str:
        """Exchange authorization code for Google access token"""
        token_data = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        }
        
        response = requests.post(settings.google_token_url, data=token_data)
        
        if response.status_code != 200:
            raise TokenExchangeError("Failed to exchange Google code for token")
        
        token_response = response.json()
        return token_response["access_token"]
    
    @staticmethod
    def get_user_info(access_token: str) -> UserInfo:
        """Get user information from Google API"""
        headers = {
            "Authorization": f"Bearer {access_token}"
        }
        
        response = requests.get(settings.google_userinfo_url, headers=headers)
        
        if response.status_code != 200:
            raise UserInfoError("Failed to get user info from Google")
        
        user_data = response.json()
        return UserInfo(
            id = user_data.get("id"),
            email = user_data.get("email"),
            display_name = user_data.get("name"),
            first_name = user_data.get("give_name"),
            last_name = user_data.get("family_name"),
            profile_picture = user_data.get("picture"),
            provider = "google"
        )
