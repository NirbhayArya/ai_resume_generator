from typing import Any

from fastapi import HTTPException
from sqlalchemy.orm import Session

from repositories.resume_repository import ResumeRepository
from repositories.user_repository import UserRepository


def make_resume_primary(
    username: str,
    resume_id: int,
    db: Session,
) -> dict[str, Any]:
    """
    Make a user's resume the primary resume.
    """

    user_repository = UserRepository(db)
    user = user_repository.get_user_by_username(username)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    resume_repository = ResumeRepository(db)

    try:
        resume = resume_repository.make_resume_primary(
            user_id=user.id,
            resume_id=resume_id,
        )

        return {
            "id": resume.id,
            "title": resume.title,
            "message": "Resume set as primary successfully.",
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc


def get_user_resumes(
    username: str,
    db: Session,
) -> list[dict[str, Any]]:
    """
    Get all resumes belonging to a user.

    Only resume ID and title are returned.
    """

    user_repository = UserRepository(db)
    user = user_repository.get_user_by_username(username)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    resume_repository = ResumeRepository(db)

    resumes = resume_repository.get_resumes_for_user(user.id)

    return [
        {
            "id": resume.id,
            "title": resume.title,
        }
        for resume in resumes
    ]


def get_resume(
    username: str,
    resume_id: int,
    db: Session,
) -> dict[str, Any]:
    """
    Get a specific resume belonging to the authenticated user.
    """

    user_repository = UserRepository(db)
    user = user_repository.get_user_by_username(username)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    resume_repository = ResumeRepository(db)

    resume = resume_repository.get_resume_by_id(
        user_id=user.id,
        resume_id=resume_id,
    )

    if resume is None:
        raise HTTPException(
            status_code=404,
            detail="Resume not found."
        )

    return {
        "id": resume.id,
        "title": resume.title,
        "resume": resume.resume_data,
    }