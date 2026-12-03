from pathlib import Path

from chatbot.knowledge import load_sections, top_sections


SITE_ROOT = Path(__file__).resolve().parents[2]


def test_portfolio_sections_link_to_public_pages():
    sections = load_sections(SITE_ROOT)

    assert any("ERP" in section.text and section.url.startswith("/projects/erp-java-api/") for section in sections)
    assert any("역전의 저주" in section.text and section.url.startswith("/projects/graphrag/") for section in sections)
    assert all("github.io" not in section.url for section in sections)


def test_top_sections_uses_embedding_similarity():
    sections = load_sections(SITE_ROOT)
    vectors = [[1.0, 0.0] if "결제" in section.text else [0.0, 1.0] for section in sections]

    matches = top_sections(sections, vectors, [1.0, 0.0], limit=2)

    assert len(matches) == 2
    assert all("결제" in section.text for section in matches)
