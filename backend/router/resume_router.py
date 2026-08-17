from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session
from core.security import verify_token
from core.database import get_db
from services.builder_service import build_resume
from services.rewrite_service import rewriter_service
from services.resume_service import (
    make_resume_primary,
    get_user_resumes,
    get_resume,
)
from schemas.Resume import (
    BuildResumeResponse, 
    RewriteResumeResponse,
    ResumeListResponse,
    ResumeResponse,
    MakePrimaryResumeResponse,
)


router = APIRouter(prefix="/resume",tags=["Rusume"])

MAX_FILE_SIZE = 5 * 1024 * 1024 # 5 MB
  
@router.post("/build", response_model=BuildResumeResponse)
async def build_resume_route(title: str, file: UploadFile = File(...), payload: dict = Depends(verify_token), db: Session = Depends(get_db)):
        # Check filename
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file provided."
        )

    # Check extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # Read file
    file_bytes = await file.read()

    # Check file size
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must be less than 5 MB."
        )

    # Check PDF signature
    if not file_bytes.startswith(b"%PDF"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file."
        )
    
    result = build_resume(
        file_bytes=file_bytes,
        username=payload["sub"],
        db=db,
        title=title,
    )
    return result


@router.post("/rewrite", response_model=RewriteResumeResponse)
async def rewrite_resume_route(title: str, job_description: str, payload: dict = Depends(verify_token), db: Session = Depends(get_db)):
    result = rewriter_service(
        title=title,
        username=payload["sub"],
        db=db,
        job_description=job_description,
    )
    return result


@router.patch(
    "/{resume_id}/primary",
    response_model=MakePrimaryResumeResponse,
)
async def make_resume_primary_route(
    resume_id: int,
    payload: dict = Depends(verify_token),
    db: Session = Depends(get_db),
):
    return make_resume_primary(
        username=payload["sub"],
        resume_id=resume_id,
        db=db,
    )
    
    
@router.get(
    "/",
    response_model=ResumeListResponse,
)
async def get_all_resumes(
    payload: dict = Depends(verify_token),
    db: Session = Depends(get_db),
):
    resumes = get_user_resumes(
        username=payload["sub"],
        db=db,
    )

    return {
        "resumes": resumes
    }
    

@router.get(
    "/{resume_id}",
    response_model=ResumeResponse,
)
async def get_resume_by_id(
    resume_id: int,
    payload: dict = Depends(verify_token),
    db: Session = Depends(get_db),
):
    return get_resume(
        username=payload["sub"],
        resume_id=resume_id,
        db=db,
    )


        