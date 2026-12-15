import Link from 'next/link';
import { PublicPage } from '@/components/PublicPage';
import { publicPageMetadata } from '@/lib/seo';
import { pilotOffer, pilotScope } from '@/lib/public-content';

export const metadata = publicPageMetadata('/pricing', '파일럿 요금 | LabSync', `무료 데모와 파일럿 요금을 확인하세요. ${pilotOffer}. ${pilotScope}`);

export default function Pricing() {
  return <PublicPage title="LabSync 이용 범위와 파일럿 요금">
    <section><h2>무료 데모 · 0원</h2><p>가상 장비와 예약으로 요청 요약부터 승인 예시까지 체험합니다.</p><Link href="/#request-assistant">무료 데모 체험</Link></section>
    <section><h2>{pilotOffer}</h2><p>{pilotScope} 요청 접수·검토·이력을 관리하며 실제 일정 변경은 권한이 있는 담당자가 반영합니다. 자동 갱신은 없습니다.</p></section>
    <section><h2>맞춤 운영 지원 · 상담</h2><p>연구실의 캘린더 수와 운영 범위에 맞춰 지원 조건을 협의합니다.</p></section>
    <p>파일럿 가격은 제안 단계입니다. 계약, 세금 및 결제 조건은 상담 후 확정합니다.</p>
    <Link className="cta" href="/#contact">파일럿 문의</Link>
  </PublicPage>;
}
