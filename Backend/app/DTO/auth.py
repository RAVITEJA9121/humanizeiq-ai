from pydantic import BaseModel
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    sub: Optional[str] = None
    provider_id: Optional[str] = None
    display_name: Optional[str] = None
    email: Optional[str] = None
    provider: Optional[str] = None
