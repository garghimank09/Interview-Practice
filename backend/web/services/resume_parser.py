"""
Resume parsing: extract text from PDF and DOCX.
PDF: pdfplumber first, PyMuPDF fallback. DOCX: python-docx (paragraphs + tables).
Structured extraction (skills, experience) is done in ai_engine.
"""

from pathlib import Path


def extract_text_from_docx(file_path: str | Path) -> str:
    """
    Extract raw text from a .docx file (paragraphs and table cells).
    Returns concatenated text suitable for resume parsing.
    """
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Resume file not found: {path}")

    try:
        from docx import Document
    except ImportError as e:
        raise ValueError("DOCX support requires python-docx. Install with: pip install python-docx") from e

    doc = Document(path)
    parts: list[str] = []
    for p in doc.paragraphs:
        if p.text.strip():
            parts.append(p.text.strip())
    for table in doc.tables:
        for row in table.rows:
            row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_text:
                parts.append(" ".join(row_text))
    return "\n\n".join(parts).strip() if parts else ""


def extract_text_from_pdf(file_path: str | Path) -> str:
    """
    Extract raw text from a PDF file. Tries pdfplumber first, then PyMuPDF.
    Returns concatenated text from all pages.
    """
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"Resume file not found: {path}")

    text_parts: list[str] = []

    try:
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    text_parts.append(t)
    except Exception:
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(path)
            for page in doc:
                text_parts.append(page.get_text())
            doc.close()
        except Exception as e:
            raise ValueError(f"Could not parse PDF: {e}") from e

    return "\n\n".join(text_parts).strip() if text_parts else ""
