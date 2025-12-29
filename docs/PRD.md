# 커피 주문 앱

## 1. 프로젝트 개요

### 1.1 프로젝트명
커피주문 앱

### 1.2 프로젝트 목적
사용자가 커피메뉴를 주문하고, 관리자가 주문을 관리할수 있는 간단한 풀스택 웹 앱

### 1.3 개발 범위
- 주문하기 화면(메뉴 선택 및 장바구니 기능)
- 관리자 화면(재고 관리 및 주문 상태 관리)
- ㄷ이터를 생성/조회/수정/삭제할 수 있는 기능

## 2. 기술 스택
- 프론트엔드: HTML, CSS, 리액트, 자바스크립트
- 백엔드: Node.js Express
- 데이터베이스: PostgreSQL

## 3. 기본 사항
- 프론트엔드와 백엔드를 따로 개발
- 기본적인 웹기술만 사용
- 학습 목적이므로 사용자 인증이나 결제 기능은 제외
- 메뉴는 커피 메뉴만 있음

## 4. 주문하기 화면 상세 요구사항

### 4.1 화면 레이아웃
주문하기 화면은 다음과 같은 구조로 구성됩니다:
- **헤더 영역**: 상단 고정
- **메뉴 아이템 섹션**: 중앙 영역, 메뉴 카드들이 가로로 배치
- **장바구니 섹션**: 하단 영역, 고정 또는 스크롤 가능

### 4.2 헤더 영역

#### 4.2.1 구성 요소
- **브랜드 로고**: 좌측 상단에 "COZY" 텍스트 표시
  - 스타일: 어두운 녹색 배경의 직사각형 박스
- **네비게이션 버튼**: 우측 상단에 두 개의 버튼
  - "주문하기" 버튼: 현재 화면으로 이동 (활성 상태 표시)
  - "관리자" 버튼: 관리자 화면으로 이동
  - 스타일: 밝은 회색 배경, 어두운 녹색 테두리

#### 4.2.2 기능 요구사항
- "관리자" 버튼 클릭 시 관리자 화면으로 이동
- "주문하기" 버튼은 현재 화면이므로 클릭해도 동작 없음 (또는 화면 새로고침)

### 4.3 메뉴 아이템 섹션

#### 4.3.1 메뉴 카드 구성
각 메뉴 아이템은 카드 형태로 표시되며, 다음 요소들을 포함합니다:

1. **메뉴 이미지 영역**
   - 상단에 이미지 표시 영역
   - 이미지가 없을 경우 플레이스홀더 표시 (대각선 교차선)

2. **메뉴 정보**
   - **제품명**: 굵은 글씨로 표시 (예: "아메리카노(ICE)", "아메리카노(HOT)", "카페라떼")
   - **가격**: 원화 표기 (예: "4,000원", "5,000원")
   - **설명**: "간단한 설명..." 형태의 텍스트 영역

3. **옵션 체크박스**
   - "샷 추가 (+500원)": 체크 시 추가 가격이 적용됨
   - "시럽 추가 (+0원)": 체크 시 추가 가격 없음 (또는 다른 옵션)
   - 각 옵션은 독립적으로 선택 가능

4. **담기 버튼**
   - 카드 하단에 위치
   - 스타일: 밝은 회색 배경의 직사각형 버튼
   - 클릭 시 선택된 옵션과 함께 장바구니에 추가

#### 4.3.2 레이아웃
- 메뉴 카드들은 가로로 나열 (3개 이상일 경우 스크롤 또는 다음 페이지)
- 반응형 디자인: 화면 크기에 따라 카드 개수 조정

#### 4.3.3 기능 요구사항
- 메뉴 목록은 백엔드 API를 통해 동적으로 로드
- 옵션 선택 시 실시간으로 가격 계산 (표시는 선택 사항)
- "담기" 버튼 클릭 시:
  - 선택된 옵션 정보와 함께 장바구니에 추가
  - 동일한 메뉴+옵션 조합이 이미 장바구니에 있으면 수량 증가
  - 사용자에게 추가 완료 피드백 제공 (토스트 메시지 또는 시각적 표시)

### 4.4 장바구니 섹션

#### 4.4.1 구성 요소
- **장바구니 제목**: "장바구니" 텍스트, 좌측 상단
- **장바구니 아이템 목록**: 추가된 메뉴들이 리스트 형태로 표시
  - 각 아이템 표시 형식: "메뉴명 (옵션) X 수량"
  - 각 아이템 옆에 가격 표시
  - 예시:
    - "아메리카노(ICE) (샷 추가) X 1" - 4,500원
    - "아메리카노(HOT) X 2" - 8,000원
- **총 금액**: "총 금액" 텍스트와 함께 총합 금액 표시
  - 금액은 굵은 글씨로 강조
  - 예시: "총 금액 **12,500원**"
- **주문하기 버튼**: 장바구니 하단에 위치
  - 스타일: 밝은 회색 배경, 어두운 회색 테두리
  - 장바구니가 비어있을 경우 비활성화 또는 숨김 처리

#### 4.4.2 스타일
- 배경: 밝은 회색
- 테두리: 어두운 회색

#### 4.4.3 기능 요구사항
- 장바구니 아이템 수량 변경 기능 (증가/감소 버튼 또는 직접 입력)
- 장바구니 아이템 삭제 기능
- 옵션이 포함된 메뉴는 옵션 정보를 함께 표시
- 총 금액은 실시간으로 자동 계산
- "주문하기" 버튼 클릭 시:
  - 주문 정보를 백엔드로 전송
  - 주문 완료 후 장바구니 초기화
  - 주문 완료 메시지 표시

### 4.5 UI/UX 요구사항

#### 4.5.1 색상 스키마
- 주 색상: 어두운 녹색 (브랜드 로고, 버튼 테두리)
- 배경 색상: 밝은 회색 (버튼, 장바구니)
- 텍스트: 기본 검정색, 강조는 굵은 글씨

#### 4.5.2 인터랙션
- 버튼 호버 효과: 마우스 오버 시 시각적 피드백
- 장바구니 추가 시 애니메이션 또는 피드백 제공
- 로딩 상태 표시: API 호출 중 로딩 인디케이터

#### 4.5.3 반응형 디자인
- 모바일: 메뉴 카드가 세로로 배치, 장바구니는 하단 고정 또는 모달
- 태블릿: 가로 2-3개 카드 배치
- 데스크톱: 가로 3개 이상 카드 배치

### 4.6 데이터 구조

#### 4.6.1 메뉴 아이템 데이터
```javascript
{
  id: number,
  name: string,
  price: number,
  description: string,
  imageUrl: string,
  options: [
    { name: string, price: number }
  ]
}
```

#### 4.6.2 장바구니 아이템 데이터
```javascript
{
  menuId: number,
  menuName: string,
  basePrice: number,
  selectedOptions: [
    { name: string, price: number }
  ],
  quantity: number,
  totalPrice: number
}
```

### 4.7 API 요구사항

#### 4.7.1 필요한 API 엔드포인트
- `GET /api/menus`: 메뉴 목록 조회
- `POST /api/orders`: 주문 생성

#### 4.7.2 주문 생성 요청 데이터
```javascript
{
  items: [
    {
      menuId: number,
      selectedOptions: string[],
      quantity: number
    }
  ],
  totalAmount: number
}
```

## 5. 관리자 화면 상세 요구사항

### 5.1 화면 레이아웃
관리자 화면은 다음과 같은 구조로 구성됩니다:
- **헤더 영역**: 상단 고정
- **관리자 대시보드 섹션**: 주문 통계 요약
- **재고 현황 섹션**: 메뉴별 재고 관리
- **주문 현황 섹션**: 현재 주문 목록 및 상태 관리

### 5.2 헤더 영역

#### 5.2.1 구성 요소
- **브랜드 로고**: 좌측 상단에 "COZY" 텍스트 표시
  - 스타일: 어두운 테두리가 있는 직사각형 박스
- **네비게이션 버튼**: 우측 상단에 두 개의 버튼
  - "주문하기" 버튼: 주문하기 화면으로 이동
  - "관리자" 버튼: 현재 화면 (활성 상태 표시 - 어두운 테두리로 강조)
  - 스타일: 밝은 회색 배경, 어두운 녹색 테두리

#### 5.2.2 기능 요구사항
- "주문하기" 버튼 클릭 시 주문하기 화면으로 이동
- "관리자" 버튼은 현재 화면이므로 클릭해도 동작 없음 (또는 화면 새로고침)

### 5.3 관리자 대시보드 섹션

#### 5.3.1 구성 요소
- **섹션 제목**: "관리자 대시보드" 텍스트
- **주문 통계 요약**: 주문 상태별 통계를 한 줄로 표시
  - 형식: "총 주문 {총 주문 수} / 주문 접수 {접수 수} / 제조 중 {제조 중 수} / 제조 완료 {완료 수}"
  - 예시: "총 주문 1 / 주문 접수 1 / 제조 중 0 / 제조 완료 0"

#### 5.3.2 스타일
- 흰색 배경
- 둥근 모서리 박스 형태
- 깔끔한 레이아웃

#### 5.3.3 기능 요구사항
- 페이지 로드 시 실시간으로 주문 통계 조회
- 주문 상태 변경 시 자동으로 통계 업데이트 (또는 주기적 갱신)
- 각 통계는 해당 상태의 주문 개수를 정확히 반영

### 5.4 재고 현황 섹션

#### 5.4.1 구성 요소
- **섹션 제목**: "재고 현황" 텍스트
- **재고 아이템 카드**: 각 메뉴별로 카드 형태로 표시
  - 각 카드 구성:
    - **메뉴명**: 메뉴 이름 표시 (예: "아메리카노 (ICE)", "아메리카노 (HOT)", "카페라떼")
    - **재고 수량**: "XX개" 형식으로 표시 (예: "10개")
    - **재고 조정 버튼**:
      - "+" 버튼: 재고 증가
      - "-" 버튼: 재고 감소
      - 버튼은 수량 아래에 배치

#### 5.4.2 레이아웃
- 재고 카드들은 가로로 나열 (3개 이상일 경우 스크롤 또는 그리드 레이아웃)
- 각 카드는 독립적인 박스 형태로 구분
- 반응형 디자인: 화면 크기에 따라 카드 개수 조정

#### 5.4.3 기능 요구사항
- 페이지 로드 시 현재 재고 상태를 백엔드에서 조회하여 표시
- "+" 버튼 클릭 시:
  - 해당 메뉴의 재고가 1 증가
  - 변경 사항을 즉시 백엔드에 반영
  - UI에 실시간으로 반영
- "-" 버튼 클릭 시:
  - 해당 메뉴의 재고가 1 감소
  - 재고가 0 이하로 내려가지 않도록 검증 (또는 경고 메시지)
  - 변경 사항을 즉시 백엔드에 반영
  - UI에 실시간으로 반영
- 재고 변경 시 성공/실패 피드백 제공
- 재고가 부족할 경우 시각적 경고 표시 (선택 사항)

### 5.5 주문 현황 섹션

#### 5.5.1 구성 요소
- **섹션 제목**: "주문 현황" 텍스트
- **주문 목록**: 각 주문을 카드 또는 리스트 아이템으로 표시
  - 각 주문 아이템 구성:
    - **주문 시간**: "월 일 시:분" 형식 (예: "7월 31일 13:00")
    - **주문 내용**: 메뉴명과 수량 표시 (예: "아메리카노(ICE) x 1")
    - **주문 금액**: 원화 표기 (예: "4,000원")
    - **주문 접수 버튼**: 주문을 접수 처리하는 버튼
      - 버튼 텍스트: "주문 접수"
      - 주문 접수 후 버튼은 상태에 따라 변경되거나 숨김 처리

#### 5.5.2 주문 상태별 표시
- **주문 접수 전**: "주문 접수" 버튼 표시
- **주문 접수 후**: 상태에 따라 "제조 중", "제조 완료" 등으로 표시 (또는 다음 단계 버튼)
- 주문 상태에 따라 시각적으로 구분 (색상 또는 아이콘)

#### 5.5.3 레이아웃
- 주문 목록은 세로로 나열
- 각 주문은 독립적인 박스 형태로 구분
- 주문이 많을 경우 스크롤 가능

#### 5.5.4 기능 요구사항
- 페이지 로드 시 현재 주문 목록을 백엔드에서 조회
- "주문 접수" 버튼 클릭 시:
  - 해당 주문의 상태를 "주문 접수"로 변경
  - 변경 사항을 백엔드에 반영
  - 대시보드 통계 자동 업데이트
  - 버튼 텍스트 변경 또는 다음 단계 버튼 표시
- 주문 상태 변경 시 실시간으로 UI 업데이트
- 주문이 없을 경우 "주문이 없습니다" 메시지 표시
- 주문 목록은 최신 주문이 상단에 표시 (시간순 정렬)

### 5.6 주문 상태 관리

#### 5.6.1 주문 상태 흐름
주문은 다음과 같은 상태를 가집니다:
1. **주문 접수 전**: 사용자가 주문을 생성한 상태
2. **주문 접수**: 관리자가 주문을 접수한 상태
3. **제조 중**: 관리자가 제조를 시작한 상태
4. **제조 완료**: 제조가 완료된 상태

#### 5.6.2 상태 변경 기능
- 각 상태에서 다음 상태로 변경할 수 있는 버튼 제공
- 상태 변경 시 해당 주문의 상태가 업데이트됨
- 상태 변경 이력 추적 (선택 사항)

### 5.7 UI/UX 요구사항

#### 5.7.1 색상 스키마
- 주 색상: 어두운 녹색 (브랜드 로고, 버튼 테두리)
- 배경 색상: 흰색 (섹션 배경), 밝은 회색 (버튼)
- 텍스트: 기본 검정색
- 활성 버튼: 어두운 테두리로 강조

#### 5.7.2 인터랙션
- 버튼 호버 효과: 마우스 오버 시 시각적 피드백
- 재고 변경 시 즉각적인 UI 업데이트
- 주문 상태 변경 시 애니메이션 또는 피드백 제공
- 로딩 상태 표시: API 호출 중 로딩 인디케이터
- 성공/실패 메시지: 작업 완료 시 토스트 메시지 또는 알림

#### 5.7.3 반응형 디자인
- 모바일: 섹션이 세로로 배치, 카드가 전체 너비 사용
- 태블릿: 섹션이 2열로 배치 가능
- 데스크톱: 섹션이 가로로 배치, 최적화된 레이아웃

### 5.8 데이터 구조

#### 5.8.1 재고 데이터
```javascript
{
  menuId: number,
  menuName: string,
  stock: number
}
```

#### 5.8.2 주문 데이터
```javascript
{
  orderId: number,
  orderTime: string, // ISO 8601 형식 또는 Date 객체
  items: [
    {
      menuId: number,
      menuName: string,
      quantity: number,
      price: number,
      selectedOptions: string[]
    }
  ],
  totalAmount: number,
  status: 'pending' | 'received' | 'preparing' | 'completed'
}
```

#### 5.8.3 대시보드 통계 데이터
```javascript
{
  totalOrders: number,
  receivedOrders: number,
  preparingOrders: number,
  completedOrders: number
}
```

### 5.9 API 요구사항

#### 5.9.1 필요한 API 엔드포인트
- `GET /api/admin/dashboard`: 대시보드 통계 조회
- `GET /api/admin/inventory`: 재고 현황 조회
- `PUT /api/admin/inventory/:menuId`: 재고 수정
- `GET /api/admin/orders`: 주문 목록 조회
- `PUT /api/admin/orders/:orderId/status`: 주문 상태 변경

#### 5.9.2 재고 수정 요청 데이터
```javascript
{
  stock: number
}
```

#### 5.9.3 주문 상태 변경 요청 데이터
```javascript
{
  status: 'received' | 'preparing' | 'completed'
}
```

#### 5.9.4 대시보드 통계 응답 데이터
```javascript
{
  totalOrders: number,
  receivedOrders: number,
  preparingOrders: number,
  completedOrders: number
}
```

#### 5.9.5 주문 목록 응답 데이터
```javascript
{
  orders: [
    {
      orderId: number,
      orderTime: string,
      items: [
        {
          menuId: number,
          menuName: string,
          quantity: number,
          price: number,
          selectedOptions: string[]
        }
      ],
      totalAmount: number,
      status: string
    }
  ]
}
```

## 6. 백엔드 개발 요구사항

### 6.1 데이터 모델

#### 6.1.1 Menus (메뉴)
메뉴 정보를 저장하는 테이블입니다.

**필드:**
- `id` (PRIMARY KEY): 메뉴 고유 식별자 (자동 증가)
- `name` (VARCHAR): 커피 이름 (예: "아메리카노(ICE)", "카페라떼")
- `description` (TEXT): 메뉴 설명
- `price` (INTEGER): 기본 가격 (원 단위)
- `imageUrl` (VARCHAR): 이미지 URL
- `stock` (INTEGER): 재고 수량
- `createdAt` (TIMESTAMP): 생성 일시
- `updatedAt` (TIMESTAMP): 수정 일시

**제약 조건:**
- `name`: NOT NULL, UNIQUE
- `price`: NOT NULL, >= 0
- `stock`: NOT NULL, >= 0

#### 6.1.2 Options (옵션)
메뉴 옵션 정보를 저장하는 테이블입니다.

**필드:**
- `id` (PRIMARY KEY): 옵션 고유 식별자 (자동 증가)
- `name` (VARCHAR): 옵션 이름 (예: "샷 추가", "시럽 추가")
- `price` (INTEGER): 옵션 추가 가격 (원 단위)
- `menuId` (FOREIGN KEY): 연결된 메뉴 ID (Menus.id 참조)
- `createdAt` (TIMESTAMP): 생성 일시
- `updatedAt` (TIMESTAMP): 수정 일시

**제약 조건:**
- `name`: NOT NULL
- `price`: NOT NULL, >= 0
- `menuId`: NOT NULL, Menus.id 참조

**관계:**
- 하나의 메뉴는 여러 옵션을 가질 수 있음 (1:N)
- 옵션은 반드시 하나의 메뉴에 속함

#### 6.1.3 Orders (주문)
주문 정보를 저장하는 테이블입니다.

**필드:**
- `id` (PRIMARY KEY): 주문 고유 식별자 (자동 증가)
- `orderTime` (TIMESTAMP): 주문 일시
- `status` (VARCHAR): 주문 상태 ('pending', 'preparing', 'completed')
- `totalAmount` (INTEGER): 총 주문 금액 (원 단위)
- `createdAt` (TIMESTAMP): 생성 일시
- `updatedAt` (TIMESTAMP): 수정 일시

**제약 조건:**
- `orderTime`: NOT NULL
- `status`: NOT NULL, 'pending' | 'preparing' | 'completed' 중 하나
- `totalAmount`: NOT NULL, >= 0

#### 6.1.4 OrderItems (주문 항목)
주문에 포함된 메뉴 항목 정보를 저장하는 테이블입니다.

**필드:**
- `id` (PRIMARY KEY): 주문 항목 고유 식별자 (자동 증가)
- `orderId` (FOREIGN KEY): 주문 ID (Orders.id 참조)
- `menuId` (FOREIGN KEY): 메뉴 ID (Menus.id 참조)
- `quantity` (INTEGER): 주문 수량
- `unitPrice` (INTEGER): 단가 (메뉴 가격 + 옵션 가격)
- `createdAt` (TIMESTAMP): 생성 일시

**제약 조건:**
- `orderId`: NOT NULL, Orders.id 참조
- `menuId`: NOT NULL, Menus.id 참조
- `quantity`: NOT NULL, > 0
- `unitPrice`: NOT NULL, >= 0

**관계:**
- 하나의 주문은 여러 주문 항목을 가질 수 있음 (1:N)
- 주문 항목은 반드시 하나의 주문에 속함
- 주문 항목은 반드시 하나의 메뉴를 참조함

#### 6.1.5 OrderItemOptions (주문 항목 옵션)
주문 항목에 선택된 옵션 정보를 저장하는 테이블입니다.

**필드:**
- `id` (PRIMARY KEY): 주문 항목 옵션 고유 식별자 (자동 증가)
- `orderItemId` (FOREIGN KEY): 주문 항목 ID (OrderItems.id 참조)
- `optionId` (FOREIGN KEY): 옵션 ID (Options.id 참조)
- `createdAt` (TIMESTAMP): 생성 일시

**제약 조건:**
- `orderItemId`: NOT NULL, OrderItems.id 참조
- `optionId`: NOT NULL, Options.id 참조

**관계:**
- 하나의 주문 항목은 여러 옵션을 가질 수 있음 (1:N)
- 주문 항목 옵션은 반드시 하나의 주문 항목에 속함
- 주문 항목 옵션은 반드시 하나의 옵션을 참조함

### 6.2 데이터 스키마를 위한 사용자 흐름

#### 6.2.1 메뉴 조회 흐름
1. **프론트엔드 요청**: 주문하기 화면 로드 시 메뉴 목록 요청
2. **백엔드 처리**: 
   - `Menus` 테이블에서 모든 메뉴 조회
   - 각 메뉴에 연결된 `Options` 정보 조회
   - 메뉴와 옵션 정보를 조합하여 응답
3. **프론트엔드 표시**: 
   - 메뉴 카드에 메뉴 정보 표시 (이름, 가격, 설명, 이미지)
   - 옵션 체크박스에 옵션 정보 표시
   - 관리자 화면의 재고 현황에 재고 수량 표시

#### 6.2.2 주문 생성 흐름
1. **사용자 액션**: 
   - 주문하기 화면에서 커피 메뉴 선택
   - 옵션 선택
   - 장바구니에 추가
   - '주문하기' 버튼 클릭
2. **프론트엔드 요청**: 
   - 주문 정보를 백엔드로 전송
   - 주문 내용: 메뉴 ID, 수량, 선택된 옵션 ID 목록, 총 금액
3. **백엔드 처리**: 
   - `Orders` 테이블에 주문 정보 저장
     - `orderTime`: 현재 시간
     - `status`: 'pending' (주문 접수 전)
     - `totalAmount`: 총 주문 금액
   - `OrderItems` 테이블에 주문 항목 저장
     - 각 메뉴별로 주문 항목 생성
     - `unitPrice`: 메뉴 가격 + 선택된 옵션 가격 합계
   - `OrderItemOptions` 테이블에 선택된 옵션 저장
     - 각 주문 항목에 대해 선택된 옵션 연결
4. **응답**: 주문 생성 성공 응답 (주문 ID 포함)

#### 6.2.3 주문 현황 조회 흐름
1. **프론트엔드 요청**: 관리자 화면 로드 시 주문 목록 요청
2. **백엔드 처리**: 
   - `Orders` 테이블에서 모든 주문 조회 (최신순 정렬)
   - 각 주문에 대한 `OrderItems` 조회
   - 각 주문 항목에 대한 `OrderItemOptions` 조회
   - 메뉴 정보 조회 (메뉴 이름 등)
   - 주문 정보를 조합하여 응답
3. **프론트엔드 표시**: 
   - 주문 현황 섹션에 주문 목록 표시
   - 주문 시간, 주문 내용(메뉴, 수량, 옵션), 금액 표시
   - 주문 상태에 따른 버튼 표시

#### 6.2.4 주문 상태 변경 흐름
1. **사용자 액션**: 관리자가 '주문 접수' 버튼 클릭
2. **프론트엔드 요청**: 
   - 주문 ID와 새로운 상태('preparing')를 백엔드로 전송
3. **백엔드 처리**: 
   - 주문 상태 변경 전 재고 확인
     - 주문 항목의 메뉴 ID와 수량 확인
     - `Menus` 테이블에서 해당 메뉴의 재고 확인
     - 재고가 부족하면 에러 응답
   - 재고가 충분한 경우:
     - `Orders` 테이블에서 주문 상태를 'preparing'으로 변경
     - `Menus` 테이블에서 해당 메뉴들의 재고 차감
       - 각 주문 항목의 메뉴 ID와 수량만큼 재고 감소
4. **응답**: 주문 상태 변경 성공 응답
5. **추가 상태 변경**: 
   - '제조 완료' 버튼 클릭 시 주문 상태를 'completed'로 변경
   - 이 경우 재고 차감은 없음 (이미 주문 접수 시 차감됨)

### 6.3 API 설계

#### 6.3.1 메뉴 관련 API

##### GET /api/menus
주문하기 화면에서 커피 메뉴 목록을 조회합니다.

**요청:**
- Method: GET
- Headers: 없음
- Body: 없음

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  menus: [
    {
      id: number,
      name: string,
      description: string,
      price: number,
      imageUrl: string,
      options: [
        {
          id: number,
          name: string,
          price: number
        }
      ]
    }
  ]
}
```

**에러 응답:**
- Status: 500 Internal Server Error
- Body: `{ error: string }`

#### 6.3.2 주문 관련 API

##### POST /api/orders
사용자가 주문하기 버튼을 클릭하면 주문 정보를 데이터베이스에 저장합니다.

**요청:**
- Method: POST
- Headers: `Content-Type: application/json`
- Body:
```javascript
{
  items: [
    {
      menuId: number,
      quantity: number,
      optionIds: number[]  // 선택된 옵션 ID 목록
    }
  ],
  totalAmount: number
}
```

**응답:**
- Status: 201 Created
- Body:
```javascript
{
  orderId: number,
  message: "주문이 생성되었습니다."
}
```

**에러 응답:**
- Status: 400 Bad Request
  - Body: `{ error: "잘못된 요청 데이터입니다." }`
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

##### GET /api/orders/:orderId
주문 ID를 전달하면 해당 주문 정보를 조회합니다.

**요청:**
- Method: GET
- Headers: 없음
- Path Parameters:
  - `orderId`: 주문 ID (number)

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  order: {
    id: number,
    orderTime: string,  // ISO 8601 형식
    status: string,     // 'pending' | 'preparing' | 'completed'
    totalAmount: number,
    items: [
      {
        menuId: number,
        menuName: string,
        quantity: number,
        unitPrice: number,
        selectedOptions: [
          {
            id: number,
            name: string,
            price: number
          }
        ]
      }
    ]
  }
}
```

**에러 응답:**
- Status: 404 Not Found
  - Body: `{ error: "주문을 찾을 수 없습니다." }`
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

##### GET /api/admin/orders
관리자 화면에서 모든 주문 목록을 조회합니다.

**요청:**
- Method: GET
- Headers: 없음
- Query Parameters: 없음

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  orders: [
    {
      id: number,
      orderTime: string,  // ISO 8601 형식
      status: string,     // 'pending' | 'preparing' | 'completed'
      totalAmount: number,
      items: [
        {
          menuId: number,
          menuName: string,
          quantity: number,
          unitPrice: number,
          selectedOptions: string[]  // 옵션 이름 배열
        }
      ]
    }
  ]
}
```

**정렬:**
- 주문 목록은 `orderTime` 기준 내림차순 (최신 주문이 먼저)

**에러 응답:**
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

##### PUT /api/admin/orders/:orderId/status
주문 상태를 변경합니다. 주문 접수 시 재고도 자동으로 차감됩니다.

**요청:**
- Method: PUT
- Headers: `Content-Type: application/json`
- Path Parameters:
  - `orderId`: 주문 ID (number)
- Body:
```javascript
{
  status: 'preparing' | 'completed'
}
```

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  message: "주문 상태가 변경되었습니다.",
  order: {
    id: number,
    status: string,
    // ... 기타 주문 정보
  }
}
```

**에러 응답:**
- Status: 400 Bad Request
  - Body: `{ error: "재고가 부족합니다." }` (주문 접수 시 재고 부족)
  - Body: `{ error: "잘못된 상태 값입니다." }`
- Status: 404 Not Found
  - Body: `{ error: "주문을 찾을 수 없습니다." }`
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

**비즈니스 로직:**
- 상태가 'preparing'으로 변경될 때 (주문 접수):
  1. 주문 항목의 메뉴 ID와 수량 확인
  2. 각 메뉴의 재고 확인
  3. 재고가 부족하면 에러 응답
  4. 재고가 충분하면:
     - 주문 상태를 'preparing'으로 변경
     - 각 메뉴의 재고를 주문 수량만큼 차감
- 상태가 'completed'로 변경될 때 (제조 완료):
  - 주문 상태만 변경 (재고 차감 없음)

#### 6.3.3 재고 관련 API

##### GET /api/admin/inventory
관리자 화면에서 재고 현황을 조회합니다.

**요청:**
- Method: GET
- Headers: 없음
- Body: 없음

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  inventory: [
    {
      menuId: number,
      menuName: string,
      stock: number
    }
  ]
}
```

**에러 응답:**
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

##### PUT /api/admin/inventory/:menuId
관리자가 재고 수량을 수정합니다.

**요청:**
- Method: PUT
- Headers: `Content-Type: application/json`
- Path Parameters:
  - `menuId`: 메뉴 ID (number)
- Body:
```javascript
{
  stock: number  // 새로운 재고 수량
}
```

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  message: "재고가 수정되었습니다.",
  inventory: {
    menuId: number,
    menuName: string,
    stock: number
  }
}
```

**에러 응답:**
- Status: 400 Bad Request
  - Body: `{ error: "재고는 0 이상이어야 합니다." }`
- Status: 404 Not Found
  - Body: `{ error: "메뉴를 찾을 수 없습니다." }`
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

**비즈니스 로직:**
- 재고 수량은 0 이상이어야 함
- 재고 증가/감소는 프론트엔드에서 delta 값을 계산하여 전송하거나, 백엔드에서 직접 수량을 설정

#### 6.3.4 대시보드 통계 API

##### GET /api/admin/dashboard
관리자 대시보드의 통계 정보를 조회합니다.

**요청:**
- Method: GET
- Headers: 없음
- Body: 없음

**응답:**
- Status: 200 OK
- Body:
```javascript
{
  totalOrders: number,      // 전체 주문 수
  pendingOrders: number,    // 주문 대기 수
  preparingOrders: number,  // 제조 중 주문 수
  completedOrders: number   // 제조 완료 주문 수
}
```

**에러 응답:**
- Status: 500 Internal Server Error
  - Body: `{ error: string }`

### 6.4 데이터베이스 스키마 설계

#### 6.4.1 테이블 관계도
```
Menus (1) ──< (N) Options
  │
  │ (1)
  │
  │< (N) OrderItems
  │         │
  │         │ (1)
  │         │
  │         │< (N) OrderItemOptions
  │         │         │
  │         │         │ (N)
  │         │         │
  │         │         │> (1) Options
  │         │
Orders (1) ─┘
```

#### 6.4.2 인덱스 설계
- `Menus.name`: UNIQUE 인덱스
- `Orders.orderTime`: 인덱스 (정렬 성능 향상)
- `Orders.status`: 인덱스 (필터링 성능 향상)
- `OrderItems.orderId`: 인덱스 (JOIN 성능 향상)
- `OrderItems.menuId`: 인덱스 (JOIN 성능 향상)

#### 6.4.3 트랜잭션 처리
- 주문 생성 시: Orders, OrderItems, OrderItemOptions 삽입을 하나의 트랜잭션으로 처리
- 주문 상태 변경 시 (주문 접수): Orders 업데이트와 Menus 재고 차감을 하나의 트랜잭션으로 처리
- 재고 수정 시: Menus 업데이트를 트랜잭션으로 처리

### 6.5 에러 처리

#### 6.5.1 공통 에러 응답 형식
```javascript
{
  error: string,           // 에러 메시지
  code?: string,           // 에러 코드 (선택 사항)
  details?: any            // 상세 정보 (선택 사항)
}
```

#### 6.5.2 HTTP 상태 코드
- `200 OK`: 요청 성공
- `201 Created`: 리소스 생성 성공
- `400 Bad Request`: 잘못된 요청 (유효성 검사 실패 등)
- `404 Not Found`: 리소스를 찾을 수 없음
- `500 Internal Server Error`: 서버 내부 오류

### 6.6 보안 고려사항

#### 6.6.1 입력 검증
- 모든 입력 데이터에 대한 유효성 검사
- SQL Injection 방지 (Prepared Statement 사용)
- XSS 방지 (입력 데이터 이스케이프 처리)

#### 6.6.2 데이터 무결성
- 외래 키 제약 조건으로 데이터 무결성 보장
- 트랜잭션을 통한 원자성 보장
- 재고 차감 시 동시성 제어 (Optimistic Lock 또는 Pessimistic Lock)

### 6.7 성능 최적화

#### 6.7.1 쿼리 최적화
- N+1 쿼리 문제 방지 (JOIN 또는 Eager Loading 사용)
- 필요한 컬럼만 조회 (SELECT * 지양)
- 인덱스 활용

#### 6.7.2 캐싱 전략
- 메뉴 목록은 변경 빈도가 낮으므로 캐싱 고려
- 재고 정보는 실시간성이 중요하므로 캐싱 지양

### 6.8 개발 우선순위

#### 6.8.1 1단계 (핵심 기능)
1. 데이터베이스 스키마 생성
2. GET /api/menus 구현
3. POST /api/orders 구현
4. GET /api/admin/orders 구현
5. PUT /api/admin/orders/:orderId/status 구현 (주문 접수 시 재고 차감 포함)

#### 6.8.2 2단계 (관리 기능)
1. GET /api/admin/inventory 구현
2. PUT /api/admin/inventory/:menuId 구현
3. GET /api/admin/dashboard 구현

#### 6.8.3 3단계 (추가 기능)
1. GET /api/orders/:orderId 구현
2. 에러 처리 강화
3. 성능 최적화

