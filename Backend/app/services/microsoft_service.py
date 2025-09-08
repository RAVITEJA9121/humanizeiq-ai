import requests
import urllib.parse
from app.DTO.user import UserInfo
from app.config.settings import settings
from app.core.exceptions import TokenExchangeError, UserInfoError

class MicrosoftService:
    @staticmethod
    def get_authorization_url() -> str:
        """Generate Microsoft authorization URL"""
        params = {
            "client_id": settings.MICROSOFT_CLIENT_ID,
            "response_type": "code",
            "redirect_uri": settings.MICROSOFT_REDIRECT_URI,
            "scope": "openid profile email User.Read",
            "response_mode": "query",
        }
        return f"{settings.microsoft_authorize_url}?{urllib.parse.urlencode(params)}"
    
    @staticmethod
    def exchange_code_for_token(code: str) -> str:
        """Exchange authorization code for Microsoft access token"""
        token_data = {
            "client_id": settings.MICROSOFT_CLIENT_ID,
            "client_secret": settings.MICROSOFT_CLIENT_SECRET,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": settings.MICROSOFT_REDIRECT_URI,
            "scope": "openid profile email User.Read"
        }
        
        response = requests.post(settings.microsoft_token_url, data=token_data)
        
        if response.status_code != 200:
            raise TokenExchangeError("Failed to exchange Microsoft code for token")
        
        token_response = response.json()
        return token_response["access_token"]
    
    @staticmethod
    def get_user_info(access_token: str) -> UserInfo:
        """Get user information from Microsoft Graph API"""
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(settings.microsoft_graph_url, headers=headers)
        
        if response.status_code != 200:
            raise UserInfoError("Failed to get user info from Microsoft")
        
        user_data = response.json()
        # givenName, surname, displayName, and id
        return UserInfo(
            id = user_data.get("id"),
            email = user_data.get("mail") or user_data.get("userPrincipalName"),
            display_name = user_data.get("displayName"),
            first_name = user_data.get("giveName"),
            last_name = user_data.get("surname"),
            profile_picture = user_data.get("profile_picture"),
            provider = "microsoft"
        )
