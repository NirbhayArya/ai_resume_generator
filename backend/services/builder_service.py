from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ai.chains import generate_resume
from models.Resume import Resume
from repositories.resume_repository import ResumeRepository
from repositories.user_repository import UserRepository
from services.pdf_service import extract_text, clean_text


def build_resume(
    file_bytes: bytes,
    username: str,
    db: Session,
    title: str = "Generated Resume",
) -> dict[str, Any]:
    """
    Extract text from an uploaded resume PDF, clean it, generate
    a structured ATS-friendly resume, and store it in the database.

    Returns:
        dict: {
            "size": file size in bytes,
            "text": cleaned extracted resume text,
            "resume": generated resume data,
            "resume_id": database ID,
            "title": resume title
        }
    """

    try:
        # -----------------------------------
        # 1. Find the user
        # -----------------------------------
        user_repository = UserRepository(db)
        user = user_repository.get_user_by_username(username)

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found."
            )

        # -----------------------------------
        # 2. Extract text from PDF
        # -----------------------------------
        raw_text = extract_text(file_bytes)

        # -----------------------------------
        # 3. Clean extracted text
        # -----------------------------------
        cleaned_text = clean_text(raw_text)

        if not cleaned_text.strip():
            raise ValueError(
                "No readable text was found in the uploaded PDF."
            )

        # -----------------------------------
        # 4. Generate structured resume
        # -----------------------------------
        generated_resume = generate_resume(cleaned_text)

        # -----------------------------------
        # 5. Convert Pydantic model to dict
        # -----------------------------------
        if hasattr(generated_resume, "model_dump"):
            resume_payload = generated_resume.model_dump()
        else:
            resume_payload = generated_resume.dict()

        # -----------------------------------
        # 6. Store resume in database
        # -----------------------------------
        resume_repository = ResumeRepository(db)

        saved_resume: Resume = resume_repository.create_resume(
            user_id=user.id,
            title=title,
            resume_data=resume_payload,
        )

        # -----------------------------------
        # 7. Return response
        # -----------------------------------
        return {
            "size": len(file_bytes),
            "text": cleaned_text,
            "resume": resume_payload,
            "resume_id": saved_resume.id,
            "title": saved_resume.title,
        }

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Unable to process and save the resume."
        ) from exc