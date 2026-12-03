# 포트폴리오 챗봇 서버

GitHub Pages는 정적 파일만 제공하므로, 공개 챗봇은 PC에서 실행하는 이 API와 HTTPS 터널이 필요합니다. Ollama API 자체는 외부에 공개하지 않습니다.

## 로컬 실행

저장소 루트에서 실행합니다.

```sh
ollama pull qwen2.5:3b
ollama pull bge-m3
uv run --project chatbot uvicorn chatbot.app:app --host 127.0.0.1 --port 8765
```

`http://127.0.0.1:8765/health`가 `{"status":"ok"}`를 반환하면 준비됐습니다. 로컬 포트폴리오(`http://127.0.0.1:4173`)에서는 이 주소를 자동으로 사용합니다.

macOS 로그인 후 API가 자동으로 실행되게 하려면 `zsh chatbot/install-launch-agent.sh`를 실행합니다. 로그는 `~/Library/Logs/portfolio-chat*.log`에 남습니다.

## 공개 연결

Tailscale Funnel 등 고정 HTTPS 주소를 제공하는 터널이 필요합니다. Tailscale에 로그인하고 Funnel을 활성화한 뒤 아래처럼 이 서버만 연결합니다.

```sh
tailscale funnel --bg 8765
tailscale funnel status
```

출력된 `https://...ts.net` 주소를 `assets/chatbot-config.js`의 `CHAT_API_URL`에 넣고 사이트를 배포합니다. `http://127.0.0.1:11434`의 Ollama API는 터널에 연결하지 않습니다.

PC의 Ollama, 챗봇 API, 터널이 실행 중이고 PC가 절전 상태가 아니어야 공개 방문자가 사용할 수 있습니다. PC가 꺼지면 사이트의 나머지 페이지는 그대로 열리고 챗봇은 연결 오류를 안내합니다.

## 동작과 제한

- 메인 페이지와 프로젝트 상세 페이지의 공개 본문만 읽습니다. 새로 배포한 내용을 반영하려면 PC의 저장소를 갱신하고 서버를 재시작합니다.
- 질문은 1,000자 이하, 대화 기록은 최근 6개까지 받습니다. 서버 전체 요청은 분당 12건, 동시 생성은 2건으로 제한합니다.
- 포트폴리오와 로컬 미리보기 Origin만 허용합니다. 질문과 답변을 서버에 저장하지 않습니다.
- `OLLAMA_BASE_URL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_EMBED_MODEL`, `PORTFOLIO_CHAT_ORIGINS` 환경변수로 로컬 설정을 바꿀 수 있습니다.
