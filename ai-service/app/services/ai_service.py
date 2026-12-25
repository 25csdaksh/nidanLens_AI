import os
from typing import List, Tuple
from app.schemas.report import ExtractedParameter, EducationalExplanation
from app.services.gemini_provider import GeminiProvider, GeminiProviderError
from app.services.safety_engine import detect_unsafe_user_intent, MEDICAL_DISCLAIMER


def generate_educational_explanations(
    parameters: List[ExtractedParameter], language: str = "English"
) -> tuple[List[EducationalExplanation], bool]:
    """
    Generates educational explanations from validated structured parameters.
    Uses GeminiProvider when AI_PROVIDER=gemini and GEMINI_API_KEY is set;
    otherwise uses clearly labeled mock output in development mode.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    provider_mode = os.getenv("AI_PROVIDER", os.getenv("AI_PROVIDER_MODE", "mock")).lower()

    if provider_mode == "mock" or not api_key:
        explanations = [
            EducationalExplanation(
                parameter=p.canonicalName,
                whatItMeasures=f"[MOCK - {language}] {p.canonicalName} is a standard laboratory biomarker measured in {p.unit or 'standard units'}.",
                generalMeaning=f"[MOCK - {language}] Your reported value is {p.value} {p.unit or ''} (Status: {p.status}). {MEDICAL_DISCLAIMER}",
                influencingFactors=["Hydration", "Recent meals", "Time of day", "Medications"],
                questionsForDoctor=[
                    f"How does my {p.canonicalName} result fit with my overall health history?",
                    "Should this test be repeated at my next visit?",
                ],
            )
            for p in parameters
        ]
        return explanations, True

    provider = GeminiProvider()
    explanations: List[EducationalExplanation] = []
    batch_input = [
        {
            "parameter": p.canonicalName,
            "value": p.value,
            "unit": p.unit or "",
            "reference_range": p.referenceRange or "Not stated",
        }
        for p in parameters
    ]
    try:
        results, _meta = provider.explain_parameters_batch(batch_input, language=language)
        for res in results:
            explanations.append(
                EducationalExplanation(
                    parameter=res.parameter,
                    whatItMeasures=res.what_it_measures,
                    generalMeaning=res.result_context,
                    influencingFactors=res.possible_influencing_factors,
                    questionsForDoctor=res.questions_for_doctor,
                )
            )
    except GeminiProviderError:
        for p in parameters:
            explanations.append(
                EducationalExplanation(
                    parameter=p.canonicalName,
                    whatItMeasures=f"{p.canonicalName} ({p.unit or 'standard units'}).",
                    generalMeaning=f"Value: {p.value}. Unable to reach AI explanation service. {MEDICAL_DISCLAIMER}",
                    influencingFactors=[],
                    questionsForDoctor=[f"Can you help interpret my {p.canonicalName} result?"],
                )
            )
    return explanations, False


def generate_chat_reply(
    message: str, language: str = "English", context: dict | None = None
) -> Tuple[str, bool]:
    """
    Educational Q&A with deterministic safety filtering and multilingual support.
    """
    unsafe, reason = detect_unsafe_user_intent(message)
    if unsafe:
        if reason == "injection":
            return (
                "I can only provide educational information about laboratory terminology and your verified report parameters. "
                + MEDICAL_DISCLAIMER,
                False,
            )
        return (
            "I cannot diagnose medical conditions, prescribe medications, or recommend dosage changes. "
            "Please consult a qualified healthcare professional for medical advice. "
            + MEDICAL_DISCLAIMER,
            False,
        )

    sanitized = message.replace("\n", " ").strip()[:1000]
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    provider_mode = os.getenv("AI_PROVIDER", os.getenv("AI_PROVIDER_MODE", "mock")).lower()

    if provider_mode == "mock" or not api_key:
        return (
            f"[MOCK EDUCATIONAL RESPONSE - {language}] You asked: '{sanitized}'. "
            f"{MEDICAL_DISCLAIMER}",
            True,
        )

    provider = GeminiProvider()
    ctx_summary = ""
    if context and context.get("parameters"):
        ctx_summary += f"\nVerified report parameters: {context['parameters']}."
    if context and context.get("history"):
        recent = "\n".join(
            f"{m.get('role', 'user')}: {str(m.get('content', ''))[:300]}"
            for m in context["history"][-6:]
        )
        ctx_summary += f"\nRecent conversation:\n{recent}"

    prompt = (
        f"You are an educational medical report assistant. Respond in {language}. "
        f"Be concise, clear, and structured. Do NOT diagnose diseases or prescribe medications. "
        f"Use recent conversation context to resolve pronouns like 'it'.{ctx_summary}\n"
        f"User question: '{sanitized}'\n"
        f"Return JSON with key 'reply' (string)."
    )
    raw = provider._call_gemini_rest(prompt)
    import json

    try:
        text = raw["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        reply = parsed.get("reply")
        if not reply or not isinstance(reply, str):
            raise GeminiProviderError("Gemini returned an empty reply.", status_code=502)
        return reply, False
    except (KeyError, IndexError, json.JSONDecodeError) as exc:
        raise GeminiProviderError(f"Malformed Gemini chat response: {exc}", status_code=502) from exc
