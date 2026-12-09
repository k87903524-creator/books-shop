## 1. 상태 관리
 - 상태관리는 zustand 를 ㅣ용
 - 새로고침 저장을 위해 presist 이용
 - 문법 효율을 위해 immer 사용

## 2. 로그인 시 jwt, 사용자 id, 사용자이름 저장

## 3. 로그인 api 연동
 - end-point: /api/v1/login
 - http method : POST
 - content-type : application/x-www-form-urlencoded
 - param
      - userId
      - passwd
 - response data
```
{
    "userId": "user01",
    "expiresIn": 1800,
    "name": "사용자1",
    "tokenType": "Bearer",
    "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyMDEiLCJpc3MiOiJib29rcy1hcGkiLCJpYXQiOjE3NzczNzkxMDksImV4cCI6MTc3NzM4MDkwOX0.nPqc0xLRpbSaR_EAc2aJ2FhmbninWJ34namfUIo8oOA"
}
```

## 4. 로그인 프로세스
 - 아이디 패스워드 입력 후 로그인 시도
 - 실패 시 alert 창과 에러메시지 출력
 - 성공 시 메인 페이지로 이동

## 5. 폴더 위치
 - zustand 설정은 stores 폴더에 저장