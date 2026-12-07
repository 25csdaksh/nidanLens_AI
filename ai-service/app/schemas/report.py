from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class ExtractedParameter(BaseModel):
    name: str
    originalValue: str
    numericValue: Optional[float] = None
    unit: Optional[str] = None
    referenceRange: Optional[str] = None
    referenceRangeSource: str = "laboratory_report"
    status: Literal[
        "Within stated range",
        "Below stated range",
        "Above stated range",
        "Not assessable",
    ] = "Not assessable"
    confidence: float = Field(ge=0.0, le=1.0, default=0.0)
    userVerified: bool = False


class EducationalExplanation(BaseModel):
    parameter: str
    whatItMeasures: str
    generalMeaning: str
    influencingFactors: List[str] = []
    questionsForDoctor: List[str] = []


class AnalysisResponse(BaseModel):
    parameters: List[ExtractedParameter]
    explanations: List[EducationalExplanation]
    warnings: List[str] = []
    needs_review: bool = False
    confidence: float = Field(ge=0.0, le=1.0, default=0.85)
    is_mock: bool = True


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    context: Optional[dict] = None


class ChatResponse(BaseModel):
    reply: str
    is_mock: bool = True
