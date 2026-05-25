from pydantic import BaseModel, Field
from datetime import date
from decimal import Decimal
from typing import List, Optional

# --- Auth 相關模型 ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# --- User 相關模型 ---
class UserBase(BaseModel):
    username: str

class UserCreate(BaseModel):
    username: str
    password: str

class User(UserBase):
    id: int
    household_id: Optional[int] = None

    class Config:
        from_attributes = True

# --- Household 相關模型 ---
class HouseholdBase(BaseModel):
    name: str

class HouseholdCreate(HouseholdBase):
    pass

class Household(HouseholdBase):
    id: int
    invite_code: str
    members: List[User] = []

    class Config:
        from_attributes = True

# --- Transaction 相關模型 ---
class TransactionBase(BaseModel):
    amount: Decimal = Field(..., description="金額，負數代表支出，正數代表收入")
    description: Optional[str] = None
    category: str
    date: date
    is_public: bool = True

class TransactionCreate(TransactionBase):
    pass

class Transaction(TransactionBase):
    id: int
    user_id: int
    household_id: int
    username: Optional[str] = None # 額外欄位，方便前端顯示誰記的帳

    class Config:
        from_attributes = True

# --- OCR 相關模型 ---
class OCRResult(BaseModel):
    amount: Optional[Decimal] = None
    date: Optional[date] = None
    raw_text: str

# --- Report 相關模型 ---
class CategorySummary(BaseModel):
    category: str
    total: Decimal
    percentage: float

class ReportSummary(BaseModel):
    total_expense: Decimal
    categories: List[CategorySummary]
