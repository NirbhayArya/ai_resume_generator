from sqlalchemy.orm import Session
from models.User import User
from schemas.User import createUserReq, createUserRes
from core.security import hash_password, verify_password, create_token
from fastapi import HTTPException, status
from repositories.user_repository import UserRepository


class AuthService:
    def __init__(self, repository: UserRepository):
        self.user_repository = repository

    def register_user(self, user: createUserReq) -> createUserRes:
        existing_user = self.user_repository.get_user_by_username(user.username)
        if existing_user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already exists")
        
        hashed_password = hash_password(user.password)
        return self.user_repository.create_user(user, hashed_password)

    def authenticate_user(self, username: str, password: str) -> str:
        user = self.user_repository.get_user_by_username(username)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
        
        access_token = create_token(data={"sub": user.username})
        return {"access_token":access_token, "token_type":"bearer"}
      