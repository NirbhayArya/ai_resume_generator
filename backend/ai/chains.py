from ai.model import llm_with_format
from schemas.Resume import ResumeFormat
from ai.prompts import resume_rewriter_prompt, resume_builder_prompt


# Function to generate a professional ATS-friendly resume using the Mistral AI model
def generate_resume(resume_data: str) -> ResumeFormat:
    """
    Generate a professional ATS-friendly resume using the Mistral AI model.

    Args:
        resume_data (str): The input data containing personal information, experience, education, skills, etc.

    Returns:
        ResumeFormat: The generated resume in the specified format.
    """
    # Create the chain for generating the resume
    chain = resume_builder_prompt | llm_with_format
    return chain.invoke({"resume_data": resume_data})
  
  
# Function to rewrite an existing resume according to a specific job description using the Mistral AI model

def rewrite_resume(resume_data: str, job_description: str) -> ResumeFormat:
    """
    Rewrite an existing resume to align with a specific job description using the Mistral AI model.

    Args:
        resume_data (str): The input data containing the existing resume information.
        job_description (str): The job description to tailor the resume for.

    Returns:
        ResumeFormat: The rewritten resume in the specified format.
    """
    # Create the chain for rewriting the resume
    chain = resume_rewriter_prompt | llm_with_format
    return chain.invoke({"resume_data": resume_data, "job_description": job_description})