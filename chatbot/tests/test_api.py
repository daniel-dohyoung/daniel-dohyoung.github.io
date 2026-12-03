from fastapi.testclient import TestClient

from chatbot.app import create_app


class FakeChat:
    async def answer(self, message, history):
        return {"answer": "결제 프로젝트에서 자동 취소를 개선했습니다.", "sources": [{"title": "토스페이먼츠 결제", "url": "/projects/toss-payment/#results"}]}


def test_chat_returns_answer_and_source_for_portfolio_origin():
    client = TestClient(create_app(FakeChat()))

    response = client.post("/api/chat", json={"message": "결제 경험은?", "history": []}, headers={"Origin": "https://daniel0915.github.io"})

    assert response.status_code == 200
    assert response.json()["sources"][0]["url"] == "/projects/toss-payment/#results"
    assert response.headers["access-control-allow-origin"] == "https://daniel0915.github.io"


def test_chat_rejects_untrusted_origin_and_long_message():
    client = TestClient(create_app(FakeChat()))

    blocked = client.post("/api/chat", json={"message": "안녕"}, headers={"Origin": "https://other.example"})
    large = client.post("/api/chat", json={"message": "가" * 1001}, headers={"Origin": "https://daniel0915.github.io"})

    assert blocked.status_code == 403
    assert large.status_code == 422
