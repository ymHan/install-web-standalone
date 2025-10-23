# Arena Install Web (독립 프로젝트)

> **Arena Platform - 카메라 설치 웹 인터페이스**
> **작성일**: 2025-10-21
> **작성자**: 한영민 (주식회사 호각)

## 📋 개요

Arena Platform의 카메라 설치를 위한 웹 인터페이스입니다.
설치 기사가 현장에서 카메라를 설정하고 테스트할 수 있도록 돕는 도구입니다.

### 주요 기능

- 📹 **13단계 자동 설치 프로세스**
- 🎥 **실시간 WHEP 스트리밍** (WebRTC 기반, 초저지연)
- 🎮 **PTZ 컨트롤** (팬/틸트/줌)
- 🔍 **포커스 조정** (자동/수동)
- 📊 **실시간 상태 모니터링** (WebSocket)
- 🖼️ **이미지 조정** (밝기, 대비, 채도 등)

---

## 🚀 빠른 시작

### 1. 요구사항

- **Node.js**: v22.14.0 이상
- **pnpm**: v8.0.0 이상

```bash
# Node.js 버전 확인
node --version  # v22.14.0

# pnpm 설치 (없는 경우)
npm install -g pnpm
```

---

### 2. 설치

```bash
# 의존성 설치
pnpm install
```

---

### 3. 환경 변수 설정

```bash
# .env.example을 복사하여 .env.local 생성
cp .env.example .env.local

# .env.local 편집
vi .env.local
```

**프로덕션 설정** (기본값):

```env
VITE_BULLMQ_API_URL=https://api.aisportstv.co.kr/v1/bullmq
VITE_CAMERA_API_URL=https://api.aisportstv.co.kr/v1/camera
VITE_WS_URL=wss://api.aisportstv.co.kr
VITE_WHEP_BASE_URL=https://whep.aisportstv.co.kr
```

**로컬 개발 설정**:

```env
VITE_BULLMQ_API_URL=http://localhost:3003/api
VITE_CAMERA_API_URL=http://localhost:3004/api
VITE_WS_URL=ws://localhost:3004
VITE_WHEP_BASE_URL=http://localhost:8889
```

---

### 4. 개발 서버 실행

```bash
# 개발 서버 시작 (포트 3100)
pnpm run dev

# 브라우저에서 접속
# http://localhost:3100
```

---

### 5. 프로덕션 빌드

```bash
# 빌드
pnpm run build

# 빌드 결과 확인
ls -la dist/

# 빌드 미리보기
pnpm run preview
```

---

## 📦 배포

### sl-v20-app-prd-01에 배포

#### 방법 1: 배포 스크립트 사용 (권장)

```bash
# 배포 스크립트 실행 가능하도록 설정
chmod +x scripts/deploy.sh

# 프로덕션 배포
pnpm run deploy:prod
```

#### 방법 2: 수동 배포

```bash
# 1. 빌드
pnpm run build

# 2. 서버로 전송
rsync -av --delete dist/ \
  hogak@sl-v20-app-prd-01.api.aisportstv.co.kr:/tmp/install-web-dist/

# 3. 서버에서 배포
ssh hogak@sl-v20-app-prd-01.api.aisportstv.co.kr
sudo rsync -av --delete /tmp/install-web-dist/ /var/www/install.aisportstv.co.kr/
sudo chown -R www-data:www-data /var/www/install.aisportstv.co.kr
sudo chmod -R 755 /var/www/install.aisportstv.co.kr
```

---

## 🏗️ 프로젝트 구조

```
install-web-standalone/
├── src/
│   ├── main.tsx              # 진입점
│   ├── App.tsx               # 루트 컴포넌트
│   ├── pages/                # 페이지 컴포넌트
│   │   ├── InstallStart.tsx  # 시작 페이지
│   │   └── InstallMonitor.tsx # 모니터링 페이지
│   ├── config/
│   │   └── env.ts            # 환경변수 관리
│   └── styles/
│       └── global.css        # 전역 스타일
│
├── public/                   # 정적 파일
├── dist/                     # 빌드 출력 (gitignore)
│
├── scripts/
│   └── deploy.sh             # 배포 스크립트
│
├── .env.example              # 환경변수 템플릿
├── .env.local                # 로컬 환경변수 (gitignore)
├── package.json              # 의존성 관리
├── vite.config.ts            # Vite 설정
├── tsconfig.json             # TypeScript 설정
└── README.md                 # 이 파일
```

---

## 🔧 개발 가이드

### 환경변수 사용

```typescript
// src/config/env.ts
export const ENV = {
  BULLMQ_API_URL: import.meta.env.VITE_BULLMQ_API_URL,
  CAMERA_API_URL: import.meta.env.VITE_CAMERA_API_URL,
  WS_URL: import.meta.env.VITE_WS_URL,
  WHEP_BASE_URL: import.meta.env.VITE_WHEP_BASE_URL,
};

// 컴포넌트에서 사용
import { ENV } from './config/env';
const response = await fetch(`${ENV.CAMERA_API_URL}/devices`);
```

### API 엔드포인트

| 기능               | 메서드 | 엔드포인트                        | 설명                      |
| ------------------ | ------ | --------------------------------- | ------------------------- |
| 설치 작업 시작     | POST   | `/bullmq/camera-install/start`    | 13단계 설치 프로세스 시작 |
| 설치 상태 확인     | GET    | `/bullmq/camera-install/:jobId`   | 작업 상태 조회            |
| PTZ 제어           | POST   | `/camera/ptz`                     | 팬/틸트/줌 제어           |
| 포커스 제어        | POST   | `/camera/focus`                   | 자동/수동 포커스          |
| 이미지 조정        | POST   | `/camera/image-adjustment`        | 밝기/대비/채도 조정       |
| MediaMTX Path 설정 | POST   | `/camera/mediamtx/configure-path` | RTSP Pull 설정            |

### WebSocket 이벤트

```typescript
// 연결
const socket = io(ENV.WS_URL);

// 설치 진행 상태 수신
socket.on('install:progress', (data) => {
  console.log('Step:', data.step, 'Status:', data.status);
});

// 오류 수신
socket.on('install:error', (error) => {
  console.error('Error:', error.message);
});
```

---

## 🧪 테스트

### 로컬 테스트

```bash
# 1. 개발 서버 실행
pnpm run dev

# 2. 브라우저에서 테스트
# http://localhost:3100
```

### WHEP 스트리밍 테스트

```bash
# 1. MediaMTX에 RTMP 스트림 푸시 (테스트용)
ffmpeg -re -i test.mp4 -c copy -f flv \
  rtmp://sl-v30-overlay-prd-01.media.aisportstv.co.kr:1935/live/registry

# 2. 브라우저에서 WHEP 플레이어 확인
# https://install.aisportstv.co.kr
```

---

## 🐛 트러블슈팅

### 1. CORS 오류

**증상**:

```
Access to fetch at 'https://api.aisportstv.co.kr/...' has been blocked by CORS
```

**해결**:

- API Gateway에서 `install.aisportstv.co.kr` CORS 허용 확인
- `Access-Control-Allow-Origin` 헤더 확인

### 2. WebSocket 연결 실패

**증상**:

```
WebSocket connection failed
```

**해결**:

```typescript
// env.ts에서 WebSocket URL 확인
VITE_WS_URL=wss://api.aisportstv.co.kr  // HTTPS 환경에서는 wss://
VITE_WS_URL=ws://localhost:3004        // 로컬 개발에서는 ws://
```

### 3. WHEP 스트리밍 재생 안 됨

**증상**:

- WHEP 플레이어에 영상이 표시되지 않음

**해결**:

1. MediaMTX 상태 확인

   ```bash
   ssh hogak@sl-v30-overlay-prd-01.media.aisportstv.co.kr
   sudo systemctl status mediamtx
   ```

2. WHEP 엔드포인트 확인

   ```bash
   curl https://whep.aisportstv.co.kr/health
   ```

3. TURN 서버 확인
   ```bash
   # STUN 테스트
   https://turn.aisportstv.co.kr
   ```

### 4. 환경변수가 적용되지 않음

**해결**:

```bash
# .env.local 파일 확인
cat .env.local

# Vite는 VITE_ 접두사 필수!
VITE_API_URL=...  # ✅ 올바름
API_URL=...       # ❌ 인식 안 됨

# 개발 서버 재시작
pnpm run dev
```

---

## 📚 관련 문서

- [CAMERA_INSTALL_PROCESS.md](../docs/CAMERA_INSTALL_PROCESS.md) - 13단계 설치 프로세스
- [WHEP_STREAMING_ARCHITECTURE.md](../docs/WHEP_STREAMING_ARCHITECTURE.md) - WHEP 스트리밍 아키텍처
- [INSTALL_WEB_UI_SPEC.md](../docs/INSTALL_WEB_UI_SPEC.md) - UI/UX 명세
- [ENV_SETUP.md](./ENV_SETUP.md) - 환경변수 설정 가이드

---

## 📞 문의

**Arena Platform by 주식회사 호각**
**Developed by 한영민 (Han Young Min)**

---

## 📝 라이선스

UNLICENSED - 주식회사 호각 전용
