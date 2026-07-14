# 운용서버 이전 가이드

## 1. 옮길 파일
`node_modules/` 는 제외한다 (운용서버에서 `npm install` 로 재설치).

포함해야 할 항목:
```
server.js  package.json  package-lock.json  public/  data/  README.md
```
> `data/servers.json` 에 실운용 데이터가 있으므로 반드시 함께 이전할 것.

배포 패키지 `serverman-deploy.tar.gz` 가 프로젝트 상위 경로에 생성되어 있다.

## 2. 운용서버에서 설치
```bash
tar xzf serverman-deploy.tar.gz
cd serverman
npm install --omit=dev      # 프로덕션 의존성만 설치
PORT=3000 npm start         # 동작 확인
```

## 3. 상시 구동 (권장: systemd)
`/etc/systemd/system/serverman.service`:
```ini
[Unit]
Description=Server Manager
After=network.target

[Service]
Type=simple
User=fealooke
WorkingDirectory=/opt/serverman
Environment=PORT=3000
ExecStart=/usr/bin/node server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now serverman
sudo systemctl status serverman
```

## 3-2. 상시 구동 (대안: pm2 — 스크립트 제공)
프로젝트에 pm2 설정과 등록 스크립트가 포함되어 있다.
```bash
./pm2-setup.sh          # 의존성 설치 + pm2 등록/재시작 + pm2 save 까지 자동
```
스크립트가 하는 일: pm2 미설치 시 전역 설치 → `npm install --omit=dev` → `logs/` 생성
→ `ecosystem.config.js` 로 등록(있으면 재시작) → `pm2 save`.

포트/메모리 제한 등은 `ecosystem.config.js` 에서 조정한다 (기본 PORT=3000).

재부팅 후 자동 시작:
```bash
pm2 startup             # 출력되는 sudo ... 명령 실행
pm2 save
```

## 4. 이전 후 점검
- [ ] `curl http://localhost:<PORT>/api/servers` → 서버 목록(8건) 정상 반환
- [ ] 브라우저에서 목록/검색/상세/추가·수정·삭제 동작 확인
- [ ] 방화벽에서 서비스 포트 오픈
- [ ] `data/servers.json` 정기 백업 설정 (파일 DB이므로 이 파일이 유일한 데이터)

## 참고
- Node.js 권장: 개발환경 v24 기준 동작 확인. 운용서버는 Node 18+ 권장.
- 인증/권한 기능은 없으므로, 외부 노출 시 리버스 프록시(nginx) + 접근 제한 검토 필요.
