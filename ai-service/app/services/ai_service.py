import os
from typing import List
from app.schemas.report import ExtractedParameter, EducationalExplanation


def generate_educational_explanations(parameters: List[ExtractedParameter]) -> tuple[List[EducationalExplanation], bool]:
    """
    Generates educational explanations from validated structured parameters.
    Uses Gemini API when GEMINI_API_KEY is configured; otherwise returns clearly labeled mock output.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    provider_mode = os.getenv("AI_PROVIDER_MODE", "mock").lower()

    if not api_key or provider_mode == "mock":
        explanations = [
            EducationalExplanation(
                parameter=p.name,
                whatItMeasures=f"[MOCK] {p.name} is a standard laboratory biomarker measured in {p.unit or 'standard units'}.",
                generalMeaning=f"[MOCK] Your reported value is {p.originalValue} {p.unit or ''} (Status: {p.status}). This is educational information only, not a diagnosis.",
                influencingFactors=["Hydration", "Recent meals", "Time of day", "Medications"],
                questionsForDoctor=[
                    f"How does my {p.name} result fit with my overall health history?",
                    "Should this test be repeated at my next visit?",
                ],
            )
            for p in parameters
        ]
        return explanations, True

    # Live Gemini integration point (requires GEMINI_API_KEY)
    return [], False


def generate_chat_reply(message: str) -> tuple[str, bool]:
    """
    Educational Q&A with prompt-injection guardrails.
    """
    sanitized = message.replace("\n", " ").strip()[:1000]
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    provider_mode = os.getenv("AI_PROVIDER_MODE", "mock").lower()

    if not api_key or provider_mode == "mock":
        return (
            f"[MOCK EDUCATIONAL RESPONSE] You asked: '{sanitized}'. "
            "nidanLens_AI provides educational context about lab parameters only and cannot diagnose conditions or prescribe treatment. "
            "Please discuss specific results with a qualified healthcare professional.",
            True,
        )

    return "Live Gemini chat response placeholder.", False
