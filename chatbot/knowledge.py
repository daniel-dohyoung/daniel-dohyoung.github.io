"""Extract the public portfolio's text and rank sections by embedding similarity."""
from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path

from bs4 import BeautifulSoup


@dataclass(frozen=True)
class Section:
    title: str
    text: str
    url: str


def _chunks(text: str, limit: int = 1050) -> list[str]:
    """Keep nearby sentences together without exceeding the small model's context."""
    words = text.split()
    result: list[str] = []
    current: list[str] = []
    length = 0
    for word in words:
        if current and length + len(word) + 1 > limit:
            result.append(" ".join(current))
            current, length = [], 0
        current.append(word)
        length += len(word) + 1
    if current:
        result.append(" ".join(current))
    return result


def load_sections(site_root: Path) -> list[Section]:
    pages = [site_root / "index.html", *sorted((site_root / "projects").glob("*/index.html"))]
    sections: list[Section] = []
    for page in pages:
        soup = BeautifulSoup(page.read_text(encoding="utf-8"), "html.parser")
        main = soup.find("main")
        if main is None:
            continue
        for unwanted in main.select("script, style, nav, footer, iframe, svg, video, dialog"):
            unwanted.decompose()
        base = "/" if page == site_root / "index.html" else f"/projects/{page.parent.name}/"
        page_title = soup.title.get_text(" ", strip=True).split(" · 김도형")[0] if soup.title else page.parent.name
        for block in main.find_all(["header", "section"], recursive=False):
            heading = block.find(["h1", "h2", "h3"])
            block_title = heading.get_text(" ", strip=True) if heading else page_title
            text = block.get_text(" ", strip=True)
            if not text:
                continue
            anchor = block.get("id") or ("intro" if block.name == "header" and base == "/" else "overview")
            url = f"{base}#{anchor}"
            title = page_title if block_title == page_title else f"{page_title} · {block_title}"
            for part in _chunks(text):
                sections.append(Section(title=title, text=part, url=url))
    return sections


def top_sections(sections: list[Section], vectors: list[list[float]], query: list[float], limit: int = 4) -> list[Section]:
    if len(sections) != len(vectors):
        raise ValueError("section and embedding counts differ")
    query_norm = math.sqrt(sum(value * value for value in query)) or 1.0

    def score(vector: list[float]) -> float:
        norm = math.sqrt(sum(value * value for value in vector)) or 1.0
        return sum(a * b for a, b in zip(vector, query)) / (norm * query_norm)

    indexes = sorted(range(len(sections)), key=lambda index: score(vectors[index]), reverse=True)
    return [sections[index] for index in indexes[:limit]]
