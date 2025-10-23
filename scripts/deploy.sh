#!/bin/bash
# Arena Install Web - 배포 스크립트
# 작성: 한영민 (주식회사 호각)

set -e

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 환경 확인
ENV=${1:-"prod"}

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Arena Install Web - 배포 스크립트${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# 프로덕션 서버 정보
PROD_SERVER="hogak@sl-v20-app-prd-01.api.aisportstv.co.kr"
PROD_PATH="/var/www/install.aisportstv.co.kr"
TMP_PATH="/tmp/install-web-dist"

# dist 디렉토리 확인
if [ ! -d "dist" ]; then
    echo -e "${RED}❌ dist 디렉토리가 없습니다!${NC}"
    echo -e "${YELLOW}먼저 'pnpm run build'를 실행하세요.${NC}"
    exit 1
fi

echo -e "${GREEN}📦 빌드 결과 확인...${NC}"
ls -lh dist/

echo ""
echo -e "${YELLOW}배포 환경: ${ENV}${NC}"
echo -e "${YELLOW}서버: ${PROD_SERVER}${NC}"
echo -e "${YELLOW}경로: ${PROD_PATH}${NC}"
echo ""

# 확인
read -p "배포를 진행하시겠습니까? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${RED}배포가 취소되었습니다.${NC}"
    exit 0
fi

echo ""
echo -e "${GREEN}🚀 배포 시작...${NC}"

# 1. 서버 임시 디렉토리로 전송
echo -e "${GREEN}Step 1/3: 서버로 파일 전송 중...${NC}"
rsync -avz --delete \
    --exclude='.git' \
    --exclude='node_modules' \
    dist/ ${PROD_SERVER}:${TMP_PATH}/

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 파일 전송 실패!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 파일 전송 완료${NC}"
echo ""

# 2. 서버에서 배포
echo -e "${GREEN}Step 2/3: 서버에서 배포 중...${NC}"
ssh ${PROD_SERVER} << 'ENDSSH'
set -e

TMP_PATH="/tmp/install-web-dist"
PROD_PATH="/var/www/install.aisportstv.co.kr"

echo "  - 백업 생성..."
if [ -d "${PROD_PATH}" ]; then
    sudo cp -r ${PROD_PATH} ${PROD_PATH}.backup.$(date +%Y%m%d_%H%M%S)
fi

echo "  - 파일 복사..."
sudo rsync -av --delete ${TMP_PATH}/ ${PROD_PATH}/

echo "  - 권한 설정..."
sudo chown -R www-data:www-data ${PROD_PATH}
sudo chmod -R 755 ${PROD_PATH}

echo "  - 임시 파일 삭제..."
rm -rf ${TMP_PATH}

echo "✅ 서버 배포 완료"
ENDSSH

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 서버 배포 실패!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 서버 배포 완료${NC}"
echo ""

# 3. Nginx 확인
echo -e "${GREEN}Step 3/3: Nginx 상태 확인 중...${NC}"
ssh ${PROD_SERVER} << 'ENDSSH'
sudo nginx -t && echo "✅ Nginx 설정 정상"
ENDSSH

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  Nginx 설정 확인 필요${NC}"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 배포 완료!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${GREEN}접속 URL: https://install.aisportstv.co.kr${NC}"
echo ""
echo -e "${YELLOW}백업 파일은 서버의 ${PROD_PATH}.backup.* 에 저장되어 있습니다.${NC}"
echo ""

