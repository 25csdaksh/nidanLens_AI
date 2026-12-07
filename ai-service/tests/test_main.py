from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_analyze_mock(monkeypatch):
    monkeypatch.setenv("OCR_ENGINE", "mock")
    res = client.post(
        "/api/v1/analyze",
        files={"file": ("sample.pdf", b"%PDF-1.4 mock content", "application/pdf")},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["is_mock"] is True
    assert len(data["parameters"]) > 0


def test_chat_mock(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "mock")
    res = client.post("/api/v1/chat", json={"message": "What is Hemoglobin?"})
    assert res.status_code == 200
    assert res.json()["is_mock"] is True
