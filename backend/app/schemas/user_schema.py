from pydantic import BaseModel, EmailStr, ConfigDict, field_validator
from typing import Optional, List
from datetime import datetime
import re

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role_clearance: Optional[str] = 'ASPIRANT'
    country_code: Optional[str] = 'IN'
    preferred_language: Optional[str] = 'English'

class UserCreate(UserBase):
    password: str

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not v or v.strip() == "":
            raise ValueError("Password cannot be blank.")
        if len(v) > 200:
            # Prevent bcrypt DoS with excessively long passwords
            raise ValueError("Password cannot exceed 200 characters.")
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters.")
        if not re.search(r'[A-Z]', v):
            raise ValueError("Password must contain at least one uppercase letter (A-Z).")
        if not re.search(r'\d', v):
            raise ValueError("Password must contain at least one digit (0-9).")
        if not re.search(r'[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?`~]', v):
            raise ValueError("Password must contain at least one special character (!@#$%^&* etc.).")
        return v

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None
    role_clearance: Optional[str] = None
    state_focus: Optional[str] = None
    preferred_language: Optional[str] = None

class User(UserBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    is_active: bool
    is_admin: bool
    is_super_admin: bool = False
    is_premium: bool
    created_at: datetime

class UserInDB(User):
    hashed_password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserSettingsBase(BaseModel):
    theme_preset: Optional[str] = 'diamond'
    focus_mode: Optional[bool] = False
    ai_summary_level: Optional[str] = 'adaptive'

class UserSettingsUpdate(UserSettingsBase):
    country_code: Optional[str] = None
    preferred_language: Optional[str] = None

class UserSettings(UserSettingsBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int

class Token(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    access_token: str
    token_type: str
    user: User


# ── Admin schemas ──────────────────────────────────────────────

class AdminUserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    full_name: Optional[str] = None
    is_active: bool
    is_admin: bool
    is_super_admin: bool = False
    is_premium: bool
    role_clearance: Optional[str] = None
    created_at: datetime

class AdminUserUpdate(BaseModel):
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None
    is_super_admin: Optional[bool] = None
    is_premium: Optional[bool] = None

class AdminStats(BaseModel):
    total_users: int
    active_users: int
    admin_users: int
    premium_users: int
    new_today: int
