(() => {
  const themeStep = { target: ".theme-toggle", title: "색상 바꾸기", body: "색상 버튼에서 원하는 테마를 고르세요. 선택한 색은 URL에도 반영되어 공유할 수 있습니다." };
  const tours = {
    home: {
      label: "포트폴리오 둘러보기",
      storageKey: "portfolio-tour-seen-v1",
      steps: [
        { target: "#intro", title: "한눈에 보는 소개", body: "주요 업무와 대표 성과를 먼저 살펴보세요." },
        { target: "#experience .section-heading", title: "경력 확인", body: "어떤 환경에서 어떤 문제를 해결했는지 경력 순서대로 볼 수 있습니다." },
        { target: "#projects .section-heading", title: "업무 프로젝트", body: "ERP, 결제, 인증 등 프로젝트 카드를 눌러 해결 과정과 결과를 확인하세요." },
        { target: "#side-projects .section-heading", title: "사이드 프로젝트", body: "GraphRAG 투자 비서의 구조와 실제 데모를 살펴보세요." },
        themeStep,
      ],
    },
    graphrag: {
      label: "투자 비서 Agent 둘러보기",
      storageKey: "portfolio-tour-seen-v1:graphrag",
      steps: [
        { target: ".project-hero", title: "프로젝트 소개", body: "어떤 문제를 풀려고 만들었는지와 핵심 기술을 먼저 확인하세요." },
        { target: ".project-toc", title: "목차로 이동", body: "목차에서 데모, 구조, 기술 스택 등 원하는 섹션으로 바로 이동할 수 있습니다." },
        { target: "#demo .section-heading", title: "실행 데모", body: "아래 데모에서 예시 질문을 고르면 실제 답변과 출처, 도구 호출 흐름을 볼 수 있습니다. 전체 화면으로도 열 수 있습니다." },
        { target: "#architecture .section-heading", title: "구조 살펴보기", body: "질문이 모델과 도구, 데이터 저장소를 거쳐 답이 되는 과정을 구조도로 확인하세요." },
        themeStep,
      ],
    },
  };
  const tour = tours[document.body.dataset.tour];
  if (!tour) return;

  let steps = [];
  let current = -1;
  let highlight;
  let card;
  let previousFocus;

  function markSeen() {
    try { localStorage.setItem(tour.storageKey, "1"); } catch (_) { /* Storage can be unavailable. */ }
  }

  function closeTour() {
    if (current < 0) return;
    current = -1;
    highlight.remove();
    card.remove();
    window.removeEventListener("scroll", position, true);
    window.removeEventListener("resize", position);
    document.removeEventListener("keydown", onKeydown);
    markSeen();
    previousFocus?.focus();
  }

  function position() {
    if (current < 0) return;
    const target = document.querySelector(steps[current].target);
    if (!target) return;
    const box = target.getBoundingClientRect();
    const pad = 8;
    Object.assign(highlight.style, {
      top: `${Math.max(0, box.top - pad)}px`,
      left: `${Math.max(0, box.left - pad)}px`,
      width: `${Math.min(innerWidth, box.width + pad * 2)}px`,
      height: `${Math.min(innerHeight, box.height + pad * 2)}px`,
    });
    if (innerWidth <= 700) return;
    const width = 336;
    const x = Math.max(16, Math.min(box.left, innerWidth - width - 16));
    const below = box.bottom + 18;
    const y = below + card.offsetHeight < innerHeight - 16 ? below : Math.max(16, box.top - card.offsetHeight - 18);
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  }

  function render() {
    const step = steps[current];
    const target = document.querySelector(step.target);
    if (!target) { closeTour(); return; }
    card.querySelector(".portfolio-tour-progress").textContent = `${current + 1} / ${steps.length}`;
    card.querySelector("h2").textContent = step.title;
    card.querySelector(".portfolio-tour-description").textContent = step.body;
    card.querySelector(".tour-prev").disabled = current === 0;
    card.querySelector(".tour-next").textContent = current === steps.length - 1 ? "완료" : "다음";
    card.querySelector(".portfolio-tour-dots").innerHTML = steps.map((_, i) => `<span${i === current ? ' aria-current="step"' : ""}></span>`).join("");
    target.scrollIntoView({ block: "center", behavior: "instant" });
    position();
    requestAnimationFrame(position);
    setTimeout(position, 350);
    card.querySelector(".tour-next").focus();
  }

  function onKeydown(event) {
    if (event.key === "Escape") closeTour();
    if (event.key === "Tab") {
      const focusable = [...card.querySelectorAll("button:not(:disabled)")];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }

  function startTour() {
    if (current >= 0) return;
    steps = tour.steps.filter((step) => document.querySelector(step.target)?.getClientRects().length);
    if (!steps.length) return;
    markSeen();
    previousFocus = document.activeElement;
    highlight = document.createElement("div");
    highlight.className = "portfolio-tour-highlight";
    highlight.setAttribute("aria-hidden", "true");
    card = document.createElement("section");
    card.className = "portfolio-tour-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-label", tour.label);
    card.innerHTML = '<p class="portfolio-tour-progress"></p><h2></h2><p class="portfolio-tour-description"></p><div class="portfolio-tour-dots" aria-hidden="true"></div><div class="portfolio-tour-actions"><button type="button" class="tour-skip">건너뛰기</button><button type="button" class="tour-prev">이전</button><button type="button" class="tour-next">다음</button></div>';
    document.body.append(highlight, card);
    card.querySelector(".tour-skip").addEventListener("click", closeTour);
    card.querySelector(".tour-prev").addEventListener("click", () => { current--; render(); });
    card.querySelector(".tour-next").addEventListener("click", () => { if (current === steps.length - 1) closeTour(); else { current++; render(); } });
    current = 0;
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    document.addEventListener("keydown", onKeydown);
    render();
  }

  document.addEventListener("portfolio:start-tour", startTour);
  let seen = false;
  try { seen = localStorage.getItem(tour.storageKey) === "1"; } catch (_) { /* Storage can be unavailable. */ }
  if (!seen) setTimeout(startTour, 850);
})();
