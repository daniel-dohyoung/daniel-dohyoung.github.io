<template>
  <button class="demo-tour-trigger" type="button" @click="start">{{ t('데모 사용법 둘러보기', 'How to use this demo') }} <span aria-hidden="true">↗</span></button>
  <Teleport to="body">
    <template v-if="current >= 0">
      <div class="portfolio-tour-highlight demo-tour-highlight" :style="highlightStyle" aria-hidden="true"></div>
      <section ref="card" class="portfolio-tour-card demo-tour-card" :style="cardStyle" role="dialog" aria-modal="true" :aria-label="t('투자 비서 데모 둘러보기', 'Research agent demo tour')">
        <p class="portfolio-tour-progress">{{ current + 1 }} / {{ steps.length }}</p>
        <h2>{{ steps[current].title }}</h2>
        <p class="portfolio-tour-description">{{ steps[current].body }}</p>
        <div class="portfolio-tour-dots" aria-hidden="true">
          <span v-for="(_, index) in steps" :key="index" :aria-current="index === current ? 'step' : undefined"></span>
        </div>
        <div class="portfolio-tour-actions">
          <button type="button" @click="close">{{ t('건너뛰기', 'Skip') }}</button>
          <button type="button" :disabled="current === 0" @click="move(-1)">{{ t('이전', 'Previous') }}</button>
          <button ref="nextButton" type="button" class="tour-next" @click="current === steps.length - 1 ? close() : move(1)">{{ current === steps.length - 1 ? t('완료', 'Done') : t('다음', 'Next') }}</button>
        </div>
      </section>
    </template>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { isEnglish, t } from "../language";

const storageKey = `graphrag-demo-tour-seen-v1-${isEnglish ? 'en' : 'ko'}`;
const steps = [
  { target: ".demo-choice", title: t("질문을 선택하세요", "Choose a question"), body: t("예시 질문을 누르면 실제 실행 기록의 답변과 요청 흐름을 볼 수 있습니다.", "Choose an example to replay its answer and request flow.") },
  { target: ".chat-column > .panel", title: t("답변과 출처 확인", "Read the answer and sources"), body: t("선택한 질문의 답변이 채팅에 나타납니다. 답변 아래에는 사용한 출처도 표시됩니다.", "The answer appears in chat, with source references below when available.") },
  { target: ".flow-head", title: t("요청 흐름 살펴보기", "Explore the request flow"), body: t("모델과 도구가 거친 단계를 그림과 실행 로그에서 확인하세요. 단계 제목을 누르면 세부 정보가 열립니다.", "The diagram and trace show model and tool steps. Open a step to inspect its details.") },
  { target: "#videos .demo-section-heading", title: t("실제 앱 시연", "Recorded app videos"), body: t("아래 영상에서는 개발 중 실제 앱에서 녹화한 요청 흐름과 도구 호출을 볼 수 있습니다.", "Watch the original app recordings of request flows and tool calls below.") },
];

const current = ref(-1);
const card = ref<HTMLElement | null>(null);
const nextButton = ref<HTMLButtonElement | null>(null);
const highlightStyle = ref<Record<string, string>>({});
const cardStyle = ref<Record<string, string>>({});
let previousFocus: HTMLElement | null = null;
let autoStartTimer = 0;

function position() {
  if (current.value < 0) return;
  const target = document.querySelector(steps[current.value].target);
  if (!target || !card.value) return;
  const box = target.getBoundingClientRect();
  const top = Math.max(8, box.top - 8);
  const left = Math.max(8, box.left - 8);
  highlightStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
    width: `${Math.max(0, Math.min(innerWidth - left - 8, box.right - left + 8))}px`,
    height: `${Math.max(0, Math.min(innerHeight - top - 8, box.bottom - top + 8))}px`,
  };
  if (innerWidth <= 700) { cardStyle.value = {}; return; }
  const width = card.value.offsetWidth;
  const x = Math.max(16, Math.min(box.left, innerWidth - width - 16));
  const below = box.bottom + 18;
  const y = below + card.value.offsetHeight < innerHeight - 16
    ? below
    : Math.max(16, box.top - card.value.offsetHeight - 18);
  cardStyle.value = { left: `${x}px`, top: `${y}px` };
}

async function showStep() {
  await nextTick();
  const target = document.querySelector(steps[current.value].target);
  target?.scrollIntoView({ block: innerWidth <= 700 ? "start" : "center", behavior: "instant" });
  requestAnimationFrame(position);
  nextButton.value?.focus();
}

function move(direction: number) {
  current.value += direction;
  void showStep();
}

function close() {
  if (current.value < 0) return;
  current.value = -1;
  document.getElementById("app")?.removeAttribute("inert");
  window.removeEventListener("scroll", position, true);
  window.removeEventListener("resize", position);
  document.removeEventListener("keydown", onKeydown);
  try { localStorage.setItem(storageKey, "1"); } catch { /* Storage may be unavailable. */ }
  previousFocus?.focus();
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") { close(); return; }
  if (event.key !== "Tab" || !card.value) return;
  const buttons = [...card.value.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  if (event.shiftKey && document.activeElement === buttons[0]) {
    event.preventDefault(); buttons[buttons.length - 1]?.focus();
  } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
    event.preventDefault(); buttons[0]?.focus();
  }
}

function start() {
  if (current.value >= 0) return;
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  current.value = 0;
  document.getElementById("app")?.setAttribute("inert", "");
  window.addEventListener("scroll", position, true);
  window.addEventListener("resize", position);
  document.addEventListener("keydown", onKeydown);
  void showStep();
  const url = new URL(location.href);
  if (url.searchParams.has("tour")) { url.searchParams.delete("tour"); history.replaceState(null, "", url); }
}

onMounted(() => {
  const params = new URLSearchParams(location.search);
  let seen = false;
  try { seen = localStorage.getItem(storageKey) === "1"; } catch { /* Storage may be unavailable. */ }
  if (params.get("tour") === "1" || (!seen && !location.hash && params.get("tour") !== "0")) {
    autoStartTimer = window.setTimeout(start, 850);
  }
});

onBeforeUnmount(() => {
  window.clearTimeout(autoStartTimer);
  close();
});
</script>
