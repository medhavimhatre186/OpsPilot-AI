
from pydantic import BaseModel, EmailStr, Field


# User registration validation
class UserRegister(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


# User login validation
class UserLogin(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


# User information returned to frontend
class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    is_active: bool

    model_config = {
        "from_attributes": True
    }


# Authentication response
class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
