from langchain_mistralai import ChatMistralAI
from core.config import settings
from schemas.Resume import ResumeFormat

# Initialize the Mistral AI model with the specified parameters
llm = ChatMistralAI(model = "mistral-small", temperature=0, api_key = settings.MISTRAL_API_KEY)

# Create a structured output version of the model that adheres to the ResumeFormat schema
llm_with_format = llm.with_structured_output(ResumeFormat)

