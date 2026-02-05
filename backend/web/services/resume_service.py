"""Resume service: upload, parse, store. Uses ResumeRepository and resume_parser."""

import uuid
from pathlib import Path

from web.config import get_settings

# Resolve upload_dir relative to backend/ when not absolute
_BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
from web.core.exceptions import NotFoundError, ValidationError
from web.repositories.resume_repository import ResumeRepository
from web.schemas.resume import ResumeResponse
from web.services.resume_parser import extract_text_from_docx, extract_text_from_pdf
from web.ai_engine.service import AIEngine


class ResumeService:
    """Orchestrates resume upload, parsing, and persistence."""

    def __init__(self, resume_repo: ResumeRepository) -> None:
        self._resume_repo = resume_repo

    async def upload(self, user_id: uuid.UUID, filename: str, file_content: bytes) -> ResumeResponse:
        """Save file to upload dir, parse PDF or DOCX, create DB record. Raises if unsupported type or too large."""
        settings = get_settings()
        if len(file_content) > settings.max_upload_bytes:
            raise ValidationError(f"File too large (max {settings.max_upload_bytes // (1024*1024)} MB)")
        lower = filename.lower()
        if not (lower.endswith(".pdf") or lower.endswith(".docx")):
            raise ValidationError("Resume must be PDF or Word (.docx). For .doc files, save as PDF or DOCX first.")

        upload_dir = Path(settings.upload_dir)
        if not upload_dir.is_absolute():
            upload_dir = _BACKEND_DIR / upload_dir
        upload_dir.mkdir(parents=True, exist_ok=True)
        file_id = uuid.uuid4()
        safe_name = f"{file_id.hex}_{filename}"
        file_path = upload_dir / safe_name
        file_path.write_bytes(file_content)

        parsed_text = None
        parsed_data: dict | None = None
        try:
            if lower.endswith(".pdf"):
                parsed_text = extract_text_from_pdf(file_path)
            else:
                parsed_text = extract_text_from_docx(file_path)
            if parsed_text:
                engine = AIEngine()
                parsed_data = await engine.extract_resume_details(parsed_text)
            else:
                parsed_data = {"name": "", "email": "", "role": "", "skills": [], "experience": [], "projects": []}
        except Exception as e:
            parsed_text = ""
            parsed_data = {"name": "", "email": "", "role": "", "skills": [], "experience": [], "projects": [], "parse_error": str(e)}

        resume = await self._resume_repo.create(
            user_id=user_id,
            filename=filename,
            file_path=str(file_path),
            parsed_text=parsed_text or None,
            parsed_data=parsed_data,
        )
        return ResumeResponse.model_validate(resume)

    def _has_structured_parsed_data(self, parsed_data: dict | None) -> bool:
        """True if parsed_data has the structured format (name, skills, etc.)."""
        if not parsed_data or not isinstance(parsed_data, dict):
            return False
        return "name" in parsed_data

    async def _ensure_parsed_data_structured(self, resume) -> None:
        """If resume has parsed_text but parsed_data is old format, re-extract and update."""
        if not resume.parsed_text or self._has_structured_parsed_data(resume.parsed_data):
            return
        try:
            engine = AIEngine()
            parsed_data = await engine.extract_resume_details(resume.parsed_text)
            await self._resume_repo.update_parsed(resume.id, resume.parsed_text, parsed_data)
            resume.parsed_data = parsed_data
        except Exception:
            pass

    async def get_by_id(self, resume_id: uuid.UUID, user_id: uuid.UUID) -> ResumeResponse:
        """Get one resume; 404 if not found or not owner."""
        resume = await self._resume_repo.get_by_id(resume_id, user_id=user_id)
        if not resume:
            raise NotFoundError("Resume not found")
        await self._ensure_parsed_data_structured(resume)
        return ResumeResponse.model_validate(resume)

    async def list_for_user(self, user_id: uuid.UUID) -> list[ResumeResponse]:
        """List all resumes for the user. Backfills structured parsed_data for old resumes."""
        resumes = await self._resume_repo.list_by_user(user_id)
        for r in resumes:
            await self._ensure_parsed_data_structured(r)
        return [ResumeResponse.model_validate(r) for r in resumes]
