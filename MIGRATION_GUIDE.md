# Install Web 독립 프로젝트 마이그레이션 가이드

> **Arena Platform - Install Web 분리 가이드**
> **작성일**: 2025-10-21
> **작성자**: 한영민 (주식회사 호각)

## 📋 개요

`install-web`을 Arena 모노레포에서 독립 프로젝트로 분리하는 가이드입니다.

---

## 🚀 마이그레이션 절차

### 1. 파일 복사

```bash
# Arena 모노레포 디렉토리에서
cd /home/onyxsard/workspace/arena

# install-web-standalone으로 파일 복사
cp -r apps/install-web/* install-web-standalone/

# 독립 프로젝트 파일 덮어쓰기
cp install-web-standalone/package.json install-web-standalone/package.json.new
cp install-web-standalone/README.md install-web-standalone/README.md.new
cp install-web-standalone/.gitignore install-web-standalone/.gitignore.new

# 새 파일로 교체
mv install-web-standalone/package.json.new install-web-standalone/package.json
mv install-web-standalone/README.md.new install-web-standalone/README.md
mv install-web-standalone/.gitignore.new install-web-standalone/.gitignore
```

---

### 2. 독립 Git 리포지토리 초기화

```bash
# install-web-standalone 디렉토리로 이동
cd install-web-standalone

# Git 초기화
git init

# .gitignore 적용
git add .gitignore

# 첫 커밋
git add .
git commit -m "Initial commit: Install Web 독립 프로젝트"

# 원격 리포지토리 추가 (예시)
git remote add origin https://github.com/your-org/arena-install-web.git
git branch -M main
git push -u origin main
```

---

### 3. 의존성 설치

```bash
# pnpm 사용
pnpm install

# 또는 npm
npm install
```

---

### 4. 환경 변수 설정

```bash
# 환경 변수 파일 생성
cp .env.example .env.local

# 프로덕션 설정 확인
cat .env.local
```

---

### 5. 개발 서버 실행 테스트

```bash
# 개발 서버 시작
pnpm run dev

# 브라우저에서 확인
# http://localhost:3100
```

---

### 6. 빌드 테스트

```bash
# 프로덕션 빌드
pnpm run build

# 빌드 결과 확인
ls -la dist/

# 빌드 미리보기
pnpm run preview
```

---

## 📦 변경 사항 요약

### package.json

```diff
- "name": "@arena/install-web",
+ "name": "arena-install-web",

+ "scripts": {
+   "deploy": "pnpm run build && ./scripts/deploy.sh",
+   "deploy:prod": "NODE_ENV=production pnpm run build && ./scripts/deploy.sh prod"
+ }
```

### 디렉토리 구조

```
install-web-standalone/
├── .gitignore              ⭐ 새로 추가
├── .env.example            ⭐ 새로 추가
├── package.json            ✏️ 수정 (독립 프로젝트용)
├── README.md               ✏️ 수정 (독립 프로젝트 가이드)
├── MIGRATION_GUIDE.md      ⭐ 새로 추가
│
├── scripts/
│   └── deploy.sh           ⭐ 새로 추가 (배포 스크립트)
│
├── src/                    ✅ 기존 파일 유지
├── public/                 ✅ 기존 파일 유지
├── index.html              ✅ 기존 파일 유지
├── vite.config.ts          ✅ 기존 파일 유지
└── tsconfig.json           ✅ 기존 파일 유지
```

---

## 🔄 Arena 모노레포와의 차이점

| 항목               | Arena 모노레포             | 독립 프로젝트                   |
| ------------------ | -------------------------- | ------------------------------- |
| **패키지 이름**    | `@arena/install-web`       | `arena-install-web`             |
| **의존성 관리**    | 루트 `package.json` 공유   | 독립적인 `package.json`         |
| **빌드 명령어**    | `nx run install-web:build` | `pnpm run build`                |
| **배포**           | 수동                       | `pnpm run deploy:prod` (자동화) |
| **Git 리포지토리** | 모노레포 내 서브 디렉토리  | 독립 리포지토리                 |
| **환경 변수**      | 모노레포 루트 `.env`       | 프로젝트 루트 `.env.local`      |

---

## 🚀 배포 방법

### 기존 (모노레포)

```bash
cd /home/onyxsard/workspace/arena
nx run install-web:build
rsync -av apps/install-web/dist/ hogak@server:/var/www/...
```

### 새로운 방법 (독립 프로젝트)

```bash
cd /path/to/install-web-standalone
pnpm run deploy:prod
# 자동으로 빌드 + 서버 배포 + 권한 설정 완료!
```

---

## ✅ 마이그레이션 체크리스트

- [ ] `install-web-standalone` 디렉토리 생성
- [ ] 파일 복사 완료
- [ ] Git 리포지토리 초기화
- [ ] `.env.local` 설정
- [ ] `pnpm install` 완료
- [ ] `pnpm run dev` 테스트 성공
- [ ] `pnpm run build` 테스트 성공
- [ ] `scripts/deploy.sh` 실행 권한 부여 (`chmod +x`)
- [ ] 프로덕션 배포 테스트
- [ ] https://install.aisportstv.co.kr 접속 확인

---

## 📚 관련 문서

- [README.md](./README.md) - 프로젝트 개요 및 사용법
- [ENV_SETUP.md](./ENV_SETUP.md) - 환경변수 설정 가이드
- [scripts/deploy.sh](./scripts/deploy.sh) - 배포 스크립트

---

## 🐛 문제 해결

### Q: 모노레포와 독립 프로젝트를 동시에 유지해도 되나요?

A: 네, 가능합니다. 하지만 권장하지 않습니다.

- 독립 프로젝트로 완전히 이전하는 것을 권장
- 모노레포의 `apps/install-web`는 아카이브 또는 삭제

### Q: 기존 모노레포 커밋 히스토리를 유지하고 싶어요

A: Git subtree 또는 filter-branch 사용:

```bash
# Git subtree를 사용한 히스토리 유지 분리 (고급)
git subtree split --prefix=apps/install-web -b install-web-history
git checkout install-web-history
# 새 리포지토리로 푸시
```

### Q: 배포 스크립트가 작동하지 않아요

A: 실행 권한 확인:

```bash
chmod +x scripts/deploy.sh
```

---

**작성**: 한영민 (주식회사 호각)
**업데이트**: 2025-10-21
