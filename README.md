# Server Manager (serverman)

사내 서버 자산 및 서비스 현황을 관리하는 웹 애플리케이션.
서버의 하드웨어 사양, 설치 위치, OS 정보와 각 서버에서 구동 중인 서비스(포트/개발언어)를 등록·조회·검색한다.

## 기술 스택
- **Backend**: Node.js + Express 5 (`server.js`)
- **Frontend**: Vanilla JS + HTML/CSS (`public/`), 프레임워크 없음
- **저장소**: 파일 기반 JSON (`data/servers.json`) — 별도 DB 불필요
- **응답 압축**: compression 미들웨어

## 기능
- 서버 목록 조회 / 검색 (서버명·IP·서비스명 기준)
- 서버 추가 / 수정 / 삭제 (CRUD)
- 서버별 서비스 다건 등록 (서비스명, 포트, 개발언어)
- 서버 상세 보기 (기본정보 / 사양 / 서비스 / 비고)
- 활성/비활성 상태 표시

## API
| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET    | `/api/servers`     | 전체 서버 목록 조회 |
| POST   | `/api/servers`     | 서버 추가 |
| PUT    | `/api/servers/:id` | 서버 수정 |
| DELETE | `/api/servers/:id` | 서버 삭제 |

## 디렉토리 구조
```
serverman/
├── server.js            # Express 서버 / API
├── package.json
├── public/              # 정적 프론트엔드
│   ├── index.html
│   ├── app.js           # 클라이언트 로직 (API 연동, 렌더링)
│   └── style.css
└── data/
    └── servers.json     # 서버 데이터 (자동 생성, 실데이터 포함)
```

## 실행 방법
```bash
npm install
npm start                # 기본 http://localhost:3000
PORT=8080 npm start      # 포트 변경 시
```

## 데이터
- `data/servers.json` 이 없으면 서버 시작 시 빈 배열(`[]`)로 자동 생성된다.
- 현재 파일에는 실제 운용 데이터(서버 8대)가 들어 있으므로, **이전 시 이 파일을 함께 옮겨야 한다.**
