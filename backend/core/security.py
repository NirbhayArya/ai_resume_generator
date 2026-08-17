from core.config import settings
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone
from fastapi import HTTPException, Depends

Oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password:str):
  return pwd_context.hash(password)

def verify_password(password:str, hashed:str):
  return pwd_context.verify(password,hashed)

def create_token(data:dict):
  payload = data.copy()
  exp = datetime.now(timezone.utc) + timedelta(minutes=settings.TOKEN_EXPIRE_MINUTES)
  payload.update({"exp":exp})
  return jwt.encode(payload, settings.SECRET_KEY,algorithm="HS256")

def verify_token(token:str = Depends(Oauth2_scheme)):
  try:
    payload = jwt.decode(token,settings.SECRET_KEY,algorithms=["HS256"])
    username:str = payload["sub"]
    if username is None:
      raise HTTPException(status_code=403,detail="Token is invalid of expired")
    return payload
  except JWTError:
    raise HTTPException(status_code=403, detail="Token is invalid of expired")