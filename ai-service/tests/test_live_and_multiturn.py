import os
import pytest
from app.services.ai_service import generate_chat_reply


def test_multiturn_context_mock(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "mock")
    history = [
        {"role": "user", "content": "What is hemoglobin?"},
        {"role": "assistant", "content": "Hemoglobin is a protein in red blood cells."},
    ]
    reply, is_mock = generate_chat_reply("What happens if it is low?", language="English", context={"history": history})
    assert is_mock is True
    assert len(reply) > 0


@pytest.mark.skipif(os.getenv("RUN_LIVE_GEMINI_TESTS") != "1", reason="Live Gemini test gated by RUN_LIVE_GEMINI_TESTS=1")
def test_live_gemini_chat():
    reply, is_mock = generate_chat_reply("What is hemoglobin? Explain in simple language.", language="English")
    assert is_mock is False
    assert len(reply) > 20
