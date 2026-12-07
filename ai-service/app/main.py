from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, HTTPException

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
load_dotenv()

from app.schemas.report import AnalysisResponse, ChatRequest, ChatResponse
from app.services.ocr_service import extract_parameters_from_document, OCRExtractionError
from app.services.ai_service import generate_educational_explanations, generate_chat_reply
from app.services.gemini_provider import GeminiProviderError

app = FastAPI(title="nidanLens_AI OCR & Educational AI Service", version="1.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "nidanLens_AI-ai-service"}


@app.post("/api/v1/analyze", response_model=AnalysisResponse)
async def analyze_report(file: UploadFile = File(...)):
    content = await file.read()
    try:
        parameters, ocr_warnings, ocr_is_mock = extract_parameters_from_document(
            content, file.filename or "report"
        )
    except OCRExtractionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    explanations, ai_is_mock = generate_educational_explanations(parameters)
    needs_review = (not parameters) or any(p.extractionConfidence < 0.8 for p in parameters)

    return AnalysisResponse(
        parameters=parameters,
        explanations=explanations,
        warnings=ocr_warnings,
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
