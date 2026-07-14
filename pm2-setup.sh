#!/usr/bin/env bash
# serverman pm2 등록/실행 스크립트
# 사용법: ./pm2-setup.sh   (운용서버 프로젝트 디렉토리에서 실행)
set -euo pipefail

cd "$(dirname "$0")"

# 1) pm2 설치 확인 (없으면 전역 설치)
if ! command -v pm2 >/dev/null 2>&1; then
  echo "[*] pm2 가 없어 전역 설치합니다..."
  npm install -g pm2
fi

# 2) 의존성 설치 (프로덕션만)
echo "[*] 의존성 설치..."
npm install --omit=dev

# 3) 로그 디렉토리 준비
mkdir -p logs

# 4) 기존 프로세스가 있으면 재시작, 없으면 신규 등록
if pm2 describe serverman >/dev/null 2>&1; then
  echo "[*] 기존 serverman 프로세스 재시작..."
  pm2 restart ecosystem.config.js --update-env
else
  echo "[*] serverman 신규 등록..."
  pm2 start ecosystem.config.js
fi

# 5) 프로세스 목록 저장 (재부팅 후 자동 복구용)
pm2 save

echo
echo "[✓] 완료. 상태:"
pm2 status serverman
echo
echo "재부팅 시 자동 시작을 원하면 아래를 1회 실행하세요 (root 권한 필요):"
echo "  pm2 startup"
echo "  # 출력되는 sudo ... 명령을 그대로 복사해 실행 후,  pm2 save"
