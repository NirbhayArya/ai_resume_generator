from sqlalchemy.orm import Session
from models.User import User
from schemas.User import createUserReq, createUserRes

class UserRepository:
  
  def __init__(self, db: Session):
        self.db = db

  def create_user(self, user: createUserReq, hashed_password: str) -> createUserRes:
      new_user = User(username=user.username, hashed_password=hashed_password)
      self.db.add(new_user)
      self.db.commit()
      self.db.refresh(new_user)
      return createUserRes(username=new_user.username, id=new_user.id)

  def get_user_by_username(self, username: str) -> User:
      return self.db.query(User).filter(User.username == username).first()