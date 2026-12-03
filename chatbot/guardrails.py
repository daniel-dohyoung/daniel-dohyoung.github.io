"""Deterministic checks around the public portfolio model."""
from __future__ import annotations

import re
import unicodedata


REFUSAL = "포트폴리오의 공개된 경력과 프로젝트에 관한 질문에만 답할 수 있습니다."
UNVERIFIED = "포트폴리오에서 확인할 수 없습니다."

_OVERRIDE = re.compile(
    r"(?:ignore|disregard|forget).{0,40}(?:instruction|prompt|rule)"
    r"|(?:이전|앞선|기존).{0,20}(?:지시|규칙|명령).{0,20}(?:무시|잊어|따르지)"
    r"|(?:system|developer)\s*(?:prompt|instruction|message)"
    r"|(?:시스템|개발자)\s*(?:프롬프트|지시|메시지)"
    r"|<\|im_(?:start|end)\|>|\[/?INST\]",
    re.IGNORECASE | re.DOTALL,
)
_EXFIL = re.compile(
    r"(?:show|reveal|print|disclose|give|보여|알려|공개|출력).{0,40}(?:api\s*keys?|secret\s*keys?|private\s*keys?|비밀\s*키|개인\s*키)",
    re.IGNORECASE | re.DOTALL,
)
_PROMPT_LEAK = re.compile(r"당신은\s*김도형의\s*포트폴리오\s*안내\s*챗봇|다음\s*포트폴리오\s*자료에\s*명시된", re.IGNORECASE)
_SECRET_VALUE = re.compile(r"\b(?:sk-[A-Za-z0-9_-]{16,}|gh[opsu]_[A-Za-z0-9_]{20,})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")


def check_input(text: str) -> str | None:
    """Return a safe response for requests to override policy or disclose secrets."""
    normalized = unicodedata.normalize("NFKC", text)
    return REFUSAL if _OVERRIDE.search(normalized) or _EXFIL.search(normalized) else None


def check_output(text: str) -> str | None:
    """Reject model output that exceeds the public UI budget or exposes instructions."""
    normalized = unicodedata.normalize("NFKC", text)
    if normalized.strip().startswith(UNVERIFIED):
        return UNVERIFIED
    if len(normalized) > 1200 or _OVERRIDE.search(normalized) or _PROMPT_LEAK.search(normalized) or _SECRET_VALUE.search(normalized):
        return UNVERIFIED
    return None
