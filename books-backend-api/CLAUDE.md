# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code(claude.ai/code)에게 제공되는 가이드입니다.

## 명령어

```bash
# 빌드
./gradlew build

# 애플리케이션 실행 (포트 9090)
./gradlew bootRun

# 전체 테스트 실행
./gradlew test

# 단일 테스트 클래스 실행
./gradlew test --tests "co.books.api.YourTestClass"

# 빌드 결과물 삭제
./gradlew clean
```

## 기술 스택

- **프레임워크:** Spring Boot 4.0.5, Java 21
- **빌드 도구:** Gradle 9.4.1
- **데이터베이스:** PostgreSQL (Spring Data JPA)
- **보일러플레이트 감소:** Lombok

## 아키텍처

패키지 루트: `co.books.api`

현재 초기 스캐폴드 단계로, 진입점은 `BooksBackendApiApplication.java`이며 도메인 엔티티, 컨트롤러, 서비스는 아직 구현되지 않았습니다. 예상 레이어 구조:
- **Controller** — REST 엔드포인트 (`@RestController`)
- **Service** — 비즈니스 로직
- **Repository** — Spring Data JPA 리포지토리
- **Entity** — JPA 매핑 도메인 모델

## 설정

- 서버 포트: **9090** (`application.yml`)
- Tomcat 및 Spring 레벨에서 UTF-8 인코딩 명시적 설정
- `spring.main.allow-bean-definition-overriding=true` 활성화됨 (테스트 오버라이드에 유용)
- 데이터소스 연결 설정이 아직 없으므로 실제 DB 연결 전에 반드시 추가 필요
