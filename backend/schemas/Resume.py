from pydantic import BaseModel, Field

# Define the Pydantic model for the resume format
class ResumeFormat(BaseModel):
    personal_info: dict = Field(..., description="Personal information including name, contact details, and LinkedIn profile.")
    summary: str = Field(..., description="A brief summary of the candidate's professional background and career objectives.")
    experience: list[str] = Field(..., description="List of work experiences.")
    education: list[str] = Field(..., description="List of educational qualifications.")
    projects: list[str] = Field(..., description="List of relevant projects.")
    skills: list[str] = Field(..., description="List of technical and soft skills.")
    certifications: list[str] = Field(..., description="List of relevant certifications.")
    


class BuildResumeResponse(BaseModel):
    size: int
    text: str
    resume: ResumeFormat
    resume_id: int
    title: str
    
class RewriteResumeResponse(BaseModel):
    resume_json: ResumeFormat
    resume_id: int
    title: str
    source_resume_id: int
    
    
class ResumeListItem(BaseModel):
    id: int
    title: str


class ResumeListResponse(BaseModel):
    resumes: list[ResumeListItem]


class ResumeResponse(BaseModel):
    id: int
    title: str
    resume: ResumeFormat


class MakePrimaryResumeResponse(BaseModel):
    id: int
    title: str
    message: str
    