<template>
  <a class="skip-link" href="#main" v-if="!embedded">{{ t('본문으로 건너뛰기', 'Skip to content') }}</a>
  <header class="site-header" v-if="!embedded">
    <div class="header-inner">
      <a class="wordmark" :href="isEnglish ? '../../?lang=en' : '../../'">{{ t('김도형', 'Dohyoung Kim') }} <span>Backend Engineer | AI Agent·RAG·MCP</span></a>
      <nav class="header-nav" :aria-label="t('탐색', 'Navigation')">
        <a :href="isEnglish ? '../../projects/graphrag/?lang=en' : '../../projects/graphrag/'">{{ t('프로젝트 상세', 'Project details') }}</a>
        <a href="#videos">{{ t('시연 영상', 'Videos') }}</a>
      </nav>
    </div>
  </header>
  <main id="main" class="page demo-page" :class="{ 'demo-embedded': embedded }" :aria-labelledby="embedded ? 'questions-title' : 'demo-title'">
    <header class="demo-intro" v-if="!embedded">
      <p class="demo-eyebrow">{{ t('금융 리서치 · 실행 데모', 'Financial research · recorded demo') }}</p>
      <h1 id="demo-title">{{ t('투자 비서 Agent', 'Investment Research Agent') }}</h1>
      <p>{{ t('질문을 선택하면 실제 답변이 채팅에 나타납니다. 아래 요청 흐름에서 모델이 선택한 도구와 각 단계의 결과를 확인할 수 있습니다.', 'Choose a question to replay a captured backend run. The English answers summarize those responses; the flow keeps the recorded tool choices and timing.') }}</p>
      <DemoTour />
    </header>

    <section class="demo-workspace" :aria-label="t('투자 비서 실행 기록 채팅', 'Investment Research Agent recorded chat')">
      <header class="demo-workspace-head">
        <div>
          <strong>{{ t('투자 비서 Agent · 실행 기록 채팅', 'Investment Research Agent · recorded run') }}</strong>
          <p>{{ t('2026년 12월 2일 실제 백엔드 실행 기록 · 단계별 시간은 당시 측정값', 'Backend runs captured Dec 2, 2026 · step timings are from those runs') }}</p>
        </div>
        <button class="btn btn-ghost" type="button" :disabled="playing" @click="reset">{{ t('처음부터', 'Reset') }}</button>
      </header>
      <section class="demo-questions" aria-labelledby="questions-title">
        <h2 id="questions-title" class="demo-question-heading">{{ t('질문을 선택해 답변 보기', 'Choose a question to replay') }}</h2>
        <div class="demo-choices">
          <button
            v-for="recording in recordings"
            :key="recording.id"
            type="button"
            class="demo-choice"
            :data-case="recording.id"
            :aria-pressed="selected?.id === recording.id"
            :disabled="playing"
            @click="replay(recording)"
          >
            <span class="demo-choice-label">{{ recording.label }}</span>
            <span class="demo-choice-question">{{ recording.question }}</span>
            <span class="demo-choice-action" aria-hidden="true">{{ selected?.id === recording.id && playing ? t('답변 준비 중', 'Loading answer') : t('답변 보기', 'View answer') }} <span>→</span></span>
          </button>
        </div>
      </section>

      <div class="layout-grid with-flow">
        <div class="chat-column" :aria-busy="playing">
          <ChatPanel :key="chatKey" ref="chat" :corp-code="selected?.corpCode ?? ''" />

          <section v-if="!playing && selected?.evaluation" class="card panel demo-evaluation" aria-labelledby="run-eval-title">
            <h2 id="run-eval-title">{{ t('이번 응답의 자동 평가', 'Automated evaluation of this answer') }}</h2>
            <dl>
              <div><dt>{{ t('평가 문항', 'Evaluation item') }}</dt><dd><code>{{ selected.evaluation.id }}</code></dd></div>
              <div><dt>{{ t('기대 답변', 'Expected answer') }}</dt><dd>{{ selected.evaluation.expectedAnswer }}</dd></div>
              <div>
                <dt>{{ t('필수 사실 포함률', 'Required fact recall') }}</dt>
                <dd>{{ selected.evaluation.factRecall * 100 }}% · {{ t('필수 문구', 'required phrase') }} {{ selected.evaluation.mustInclude.join(', ') }}</dd>
              </div>
              <div>
                <dt>{{ t('기대 도구 사용', 'Expected tool use') }}</dt>
                <dd>{{ selected.evaluation.toolSelection ? t('충족', 'met') : t('미충족', 'not met') }} · <code>{{ selected.evaluation.expectedTools.join(', ') }}</code></dd>
              </div>
            </dl>
            <p>{{ t('정답셋의 필수 문구와 도구 호출 여부를 확인했습니다.', 'This check compares required facts and expected tool calls against the fixed answer set.') }}</p>
            <a :href="isEnglish ? '../../projects/graphrag/?lang=en#results' : '../../projects/graphrag/#evaluation'" :target="embedded ? '_top' : undefined">{{ t('72문항 평가 결과 보기', 'View evaluation results') }}</a>
          </section>
        </div>
        <FlowPanel :key="chatKey" />
      </div>
    </section>

    <section v-if="!embedded" class="demo-videos" id="videos" aria-labelledby="videos-title">
      <div class="demo-section-heading">
        <h2 id="videos-title">{{ t('실제 앱 시연 영상', 'Recorded app videos') }}</h2>
        <p>{{ t('개발 중 실제 앱에서 녹화한 화면입니다.', 'These are original app recordings. Some text in the footage is in Korean; the captions explain each sequence in English.') }}</p>
      </div>
      <div class="demo-video-grid">
        <figure v-for="video in videos" :key="video.file" class="card">
          <video controls playsinline preload="metadata" :aria-label="video.title">
            <source :src="'../../assets/media/' + video.file + '.mp4'" type="video/mp4">
            <a :href="'../../assets/media/' + video.file + '.mp4'">{{ t('영상 다운로드', 'Download video') }}</a>
          </video>
          <figcaption><strong>{{ video.title }}</strong><span>{{ video.description }}</span></figcaption>
        </figure>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { nextTick, ref } from "vue";
import { recordings, type Recording } from "./api";
import ChatPanel from "./components/ChatPanel.vue";
import FlowPanel from "./components/FlowPanel.vue";
import DemoTour from "./components/DemoTour.vue";
import { flowStore } from "./flowStore";
import { isEnglish, t } from "./language";

const embedded = new URLSearchParams(window.location.search).get("embed") === "1";

const videos = [
  { file: "request-flow", title: t("요청 흐름", "Request flow"), description: t("채팅 질문에서 모델·검색·검증을 거쳐 답변이 표시되는 과정", "From question to model, retrieval, safeguards, and answer") },
  { file: "agent-mcp", title: "MCP", description: t("KRX 시세와 DART 배당 도구 호출", "KRX market prices and DART dividend tool calls") },
  { file: "tool-calling", title: "Tool Calling", description: t("질문에 필요한 조회·계산 도구 선택", "Selecting retrieval and calculation tools") },
  { file: "guardrails", title: "Guardrails", description: t("부적절한 입력과 투자 권유·근거 점검", "Input checks, investment-advice refusal, and evidence checks") },
];

const chat = ref<InstanceType<typeof ChatPanel> | null>(null);
const selected = ref<Recording | null>(null);
const playing = ref(false);
const chatKey = ref(0);

async function replay(recording: Recording) {
  if (playing.value) return;
  selected.value = recording;
  playing.value = true;
  await nextTick();
  if (window.matchMedia("(max-width: 690px)").matches && !embedded) {
    document.querySelector(".chat-column")?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  try {
    await chat.value?.askRecorded(recording.question);
  } finally {
    playing.value = false;
  }
}

function reset() {
  selected.value = null;
  flowStore.events = [];
  flowStore.startedAt = null;
  flowStore.running = false;
  flowStore.outcome = null;
  chatKey.value++;
}
</script>
