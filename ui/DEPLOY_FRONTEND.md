# 프론트엔드 Render.com 배포 가이드

이 문서는 COZY 커피 주문 앱의 프론트엔드를 Render.com에 배포하는 방법을 안내합니다.

## 배포 전 확인사항

### 1. 코드 확인

프론트엔드 코드는 이미 배포 준비가 되어 있습니다:
- ✅ `API_BASE_URL`이 환경 변수(`VITE_API_BASE_URL`)를 사용하도록 설정됨
- ✅ `package.json`에 `build` 스크립트가 있음
- ✅ Vite 빌드 설정이 완료됨

### 2. 백엔드 서비스 URL 확인

배포 전에 백엔드 서비스가 Render.com에 배포되어 있고 URL을 알고 있어야 합니다.
예: `https://cozy-coffee-api.onrender.com`

## Render.com 배포 과정

### 1단계: Static Site 생성

1. **Render.com 대시보드 접속**
   - https://dashboard.render.com 접속
   - GitHub 계정으로 로그인

2. **Static Site 생성**
   - 대시보드에서 **"New +"** 버튼 클릭
   - **"Static Site"** 선택

3. **GitHub 저장소 연결**
   - **"Connect account"** 또는 **"Connect repository"** 클릭
   - GitHub 계정 연결 (처음인 경우)
   - 저장소 선택: `order-app` (또는 본인의 저장소 이름)
   - Branch: `main` (또는 기본 브랜치)

### 2단계: 빌드 설정

1. **기본 설정**
   - **Name**: `cozy-coffee-app` (원하는 이름)
   - **Region**: 가장 가까운 지역 선택 (예: `Oregon (US West)`)
   - **Branch**: `main`

2. **빌드 명령어 설정** ⚠️ **중요**
   - **Build Command**: 
     ```
     cd ui && npm install && npm run build
     ```
   - **Publish Directory**: 
     ```
     ui/dist
     ```

   ⚠️ **주의**: 
   - `Build Command`는 반드시 `cd ui &&`로 시작해야 합니다 (루트 디렉토리가 아닌 `ui` 폴더에서 빌드)
   - `Publish Directory`는 빌드 결과물이 생성되는 경로입니다 (`ui/dist`)

### 3단계: 환경 변수 설정

1. **환경 변수 추가**
   - **"Add Environment Variable"** 버튼 클릭
   - 다음 변수 추가:

   ```
   VITE_API_BASE_URL=https://cozy-coffee-api.onrender.com/api
   ```

   ⚠️ **중요**: 
   - `https://cozy-coffee-api.onrender.com` 부분을 **실제 백엔드 서비스 URL**로 변경하세요!
   - URL 끝에 `/api`가 포함되어야 합니다
   - 예: 백엔드 서비스가 `https://my-api.onrender.com`이면 → `https://my-api.onrender.com/api`

2. **환경 변수 확인**
   - 변수 이름: `VITE_API_BASE_URL`
   - 변수 값: 백엔드 API URL (끝에 `/api` 포함)

### 4단계: Static Site 생성 및 배포

1. **생성**
   - **"Create Static Site"** 버튼 클릭
   - 배포 시작 (3-5분 소요)

2. **배포 진행 상황 확인**
   - **"Logs"** 탭에서 빌드 로그 확인
   - 빌드가 성공적으로 완료되면 배포 완료

3. **배포 완료 확인**
   - 배포 완료 후 프론트엔드 URL 확인 (예: `https://cozy-coffee-app.onrender.com`)
   - 브라우저에서 접속하여 정상 작동 확인

## 배포 후 확인사항

### 1. 프론트엔드 접속 확인
- 프론트엔드 URL 접속 (예: `https://cozy-coffee-app.onrender.com`)
- 페이지가 정상적으로 로드되는지 확인

### 2. API 연결 확인
- 브라우저 개발자 도구 열기 (F12)
- **Console** 탭에서 에러 메시지 확인
- **Network** 탭에서 API 요청이 정상적으로 전송되는지 확인
- API 요청 URL이 백엔드 서비스 URL을 가리키는지 확인

### 3. 기능 테스트
- 메뉴 목록이 정상적으로 표시되는지 확인
- 장바구니 기능이 정상 작동하는지 확인
- 주문 기능이 정상 작동하는지 확인
- 관리자 화면이 정상 작동하는지 확인

## 트러블슈팅

### 빌드 실패

**문제**: 빌드가 실패하는 경우

**해결 방법**:
1. **Logs 탭 확인**
   - Render.com 대시보드 → 프론트엔드 서비스 → **"Logs"** 탭
   - 에러 메시지 확인

2. **빌드 명령어 확인**
   - `Build Command`가 정확한지 확인: `cd ui && npm install && npm run build`
   - `Publish Directory`가 정확한지 확인: `ui/dist`

3. **로컬에서 빌드 테스트**
   ```bash
   cd ui
   npm install
   npm run build
   ```
   - 로컬에서 빌드가 성공하는지 확인
   - `ui/dist` 폴더가 생성되는지 확인

### API 연결 실패

**문제**: 프론트엔드에서 API 호출이 실패하는 경우

**해결 방법**:
1. **환경 변수 확인**
   - Render.com 대시보드 → 프론트엔드 서비스 → **"Environment"** 탭
   - `VITE_API_BASE_URL`이 올바르게 설정되었는지 확인
   - 백엔드 서비스 URL이 정확한지 확인 (끝에 `/api` 포함)

2. **백엔드 서비스 확인**
   - 백엔드 서비스가 실행 중인지 확인
   - 백엔드 헬스 체크: `https://your-backend-url.onrender.com/api/health`
   - 정상 응답이 오는지 확인

3. **CORS 확인**
   - 백엔드에서 CORS가 모든 origin을 허용하도록 설정되어 있는지 확인
   - `server/server.js`에서 `app.use(cors())` 확인

4. **브라우저 콘솔 확인**
   - 개발자 도구 → Console 탭에서 에러 메시지 확인
   - Network 탭에서 API 요청 상태 확인
   - CORS 에러가 있는지 확인

### 이미지가 표시되지 않음

**문제**: 메뉴 이미지가 표시되지 않는 경우

**해결 방법**:
1. **이미지 파일 확인**
   - `ui/public/images/` 폴더에 이미지 파일이 있는지 확인
   - 이미지 파일이 GitHub에 커밋되어 있는지 확인

2. **이미지 경로 확인**
   - 데이터베이스의 `imageUrl`이 `/images/파일명.jpg` 형식인지 확인
   - Vite에서는 `public` 폴더의 파일이 루트 경로(`/`)에서 접근 가능합니다

3. **빌드 결과 확인**
   - `ui/dist/images/` 폴더에 이미지가 포함되어 있는지 확인

### 페이지가 빈 화면으로 표시됨

**문제**: 페이지가 로드되지만 빈 화면으로 표시되는 경우

**해결 방법**:
1. **브라우저 콘솔 확인**
   - 개발자 도구 → Console 탭
   - JavaScript 에러가 있는지 확인

2. **빌드 로그 확인**
   - Render.com 대시보드 → **"Logs"** 탭
   - 빌드 중 경고나 에러가 있는지 확인

3. **환경 변수 확인**
   - `VITE_API_BASE_URL`이 올바르게 설정되었는지 확인
   - 환경 변수 이름이 정확한지 확인 (대소문자 구분)

## 중요 참고사항

### Render.com Free 플랜 제한사항

1. **Sleep 모드**
   - 15분간 요청이 없으면 서비스가 sleep 모드로 전환됩니다
   - 첫 요청 시 깨어나는데 약 30초~1분 소요될 수 있습니다
   - 백엔드 서비스도 동일하게 적용됩니다

2. **빌드 시간**
   - Free 플랜은 빌드 시간이 제한될 수 있습니다
   - 빌드가 실패하면 로그를 확인하세요

### 환경 변수 주의사항

1. **Vite 환경 변수 규칙**
   - Vite는 `VITE_` 접두사가 붙은 환경 변수만 클라이언트에서 접근 가능합니다
   - 환경 변수 이름은 반드시 `VITE_API_BASE_URL`이어야 합니다

2. **빌드 타임 vs 런타임**
   - Vite 환경 변수는 **빌드 타임**에 주입됩니다
   - 환경 변수를 변경한 후에는 **재배포**가 필요합니다

3. **환경 변수 보안**
   - 프론트엔드 환경 변수는 클라이언트에 노출됩니다
   - 민감한 정보(API 키 등)는 환경 변수로 사용하지 마세요

### 배포 체크리스트

배포 전:
- [ ] GitHub 저장소에 모든 코드가 푸시되어 있음
- [ ] 로컬에서 `npm run build`가 성공함
- [ ] 백엔드 서비스가 Render.com에 배포되어 있음
- [ ] 백엔드 서비스 URL을 알고 있음

배포 중:
- [ ] Static Site 생성 완료
- [ ] 빌드 명령어 설정 완료 (`cd ui && npm install && npm run build`)
- [ ] Publish Directory 설정 완료 (`ui/dist`)
- [ ] 환경 변수 설정 완료 (`VITE_API_BASE_URL`)

배포 후:
- [ ] 프론트엔드 URL 접속 확인
- [ ] 메뉴 목록 표시 확인
- [ ] API 연결 확인 (브라우저 콘솔)
- [ ] 주문 기능 테스트
- [ ] 관리자 기능 테스트

## 추가 팁

### 자동 배포 설정

Render.com은 GitHub 저장소와 연결되어 있으면 자동으로 배포됩니다:
- `main` 브랜치에 푸시하면 자동으로 재배포됩니다
- 환경 변수는 유지되므로 재배포 시 다시 설정할 필요가 없습니다

### 커스텀 도메인 설정

1. Render.com 대시보드 → 프론트엔드 서비스 → **"Settings"** 탭
2. **"Custom Domain"** 섹션에서 도메인 추가
3. DNS 설정을 Render.com이 제공하는 값으로 변경

### 성능 최적화

1. **이미지 최적화**
   - 이미지 파일 크기를 최적화하세요
   - WebP 형식 사용을 고려하세요

2. **빌드 최적화**
   - Vite는 자동으로 코드 분할과 최적화를 수행합니다
   - 추가 최적화가 필요하면 `vite.config.js`를 수정하세요

