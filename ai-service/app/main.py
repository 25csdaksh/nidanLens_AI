import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
load_dotenv()

from app.schemas.report import AnalysisResponse, ChatRequest, ChatResponse, ExtractedParameter
from app.services.ocr_service import (
    extract_parameters_from_document,
    OCRExtractionError,
    is_non_clinical_metadata,
    _to_float,
)
from app.services.ai_service import generate_educational_explanations, generate_chat_reply
from app.services.gemini_provider import GeminiProvider, GeminiProviderError

app = FastAPI(title="nidanLens_AI OCR & Educational AI Service", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "nidanLens_AI-ai-service"}


@app.get("/ready")
def ready():
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    provider_mode = os.getenv("AI_PROVIDER", os.getenv("AI_PROVIDER_MODE", "mock")).lower()
    return {
        "status": "ok" if (provider_mode == "mock" or bool(api_key)) else "misconfigured",
        "provider": provider_mode,
        "geminiConfigured": bool(api_key),
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
    }


FLAG_TO_STATUS = {
    "normal": "Within stated range",
    "low": "Below stated range",
    "high": "Above stated range",
    "unknown": "Not assessable",
}


@app.post("/api/v1/analyze", response_model=AnalysisResponse)
async def analyze_report(file: UploadFile = File(...)):
    content = await file.read()
    mime_type = file.content_type or "application/octet-stream"
    provider_mode = os.getenv("AI_PROVIDER", os.getenv("AI_PROVIDER_MODE", "mock")).lower()
    ocr_engine = os.getenv("OCR_ENGINE", "auto").lower()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    parameters = []
    ocr_warnings = []
    ocr_is_mock = False

    if provider_mode == "gemini" and api_key and ocr_engine != "mock" and mime_type in (
        "image/png",
        "image/jpeg",
        "image/webp",
        "application/pdf",
    ):
        try:
            vision_res, _meta = GeminiProvider().extract_medical_report_with_vision(content, mime_type)
            for item in vision_res.parameters:
                if is_non_clinical_metadata(item.parameter_name) or is_non_clinical_metadata(item.canonical_name):
                    continue
                num_val = (
                    float(item.value)
                    if isinstance(item.value, (int, float))
                    else _to_float(str(item.value)) if item.value is not None else None
                )
                parameters.append(
                    ExtractedParameter(
                        canonicalName=item.canonical_name,
                        originalName=item.parameter_name,
                        value=str(item.value) if item.value is not None else "",
                        numericValue=num_val,
                        unit=item.unit,
                        referenceRange=item.reference_range_text,
                        sourceText=item.original_source_text,
                        status=FLAG_TO_STATUS.get(item.abnormal_flag, "Not assessable"),
                        extractionConfidence=0.9 if not vision_res.requires_manual_review else 0.7,
                        verificationStatus="pending" if not vision_res.requires_manual_review else "flagged",
                    )
                )
            if vision_res.extraction_status == "unreadable" or not parameters:
                ocr_warnings.append("Report could not be clearly read; manual review required.")
        except GeminiProviderError as exc:
            ocr_warnings.append(f"Gemini Vision unavailable ({exc}); falling back to local OCR.")

    if not parameters and (provider_mode != "gemini" or ocr_engine == "mock" or ocr_warnings):
        try:
            parameters, local_warnings, ocr_is_mock = extract_parameters_from_document(
                content, file.filename or "report"
            )
            ocr_warnings.extend(local_warnings)
        except OCRExtractionError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

    explanations, ai_is_mock = generate_educational_explanations(parameters)
    needs_review = (not parameters) or any(p.extractionConfidence < 0.8 for p in parameters)

    return AnalysisResponse(
        parameters=parameters,
        explanations=explanations,
        warnings=[w for w in ocr_warnings if w],
        needs_review=needs_review,
        confidence=0.92 if parameters else 0.0,
        is_mock=ocr_is_mock or ai_is_mock,
    )


class ChatRequestV3(ChatRequest):
    language: str = "English"


@app.post("/api/v1/chat", response_model=ChatResponse)
async def chat(req: ChatRequestV3):
    try:
        reply, is_mock = generate_chat_reply(req.message, language=req.language, context=req.context)
        return ChatResponse(reply=reply, is_mock=is_mock)
    except GeminiProviderError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
