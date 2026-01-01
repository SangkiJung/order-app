# Render.com 배포 가이드 (YAML 파일 없이)

이 문서는 Render.com 웹 인터페이스를 사용하여 COZY 커피 주문 앱을 배포하는 방법을 안내합니다.

## 배포 순서

### 1단계: PostgreSQL 데이터베이스 배포

1. **Render.com 대시보드 접속**
   - https://dashboard.render.com 접속
   - GitHub 계정으로 로그인 (처음인 경우 GitHub 연결 필요)

2. **PostgreSQL 데이터베이스 생성**
   - 대시보드에서 **"New +"** 버튼 클릭
   - **"PostgreSQL"** 선택

3. **데이터베이스 설정**
   - **Name**: `cozy-coffee-db` (원하는 이름)
   - **Database**: `cozy_coffee` (또는 자동 생성)
   - **User**: 자동 생성됨
   - **Region**: 가장 가까운 지역 선택 (예: `Oregon (US West)`)
   - **PostgreSQL Version**: 최신 버전 선택
   - **Plan**: `Free` (또는 `Starter`)

4. **생성 완료**
   - **"Create Database"** 버튼 클릭
   - 데이터베이스 생성 완료까지 1-2분 소요

5. **연결 정보 확인**
   - 데이터베이스 생성 후, 데이터베이스 페이지로 이동
   - **"Connections"** 탭 클릭
   - **"Internal Database URL"** 복사 (백엔드에서 사용)
   - 또는 개별 정보 확인:
     - **Host**
     - **Port** (보통 5432)
     - **Database**
     - **User**
     - **Password**

### 2단계: 백엔드 서버 배포

1. **Web Service 생성**
   - Render.com 대시보드에서 **"New +"** 버튼 클릭
   - **"Web Service"** 선택

2. **GitHub 저장소 연결**
   - **"Connect account"** 또는 **"Connect repository"** 클릭
   - GitHub 계정 연결 (처음인 경우)
   - 저장소 선택: `order-app` (또는 본인의 저장소 이름)
   - Branch: `main` (또는 기본 브랜치)

3. **서비스 기본 설정**
   - **Name**: `cozy-coffee-api` (원하는 이름)
   - **Region**: 데이터베이스와 동일한 지역 선택
   - **Branch**: `main`
   - **Root Directory**: `server` ⚠️ **중요: 반드시 `server`로 설정**
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

4. **환경 변수 설정**
   - **"Advanced"** 섹션 확장
   - **"Add Environment Variable"** 클릭하여 다음 변수들 추가:
   
   ```
   PORT=10000
   NODE_ENV=production
   DB_HOST=<데이터베이스 호스트>
   DB_PORT=5432
   DB_NAME=<데이터베이스 이름>
   DB_USER=<데이터베이스 사용자>
   DB_PASSWORD=<데이터베이스 비밀번호>
   ```
   
   **참고**: 
   - 데이터베이스의 "Connections" 탭에서 각 값을 확인할 수 있습니다
   - Internal Database URL을 사용하는 경우, URL을 파싱하여 개별 변수로 설정해야 합니다
   - 예: `postgres://user:password@host:5432/database` 형식에서 추출

5. **서비스 생성**
   - **"Create Web Service"** 버튼 클릭
   - 배포 시작 (5-10분 소요)

6. **배포 확인**
   - 배포 완료 후 서비스 URL 확인 (예: `https://cozy-coffee-api.onrender.com`)
   - **"Logs"** 탭에서 배포 로그 확인
   - 에러가 있으면 로그를 확인하여 수정

### 3단계: 데이터베이스 초기화

백엔드 서비스가 배포된 후, 데이터베이스를 초기화해야 합니다.

1. **Shell 접속**
   - Render.com 대시보드 → 백엔드 서비스 (`cozy-coffee-api`) 클릭
   - 상단 메뉴에서 **"Shell"** 탭 클릭
   - **"Connect"** 버튼 클릭

2. **데이터베이스 초기화 명령어 실행**
   ```bash
   npm run db:init
   ```
   
   또는:
   ```bash
   node database/init.js
   ```

3. **초기화 확인**
   - 초기화가 성공적으로 완료되면 메뉴와 옵션 데이터가 생성됩니다
   - 에러가 발생하면 로그를 확인하고 수정

### 4단계: 프론트엔드 배포

1. **Static Site 생성**
   - Render.com 대시보드에서 **"New +"** 버튼 클릭
   - **"Static Site"** 선택

2. **GitHub 저장소 연결**
   - 저장소 선택: `order-app` (백엔드와 동일한 저장소)
   - Branch: `main`

3. **빌드 설정**
   - **Name**: `cozy-coffee-app` (원하는 이름)
   - **Build Command**: 
     ```
     cd ui && npm install && npm run build
     ```
   - **Publish Directory**: 
     ```
     ui/dist
     ```

4. **환경 변수 설정**
   - **"Add Environment Variable"** 클릭
   - 다음 변수 추가:
   ```
   VITE_API_BASE_URL=https://cozy-coffee-api.onrender.com/api
   ```
   ⚠️ **중요**: `https://cozy-coffee-api.onrender.com` 부분을 실제 백엔드 서비스 URL로 변경하세요!

5. **Static Site 생성**
   - **"Create Static Site"** 버튼 클릭
   - 빌드 시작 (3-5분 소요)

6. **배포 확인**
   - 배포 완료 후 프론트엔드 URL 확인 (예: `https://cozy-coffee-app.onrender.com`)
   - 브라우저에서 접속하여 정상 작동 확인

## 환경 변수 설정 상세 가이드

### 백엔드 환경 변수

Render.com PostgreSQL의 경우, 데이터베이스 페이지의 "Connections" 탭에서 다음 정보를 확인할 수 있습니다:

- **Internal Database URL**: `postgres://user:password@host:5432/database`
- 또는 개별 정보:
  - **Host**: `dpg-xxxxx-a.oregon-postgres.render.com`
  - **Port**: `5432`
  - **Database**: `cozy_coffee_xxxx`
  - **User**: `cozy_coffee_user`
  - **Password**: `xxxxx`

**환경 변수 설정 예시:**
```
PORT=10000
NODE_ENV=production
DB_HOST=dpg-xxxxx-a.oregon-postgres.render.com
DB_PORT=5432
DB_NAME=cozy_coffee_xxxx
DB_USER=cozy_coffee_user
DB_PASSWORD=your_password_here
```

### 프론트엔드 환경 변수

Vite는 `VITE_` 접두사가 붙은 환경 변수만 클라이언트에서 접근 가능합니다.

**환경 변수 설정:**
```
VITE_API_BASE_URL=https://cozy-coffee-api.onrender.com/api
```

⚠️ **주의**: 백엔드 서비스 URL을 정확히 입력하세요. URL 끝에 `/api`가 포함되어야 합니다.

## 배포 후 확인 사항

### 1. 백엔드 서비스 확인
- 브라우저에서 `https://cozy-coffee-api.onrender.com/api/health` 접속
- `{"status":"ok","message":"서버가 정상적으로 동작 중입니다.","database":"connected"}` 응답 확인

### 2. 프론트엔드 확인
- 프론트엔드 URL 접속
- 메뉴 목록이 정상적으로 표시되는지 확인
- 주문 기능이 정상 작동하는지 확인

### 3. 데이터베이스 확인
- 주문하기 화면에서 메뉴가 표시되는지 확인
- 관리자 화면에서 재고 현황이 표시되는지 확인

## 트러블슈팅

### 백엔드 서버가 시작되지 않는 경우

1. **로그 확인**
   - Render.com 대시보드 → 백엔드 서비스 → **"Logs"** 탭
   - 에러 메시지 확인

2. **환경 변수 확인**
   - **"Environment"** 탭에서 모든 환경 변수가 올바르게 설정되었는지 확인
   - 특히 데이터베이스 연결 정보 확인

3. **데이터베이스 연결 확인**
   - 데이터베이스가 실행 중인지 확인
   - Internal Database URL 사용 (같은 지역의 서비스 간 통신)

### 프론트엔드에서 API 호출 실패

1. **환경 변수 확인**
   - `VITE_API_BASE_URL`이 올바르게 설정되었는지 확인
   - 백엔드 서비스 URL이 정확한지 확인 (끝에 `/api` 포함)

2. **CORS 확인**
   - 백엔드에서 CORS가 모든 origin을 허용하도록 설정되어 있는지 확인
   - `server/server.js`에서 `app.use(cors())` 확인

3. **브라우저 콘솔 확인**
   - 개발자 도구 → Console 탭에서 에러 메시지 확인
   - Network 탭에서 API 요청 상태 확인

### 데이터베이스 연결 실패

1. **Internal Database URL 사용**
   - Render.com의 경우 같은 지역의 서비스 간 통신은 Internal URL 사용
   - External URL은 외부에서 접속할 때만 사용

2. **SSL 설정**
   - Render.com PostgreSQL은 SSL 연결을 요구할 수 있습니다
   - 필요시 `server/config/db.js`에서 SSL 설정 추가

3. **방화벽 확인**
   - 데이터베이스가 실행 중인지 확인
   - 데이터베이스 페이지에서 상태 확인

### 데이터베이스 초기화 실패

1. **Shell 접속 확인**
   - 백엔드 서비스의 Shell 탭에서 정상적으로 접속되는지 확인

2. **경로 확인**
   - Shell에서 `pwd` 명령어로 현재 경로 확인
   - `ls` 명령어로 파일 목록 확인
   - `cd server` 후 `npm run db:init` 실행

3. **에러 로그 확인**
   - 초기화 중 에러가 발생하면 로그를 확인
   - 데이터베이스 연결 정보가 올바른지 확인

## 중요 참고사항

### Render.com Free 플랜 제한사항

1. **Sleep 모드**
   - 15분간 요청이 없으면 서비스가 sleep 모드로 전환됩니다
   - 첫 요청 시 깨어나는데 약 30초~1분 소요될 수 있습니다

2. **데이터베이스 제한**
   - Free 플랜 PostgreSQL은 90일 후 삭제될 수 있습니다
   - 프로덕션 환경에서는 Starter 플랜 이상을 권장합니다

3. **빌드 시간**
   - Free 플랜은 빌드 시간이 제한될 수 있습니다
   - 빌드가 실패하면 로그를 확인하세요

### 프로덕션 환경 권장사항

1. **환경 변수 보안**
   - 민감한 정보는 환경 변수로 관리
   - GitHub에 `.env` 파일을 커밋하지 않도록 주의

2. **데이터베이스 백업**
   - 정기적으로 데이터베이스 백업 수행
   - Render.com 대시보드에서 백업 설정 가능

3. **모니터링**
   - Render.com 대시보드에서 서비스 상태 모니터링
   - 로그를 정기적으로 확인

## 배포 체크리스트

배포 전 확인사항:
- [ ] GitHub 저장소에 모든 코드가 푸시되어 있음
- [ ] 로컬에서 정상 작동하는지 확인
- [ ] 환경 변수 목록 준비

배포 중:
- [ ] PostgreSQL 데이터베이스 생성 완료
- [ ] 백엔드 서비스 배포 완료
- [ ] 데이터베이스 초기화 완료
- [ ] 프론트엔드 배포 완료

배포 후:
- [ ] 백엔드 헬스 체크 통과
- [ ] 프론트엔드 정상 접속
- [ ] 메뉴 목록 표시 확인
- [ ] 주문 기능 테스트
- [ ] 관리자 기능 테스트

