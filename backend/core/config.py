from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
  PROJECT_NAME: str
  DB_URL: str 
  SECRET_KEY: str
  TOKEN_EXPIRE_MINUTES: int
  MISTRAL_API_KEY: str
  
  model_config = SettingsConfigDict(env_file=".env")
  
  
settings = Settings()
  