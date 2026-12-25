import json
import os
import time
from typing import Any, Dict, List, Optional, Tuple
import httpx
from pydantic import BaseModel, Field, ValidationError


class ParameterExplanationV3(BaseModel):
    parameter: str
    what_it_measures: str
    result_context: str
    possible_influencing_factors: List[str] = Field(default_factory=list)
    limitations: List[str] = Field(default_factory=list)
    questions_for_doctor: List[str] = Field(default_factory=list)
    confidence: str = Field(pattern="^(low|moderate|high)$", default="moderate")
    requires_review: bool = True
    disclaimer: str


class GeminiProviderError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.status_code = status_code


class GeminiProvider:
    PROMPT_VERSION = "v3.0"

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
        self.timeout = float(os.getenv("GEMINI_TIMEOUT_SEC", "20"))
        self.max_retries = 2

    def _call_gemini_rest(self, prompt: str) -> Dict[str, Any]:
        if not self.api_key:
            raise GeminiProviderError("GEMINI_API_KEY is not configured.", status_code=503)

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"
        headers = {"Content-Type": "application/json", "x-goog-api-key": self.api_key}
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
        }

        last_err: Optional[Exception] = None
        for attempt in range(self.max_retries + 1):
            try:
                with httpx.Client(timeout=self.timeout) as client:
                    resp = client.post(url, headers=headers, json=payload)
                if resp.status_code == 429:
                    raise GeminiProviderError("Gemini API rate limit exceeded.", status_code=429)
                if resp.status_code == 503:
                    raise GeminiProviderError("Gemini API temporarily unavailable.", status_code=503)
                if resp.status_code in (401, 403):
                    raise GeminiProviderError("Invalid Gemini API credentials.", status_code=401)
                if resp.status_code >= 400:
                    raise GeminiProviderError(f"Gemini API error ({resp.status_code}).", status_code=502)
                return resp.json()
            except (httpx.TimeoutException, httpx.RequestError) as exc:
                last_err = exc
                if attempt < self.max_retries:
                    time.sleep(0.5 * (2**attempt))
                    continue
                raise GeminiProviderError(f"Gemini request failed: {exc}", status_code=504) from exc
            except GeminiProviderError as exc:
                if exc.status_code in (429, 503) and attempt < self.max_retries:
                    time.sleep(0.5 * (2**attempt))
                    continue
                raise

        raise GeminiProviderError(f"Gemini request failed: {last_err}", status_code=502)

    def explain_parameter(
        self,
        parameter: str,
        value: str,
        unit: str,
        reference_range: str,
        language: str = "English",
    ) -> Tuple[ParameterExplanationV3, Dict[str, Any]]:
        prompt = (
            f"You are an educational medical terminology assistant. Respond strictly in {language}. "
            f"Do NOT diagnose diseases or prescribe medications. "
            f"Explain parameter '{parameter}' with value '{value} {unit}' (lab reference range: '{reference_range}'). "
            f"Return JSON with keys: parameter, what_it_measures, result_context, "
            f"possible_influencing_factors (list), limitations (list), questions_for_doctor (list), "
            f"confidence ('low'|'moderate'|'high'), requires_review (bool), disclaimer."
        )
        raw = self._call_gemini_rest(prompt)
        try:
            text = raw["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            validated = ParameterExplanationV3(**parsed)
            usage = raw.get("usageMetadata", {})
            return validated, {
                "provider": "gemini",
                "model": self.model,
                "prompt_version": self.PROMPT_VERSION,
                "usage": usage,
            }
        except (KeyError, IndexError, json.JSONDecodeError, ValidationError) as exc:
            raise GeminiProviderError(f"Malformed Gemini response: {exc}", status_code=502) from exc

    def explain_parameters_batch(
        self,
        parameters: List[Dict[str, str]],
        language: str = "English",
    ) -> Tuple[List[ParameterExplanationV3], Dict[str, Any]]:
        if not parameters:
            return [], {"provider": "gemini", "model": self.model, "prompt_version": self.PROMPT_VERSION}
        prompt = (
            f"You are an educational medical terminology assistant. Respond strictly in {language}. "
            f"Do NOT diagnose diseases or prescribe medications. "
            f"For each parameter in this list: {json.dumps(parameters)}, return a JSON array of objects, "
            f"each with keys: parameter, what_it_measures, result_context, "
            f"possible_influencing_factors (list), limitations (list), questions_for_doctor (list), "
            f"confidence ('low'|'moderate'|'high'), requires_review (bool), disclaimer."
        )
        raw = self._call_gemini_rest(prompt)
        try:
            text = raw["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            items = parsed if isinstance(parsed, list) else parsed.get("explanations", [])
            validated = [ParameterExplanationV3(**item) for item in items]
            return validated, {
                "provider": "gemini",
                "model": self.model,
                "prompt_version": self.PROMPT_VERSION,
                "usage": raw.get("usageMetadata", {}),
            }
        except (KeyError, IndexError, json.JSONDecodeError, ValidationError, TypeError) as exc:
            raise GeminiProviderError(f"Malformed Gemini batch response: {exc}", status_code=502) from exc
