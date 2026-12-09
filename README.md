# 📚 Books Shop · 온라인 도서 판매 사이트

React SPA와 Spring Boot REST API를 분리해 **JWT 인증**과 **PortOne 실결제 연동**까지 구현한 도서 커머스 서비스입니다.
도서 목록·상세·카테고리 조회부터 장바구니, 주문, 결제 검증까지 이커머스의 핵심 흐름을 구현했습니다.

- 개발 기간: 2026.04.23 ~ 2026.05.12 (개인 프로젝트)
- 진행 방식: AI 개발 강의를 들으며 Claude Code를 활용해 개발. 요구사항과 API 명세를 프롬프트로 정리하고(`prompts/`, `prompt/`, `CLAUDE.md`), 생성된 코드를 검토·수정해 적용
- 배포: 준비 중

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, WebClient(WebFlux) |
| 인증 | JWT (jjwt 0.12), Stateless 세션 |
| Database | PostgreSQL |
| Frontend | React 19, Vite, React Router 7, Zustand, Axios |
| 결제 | PortOne Browser SDK (프론트) + PortOne REST API 결제 검증 (백엔드) |
| 배포 구성 | Nginx 정적 호스팅 + 리버스 프록시 (`docs/nginx-book-front.conf`), AWS EC2·RDS |

## 구조

```
[React SPA :5173]  ──HTTP(JSON)──▶  [Spring Boot REST API :9090]  ──JPA──▶  [PostgreSQL]
        │                                   │
        └── PortOne SDK 결제창 ──────────────┴──▶ PortOne API (결제 단건 조회로 금액 검증)
```

```
books-shop
├── books-backend-api   # Spring Boot REST API
│   ├── src/main/java/co/books/api
│   │   ├── book      # 도서 목록·상세·Top N 조회 (JPA Specification 동적 검색)
│   │   ├── cart      # 장바구니
│   │   ├── order     # 주문 생성
│   │   ├── payment   # PortOne 결제 검증
│   │   ├── security  # JWT 필터·토큰 발급, 로그인 성공/실패 핸들러
│   │   └── common    # 공통 응답·예외 처리
│   ├── scripts       # 테이블 생성·초기 데이터 SQL
│   └── prompts       # 기능별 Claude Code 프롬프트(API 명세)
├── books-front         # React SPA
└── docs                # 스키마 SQL, Nginx 설정, 화면 설계 파일
```

## 주요 기능과 API

| 기능 | API |
|---|---|
| 홈 화면 베스트셀러·신간·기본서 Top 5 | `GET /api/v1/books/topn` |
| 도서 목록 (카테고리·키워드 검색, 페이지네이션) | `GET /api/v1/books?category&keyword&page` |
| 도서 상세 | `GET /api/v1/books/{bookId}` |
| 주문서용 선택 도서 일괄 조회 | `GET /api/v1/books?order-books={id,id,...}` |
| 로그인 (성공 시 Access Token 발급) | `POST /api/v1/login` |
| 장바구니 조회·담기·수량 변경·삭제 | `/api/v1/carts` |
| 주문 생성 | `POST /api/v1/orders` |
| 결제 완료 검증 | `POST /api/v1/payments/complete` |

## 구현 포인트

- **Stateless JWT 인증**: `JwtAuthenticationFilter`가 요청마다 토큰을 검증하고, 인증 실패(401)와 권한 없음(403)을 `JwtAuthenticationEntryPoint`, `JwtAccessDeniedHandler`로 분리해 JSON으로 응답
- **결제 금액 서버 검증**: 프론트에서 결제가 끝나면 백엔드가 PortOne API로 결제 내역을 다시 조회해 주문 금액과 비교한 뒤 주문 상태를 확정 (클라이언트가 보낸 금액을 그대로 믿지 않음)
- **동적 검색**: 카테고리·키워드 조건을 JPA `Specification`으로 조합해 목록과 페이지 정보를 함께 반환
- **환경 분리**: 로컬(`application.yml`)과 운영(`application-prod.yml`) 설정을 프로필로 분리하고, 비밀값은 환경변수로 주입
- **테스트**: 로그인 성공·실패, 토큰 없는 요청 401, 유효 토큰 접근 등 인증 흐름 통합 테스트 (`LoginIntegrationTest`, `JwtTokenProviderTest`, `JwtAuthenticationFilterTest`)

## 트러블슈팅

### 1. 백엔드는 뜨는데 화면에 데이터가 안 오는 문제
- **증상**: 로컬에서 서버는 정상 기동, 프론트 요청은 실패
- **원인 추적**: 네트워크 요청 → 프록시 설정 → 서버 설정 순으로 좁혀 가다가, IntelliJ 실행 설정에 **prod 프로필이 남아 있어** 로컬에서 운영 DB 설정으로 기동되고 있던 것을 발견
- **해결**: 실행 프로필을 로컬로 되돌리고, 로컬/운영 설정을 파일 단위로 명확히 분리
- **배운 점**: 안 되는 이유를 코드에서만 찾지 않고, 실행 환경부터 확인하는 습관

### 2. IDE에서만 나는 JWT 클래스 로딩 오류
- **증상**: IntelliJ 실행 시에만 jjwt 관련 클래스를 찾지 못하는 오류
- **원인 추적**: Gradle CLI(`./gradlew bootRun`)로 같은 코드를 실행해 재현되지 않음을 확인 → 빌드 설정이 아니라 **IDE 의존성 동기화 문제**로 분리
- **해결**: Gradle 프로젝트 다시 불러오기 후 정상 동작

## 실행 방법

### 1) DB 준비 (PostgreSQL)
```bash
psql -U postgres -f books-backend-api/scripts/books_schema.sql
psql -U postgres -f books-backend-api/scripts/payment_schema.sql
psql -U postgres -f books-backend-api/scripts/inset_categories.sql
psql -U postgres -f books-backend-api/scripts/insert_books.sql
psql -U postgres -f books-backend-api/scripts/insert_users.sql
```

### 2) 백엔드
```bash
cd books-backend-api
# 로컬 기본값: postgres / 1234 (환경변수 DB_USERNAME, DB_PASSWORD로 변경 가능)
# 결제 검증을 쓰려면 PORTONE_API_SECRET 환경변수 필요
./gradlew bootRun
```
운영 프로필(`SPRING_PROFILES_ACTIVE=prod`)은 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `PORTONE_API_SECRET` 환경변수가 필요합니다.

### 3) 프론트엔드
```bash
cd books-front
cp .env.example .env   # PortOne 상점 ID, 채널 키 입력
npm install
npm run dev
```

## 아쉬운 점 / 개선 과제
- 배포 환경 재구성 (현재 배포 준비 중)
- 주문·결제 서비스 계층 단위 테스트 추가
- 결제 실패·취소 시 주문 상태 복구 흐름 보강
