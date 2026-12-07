from typing import List
from app.schemas.report import ExtractedParameter


def extract_parameters_from_document(file_bytes: bytes, filename: str) -> List[ExtractedParameter]:
    """
    OCR & structured parameter extraction abstraction.
    In development/mock mode, returns clearly labeled sample structured parameters.
    """
    return [
        ExtractedParameter(
            name="Hemoglobin",
            originalValue="14.2",
            numericValue=14.2,
            unit="g/dL",
            referenceRange="13.5 - 17.5",
            status="Within stated range",
            confidence=0.95,
        ),
        ExtractedParameter(
            name="Fasting Glucose",
            originalValue="104",
            numericValue=104.0,
            unit="mg/dL",
            referenceRange="70 - 99",
            status="Above stated range",
            confidence=0.92,
        ),
    ]
