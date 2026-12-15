<https://labsync-3qob4at3c-dongbeen-lees-projects.vercel.app/>

# LabSync 발표 사이트 검수 · 2026-12-15 KST

## 발표 화면

- [Vercel Preview](https://labsync-3qob4at3c-dongbeen-lees-projects.vercel.app/)에는 기존 프로젝트의 접근 권한이 필요하다. [로컬 발표 주소](http://localhost:3100/)에서도 같은 화면을 열 수 있다. 두 환경에서 LabSync 로그인 없이 체험할 수 있다.
- 예약 변경 시연은 **무료 데모 체험 → SEM-2 예시 시작 → 예시 요청 보내기** 순서다. SEM-2 기존 예약 15:00–16:00, 변경 희망 16:00–17:00, 접수와 승인 이력, 담당자 메모가 나온다. **처음부터**로 재시연한다.
- 결과의 **파일럿 문의**는 [이메일 주소와 복사 버튼이 있는 문의 구역](http://localhost:3100/#contact)으로 이동한다. 이메일 초안의 수신 주소, 제목, 본문을 확인하고 **메일 앱에서 이어 보내기**를 누른다. 문의는 메일 앱에서 사용자가 전송할 때 전달된다.
- [파일럿 요금 앵커](http://localhost:3100/#pilot)에는 6주 · 연구실당 30만 원 제안 · 최대 5개 공용장비 Google Calendar · 초기 온보딩이 표시된다. [정적 승인 예시 앵커](http://localhost:3100/#approval-example)는 데모를 시작하기 어려울 때 바로 연다.

## 기준점과 증빙

- 운영 별칭과 GitHub 원격 `main`의 커밋은 `077ce49`이다. 두 수업 브랜치 `c5ef055`, `185fa05`가 모두 포함돼 있다. 원래 작업 폴더는 `a007c80`의 `main`에 있으며, 변경은 저장소 안의 무시된 `artifacts/presentation-v2`에 만든 격리 공유 클론의 `feat/presentation-v2` 브랜치에 기록한다.
- 사이트 변경 커밋은 `d283acc0459f27e9a1333878251a3cc56bae229c`이다. 로컬 오프라인 설치는 npm 캐시 접근 오류로 중단됐다. 기존 LabSync 의존성 폴더를 격리 작업 폴더로 복사하고 직접 의존성 버전이 lockfile과 모두 일치함을 확인했다. 로컬 빌드에는 상위 저장소 lockfile을 건너뛴다는 Next.js 경고가 한 건 있었다.
- 변경 전 화면은 운영 주소에서 1440×900, 1280×720, 390×844로 촬영했다. 원래 작업 폴더 `artifacts/presentation-before-{1440,1280,390}.png`에 있다. 변경 후 첫 화면과 승인 화면은 작업 브랜치 폴더 `artifacts/presentation/{1440x900,1280x720,390x844}-{home,approval}.png`에 있다. `email-preview.png`에는 가상 문의의 초안을 저장했다. 이 자료는 내부 증빙으로 보관한다.
- 실제 작업은 다음 명령으로 재현한다. Windows PowerShell에서 작업 브랜치 폴더를 열고 `npm.cmd ci`, `npm.cmd run build`, `npm.cmd run start -- --hostname 127.0.0.1 --port 3100`을 실행한다. 다른 터미널에서 `node node_modules/@playwright/test/cli.js test tests/presentation.spec.ts --workers=1`로 시연을 검증한다.
- 운영의 홈·가이드·요금·FAQ·robots·sitemap·llms·문의 상태가 모두 200이다. 운영 웹 접수 API는 `enabled: false`를 반환했다. 운영 HTML에 Google과 Naver 소유 확인 태그가 있고 Bing 태그는 없다. 태그 값은 증빙에 보관하지 않았다.
- 운영 로그인 메뉴에서 Google·Kakao·LINE 버튼을 각각 눌러 `accounts.google.com`, `accounts.kakao.com`, `access.line.me`의 제공업체 로그인 화면에 도달했다. 실계정 입력, 콜백 성공, 세션 생성은 이번에 확인하지 않았다. 로그인 관련 소스 변경은 없으며 로컬의 활성·비활성 메뉴 회귀 테스트가 통과했다.

## 로컬 검증

| Edge 화면 | 홈 탐색부터 CTA까지 | 데모 클릭부터 승인까지 | 데모 클릭부터 문의까지 |
| --- | ---: | ---: | ---: |
| 1440×900 | 351 ms | 534 ms | 954 ms |
| 1280×720 | 278 ms | 601 ms | 1,075 ms |
| 390×844 | 263 ms | 612 ms | 1,096 ms |

세 화면에서 각각 새 비로그인 세션으로 같은 클릭 경로를 연속 검증했다. 위 시간은 자동 브라우저 동작 기준이다. 가로 넘침, 고정 헤더에 가려진 주요 동작, 페이지 예외를 확인했다. 데모 클릭 중 Calendar·Firebase·Firestore 접근과 변경 요청이 0건이었다. 390×844에서 키보드 Tab·Enter, 포커스 이동, 움직임 축소, 재시연과 정적 승인 앵커를 검증했다. 일반 체험은 예약 변경·취소·권한 요청·운영 오류 네 경로의 선택·되돌리기·요약·완료·초기화를 확인했다.

- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` 통과. 기본 Playwright 29건 중 20건이 한 번의 전체 실행에서 통과했고, 홈 canonical의 끝 슬래시 비교를 수정한 SEO 검사도 개별 재실행에서 통과했다. 조건부 8건은 기본 실행에서 건너뛰었다.
- 테스트 문의의 수신자·제목·본문이 `mailto:` 링크와 정확히 일치했다. 브라우저에서 **이메일 주소 복사** 후 실제 클립보드 내용을 대조하고 **메일 앱에서 이어 보내기**를 클릭했다. OS 기본 메일 앱의 실제 작성 화면, 메일 전송, 회신은 확인하지 않았다.
- 별도로 `demo-labsync-intake` Firebase Emulator에서 `npm.cmd run test:inquiry` 17개 검사와 문의 실패 Playwright 검사 1개가 통과했다. 동의 필수, 실제 가상 데이터 저장 뒤 테스트 접수 표시, 중복 방지와 실패 시 입력 보존을 검증했다. 저장 대상은 격리 Emulator였으며 운영 데이터 기록은 0건이다.

## Vercel Preview 검증

기존 `labsync` 프로젝트의 Preview가 READY 상태다. 로컬 사이트 커밋에서 웹 실행 파일 70개를 Vercel에 직접 전송했다. 운영 별칭은 `077ce49`를 계속 가리킨다.

| 화면 | 문서 준비 | 데모 클릭부터 승인 | 데모 클릭부터 문의 |
| --- | ---: | ---: | ---: |
| 1440×900 | 1,677 ms | 12.18초 | 25.88초 |
| 1280×720 | 485 ms | 11.86초 | 25.54초 |
| 390×844 | 338 ms | 10.69초 | 24.93초 |

Preview 접근을 승인받은 새 브라우저 세션 세 개에서 홈 → 데모 → 승인 예시 → 문의를 연속 수행했다. 별도로 권한이 없는 새 세션에서는 Vercel 로그인 화면을 확인했다. 승인 및 문의 시간에는 원격 브라우저 도구 왕복, 상태 검사와 캡처가 포함된다. 가로 넘침, 고정 헤더 가림, 데모 중 실제 데이터 요청과 쓰기는 세 화면에서 발견되지 않았다. Preview 캡처는 원래 작업 폴더 `artifacts/presentation-preview-{1440x900,1280x720,390x844}-{home,approval}.png`에 있다.

Preview의 가이드, 요금, FAQ, robots.txt, sitemap.xml, llms.txt, 문의 상태, SEM-2 설명 이미지는 모두 HTTP 200이다. Preview 홈의 canonical은 운영 주소이며 `noindex`를 확인했다. Preview 문의 상태는 `enabled: false`다. 공개 운영의 robots는 AI 크롤러 전체 차단 규칙이 없다.

Preview 모바일에서도 키보드 포커스, **처음부터**, 일반 요청의 장비와 희망 시간 변경을 확인했다. 이메일 주소 복사 안내, 가상 입력의 선택 유입 경로, 초안과 `mailto:` 수신자·제목·본문의 일치, 메일 링크 클릭 뒤 접수 성공 메시지 미표시를 확인했다.

Preview에서 Vercel 도구 모음이 모바일 접수 시각과 겹쳐 현재 세션의 도구 모음을 숨겼다. Windows 발표 브라우저에서도 필요하면 `Ctrl+.`로 숨길 수 있다. [Vercel 도구 모음 설정 안내](https://vercel.com/docs/vercel-toolbar/managing-toolbar)

## 수업 실습 대조표

아래 기존 상태는 제공된 `실습 기록!D10:AR10`을 그대로 옮긴 것이다. 41칸이 공란이며 `AS10`은 0이다. 별도 `SEO.AEO.GEO New!X10`의 14는 당시 평가 기록이다. 이 문서의 판정을 출석부에 입력하지 않았다. 공개 자료의 주소는 기존 [운영 사이트](https://labsync-pink.vercel.app/)와 이번 작업의 로컬 발표 버전을 구분하며, 콘솔·외부 실적은 근거가 있는 시점만 기록한다.

| 번호 | 실습 기록 셀 | 항목 | 기존 | 최종 상태 | 판정 근거 | 남은 조치 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | D10 | 사이트 공개 접속 | 공란 | 검증 완료 | [운영 홈](https://labsync-pink.vercel.app/) HTTP 200, 본문 200자 이상 | 사용자 승인 시 발표 버전 운영 반영 |
| 2 | E10 | Title·Meta | 공란 | 검증 완료 | 홈·가이드·요금·FAQ에서 title과 description 확인 | 운영 반영 뒤 같은 검사 |
| 3 | F10 | Canonical·OG | 공란 | 검증 완료 | 4개 경로에 경로별 운영 canonical과 OG title·description·url·image·alt | 운영 반영 뒤 공유 결과 확인 |
| 4 | G10 | Sitemap.xml | 공란 | 검증 완료 | [운영 sitemap](https://labsync-pink.vercel.app/sitemap.xml) 200, XML `urlset`, 공개 경로 4개 | 제출 및 색인 확인은 12·13번 참조 |
| 5 | H10 | Robots.txt | 공란 | 검증 완료 | [운영 robots](https://labsync-pink.vercel.app/robots.txt) 200, 평문, `User-Agent: *` | 운영 반영 뒤 응답 확인 |
| 6 | I10 | FAQ·FAQPage | 공란 | 검증 완료 | [운영 FAQ](https://labsync-pink.vercel.app/faq), 새 홈·FAQ의 JSON-LD와 표시 질문 검증 | 운영 반영 뒤 확인 |
| 7 | J10 | 한줄 정의·근거·출처 | 공란 | 검증 완료 | [운영 가이드](https://labsync-pink.vercel.app/guide)의 Google Calendar 공식 안내, 새 홈 정의와 가이드 첫 문단 | 질문 재측정은 22번 참조 |
| 8 | K10 | 이미지 Alt | 공란 | 미충족 | 운영 본문 4개 경로에 `img` 없음. [Preview 가이드](https://labsync-3qob4at3c-dongbeen-lees-projects.vercel.app/guide)는 SEM-2 이미지의 설명형 alt와 HTTP 200을 확인했다. 홈 승인 카드는 HTML 텍스트이고 OG 이미지의 별도 alt를 확인했다 | 공개 가이드 반영 뒤 다시 판정 |
| 9 | L10 | llms.txt | 공란 | 검증 완료 | [운영 llms.txt](https://labsync-pink.vercel.app/llms.txt) 200, 평문과 공식 페이지 링크 | 인지·추천은 18·19번 참조 |
| 10 | M10 | Google 속성 등록 | 공란 | 미확인 | [11/24 기록](course-evidence/search-console-status.md)에 속성 및 대시보드 관찰 | 현재 서치콘솔 속성 화면 확인 |
| 11 | N10 | Google 소유 인증 | 공란 | 검증 완료 | 운영 홈의 `google-site-verification` 태그 존재, 실습 정의 기준 충족 | 콘솔의 현재 소유 확인 상태는 별도 확인 |
| 12 | O10 | Google Sitemap 제출 | 공란 | 미확인 | [11/24 기록](course-evidence/search-console-status.md)에 제출 목록 확인, 당시 보고서 ‘가져올 수 없음’ | 현재 제출 목록과 처리 결과 확인 |
| 13 | P10 | Google 색인 사유 확인 | 공란 | 미확인 | 공개 HTTP 200과 sitemap은 확인. 페이지 색인 콘솔 화면 미확인 | 페이지 색인에서 URL별 사유 기록 |
| 14 | Q10 | Naver 등록·소유·Sitemap | 공란 | 검증 완료 | 운영 홈의 `naver-site-verification` 존재, 실습 정의의 태그 확인까지만 충족. [11/24 기록](course-evidence/search-console-status.md)에 사용자 소유·제출 보고 | 현재 콘솔의 등록·제출·수집 결과 확인 |
| 15 | R10 | Bing 등록·Sitemap/IndexNow | 공란 | 미확인 | 운영 홈의 `msvalidate.01` 태그 없음. [11/24 기록](course-evidence/search-console-status.md)에 Google 속성 가져오기 사용자 보고 | 등록·제출·IndexNow 상태를 콘솔에서 확인 |
| 16 | S10 | Kakao 로그인 흔적 | 공란 | 검증 완료 | 운영의 **카카오로 로그인**, 상태 API 활성, 카카오계정 화면 도달 | 계정 동의, 콜백 및 세션 생성 검증 |
| 17 | T10 | Google 로그인 흔적 | 공란 | 검증 완료 | 운영의 **Google로 로그인**, Firebase 팝업을 통해 Google 계정 화면 도달 | 실계정 세션 생성 검증 |
| 18 | U10 | AI 인지 ○/○ | 공란 | 미확인 | [지표 기록칸](course-evidence/10-ai-observation.csv)의 실측값 없음 | 이름 질문 2개×AI 2곳, 맞은 답/유효 응답과 날짜·링크 기록 |
| 19 | V10 | AI 추천 ○/○ | 공란 | 미확인 | 지표 기록칸의 실측값 없음 | 고객 질문 3개×AI 2곳, 언급/유효 응답과 날짜·링크 기록 |
| 20 | W10 | AI 사실 오류 ○/○ | 공란 | 미확인 | [사업 기준표](course-evidence/11-facts-and-90days.md)는 현재 확인 가능. AI 응답 사실 대조 기록 없음 | 응답 사실 5개를 기준표와 대조하고 오류/대조 분모 기록 |
| 21 | X10 | 사업 정보 기준표 | 공란 | 검증 완료 | [기존 기준표](course-evidence/11-facts-and-90days.md)와 이번 공개 문구 대조 | 도입 조건 확정 시 갱신 |
| 22 | Y10 | 별표 질문 페이지 수정·재측정 | 공란 | 미충족 | 12/15 가이드 첫 문단과 FAQ 정리, 직접 답변과 링크 검증. 같은 조건의 전후 AI 측정 없음 | 승인된 동일 질문·모델로 재측정 |
| 23 | Z10 | 인지·추천 지표 시트 | 공란 | 검증 완료 | [인지·추천 관찰 CSV](course-evidence/10-ai-observation.csv)에 양식과 질문 있음 | 실측 후 날짜·분자·분모 입력 |
| 24 | AA10 | 플레이스·지도 기준표 대조 | 공란 | 해당 없음 | [사업 기준표](course-evidence/11-facts-and-90days.md)상 온라인 서비스이며 고객 방문 사업장 근거 없음 | 방문 또는 현장 서비스가 생기면 대상 재판정 |
| 25 | AB10 | Google 비즈니스 프로필 등록·인증 | 공란 | 해당 없음 | 현재 확인된 온라인 제공 형태. [Google 프로필 적격 기준](https://support.google.com/business/answer/13763036) | 대면 고객 접점이 확인되면 적격성 검토 |
| 26 | AC10 | 카카오맵 확인 | 공란 | 해당 없음 | 지도에 안내할 승인된 방문 장소 정보 없음 | 장소 운영 확정 시 조회 및 주소 대조 |
| 27 | AD10 | robots.txt AI 허용 | 공란 | 검증 완료 | [운영 robots](https://labsync-pink.vercel.app/robots.txt)에서 `*` 및 해당 AI 로봇의 사이트 전체 차단 규칙 없음 | 운영 변경 시 회귀 검사 |
| 28 | AE10 | D30 조건 | 공란 | 미충족 | 기준선 2회 기록 없음. 공개 페이지 접근과 robots만 확인 | 기준선·색인·채널 조건을 확보해 재판정 |
| 29 | AF10 | 질문 은행 30개 | 공란 | 검증 완료 | [기존 질문 은행](course-evidence/11-facts-and-90days.md)의 1~30번 | 수요 관찰 시 질문 정교화 |
| 30 | AG10 | 1번 질문 답변 글 | 공란 | 검증 완료 | [LabSync 소개](http://localhost:3100/faq#what-is-labsync). 고객과 사용자를 명시 | 운영 반영 |
| 31 | AH10 | 2번 질문 답변 글 | 공란 | 검증 완료 | [운영 문제와 처리 이력](http://localhost:3100/faq#equipment-operations) | 운영 반영 |
| 32 | AI10 | 플레이스 FAQ | 공란 | 해당 없음 | 방문 장소 등록 대상 없음. 웹 FAQ에서 같은 사실을 제공 | 방문 장소가 등록되면 기준표와 대조 |
| 33 | AJ10 | 대가 없는 리뷰 요청 문구 | 공란 | 검증 완료 | 아래 문구에 자발적 참여와 대가 없음 명시 | 실제 파일럿 경험자에게 승인 후 요청 |
| 34 | AK10 | 3번 질문 답변 글 | 공란 | 검증 완료 | [Calendar 조회와 수정](http://localhost:3100/faq#calendar-access), [SEM 예약 변경 가이드](http://localhost:3100/guide) | 운영 반영 |
| 35 | AL10 | 기존 리뷰 답글 | 공란 | 미확인 | 답글을 달 수 있는 검증된 기존 리뷰 없음 | 실제 리뷰와 답변 권한이 생기면 기록 |
| 36 | AM10 | D60 관찰 | 공란 | 미확인 | 기존 기록 기준 D60은 2027-01-03, 두 AI의 기준선과 관찰 자료 없음 | 같은 조건으로 측정해 기준선 변동과 비교 |
| 37 | AN10 | 대표 소개 글 동일 문구 3곳 이상 | 공란 | 미충족 | 가이드·FAQ·llms에 사실을 일치시킴. 승인된 채널 3곳의 실제 게시 기록 없음 | 게시 승인 후 각 링크와 날짜 기록 |
| 38 | AO10 | 제3자 언급 1건 요청 | 공란 | 미충족 | 외부 요청 전송 근거 없음 | 대상과 메시지 승인 후 전송 기록 |
| 39 | AP10 | 4번 질문 답변 글 | 공란 | 검증 완료 | [파일럿 요금](http://localhost:3100/pricing), [FAQ 요금 답변](http://localhost:3100/faq#pilot-price), [문의](http://localhost:3100/#contact) | 운영 반영 |
| 40 | AQ10 | 문의 경로 집계 | 공란 | 미충족 | **어디서 알고 오셨나요?** 선택 필드와 이메일 본문 전달 검증. 운영 실제 유입 경로·건수 없음 | 실제 문의의 자발적 응답만 경로별 집계 |
| 41 | AR10 | D90 판정 | 공란 | 미확인 | 기존 기록 기준 D90은 2027-02-02. 언급/유효 응답 및 실제 문의 분모 없음 | 동일 조건으로 언급률과 문의 자기신고 비교 |

### 리뷰 요청 문구

“LabSync 파일럿에서 직접 겪은 점을 알려주실 수 있을까요? 도움이 된 점이나 불편했던 점을 자유롭게 적어 주세요. 리뷰는 선택이며 참여에 대한 대가는 제공하지 않습니다.”

### Google Play

`SEO.AEO.GEO New!F10`은 공란이다. [11/24 준비 기록](course-evidence/08-play-readiness.md)에는 개발자 등록비에 대한 사용자 보고가 있다. 이번 검수에서 Play Console의 AAB 업로드, 초안 저장, 내부 테스트 게시, 비공개 테스트, 프로덕션 신청 및 게시 화면은 모두 확인하지 못했다. `테스터` 시트는 열람하지 않았다.

### 사업성평가

`SEO.AEO.GEO New!E10`은 공란이다. `FeedBack!B8:F8`에서 제시된 검증 설계와 역할별 고객 구분을 반영했다. 연구실당 6주 30만 원은 제안 가격이다. PI 지불 의사, 실제 고객·결제·절감·후기는 확인된 근거가 없다.

### 발표 보조 영상

[기존 제작 기록](course-evidence/13-video.md)에 제출용 MP4 초안이 있다. 최종본의 공개 위치와 게시 권한이 확인되지 않아 사이트에 링크하지 않았다.
