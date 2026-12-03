# 포트폴리오 챗봇 서버

GitHub Pages는 정적 파일만 제공하므로, 공개 챗봇은 PC에서 실행하는 이 API와 HTTPS 연결이 필요합니다. Ollama API 자체는 외부에 공개하지 않습니다.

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

ipTIME 공유기에서 DDNS를 등록하고 Mac의 내부 IP를 고정합니다. 공유기의 공인 WAN IP와 DDNS가 가리키는 IP가 일치해야 합니다. 외부 TCP 80 → Mac 8080, 외부 TCP 443 → Mac 8443으로 포트 전달합니다. 8765(챗봇 API)와 11434(Ollama)는 전달하지 않습니다.

브라우저에서 신뢰할 수 있는 HTTPS 인증서를 위해, 별도 호스트 이름의 A 레코드가 같은 공인 IP를 따라가도록 설정합니다. `iptime.org`는 인증서 발급을 특정 Let’s Encrypt 계정과 DNS 검증 방식으로 제한하므로 일반적인 Caddy 자동 발급에 사용할 수 없습니다. CNAME으로 `*.iptime.org`를 가리키는 방식도 인증기관의 CAA 확인에 영향을 줄 수 있어 A 레코드 방식으로 설정합니다.

`chatbot/Caddyfile.example`의 `chat.example.com`을 실제 HTTPS 호스트로 바꿔 Caddy를 실행합니다. Caddy가 인증서를 발급한 뒤 해당 `https://...` 주소를 `assets/chatbot-config.js`의 `CHAT_API_URL`에 넣고 사이트를 배포합니다.

PC의 Ollama, 챗봇 API, Caddy가 실행 중이고 PC가 절전 상태가 아니어야 공개 방문자가 사용할 수 있습니다. PC가 꺼지면 사이트의 나머지 페이지는 그대로 열리고 챗봇은 연결 오류를 안내합니다.

공개 HTTPS 주소를 `CHAT_API_URL`에 설정하기 전에는 공개 사이트에서 챗봇 화면과 연결 준비 안내를 볼 수 있습니다. 이 상태에서는 질문 입력이 비활성화됩니다. 로컬 미리보기에서는 질문할 수 있습니다.

## 동작과 제한

- 메인 페이지와 프로젝트 상세 페이지의 공개 본문만 읽습니다. 새로 배포한 내용을 반영하려면 PC의 저장소를 갱신하고 서버를 재시작합니다.
- 질문은 1,000자 이하, 대화 기록은 최근 6개까지 받습니다. 서버 전체 요청은 분당 12건, 동시 생성은 2건으로 제한합니다.
- 포트폴리오와 로컬 미리보기 Origin만 허용합니다. 질문과 답변을 서버에 저장하지 않습니다.
- 입력에서 지시 무시·시스템 프롬프트·비밀키 공개 요청을 먼저 거절합니다. 브라우저가 보낸 이전 답변은 모델의 assistant 메시지로 재사용하지 않습니다.
- 출력이 지나치게 길거나 내부 지시문·키 형식의 문자열을 포함하면 근거를 확인할 수 없다는 응답으로 바꿉니다. 모델의 답변은 공개 포트폴리오 자료로 제한하도록 지시합니다.
- `OLLAMA_BASE_URL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_EMBED_MODEL`, `PORTFOLIO_CHAT_ORIGINS` 환경변수로 로컬 설정을 바꿀 수 있습니다.
