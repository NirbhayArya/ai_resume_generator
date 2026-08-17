import json
from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ai.chains import rewrite_resume
from models.Resume import Resume
from repositories.resume_repository import ResumeRepository
from repositories.user_repository import UserRepository


def rewriter_service(
    title: str,
    username: str,
    db: Session,
    job_description: str,
) -> dict[str, Any]:
    """
    Rewrite the user's primary resume according to a job description
    and store the rewritten resume as a new resume in the database.

    Args:
        title: Title for the newly generated resume.
        username: Username of the authenticated user.
        db: SQLAlchemy database session.
        job_description: Job description used to tailor the resume.

    Returns:
        dict containing:
            - resume_json: rewritten resume data
            - resume_id: ID of the newly created resume
            - title: title of the new resume
            - source_resume_id: ID of the original primary resume
    """

    try:
        # -----------------------------------
        # 1. Validate job description
        # -----------------------------------
        if not job_description.strip():
            raise HTTPException(
                status_code=400,
                detail="Job description cannot be empty."
            )

        # -----------------------------------
        # 2. Find the user
        # -----------------------------------
        user_repository = UserRepository(db)

        user = user_repository.get_user_by_username(username)

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found."
            )

        # -----------------------------------
        # 3. Get user's primary resume
        # -----------------------------------
        resume_repository = ResumeRepository(db)

        primary_resume = resume_repository.get_primary_resume(user.id)

        if primary_resume is None:
            raise HTTPException(
                status_code=404,
                detail="No primary resume found for this user. Please build a resume first."
            )

        # -----------------------------------
        # 4. Convert resume data to JSON string
        # -----------------------------------
        resume_data = json.dumps(
            primary_resume.resume_data,
            ensure_ascii=False,
        )

        # -----------------------------------
        # 5. Rewrite resume using AI
        # -----------------------------------
        rewritten_resume = rewrite_resume(
            resume_data=resume_data,
            job_description=job_description,
        )

        # -----------------------------------
        # 6. Convert Pydantic model to dict
        # -----------------------------------
        if hasattr(rewritten_resume, "model_dump"):
            resume_payload = rewritten_resume.model_dump()
        else:
            resume_payload = rewritten_resume.dict()

        # -----------------------------------
        # 7. Store rewritten resume
        # -----------------------------------
        saved_resume: Resume = resume_repository.create_resume(
            user_id=user.id,
            title=title,
            resume_data=resume_payload,
            is_primary=False,
        )

        # -----------------------------------
        # 8. Return response
        # -----------------------------------
        return {
            "resume_json": resume_payload,
            "resume_id": saved_resume.id,
            "title": saved_resume.title,
            "source_resume_id": primary_resume.id,
        }

    except HTTPException:
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to rewrite and save the resume."
        ) from exc