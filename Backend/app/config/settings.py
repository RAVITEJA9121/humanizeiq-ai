from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Application settings
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 180
    ENVIRONMENT: str = "development"
    
    # Microsoft OAuth settings
    MICROSOFT_CLIENT_ID: Optional[str] = None
    MICROSOFT_CLIENT_SECRET: Optional[str] = None
    MICROSOFT_TENANT_ID: Optional[str] = None
    MICROSOFT_REDIRECT_URI: Optional[str] = None
    
    # Google OAuth settings
    GOOGLE_CLIENT_ID: Optional[str] = None
    GOOGLE_CLIENT_SECRET: Optional[str] = None
    GOOGLE_REDIRECT_URI: Optional[str] = None
    
    DATABASE_URL: str

    S3_ACCESS_KEY: Optional[str] = None
    S3_SECRET_KEY: Optional[str] = None
    S3_BUCKET: Optional[str] = None
    S3_ENDPOINT: Optional[str] = None


    class Config:
        env_file = ".env"
        case_sensitive = True

    @property
    def microsoft_authorize_url(self) -> str:
        return f"https://login.microsoftonline.com/{self.MICROSOFT_TENANT_ID}/oauth2/v2.0/authorize"
    
    @property
    def microsoft_token_url(self) -> str:
        return f"https://login.microsoftonline.com/{self.MICROSOFT_TENANT_ID}/oauth2/v2.0/token"
    
    @property
    def microsoft_graph_url(self) -> str:
        return "https://graph.microsoft.com/v1.0/me"
    
    @property
    def google_authorize_url(self) -> str:
        return "https://accounts.google.com/o/oauth2/v2/auth"
    
    @property
    def google_token_url(self) -> str:
        return "https://oauth2.googleapis.com/token"
    
    @property
    def google_userinfo_url(self) -> str:
        return "https://www.googleapis.com/oauth2/v2/userinfo"

settings = Settings()
