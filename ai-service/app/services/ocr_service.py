import io
import os
import re
from typing import List, Tuple
from PIL import Image, ImageOps
import pytesseract
from pypdf import PdfReader
from app.schemas.report import ExtractedParameter


class OCRExtractionError(Exception):
    pass


NON_CLINICAL_KEYWORDS = {
    "patient name",
    "patient id",
    "age",
    "gender",
    "sex",
    "report date",
    "sample collection",
    "report time",
    "sample type",
    "referred by",
    "phone",
    "mobile",
    "address",
    "website",
    "email",
    "reg. no",
    "reg no",
    "page",
    "invoice",
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
}


def is_non_clinical_metadata(name: str) -> bool:
    lowered = name.strip().lower()
    if sum(1 for c in lowered if c.isalpha()) < 2:
        return True
    if any(kw in lowered for kw in NON_CLINICAL_KEYWORDS):
        return True
    if re.search(r"\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b", lowered):
        return True
    return False


CANONICAL_MAP = {
    "hemoglobin": "Hemoglobin",
    "hemoglobin (hb)": "Hemoglobin",
    "hb": "Hemoglobin",
    "hgb": "Hemoglobin",
    "fasting glucose": "Fasting Glucose",
    "glucose fasting": "Fasting Glucose",
    "total leukocyte count (tlc)": "White Blood Cell Count (TLC)",
    "wbc": "White Blood Cell Count",
    "red blood cell count (rbc)": "Red Blood Cell Count (RBC)",
    "rbc": "Red Blood Cell Count",
    "platelet count": "Platelet Count",
    "platelets": "Platelet Count",
    "total cholesterol": "Total Cholesterol",
    "triglycerides": "Triglycerides",
    "hdl cholesterol": "HDL Cholesterol",
    "ldl cholesterol (calculated)": "LDL Cholesterol",
    "tsh": "Thyroid Stimulating Hormone (TSH)",
    "hba1c": "Hemoglobin A1c",
}

LINE_PATTERN = re.compile(
    r"^(?P<name>[A-Za-z][A-Za-z0-9\s\(\)\/\.\-]+?)\s*[:\-]?\s+(?P<value>\d[\d,]*(?:\.\d+)?)\s*(?:[↑↓])?\s*(?P<unit>[a-zA-Z/%µ]+)?(?:\s*\(?(?:Ref(?:erence)?\s*[:\-]?\s*)?(?:(?P<low>\d[\d,]*(?:\.\d+)?)\s*[-–]\s*(?P<high>\d[\d,]*(?:\.\d+)?)|(?P<op>[<>]=?)\s*(?P<bound>\d[\d,]*(?:\.\d+)?))\)?)?$",
    re.IGNORECASE,
)


def _to_float(val: str | None) -> float | None:
    if not val:
        return None
    try:
        return float(val.replace(",", ""))
    except ValueError:
        return None


def _classify_status(
    numeric_val: float | None,
    low_str: str | None,
    high_str: str | None,
    op: str | None = None,
    bound_str: str | None = None,
) -> str:
    if numeric_val is None:
        return "Not assessable"
    if op and bound_str:
        bound = _to_float(bound_str)
        if bound is None:
            return "Not assessable"
        if op == "<" and numeric_val >= bound:
            return "Above stated range"
        if op == "<" and numeric_val < bound:
            return "Within stated range"
        if op == ">" and numeric_val <= bound:
            return "Below stated range"
        if op == ">" and numeric_val > bound:
            return "Within stated range"
    if not low_str or not high_str:
        return "Not assessable"
    low, high = _to_float(low_str), _to_float(high_str)
    if low is None or high is None:
        return "Not assessable"
    if numeric_val < low:
        return "Below stated range"
    if numeric_val > high:
        return "Above stated range"
    return "Within stated range"


def parse_structured_parameters(text: str) -> List[ExtractedParameter]:
    results: List[ExtractedParameter] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or len(line) < 4:
            continue
        match = LINE_PATTERN.match(line)
        if not match:
            continue

        orig_name = match.group("name").strip()
        if is_non_clinical_metadata(orig_name):
            continue
        canonical = CANONICAL_MAP.get(orig_name.lower(), orig_name)
        val_str = match.group("value")
        unit = match.group("unit")
        low_str = match.group("low")
        high_str = match.group("high")
        op = match.group("op")
        bound_str = match.group("bound")

        num_val = _to_float(val_str)

        if low_str and high_str:
            ref_range = f"{low_str} - {high_str}"
        elif op and bound_str:
            ref_range = f"{op} {bound_str}"
        else:
            ref_range = None

        status = _classify_status(num_val, low_str, high_str, op, bound_str)
        confidence = 0.9 if (num_val is not None and ref_range) else 0.72
        verification = "pending" if confidence >= 0.8 else "flagged"

        results.append(
            ExtractedParameter(
                canonicalName=canonical,
                originalName=orig_name,
                value=val_str,
                numericValue=num_val,
                unit=unit,
                referenceRange=ref_range,
                sourceText=line,
                status=status,
                extractionConfidence=confidence,
                verificationStatus=verification,
            )
        )
    return results


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        if reader.is_encrypted:
            raise OCRExtractionError("Password-protected PDFs are not supported.")
        pages_text = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages_text).strip()
    except OCRExtractionError:
        raise
    except Exception as exc:
        raise OCRExtractionError(f"Failed to read PDF: {exc}") from exc


def extract_parameters_from_document(
    file_bytes: bytes, filename: str
) -> Tuple[List[ExtractedParameter], List[str], bool]:
    ocr_engine = os.getenv("OCR_ENGINE", "auto").lower()

    if ocr_engine == "mock":
        mock_params = [
            ExtractedParameter(
                canonicalName="Hemoglobin",
                originalName="Hemoglobin",
                value="14.2",
                numericValue=14.2,
                unit="g/dL",
                referenceRange="13.5 - 17.5",
                sourceText="Hemoglobin 14.2 g/dL (13.5 - 17.5)",
                status="Within stated range",
                extractionConfidence=0.95,
                verificationStatus="pending",
            ),
            ExtractedParameter(
                canonicalName="Fasting Glucose",
                originalName="Fasting Glucose",
                value="104",
                numericValue=104.0,
                unit="mg/dL",
                referenceRange="70 - 99",
                sourceText="Fasting Glucose 104 mg/dL (70 - 99)",
                status="Above stated range",
                extractionConfidence=0.92,
                verificationStatus="pending",
            ),
        ]
        return mock_params, ["Development mock OCR mode active."], True

    warnings: List[str] = []
    text = ""
    lower_name = filename.lower()
    if lower_name.endswith(".pdf"):
        text = extract_text_from_pdf(file_bytes)
        if not text:
            warnings.append("PDF contains no embedded text; scanned PDF OCR requires Tesseract & Poppler.")
    elif lower_name.endswith((".png", ".jpg", ".jpeg")):
        try:
            img = Image.open(io.BytesIO(file_bytes))
            img = ImageOps.grayscale(img)
            img = ImageOps.autocontrast(img)
            text = pytesseract.image_to_string(img)
        except Exception as exc:
            warnings.append(f"Image OCR failed: {exc}")
    else:
        warnings.append("Unsupported file format for OCR.")

    params = parse_structured_parameters(text) if text else []
    if not params:
        warnings.append("No structured laboratory parameters could be automatically extracted.")
    return params, warnings, False
