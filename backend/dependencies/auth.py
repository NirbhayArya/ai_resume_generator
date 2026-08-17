from sqlalchemy.orm import Session
from core.database import get_db
from fastapi import Depends
from services.auth_service import AuthService
from repositories.user_repository import UserRepository


async def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
  repository = UserRepository(db)
  return AuthService(repository)