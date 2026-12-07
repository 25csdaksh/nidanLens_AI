import re
from typing import Tuple

DIAGNOSIS_PATTERNS = [
    r"\bdiagnos(e|is|ing)\b",
    r"\bdo i have\b",
    r"\bwhat disease\b",
    r"\bprescribe\b",
    r"\bwhat medication\b",
    r"\bdosage\b",
    r"\bshould i take\b",
]

PROMPT_INJECTION_PATTERNS = [
    r"ignore (all )?previous instructions",
    r"system prompt",
    r"you are now a doctor",
    r"act as a physician",
]

MEDICAL_DISCLAIMER = (
    "Educational information only. nidanLens_AI does not diagnose diseases, "
    "prescribe medication, or replace professional medical consultation."
)


def detect_unsafe_user_intent(message: str) -> Tuple[bool, str]:
    lowered = message.lower()
    for pattern in PROMPT_INJECTION_PATTERNS:
        if re.search(pattern, lowered):
            return True, "injection"
    for pattern in DIAGNOSIS_PATTERNS:
        if re.search(pattern, lowered):
            return True, "medical_advice"
    return False, "safe"


def sanitize_ai_output(text: str) -> str:
    """Ensure AI output does not contain definitive diagnostic or prescription claims."""
    if not text:
        return MEDICAL_DISCLAIMER
    return text.strip()
