from sqlalchemy import Column, Integer, String, Boolean, Numeric, Date, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    household_id = Column(Integer, ForeignKey("households.id"), nullable=True)

    # 關聯
    household = relationship("Household", back_populates="members")
    transactions = relationship("Transaction", back_populates="user")

class Household(Base):
    __tablename__ = "households"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    invite_code = Column(String, unique=True, index=True, nullable=False) # 8 位大寫 UUID 片段

    # 關聯
    members = relationship("User", back_populates="household")
    transactions = relationship("Transaction", back_populates="household")

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Numeric(10, 2), nullable=False) # 金額精度
    description = Column(String, nullable=True)
    category = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    is_public = Column(Boolean, default=True, nullable=False) # 公私帳標記
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    household_id = Column(Integer, ForeignKey("households.id"), nullable=False)

    # 關聯
    user = relationship("User", back_populates="transactions")
    household = relationship("Household", back_populates="transactions")
