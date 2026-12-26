<template>
  <div class="card elev-sm panel">
    <h2 class="card-title">{{ t('투자 비서 채팅', 'Research agent chat') }}</h2>

    <div class="chat-log" ref="chatLogEl" role="log" :aria-label="t('대화 기록', 'Conversation')">
      <p v-if="!messages.length" class="demo-chat-empty">{{ t('위의 질문 중 하나를 눌러 실행 기록을 확인하세요.', 'Choose a question above to replay its recorded run.') }}</p>
      <div
        v-for="(m, i) in messages"
        :key="i"
        :class="['chat-bubble', m.role]"
      >
        <div v-if="m.role === 'assistant'" class="markdown-body" v-html="renderMarkdown(m.content)"></div>
        <template v-else>{{ m.content }}</template>
      </div>
      <div v-if="sending" class="chat-bubble assistant typing" aria-live="polite" :aria-label="t('답변을 불러오는 중', 'Loading answer')">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    </div>

    <h6 v-if="sources.length" class="text-muted section-label">{{ t('출처', 'Sources') }}</h6>
    <div v-if="sources.length" class="source-list">
      <div v-for="(s, i) in sources" :key="i" class="source-item">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
        <span v-if="s.corpName" class="tag tag-outline">{{ isEnglish ? englishTraceValue(s.corpName) : s.corpName }}</span>
        <span v-if="s.docType === 'NEWS'" class="tag tag-neutral">{{ t('뉴스', 'News') }}</span>
        <span v-if="isEnglish" class="source-text">Source {{ i + 1 }}<template v-if="s.rceptNo"> · <a v-if="s.rceptNo.startsWith('http')" :href="s.rceptNo" target="_blank" rel="noopener noreferrer">Open source</a><template v-else> DART receipt {{ s.rceptNo }}</template></template></span>
        <span v-else-if="s.docType === 'NEWS'" class="source-text"
          >{{ s.reportNm }} (<a :href="s.rceptNo ?? undefined" target="_blank" rel="noopener noreferrer">{{ s.rceptNo }}</a
          >) · {{ s.sectionTitle }}</span
        >
        <span v-else class="source-text"
          >{{ s.reportNm }}<template v-if="s.rceptNo"> ({{ s.rceptNo }})</template
          ><template v-if="s.sectionTitle"> · {{ s.sectionTitle }}</template></span
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from "vue";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { streamChat, type ChatProvider, type SourceItem } from "../api";
import { finishFlow, pushFlow, startFlow } from "../flowStore";
import { englishTraceValue, isEnglish, t } from "../language";

marked.setOptions({ breaks: true, gfm: true });

function renderMarkdown(content: string): string {
  const html = marked.parse(content, { async: false }) as string;
  return DOMPurify.sanitize(html);
}

const props = defineProps<{
  corpCode: string;
}>();

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const topK = ref(6);
const provider = ref<ChatProvider>("deepseek");
const agent = ref(true);
const question = ref("");
const sending = ref(false);
const messages = ref<ChatMessage[]>([]);
const sources = ref<SourceItem[]>([]);
const chatLogEl = ref<HTMLDivElement | null>(null);

async function scrollToBottom() {
  await nextTick();
  if (chatLogEl.value) chatLogEl.value.scrollTop = chatLogEl.value.scrollHeight;
}

function clearConversation() {
  messages.value = [];
  sources.value = [];
}

watch(() => props.corpCode, clearConversation, { immediate: true });

async function sendChat() {
  if (sending.value) return;
  const q = question.value.trim();
  if (!q || !props.corpCode) return;
  const corpCode = props.corpCode;
  sending.value = true;
  messages.value.push({ role: "user", content: q });
  scrollToBottom();
  try {
    startFlow();
    const { answer, sources: srcs } = await streamChat(
      { question: q, corpCode, history: [], topK: topK.value, provider: provider.value, agent: agent.value },
      pushFlow
    );
    finishFlow("answer");
    messages.value.push({ role: "assistant", content: answer });
    sources.value = srcs;
  } catch (err) {
    finishFlow((err as Error).message.startsWith("연결이 끊겼") ? "disconnected" : "error");
    const message = `${t('오류', 'Error')}: ${(err as Error).message}`;
    messages.value.push({ role: "assistant", content: message });
  } finally {
    sending.value = false;
    await nextTick();
    if (chatLogEl.value) chatLogEl.value.scrollTop = 0;
  }
}
async function askRecorded(prompt: string) {
  clearConversation();
  question.value = prompt;
  await sendChat();
}

defineExpose({ askRecorded });
</script>
