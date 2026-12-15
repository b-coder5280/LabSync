import Link from 'next/link';
import Image from 'next/image';
import { PublicPage } from '@/components/PublicPage';
import { googleCalendarSource, guideAnswer, guideQuestion } from '@/lib/public-content';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata('/guide', '연구실 Google Calendar 예약 변경 요청 가이드 | LabSync', guideAnswer);

export default function Guide() {
  return <PublicPage title={guideQuestion}>
    <p>{guideAnswer}</p>
    <section><h2>접수부터 처리 확인까지</h2><ol>
      <li>연구실 초대 후 요청 유형과 캘린더·장비 이름을 선택합니다.</li>
      <li>현재 예약 시간과 희망 시간, 이메일, 변경 사유를 제출합니다.</li>
      <li>담당 관리자의 검토 상태와 메모를 확인합니다.</li>
      <li>담당자는 필요한 Calendar 권한을 확인하고 실제 작업 뒤 완료를 기록합니다.</li>
    </ol></section>
    <p><Link href="/dashboard">초대받은 연구실의 요청 관리 화면 →</Link></p>
    <figure className="guide-request-example">
      <Image src="/images/request-review-demo.png" width={316} height={435} unoptimized
        alt="SEM-2의 기존 예약 시간과 희망 시간, 접수와 승인 이력, 담당자 메모가 표시된 연구실 운영 화면 예시" />
      <figcaption>초대된 연구실의 요청 관리 화면 · 가상 데이터</figcaption>
    </figure>
    <section><h2>Calendar의 권한 기준</h2><p>공유 캘린더에서 일정을 변경하려면 Google Calendar의 일정 수정 권한이 필요합니다. 학교나 직장 계정에서는 조직 관리자가 공유 설정을 제한할 수 있습니다.</p><a href={googleCalendarSource}>Google Calendar 공식 공유 권한 안내</a><p>출처 확인일 2026년 11월 24일</p></section>
    <p>처리 시간이나 업무 절감 효과의 공개 실측 자료는 현재 없습니다.</p>
    <div className="public-page-actions">
      <Link href="/#request-assistant" className="cta">무료 데모 체험</Link>
      <Link href="/#contact" className="secondary-button">파일럿 문의</Link>
    </div>
  </PublicPage>;
}
