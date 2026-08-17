from core.database import Base
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime

class User(Base):
  __tablename__ = "users"
  
  id = Column(Integer, primary_key= True)
  username = Column(String, unique=True, index=True)
  hashed_password = Column(String)
  primary_resume = Column(Integer, ForeignKey("resumes.id"), nullable=True)
  credits = Column(Integer, default = 30)
  created_at = Column(DateTime, default=datetime.utcnow)
