# Portfolio Chat Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task. Steps use checkboxes for tracking.

**Goal:** Add a public portfolio chatbot powered by the owner's local Ollama models.

**Architecture:** GitHub Pages loads a floating chat UI that calls a small Python API through an ipTIME DDNS home connection and Caddy HTTPS reverse proxy. The API indexes portfolio sections with `bge-m3`, retrieves relevant sections, and asks `qwen2.5:3b` to answer with source links.

**Tech Stack:** Static HTML/CSS/JS, Python, FastAPI, httpx, Beautiful Soup, Ollama, ipTIME DDNS, Caddy.

**Spec:** `docs/superpowers/specs/2026-12-03-portfolio-chat-design.md`

## Global Constraints

- The existing GitHub Pages site stays static.
- The backend listens on loopback, and Ollama remains private.
- Only public portfolio pages are indexed.
- Do not deploy a visible chatbot that cannot reach a working public API.

## Review Focus

- A visitor can ask in Korean and open a relevant source page.
- Questions outside the portfolio receive an honest unknown answer.
- Invalid origins and large requests are rejected.
- The panel works with keyboard and mobile viewport sizes.
- The site stays usable when the API is offline.

### Task 1: Portfolio retrieval and chat API

**Files:** `chatbot/pyproject.toml`, `chatbot/knowledge.py`, `chatbot/model.py`, `chatbot/app.py`, `chatbot/tests/`

- [ ] Write tests for extracting public page sections and returning source links.
- [ ] Run tests and confirm failures.
- [ ] Implement retrieval and model call, then run tests.
- [ ] Smoke test with the installed Ollama models.

### Task 2: Floating chat UI

**Files:** `assets/chatbot.js`, `assets/chatbot.css`, `assets/chatbot-config.js`, `assets/site.js`

- [ ] Add button, dialog, starter questions, messages, source links, and offline handling.
- [ ] Check keyboard behavior and desktop/mobile layouts in a browser.

### Task 3: Public connection and deployment

**Files:** `chatbot/README.md`, `assets/chatbot-config.js`

- [ ] Confirm the router's existing DDNS, public WAN IP, local IP reservation, and port forwarding.
- [ ] Connect an HTTPS hostname whose certificate policy allows Caddy issuance; `iptime.org` itself restricts issuance to the domain owner's ACME account.
- [ ] Forward TCP 80/443 to Caddy's internal 8080/8443 and verify the public endpoint.
- [ ] Test the deployed page against the endpoint.
- [ ] Commit and deploy after the public chat works end to end.
