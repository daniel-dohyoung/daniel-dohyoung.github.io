export const isEnglish = new URLSearchParams(window.location.search).get("lang")?.toLowerCase() === "en";

export const t = (korean: string, english: string): string => isEnglish ? english : korean;

const terms: Record<string, string> = {
  "SK하이닉스": "SK hynix",
  "에스케이하이닉스": "SK hynix",
  "SK스퀘어": "SK Square",
  "삼성전자": "Samsung Electronics",
  "현대자동차": "Hyundai Motor",
  "국민연금공단": "National Pension Service",
  "삼성디스플레이": "Samsung Display",
  "삼성전자서비스": "Samsung Electronics Service",
  "에이전트": "Agent",
  "경영참여": "management participation",
  "경영참가": "management participation",
  "투자 권유 요청": "investment advice request",
  "통과": "passed",
  "없음 (최종 답변)": "none (final answer)",
  "없음": "none",
  "붙임": "included",
  "중단됨": "stopped",
  "초": "s",
};

export function englishTraceValue(value: string): string {
  if (!isEnglish) return value;
  let result = value;
  for (const [original, translated] of Object.entries(terms)) result = result.split(original).join(translated);
  if (/[가-힣]/.test(result)) {
    return value.length > 150
      ? "Original Korean filing or tool excerpt; see the source link and Korean recording for the full text."
      : "Recorded source value in Korean; see the Korean recording for the exact text.";
  }
  return result;
}

export function englishFlowTitle(title: string): string {
  return title
    .replace("요청 도착", "Request received")
    .replace("응답 반환", "Response sent")
    .replace("에이전트 경로", "Agent path")
    .replace("가드레일 · 질문 검사", "Safeguards · question check")
    .replace("가드레일 · 답변 검사", "Safeguards · answer check")
    .replace("모델 호출", "Model call")
    .replace("도구 실행", "Tool call")
    .replace("질문 임베딩", "Question embedding")
    .replace("벡터 검색", "Vector search")
    .replace("최근 공시 조회", "Recent filing lookup")
    .replace("DART 주요계정 조회", "DART financial account lookup")
    .replace("MCP 서버 띄우기", "Start MCP server")
    .replace("Cypher 실행", "Run Cypher");
}

export const detailLabels: Record<string, string> = {
  "걸린 시간": "Duration", "인자": "Arguments", "메시지 수": "Message count",
  "고른 도구": "Selected tool", "결과": "Result", "방식": "Mode",
  "판정": "Decision", "걸린 문구": "Matched phrase", "확인 필요 숫자": "Numbers to verify",
  "투자 안내": "Investment notice", "키 가림": "Key masking", "도구 호출": "Tool calls",
  "출처": "Sources", "질의": "Query", "찾은 청크": "Retrieved chunks",
  "섹션": "Section", "사업연도": "Fiscal year", "상태": "Status",
};
