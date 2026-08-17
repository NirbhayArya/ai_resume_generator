import re
import fitz  # PyMuPDF


def extract_text(file_bytes: bytes) -> str:
    """
    Extract text from a PDF file.
    """
    text = []

    with fitz.open(stream=file_bytes, filetype="pdf") as pdf:
        for page in pdf:
            text.append(page.get_text())

    return "\n".join(text)


def clean_text(text: str) -> str:
    """
    Clean extracted resume text.
    """

    # Normalize line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Remove excessive spaces/tabs
    text = re.sub(r"[ \t]+", " ", text)

    # Remove excessive blank lines
    text = re.sub(r"\n\s*\n+", "\n\n", text)

    # Remove spaces around newlines
    text = re.sub(r" *\n *", "\n", text)

    # Remove leading/trailing whitespace
    text = text.strip()

    return text