import io
import pypdfium2 as pdfium
import docx

def parse_pdf(file_bytes: bytes) -> str:
    # Use pypdfium2 which is fast and robust
    text = ""
    pdf = pdfium.PdfDocument(file_bytes)
    for i in range(len(pdf)):
        page = pdf[i]
        textpage = page.get_textpage()
        text += textpage.get_text_range() + "\n"
        textpage.close()
        page.close()
    pdf.close()
    return text

def parse_docx(file_bytes: bytes) -> str:
    doc = docx.Document(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs])

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    if filename.lower().endswith(".pdf"):
        return parse_pdf(file_bytes)
    elif filename.lower().endswith(".docx"):
        return parse_docx(file_bytes)
    else:
        raise ValueError("Unsupported file format. Please upload PDF or DOCX.")
