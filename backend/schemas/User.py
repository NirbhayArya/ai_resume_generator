from pydantic import BaseModel

class createUserReq(BaseModel):
  username:str
  password:str
  
class createUserRes(BaseModel):
  username: str
  id: int