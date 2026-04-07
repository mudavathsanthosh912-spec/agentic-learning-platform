import os
import zipfile
from PyPDF2 import PdfReader

ALLOWED_TEXT_EXT = {
    ".txt", ".md", ".csv", ".json", 
    ".py", ".js", ".java", ".cpp", ".c", ".h", ".cs", 
    ".html", ".css", ".jsx", ".tsx"
}

def extract_text_from_file(file_path: str, max_chars: int = 20000) -> str:
    """
    Extracts text context from a file. Handles PDFs, ZIP archives, and raw text files.
    """
    if not os.path.exists(file_path):
        return ""

    ext = os.path.splitext(file_path.lower())[1]
    extracted_text = ""

    try:
        if ext == ".pdf":
            reader = PdfReader(file_path)
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    extracted_text += text + "\n"
        
        elif ext == ".zip":
            # Extract from all readable files in the ZIP archive
            with zipfile.ZipFile(file_path, 'r') as z:
                # Limit to 50 files to prevent zip bombs
                files_to_read = z.namelist()[:50]
                for filename in files_to_read:
                    f_ext = os.path.splitext(filename.lower())[1]
                    if f_ext in ALLOWED_TEXT_EXT:
                        with z.open(filename) as f:
                            try:
                                content = f.read().decode('utf-8', errors='ignore')
                                extracted_text += f"\n--- File: {filename} ---\n{content}\n"
                            except Exception:
                                pass
        
        elif ext in ALLOWED_TEXT_EXT:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                extracted_text = f.read()
        
        else:
            extracted_text = f"Unsupported file type: {ext}"

    except Exception as e:
        extracted_text = f"Error extracting file content: {str(e)}"

    return extracted_text[:max_chars]
