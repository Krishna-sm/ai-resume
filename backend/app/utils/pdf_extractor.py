import os
from pypdf import PdfReader

def extract_text_from_pdf(file_path: str) -> str:
    """
    Extracts raw text stream from all pages of a PDF file using PyPDF.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"PDF file not found at {file_path}")

    text_content = []
    try:
        reader = PdfReader(file_path)
        for page_idx, page in enumerate(reader.pages):
            page_text = page.extract_text()
            if page_text:
                text_content.append(page_text)
    except Exception as e:
        raise ValueError(f"Failed to parse PDF contents: {str(e)}")

    full_text = "\n".join(text_content).strip()
    return full_text
