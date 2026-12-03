"""Public-facing, rate-limited API for the local portfolio model."""
from __future__ import annotations

import asyncio
import os
import time
from collections import deque
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field

from chatbot.guardrails import check_input
from chatbot.model import PortfolioChat


class HistoryItem(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1000)


class ChatInput(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[HistoryItem] = Field(default_factory=list, max_length=6)


def create_app(service=None) -> FastAPI:
    service = service or PortfolioChat()
    app = FastAPI(title="Portfolio Chat", docs_url=None, redoc_url=None, openapi_url=None)
    allowed_origins = {"https://daniel0915.github.io", "https://daniel-dohyoung.github.io", "http://127.0.0.1:4173", "http://localhost:4173"}
    allowed_origins.update(origin.strip() for origin in os.getenv("PORTFOLIO_CHAT_ORIGINS", "").split(",") if origin.strip())
    recent_requests: deque[float] = deque()
    concurrency = asyncio.Semaphore(2)

    @app.middleware("http")
    async def origin_and_size(request: Request, call_next):
        origin = request.headers.get("origin")
        if origin and origin not in allowed_origins:
            return JSONResponse({"detail": "Origin is not allowed"}, status_code=403)
        if request.method == "OPTIONS":
            response = Response(status_code=204)
        elif request.url.path == "/api/chat" and request.headers.get("content-length") and int(request.headers["content-length"]) > 7000:
            response = JSONResponse({"detail": "Request is too large"}, status_code=413)
        else:
            response = await call_next(request)
        if origin in allowed_origins:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type"
            response.headers["Vary"] = "Origin"
        return response

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    @app.post("/api/chat")
    async def chat(body: ChatInput):
        question = body.message.strip()
        refusal = check_input(question)
        if refusal:
            return {"answer": refusal, "sources": []}
        now = time.monotonic()
        while recent_requests and recent_requests[0] < now - 60:
            recent_requests.popleft()
        if len(recent_requests) >= 12:
            raise HTTPException(status_code=429, detail="잠시 후 다시 질문해 주세요.")
        recent_requests.append(now)
        try:
            async with concurrency:
                return await service.answer(question, [item.model_dump() for item in body.history])
        except (httpx.HTTPError, RuntimeError, asyncio.TimeoutError):
            raise HTTPException(status_code=503, detail="지금은 답변할 수 없습니다. 잠시 후 다시 시도해 주세요.") from None

    return app


app = create_app()
