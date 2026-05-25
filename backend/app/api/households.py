import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.api.deps import get_current_user
from app.models.models import Household, User
from app.schemas import schemas

router = APIRouter()

@router.post("", response_model=schemas.Household, status_code=status.HTTP_201_CREATED)
def create_household(
    household_in: schemas.HouseholdCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """建立家庭，並讓當前使用者自動加入"""
    # 產生唯一的 8 位大寫邀請碼
    invite_code = ""
    while True:
        code = uuid.uuid4().hex[:8].upper()
        # 確認該邀請碼沒有重複
        exists = db.query(Household).filter(Household.invite_code == code).first()
        if not exists:
            invite_code = code
            break

    db_household = Household(
        name=household_in.name,
        invite_code=invite_code
    )
    db.add(db_household)
    db.commit()
    db.refresh(db_household)

    # 將目前使用者加入此家庭
    current_user.household_id = db_household.id
    db.commit()
    db.refresh(db_household)

    return db_household

@router.get("/me", response_model=schemas.Household)
def get_my_household(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """獲取目前使用者所屬的家庭"""
    if not current_user.household_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="目前使用者尚未加入任何家庭",
        )
    
    household = db.query(Household).filter(Household.id == current_user.household_id).first()
    if not household:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="找不到所屬家庭",
        )
    return household

@router.post("/join/{invite_code}", response_model=schemas.Household)
def join_household(
    invite_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """輸入邀請碼加入現有的家庭"""
    # 尋找對應的家庭
    household = db.query(Household).filter(Household.invite_code == invite_code.upper()).first()
    if not household:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="無效的邀請碼，找不到該家庭",
        )
    
    # 將使用者加入家庭
    current_user.household_id = household.id
    db.commit()
    db.refresh(household)

    return household
