import { CHAT_API_URL } from "./chatbot-config.js";

const style = document.createElement("link");
style.rel = "stylesheet";
style.href = new URL("./chatbot.css?v=orange-buttons-20261203", import.meta.url);
document.head.append(style);

const localPreview = ["127.0.0.1", "localhost"].includes(location.hostname);
const apiBase = (CHAT_API_URL || (localPreview ? "http://127.0.0.1:8765" : "")).replace(/\/$/, "");
const previewOnly = !apiBase;

const launcher = document.createElement("button");
// TODO: [start] 차후 연동 진행
// launcher.type = "button";
// launcher.className = "portfolio-chat-launcher";
// launcher.setAttribute("aria-label", "포트폴리오 챗봇 열기");
// launcher.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.8-3.2A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" stroke-width="2.5"/></svg><span>${previewOnly ? "챗봇 미리보기" : "질문하기"}</span>`;
// TODO: [end] 차후 연동 진행

const dialog = document.createElement("dialog");
dialog.className = "portfolio-chat-dialog";
dialog.classList.toggle("is-offline", previewOnly);
dialog.setAttribute("aria-label", "김도형 포트폴리오 챗봇");
dialog.innerHTML = `
  <div class="portfolio-chat-shell">
    <header class="portfolio-chat-header">
      <div class="portfolio-chat-avatar" aria-hidden="true">김</div>
      <div class="portfolio-chat-heading"><strong>포트폴리오 도우미</strong><span>${previewOnly ? "공개 채팅 연결 준비 중" : "김도형의 경력과 프로젝트를 물어보세요"}</span></div>
      <button class="portfolio-chat-close" type="button" aria-label="챗봇 닫기">×</button>
    </header>
    <div class="portfolio-chat-notice">${previewOnly ? "현재는 챗봇 화면을 미리 볼 수 있습니다. 질문 기능은 연결 후 열립니다." : "답변은 포트폴리오 내용을 바탕으로 생성됩니다. 출처 링크에서 원문을 확인할 수 있습니다."}</div>
    <div class="portfolio-chat-messages" role="log" aria-label="대화 내용" aria-live="polite"></div>
    <div class="portfolio-chat-suggestions" aria-label="${previewOnly ? "질문 예시" : "추천 질문"}">
      <button type="button" ${previewOnly ? "disabled" : ""}>어떤 백엔드 경험이 있나요?</button>
      <button type="button" ${previewOnly ? "disabled" : ""}>결제 문제를 어떻게 해결했나요?</button>
      <button type="button" ${previewOnly ? "disabled" : ""}>GraphRAG 프로젝트는 무엇인가요?</button>
    </div>
    <form class="portfolio-chat-form">
      <label class="sr-only" for="portfolio-chat-input">포트폴리오에 관해 질문하기</label>
      <textarea id="portfolio-chat-input" rows="1" maxlength="1000" placeholder="${previewOnly ? "연결 준비 중입니다" : "경력이나 프로젝트에 대해 질문해 주세요"}" ${previewOnly ? "disabled" : ""}></textarea>
      <button type="submit" aria-label="질문 전송" ${previewOnly ? "disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 16-8-5 16-3.5-7.5L4 12Z"/><path d="M11.5 12.5 20 4"/></svg></button>
    </form>
  </div>`;
document.body.append(launcher, dialog);

const messages = dialog.querySelector(".portfolio-chat-messages");
const suggestions = dialog.querySelector(".portfolio-chat-suggestions");
const form = dialog.querySelector(".portfolio-chat-form");
const input = dialog.querySelector("textarea");
const submit = form.querySelector('button[type="submit"]');
const history = [];
let busy = false;

function appendMessage(role, content, sources = []) {
  const bubble = document.createElement("div");
  bubble.className = `portfolio-chat-message ${role}`;
  const label = document.createElement("span");
  label.className = "portfolio-chat-speaker";
  label.textContent = role === "assistant" ? "도우미" : "질문";
  const body = document.createElement("p");
  body.textContent = content;
  bubble.append(label, body);
  if (sources.length) {
    const list = document.createElement("div");
    list.className = "portfolio-chat-sources";
    for (const source of sources) {
      if (typeof source.url !== "string" || !source.url.startsWith("/") || source.url.startsWith("//")) continue;
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = `${source.title} ↗`;
      list.append(link);
    }
    if (list.childElementCount) bubble.append(list);
  }
  messages.append(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

appendMessage("assistant", previewOnly ? "안녕하세요. 김도형의 포트폴리오를 안내할 챗봇입니다." : "안녕하세요. 김도형의 경력과 프로젝트에 대해 궁금한 점을 물어보세요.");
if (previewOnly) {
  const offlinePanel = document.createElement("div");
  offlinePanel.className = "portfolio-chat-offline";
  offlinePanel.innerHTML = '<span class="portfolio-chat-offline-icon" aria-hidden="true">✦</span><strong>공개 챗봇 연결을 준비하고 있습니다</strong><p>지금은 경력과 프로젝트를 직접 살펴보실 수 있습니다. 질문 기능이 열리면 이곳에서 답변과 출처를 함께 확인할 수 있습니다.</p><div class="portfolio-chat-offline-links"><a href="/#experience">경력 보기 ↗</a><a href="/#projects">프로젝트 보기 ↗</a></div>';
  messages.append(offlinePanel);
}

async function sendQuestion(raw) {
  const question = raw.trim();
  if (!question || busy) return;
  appendMessage("user", question);
  input.value = "";
  suggestions.hidden = true;
  if (!apiBase) {
    appendMessage("assistant", "현재 챗봇 서버를 연결하는 중입니다. 잠시 후 다시 방문해 주세요.");
    return;
  }
  busy = true;
  input.disabled = true;
  submit.disabled = true;
  const pending = appendMessage("assistant", "답변을 찾고 있습니다…");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    const response = await fetch(`${apiBase}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question, history: history.slice(-4) }),
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "답변을 가져오지 못했습니다.");
    pending.remove();
    appendMessage("assistant", data.answer, data.sources || []);
    history.push({ role: "user", content: question }, { role: "assistant", content: data.answer });
  } catch (error) {
    pending.remove();
    const message = error.name === "AbortError" ? "응답 시간이 길어졌습니다. 잠시 후 다시 시도해 주세요." : "지금은 챗봇에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";
    appendMessage("assistant", message);
  } finally {
    clearTimeout(timeout);
    busy = false;
    input.disabled = false;
    submit.disabled = false;
    input.focus();
  }
}

launcher.addEventListener("click", () => {
  dialog.showModal();
  if (previewOnly) dialog.querySelector(".portfolio-chat-close").focus();
  else input.focus();
});
dialog.querySelector(".portfolio-chat-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => launcher.focus());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendQuestion(input.value);
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});
for (const suggestion of suggestions.querySelectorAll("button")) {
  suggestion.addEventListener("click", () => sendQuestion(suggestion.textContent));
}
