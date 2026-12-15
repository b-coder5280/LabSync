<https://labsync-48gifej0i-dongbeen-lees-projects.vercel.app/>

# LabSync 기존 서비스와 발표 기능 검수

기준일 2026-12-15 KST · 운영 `077ce49` · 1차 발표 `d283acc`

수정 브랜치는 `feat/presentation-v2`, 접근 복원 커밋은 `cb3afa0`, Preview 배포에 사용한 최종 코드 커밋은 `e0a4b3e`다. 새 Preview는 기존 Vercel 프로젝트에서 보호된 배포로 생성했다. Vercel 접근 권한이 있는 브라우저에서 상단 **로그인**을 열거나 **무료 데모 체험 → SEM-2 예시 시작 → 예시 요청 보내기**로 진행한다. [로컬 Preview](http://localhost:3100/)에서도 같은 진입 화면을 열 수 있다.

## 최종 검수 결론

- 기존 빌드 `e0a4b3e`를 시작해 로컬 Edge Headless에서 최종 검사 6건을 통과했다. 1440px·390px에서 상단 로그인 메뉴와 세 옵션, 메뉴의 화면 내 배치, Escape 포커스 복귀를 검증했다. Google의 대상은 운영 `/dashboard`이고, 카카오·LINE의 대상은 운영 인증 시작 경로로 `returnTo=/dashboard`가 전달된다. 홈페이지의 **연구실 요청 관리** 및 직접 입력한 로컬 `/dashboard`, `/account-deletion`의 운영 연결도 확인했다.
- 1440×900, 1280×720, 390×844의 새 세션에서 **무료 데모 체험 → SEM-2 예시 시작 → 예시 요청 보내기 → 파일럿 문의**를 실행했다. 15:00–16:00에서 16:00–17:00으로 바뀌는 가상 요청, 접수·승인 이력, 담당자 메모, 초기화와 키보드 동작을 확인했다. 데모 중 연구실 데이터와 Calendar 요청은 0건이었다. 문의의 직접 이메일 링크, 주소 복사, 제목·본문과 `mailto:`의 일치를 검증했다. 메일 전송·회신은 검증 범위 밖이다.
- 공개 운영 `/dashboard`는 브라우저에서 열렸다. 로그인 메뉴에서 Google, 카카오, LINE 각각의 로그인 화면까지 도달했다. 실계정 입력, 동의, 실서비스 콜백 완료 및 실연구실 데이터 접근은 미검증이다. 카카오 콜백과 LINE의 인증 검증은 아래 로컬 검사 범위를 적용한다. 로그인 후 사용자·관리자 업무 흐름은 격리된 Firebase Emulator에서 검증했다.
- 보호된 Preview는 사용자가 별도로 배포를 확인했다. 자동 승인 검토는 보호 콘텐츠를 외부에 노출할 수 있는 임시 공유 링크 생성을 거부했다. 사용자의 최종 지시에 따라 Vercel MCP와 브라우저 접근 재시도를 종료했다. 해당 Preview에서 메뉴·인증·데모를 직접 클릭하는 최종 확인은 사용자가 수행한다.
- 작업 재개 이후 산출물은 이 보고서와 로컬 검증 증빙이다. Production 배포·권한 변경은 사용자 승인 대기 상태다.

### Production의 같은 도메인 경로

| 경로 | 코드 수준 결과 |
| --- | --- |
| 새 홈페이지에서 대시보드·계정 삭제로 이동 | `workspaceHref`를 `VERCEL_ENV=production`으로 실행해 두 경로가 각각 `/dashboard`, `/account-deletion`임을 단언했다. 운영 기준 URL로 해석한 두 경로의 origin은 `https://labsync-pink.vercel.app`이다. |
| Google | 기존 Firebase 팝업으로 인증한다. Firebase 로컬 영속성과 세션 구독 후 계정 메뉴가 같은 도메인의 `/dashboard`로 연결된다. |
| 카카오·LINE | Production에서는 상단 메뉴가 같은 사이트의 `/api/auth/*/start` 경로를 사용한다. 서버는 기존 `APP_ORIGIN`으로 콜백을 구성한다. `ProviderCompletion`이 같은 사이트에서 세션을 받아 Firebase에 로그인한 뒤 허용된 사이트 내부 경로로 이동한다. |
| 연구실 기능 가동 조건 | 라우팅과 인증 연결은 같은 도메인에서 성립한다. 실제 연구실 업무는 `OPERATIONS_MODE=live`와 정책 승인 및 Firebase 연결이 전제다. 운영의 `OPERATIONS_MODE` 누락 때문에 실계정으로 연구실 데이터에 접근할 수 있다고 판정하지 않는다. |

운영 기준 커밋과 최종 코드 사이에서 OAuth API, Firebase 초기화와 제공업체 세션 완료 코드, 연구실 API·권한·Firestore 규칙, 웹 manifest에 대한 `git diff --exit-code`가 0을 반환했다.

## 원인과 수정 범위

1. 운영 브라우저의 로그인 메뉴는 Google·카카오·LINE을 표시했다. 1차 Preview에서는 Google만 표시됐고 클릭하면 연결 준비 안내가 나왔다. 두 환경의 로그인 컴포넌트와 OAuth 코드는 동일했다.
2. Vercel 환경변수의 이름과 적용 대상만 비교했다. Google Firebase와 소셜 로그인 구성은 Production 또는 `feat/course-catchup-20261124` 전용이었다. 1차 Preview의 카카오·LINE 상태 API는 모두 `enabled: false`였다. 같은 요청은 운영과 기존 격리 Preview에서 `enabled: true`를 반환했다. [Vercel 환경변수 범위](https://vercel.com/docs/environment-variables)
3. 홈페이지에서 독립적으로 열던 **연구실 요청 관리** 링크가 1차 발표 변경 중 사라졌다. 가이드와 로그인한 계정 메뉴의 대시보드 링크는 남아 있었다.
4. 새 Preview의 상단 **로그인** 메뉴는 세 제공업체를 표시한다. Google은 기존 운영 대시보드에 도착한 뒤 상단 로그인 메뉴에서 선택한다. 카카오와 LINE은 등록된 운영 주소의 기존 인증 시작 경로를 사용하며, 서버에 고정된 사이트 내부 복귀 경로는 `/dashboard`다. Preview 주소나 사용자 입력을 콜백으로 넘기지 않는다. 기존 운영 및 격리 Preview의 인증 화면은 자기 환경의 Firebase와 OAuth 경로를 사용한다.
5. 홈에 **연구실 요청 관리**를 복원하고, 일반 Preview의 대시보드·삭제 안내에는 운영 서비스 진입 링크를 배치했다. **무료 데모 체험**과 파일럿 가격·이메일 문의 흐름은 유지했다. 문의 영역에서 공개 이메일을 직접 여는 링크도 복원했다.

Production의 **연구실 요청 관리** 화면은 공개 진입과 로그인 안내를 제공한다. 프로젝트의 Production에는 연구실 저장소 활성화에 필요한 `OPERATIONS_MODE`가 등록되어 있지 않다. 현재 코드는 일반 운영에서 `OPERATIONS_MODE=live` 및 정책 승인이 있어야 저장소를 연결한다. 기존 격리 Preview는 별도 Firebase에 연결되며 저장소 준비 응답이 `ready: true`였다. 연구실 기능은 그 코드 경로를 유지하고 로컬 Firebase Emulator에서 구성원·관리자 계정으로 검증했다. 일반 Preview와 운영의 실계정 인증 성공 및 실연구실 데이터 접근은 미확인이다. [기존 격리 Preview](https://labsync-git-feat-course-catchup-20261124-dongbeen-lees-projects.vercel.app/)

## 운영 대비 전체 기능 비교

| 기능 | 운영 `077ce49` | 1차 발표 `d283acc` | 수정 후와 검증 범위 |
| --- | --- | --- | --- |
| 상단 로그인과 제공업체 메뉴 | PC·모바일 상단 **로그인**, 세 제공업체 표시 | 버튼 유지. Preview 설정이 없어 Google 준비 안내, 카카오·LINE 옵션 숨김 | PC·모바일 Preview에서 세 옵션 표시. 기존 설정을 사용할 수 있는 배포는 직접 로그인 유지 |
| Google 로그인 | Firebase Google 팝업, 계정 선택, 기본 인증 스코프 | 동일 코드. 1차 Preview Firebase 미설정 | Preview 링크 → 기존 운영 대시보드 → 기존 팝업. 실제 제공업체 화면 확인 범위는 아래에 기록 |
| 카카오 로그인 | 운영 인증 시작 → 카카오 → 등록된 콜백 → Firebase 세션 | API/UI 코드 유지. 새 Preview 상태 비활성 | 운영 시작 URL로 연결. 운영 콜백 경로 유지. 로컬 가상 시작·취소·세션 검사 |
| LINE 로그인 | 운영 PKCE·nonce 인증, 등록 콜백, Firebase 세션 | API/UI 코드 유지. 새 Preview 상태 비활성 | 운영 시작 URL로 연결. LINE PKCE·검증·격리 조건 기존 테스트 통과 |
| 세션 저장·복구·로그아웃 | Firebase 로컬 영속성, 토큰 상태 구독, 계정 메뉴와 로그아웃 | 동일 | Firebase Emulator에서 시작한 세션으로 홈 계정 메뉴 → 대시보드 → 새로고침 → 로그아웃 확인. 운영 계정으로는 미검증 |
| 사용자 식별자 | Google Firebase UID와 제공업체별 Firebase UID, 자동 계정 병합 없음 | 동일 | 구현과 권한 정책 유지. 카카오·LINE 연결은 기존 제공업체 계정을 사용 |
| 연구실 화면 진입 | 홈과 로그인 계정 메뉴, `/dashboard` | 홈 바로가기 삭제. 가이드·계정 메뉴·직접 URL 유지 | 홈·계정 메뉴에서 복원. 일반 Preview에서는 운영 진입 링크 |
| 연구실 선택·초대 참여 | 소속 연구실 목록과 선택, 초대 코드로 참여 | 동일 UI·API·권한. 새 Preview 저장소 준비 경로 미적용 | 가상 초대 발급·재사용, 이메일 일치, 회원 역할, 타 연구실 차단 검증 |
| 연구실 개설·관리 | 운영자용 격리 seed 스크립트, 승인된 Preview 테스트 연구실 열기, 관리자 초대 발급 | 동일. 1차 Preview에서 branch-gated 테스트 연구실 기능을 사용할 수 없음 | 기존 격리 Preview 저장소 준비·기존 사용자 수행 기록 확인. 운영용 일반 연구실 생성 UI는 기준 커밋에 없음 |
| 신청자 예약·이력 | 변경·취소·권한·동기화/운영 오류·기타 요청 접수, 본인 요청·상태 필터·이력 | 동일 | Emulator에서 장비 이름·시간·사유 입력과 가상 변경·취소 요청, 필수값, 이력, 중복 방지 확인 |
| 관리자 처리 | 관리자 큐, 검토·승인·반려·완료, 신청자용 메모 | 동일 | Emulator에서 서로 다른 두 계정으로 승인·메모 확인. API에서 전이·중복·반려·완료 및 비관리자 차단 확인 |
| 운영자 권한 | 운영자 전용 문의·삭제 신청 목록 | 동일 | Emulator 운영자와 일반 구성원 권한 분리, 테스트 문의와 삭제 신청 조회 확인 |
| 장비·캘린더 | 요청에 장비 또는 캘린더 이름을 입력하고 처리 이력 관리 | 동일 | 실제 장비 인벤토리 CRUD와 Google Calendar 일정 API 자동 읽기·쓰기는 기준 커밋에 없음. 의도된 수동 반영 경계 유지 |
| 삭제 신청·정책 | 삭제 안내, 로그인 후 삭제 요청, 운영자 확인 큐, 정책·환불 페이지 | 동일 | 신규 Preview에서 운영 안내 링크. Emulator에서 삭제 신청·권한 분리와 계정 유지 확인 |
| 파일럿 문의 | 운영 웹 접수 비활성, 메일 작성 도우미, 이메일 | 문의 초안·복사 추가, 문의 영역의 직접 이메일 링크가 텍스트로 변경 | 직접 이메일 링크 복원. 초안·복사·메일 앱 연결 및 Emulator 접수 유지 |
| 무료 샘플 | 비로그인 일반 요청 체험, 정적 승인 카드 | 기존 수동 흐름 유지, SEM-2 빠른 요청·승인·메모·초기화 추가 | 전 경로 유지. 샘플 작업은 실제 연구실 및 Calendar에 요청을 보내지 않음 |
| 요금·공개 안내 | 무료 데모·연구실당 6주 30만 원 제안, 정책과 가이드 | 문의 CTA 및 요금 문구 정리. 기존 운영 시간 및 접수 목표 문구는 첫 홈 가격 카드에서 축소 | 무료 데모와 6주·30만 원·최대 5개 캘린더·온보딩 유지. 실제 고객 수·효과·결제는 공개 검증 근거 없음 |
| SEO·검색 연결 | 공개 4개 페이지, OG·canonical·FAQPage·robots·sitemap·llms | 운영 canonical 유지, Preview `noindex`, 가이드 alt 추가 | 공개 웹과 Preview를 따로 점검. 관리 콘솔·실제 색인 미확인 |
| Android/PWA | 웹 manifest, 아이콘 및 삭제 안내. 저장소 내 Android 패키지·Digital Asset Links 파일 없음 | 동일 | 웹 manifest 200, `/.well-known/assetlinks.json` 404. Android 소스·서명·Play 콘솔·연결 설정은 미확인 |

## `077ce49 → d283acc` 변경 파일 17개

| 파일 | 변경 | 실제 기능 또는 접근 영향 |
| --- | --- | --- |
| `app/faq/page.tsx` | 수정 | 추가 질문과 문의·가이드 링크. FAQ 구조화 데이터 유지 |
| `app/guide/page.tsx` | 수정 | 직접 답변·이미지·문의 링크. 초대받은 사용자의 대시보드 경로 유지 |
| `app/layout.tsx` | 수정 | 일반 Preview에 noindex 추가 |
| `app/page.tsx` | 수정 | 홈 재구성. 연구실 대시보드 직접 링크와 설명 섹션 `#problem`이 빠짐. 대시보드 직접 링크 복원 |
| `app/pricing/page.tsx` | 수정 | 제안 가격과 범위 문구 일치. 상담 경로 유지 |
| `app/release.css` | 수정 | 발표 화면 및 문의 스타일 추가 |
| `components/ContactCTA.tsx` | 수정 | 파일럿 CTA 정리와 이메일 복사 추가. 문의 영역의 직접 메일 링크 후속 복원 |
| `components/OperationsPreview.tsx` | 삭제 | HTML로 만든 가상 운영 미리보기. 홈에서 동일 용도의 SEM-2 승인 카드로 교체 |
| `components/PilotInquiry.tsx` | 수정 | 문의 제목·본문 미리보기와 선택 유입 경로. 조건부 웹 접수 유지 |
| `components/RequestAssistant.tsx` | 수정 | 샘플 전용 SEM-2 빠른 경로와 초기화, 기존 장비 선택 흐름 유지 |
| `components/SemChangeExample.tsx` | 추가 | 빠른 데모와 같은 장비·시간·상태를 사용하는 샘플 카드 |
| `lib/public-content.ts` | 수정 | 가이드·FAQ·파일럿 공통 문구 |
| `lib/site-config.ts` | 수정 | 제안 가격 표기 `₩300,000 → 30만 원` |
| `tests/inquiry.spec.ts` | 수정 | 메일 초안과 클립보드 검사 |
| `tests/landing.spec.ts` | 수정 | 새 홈 문구와 기존 수동 데모 초기화 검사 |
| `tests/operations.spec.ts` | 수정 | 공개 SEO·가이드 이미지 검사 |
| `tests/presentation.spec.ts` | 추가 | 빠른 데모·키보드·네트워크·세 화면 크기 |

`d283acc`에서 `AuthControl`, `ProviderCompletion`, `app/api/auth/**`, `firebase-client`, `firebase-admin`, `app/api/operations`, `operations-server`, `operations`, `firestore.rules`, 운영 권한 처리 및 `/dashboard`의 구현은 동일했다. 후속 변경은 접근 경로와 문구에 집중했다. OAuth 설정·콜백·Firestore 규칙·권한 로직은 그대로 사용한다.

## 원본 출석부와 SEO 재대조

지정된 `출석부_ AI Startup Making & Operating (1).xlsx`의 헤더와 LabSync 행을 읽기 전용으로 대조했다. 두 시트의 식별 열이 일치했다. `실습 기록!D10:AR10`은 41칸 모두 공란이고 `AS10` 수식 결과는 0이다. [항목별 41행 대조표](presentation-v2.md#수업-실습-대조표)의 좌표와 제목을 원본과 재대조했다. 기존 판정에서 변경된 근거는 이번 검수의 로그인·연구실 접근, 새 Preview의 페이지 검증이다. 문의 경로 기능과 실유입 집계는 별도이며 실제 집계 실적은 확인되지 않았다. 외부 콘솔·장기 지표·리뷰·게시·결제의 미확인 상태는 유지한다. 원본 값이나 다른 학생 행, 테스터 데이터는 보고서에 옮기지 않았다.

`SEO.AEO.GEO New!X10`의 14는 수업 당시 완료수다. 체크 범위 G:W는 17개이며 N·S·U가 공란이었다. E10 사업성평가와 F10 Play 신청도 공란이다. 사이트 변경과 재검증은 원본 점수에 반영하지 않았다.

| SEO 셀 | 항목 | 현재 재점검 |
| --- | --- | --- |
| G10 | 사이트 공개 접속 | 운영 홈·공개 가이드·요금·FAQ 응답 확인 |
| H10 | Title·Meta | 공개 4개 페이지에서 확인 |
| I10 | Canonical·OG | 운영 canonical과 이미지 alt 확인, Preview canonical은 운영 주소 |
| J10 | Sitemap.xml | 공개 경로 4개, HTTP 200과 XML `urlset` |
| K10 | Robots.txt | 운영 전체 차단 규칙 없음, Preview noindex |
| L10 | FAQ·FAQPage | 운영 HTML 및 로컬 FAQ 구조화 데이터 검사 |
| M10 | 한줄 정의·근거·출처 | 첫 화면 정의와 Google Calendar 공식 권한 안내 |
| N10 | 이미지 Alt | 운영 본문에 정보 이미지 없음. 수정 버전의 가이드 이미지 alt·로딩 확인 |
| O10 | llms.txt | HTTP 200, 공개 경로 링크와 샘플의 범위 |
| P10 | Google 속성 등록 | 11/24 콘솔 기록 확인. 현재 콘솔 미확인 |
| Q10 | Google 소유 인증 | 운영 HTML의 소유확인 태그 확인. 콘솔의 현 상태 미확인 |
| R10 | Google Sitemap 제출 | 11/24 제출 기록 확인. 현재 처리 상태 미확인 |
| S10 | Google 색인 사유 확인 | 현 색인 사유 화면 미확인 |
| T10 | Naver 등록·소유·Sitemap | 운영 태그 확인. 현재 콘솔 등록·제출·수집 미확인 |
| U10 | Bing 등록·Sitemap/IndexNow | 운영 인증 태그 없음. 현재 콘솔 미확인 |
| V10 | 카카오 로그인 | 운영 화면과 인증 시작 경로 확인. 실계정 성공 미확인 |
| W10 | Google 로그인 | 운영 화면과 Firebase 팝업 경로 확인. 실계정 성공 미확인 |

LINE은 별도 회귀 점검이다. Play Console의 AAB 업로드·임시 저장·테스트 게시·프로덕션 신청은 미확인이고, 제안 가격은 PI의 지불 의사나 결제 실적을 입증하지 않는다. [이전 검색 콘솔 증빙](course-evidence/search-console-status.md) · [Play 출시 준비 기록](course-evidence/08-play-readiness.md)

## 실습 기록 41개 항목의 재검토 결과

운영 사이트에서 확인한 사실과 수정 버전에서 검증한 사실을 구분했다. 실습 시트의 원래 체크값은 모두 공란이다.

| 번호 | 셀 | 재판정 | 이번 근거 |
| --- | --- | --- | --- |
| 1 | D10 | 검증 완료 | 운영 홈과 공개 경로 응답 200, 실제 본문 확인 |
| 2 | E10 | 검증 완료 | 운영 공개 페이지 4곳의 Title과 Description |
| 3 | F10 | 검증 완료 | 운영 canonical, OG title·description·image와 이미지 설명 |
| 4 | G10 | 검증 완료 | 운영 sitemap 200, XML `urlset` |
| 5 | H10 | 검증 완료 | 운영 robots 200, `User-Agent: *` |
| 6 | I10 | 검증 완료 | 운영 홈·FAQ의 FAQPage, 로컬 표시 질문과 JSON-LD 일치 |
| 7 | J10 | 검증 완료 | 홈 제품 정의와 가이드의 Google 공식 권한 출처 |
| 8 | K10 | 미충족 | 운영 본문 이미지 없음. 수정 가이드 이미지의 alt와 로딩 검증 |
| 9 | L10 | 검증 완료 | 운영 llms 200, 사이트 설명과 공식 경로 |
| 10 | M10 | 미확인 | 11/24 기록은 있음. 현재 Google 콘솔 속성 화면 미확인 |
| 11 | N10 | 검증 완료 | 운영 HTML Google 소유확인 태그. 콘솔 현 상태는 별도 |
| 12 | O10 | 미확인 | 11/24 제출 기록은 있음. 현재 제출·처리 화면 미확인 |
| 13 | P10 | 미확인 | 현재 Google 색인 사유 화면 미확인 |
| 14 | Q10 | 검증 완료 | Naver 태그 기준 충족. 현재 콘솔 제출·수집 미확인 |
| 15 | R10 | 미확인 | Bing 태그 없음. 현재 콘솔 등록·제출·IndexNow 미확인 |
| 16 | S10 | 검증 완료 | 운영 카카오 메뉴와 인증 시작 경로. 수정 Preview에 경로 복원 |
| 17 | T10 | 검증 완료 | 운영 Google 메뉴와 Firebase 팝업. 수정 Preview에 경로 복원 |
| 18 | U10 | 미확인 | AI 인지 분자·분모 실측 근거 없음 |
| 19 | V10 | 미확인 | AI 추천 분자·분모 실측 근거 없음 |
| 20 | W10 | 미확인 | AI 사실 5개 대조 기록 없음 |
| 21 | X10 | 검증 완료 | [사업 기준표](course-evidence/11-facts-and-90days.md)와 제품·가격·대상 문구 일치 |
| 22 | Y10 | 미충족 | SEM 가이드 직접 답변 검증. 같은 조건의 전후 AI 재측정 없음 |
| 23 | Z10 | 검증 완료 | [인지·추천 지표 기록칸](course-evidence/10-ai-observation.csv) 유지 |
| 24 | AA10 | 해당 없음 | 확인된 방문형 사업장 없음 |
| 25 | AB10 | 해당 없음 | 온라인 제공 형태 기준 |
| 26 | AC10 | 해당 없음 | 공개할 승인된 방문 장소 없음 |
| 27 | AD10 | 검증 완료 | 운영 robots에서 사이트 전체 차단 규칙 없음 |
| 28 | AE10 | 미충족 | 기준선 두 번 측정 및 현재 색인 근거 없음 |
| 29 | AF10 | 검증 완료 | [질문 은행 30개](course-evidence/11-facts-and-90days.md) 유지 |
| 30 | AG10 | 검증 완료 | FAQ의 LabSync 소개 답변, 수정 버전 |
| 31 | AH10 | 검증 완료 | FAQ의 장비 운영 문제 답변, 수정 버전 |
| 32 | AI10 | 해당 없음 | 방문 장소 등록 대상 없음 |
| 33 | AJ10 | 검증 완료 | [대가 없는 리뷰 요청 초안](presentation-v2.md#수업-실습-대조표) 유지 |
| 34 | AK10 | 검증 완료 | Calendar 자동 수정 여부와 SEM 가이드 답변, 수정 버전 |
| 35 | AL10 | 미확인 | 검증된 기존 리뷰 없음 |
| 36 | AM10 | 미확인 | 관찰일·실측 기준선 미충족 |
| 37 | AN10 | 미충족 | 외부 채널 3곳에 게시한 기록 없음 |
| 38 | AO10 | 미충족 | 제3자에게 언급을 요청한 실제 기록 없음 |
| 39 | AP10 | 검증 완료 | 파일럿 기간·가격·지원 범위, 수정 버전 |
| 40 | AQ10 | 미충족 | 선택 유입 경로와 메일·격리 데이터 저장은 검증. 실제 건수 집계 없음 |
| 41 | AR10 | 미확인 | 기준선 대비 언급률과 실제 문의 자기신고 자료 없음 |

## 로컬 회귀와 증빙

- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`를 통과했다. Next.js는 격리 클론 밖의 상위 lockfile을 건너뛴다는 경고를 표시했다.
- 로컬 Emulator 구성의 Playwright 30건 중 24건 통과, 6건은 개별 fixture 또는 실제 계정 설정을 요구해 건너뛰었다. 일반 Preview 구성으로 별도 6건이 통과했다. 로그인 후 홈 계정 메뉴에서 연구실로 진입하는 회귀를 추가하고 해당 테스트를 재실행했다. 문의 Emulator 검사 17건도 통과했다.
- 모바일 대시보드 검증은 두 별도 에뮬레이터 계정으로 수행했다. 구성원이 홈 계정 메뉴에서 연구실 화면으로 들어가 요청을 접수하고, 관리자가 승인·메모를 저장했다. 구성원이 다시 열어 이력과 메모를 확인하고, 삭제 요구 접수와 로그아웃을 검증했다. 삭제 테스트는 요청 기록만 만들었으며 실제 계정은 유지됐다.
- 내부 캡처는 작업 폴더의 `artifacts/coexistence/login-menu-{1440,390}.png`, `artifacts/course-member-review.png`, `artifacts/course-admin-review.png`, `artifacts/presentation/{1440x900,1280x720,390x844}-{home,approval}.png`에 있다. 연구실 화면에는 가상 정보만 쓰였다.
