from fastapi import APIRouter, Depends
from fastapi.security import  OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from core.security import verify_token
from services.auth_service import AuthService
from schemas.User import createUserReq, createUserRes
from dependencies.auth import get_auth_service

router = APIRouter(prefix="/auth",tags=["Auth"])

@router.post("/register", response_model=createUserRes)
async def register_user(user: createUserReq, auth_service: AuthService = Depends(get_auth_service)):
    return auth_service.register_user(user)
  
@router.post("/token")
async def get_token(form_data: OAuth2PasswordRequestForm = Depends(), auth_service: AuthService = Depends(get_auth_service)):
    return auth_service.authenticate_user(form_data.username, form_data.password)
  
@router.get("/verify-token")
async def verify_user_token(req: str, payload: dict = Depends(verify_token)):
    return {"message": "Token is valid", "username": payload["sub"]}