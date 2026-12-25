import json
import pytest
from app.services.gemini_provider import GeminiProvider, GeminiProviderError


def test_gemini_vision_valid_extraction(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-mock-test")

    mock_payload = {
        "candidates": [
            {
                "content": {
                    "parts": [
                        {
                            "text": json.dumps(
                                {
                                    "report_type": "Complete Blood Count",
                                    "extraction_status": "completed",
                                    "requires_manual_review": False,
                                    "parameters": [
                                        {
                                            "parameter_name": "Hemoglobin (Hb)",
                                            "canonical_name": "Hemoglobin",
                                            "value": 14.2,
                                            "unit": "g/dL",
                                            "reference_range_text": "13.0 - 17.0",
                                            "original_source_text": "Hemoglobin (Hb) 14.2 g/dL 13.0 - 17.0",
                                            "abnormal_flag": "normal",
                                        }
                                    ],
                                }
                            )
                        }
                    ]
                }
            }
        ]
    }

    provider = GeminiProvider()
    monkeypatch.setattr(provider, "_call_gemini_rest", lambda *args, **kwargs: mock_payload)
    res, meta = provider.extract_medical_report_with_vision(b"fake-png-bytes", "image/png")
    assert res.report_type == "Complete Blood Count"
    assert len(res.parameters) == 1
    assert res.parameters[0].canonical_name == "Hemoglobin"
    assert meta["provider"] == "gemini-vision"


def test_gemini_vision_malformed_json(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-mock-test")
    provider = GeminiProvider()
    monkeypatch.setattr(
        provider,
        "_call_gemini_rest",
        lambda *args, **kwargs: {"candidates": [{"content": {"parts": [{"text": "not-json"}]}}]},
    )
    with pytest.raises(GeminiProviderError) as exc:
        provider.extract_medical_report_with_vision(b"fake-png-bytes", "image/png")
    assert exc.value.status_code == 502
