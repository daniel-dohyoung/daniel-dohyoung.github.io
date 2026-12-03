# 실행 및 배포 가이드

## 사전 조건

- Node.js `22.12` 이상
- GitHub 저장소에 push할 수 있는 권한

## 로컬 웹사이트 실행

프로젝트 루트에서 정적 서버를 실행합니다.

```bash
cd /Users/peter/git/Daniel0915.github.io
python3 -m http.server 4173 --bind 127.0.0.1
```

브라우저에서 아래 주소를 엽니다.

- 포트폴리오: <http://127.0.0.1:4173/>
- 실행 데모: <http://127.0.0.1:4173/demos/graphrag/>

서버를 종료하려면 실행 중인 터미널에서 `Ctrl+C`를 누릅니다.

## 데모 소스 빌드

`demo-src/`의 Vue 데모 소스를 수정한 경우에만 빌드합니다.

```bash
cd /Users/peter/git/Daniel0915.github.io/demo-src
npm ci
npm run build
```

빌드 결과는 저장소의 `demos/graphrag/`에 생성되며, GitHub Pages는 이 결과를 함께 배포합니다.

빌드가 끝나면 프로젝트 루트에서 정적 서버를 실행해 결과를 확인합니다.

```bash
cd /Users/peter/git/Daniel0915.github.io
python3 -m http.server 4173 --bind 127.0.0.1
```

## GitHub Pages 배포

이 프로젝트는 `main` 브랜치의 저장소 루트를 GitHub Pages로 배포합니다.

1. 필요한 변경 사항을 확인합니다.

   ```bash
   cd /Users/peter/git/Daniel0915.github.io
   git status
   ```

2. 변경한 파일만 staging합니다. 확인하지 않은 생성 파일까지 포함하려면 `git add .`를 사용하지 않는 것이 좋습니다.

   ```bash
   git add index.html projects demos assets docs/development-and-deployment.md
   ```

3. 커밋하고 `origin`의 `main` 브랜치에 push합니다.

   ```bash
   git commit -m "Update portfolio website"
   git push origin main
   ```

4. GitHub 저장소의 `Settings` → `Pages`에서 다음 설정을 확인합니다.

   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`

배포 주소는 <https://daniel-dohyoung.github.io/>입니다. push 후 GitHub Pages 배포가 완료되기까지 잠시 걸릴 수 있습니다.

## 배포 후 확인

- 홈페이지와 프로젝트 상세 페이지가 열리는지 확인합니다.
- <http://127.0.0.1:4173/demos/graphrag/>에서 확인한 데모가 공개 주소에서도 정상적으로 열리는지 확인합니다.
- 브라우저 캐시로 이전 화면이 보이면 새로고침하거나 시크릿 창에서 확인합니다.
