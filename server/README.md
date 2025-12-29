# COZY 커피 주문 앱 - 백엔드 서버

## 프로젝트 개요
커피 주문 앱의 백엔드 API 서버입니다.

## 기술 스택
- Node.js
- Express.js
- PostgreSQL
- CORS

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env` 파일을 생성하고 데이터베이스 정보를 입력하세요.

`.env` 파일 예시:
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cozy_coffee
DB_USER=postgres
DB_PASSWORD=your_password
NODE_ENV=development
```

### 3. 데이터베이스 설정
PostgreSQL 데이터베이스를 생성하고 스키마를 초기화하세요.

#### 3.1 데이터베이스 생성
```bash
# PostgreSQL에 접속
psql -U postgres

# 데이터베이스 생성
CREATE DATABASE cozy_coffee;

# 종료
\q
```

#### 3.2 스키마 및 초기 데이터 생성
```bash
npm run db:init
```

이 명령어는 다음을 수행합니다:
- 테이블 생성 (menus, options, orders, order_items, order_item_options)
- 인덱스 생성
- 트리거 생성
- 초기 메뉴 및 옵션 데이터 삽입

### 4. 개발 서버 실행
```bash
npm run dev
```

### 5. 프로덕션 서버 실행
```bash
npm start
```

## API 엔드포인트

### 기본
- `GET /` - 서버 정보
- `GET /api/health` - 헬스 체크

### 메뉴
- `GET /api/menus` - 메뉴 목록 조회

### 주문
- `POST /api/orders` - 주문 생성
- `GET /api/orders/:orderId` - 주문 조회
- `GET /api/admin/orders` - 주문 목록 조회
- `PUT /api/admin/orders/:orderId/status` - 주문 상태 변경

### 재고
- `GET /api/admin/inventory` - 재고 현황 조회
- `PUT /api/admin/inventory/:menuId` - 재고 수정

### 대시보드
- `GET /api/admin/dashboard` - 대시보드 통계 조회

## 개발 환경
- Node.js 18 이상
- PostgreSQL 12 이상

