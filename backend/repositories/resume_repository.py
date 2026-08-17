from sqlalchemy.orm import Session

from models.Resume import Resume
from models.User import User


class ResumeRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_resume(
        self,
        user_id: int,
        title: str,
        resume_data: dict,
        is_primary: bool = False,
    ) -> Resume:
        user = self._get_user(user_id)
        if user is None:
            raise ValueError("User not found")

        new_resume = Resume(
            user_id=user_id,
            title=title,
            resume_data=resume_data,
        )
        self.db.add(new_resume)
        self.db.flush()  # so we get the new resume id

        if is_primary or user.primary_resume is None:
            self._set_primary_resume(user, new_resume.id)

        self.db.commit()
        self.db.refresh(new_resume)
        return new_resume

    def make_resume_primary(self, user_id: int, resume_id: int) -> Resume:
        user = self._get_user(user_id)
        if user is None:
            raise ValueError("User not found")

        resume = (
            self.db.query(Resume)
            .filter(Resume.id == resume_id, Resume.user_id == user_id)
            .first()
        )
        if resume is None:
            raise ValueError("Resume not found for this user")

        if user.primary_resume == resume_id:
            return resume

        self._set_primary_resume(user, resume_id)
        self.db.commit()
        self.db.refresh(resume)
        return resume

    def get_resumes_for_user(self, user_id: int) -> list[Resume]:
        return (
            self.db.query(Resume)
            .filter(Resume.user_id == user_id)
            .order_by(Resume.created_at.desc())
            .all()
        )

    def get_resume_by_id(self, user_id: int, resume_id: int) -> Resume | None:
        return (
            self.db.query(Resume)
            .filter(Resume.id == resume_id, Resume.user_id == user_id)
            .first()
        )

    def get_primary_resume(self, user_id: int) -> Resume | None:
        primary_resume_id = (
            self.db.query(User.primary_resume)
            .filter(User.id == user_id)
            .scalar()
        )

        if not primary_resume_id:
            return None

        return (
            self.db.query(Resume)
            .filter(Resume.id == primary_resume_id, Resume.user_id == user_id)
            .first()
        )

    def _set_primary_resume(self, user: User, resume_id: int) -> None:
        user.primary_resume = resume_id
        self.db.add(user)
        self.db.flush()

    def _get_user(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()