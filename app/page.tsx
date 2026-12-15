import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactCTA, ContactEmail } from '@/components/ContactCTA';
import { RequestAssistant } from '@/components/RequestAssistant';
import { PilotInquiry } from '@/components/PilotInquiry';
import { SemChangeExample } from '@/components/SemChangeExample';
import Link from 'next/link';
import { faqs, faqSchema, googleCalendarSource, pilotOffer, pilotScope } from '@/lib/public-content';
import { canonicalOrigin, structuredData } from '@/lib/seo';
import { siteConfig as s } from '@/lib/site-config';
import { workspaceHref } from '@/lib/workspace-access';

export default function Home() {
  return <><a className="skip-link" href="#main">본문으로 바로가기</a><SiteHeader /><main id="main">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': canonicalOrigin() + '/#organization', name: 'LabSync', url: canonicalOrigin(), email: s.contactEmail, founder: { '@type': 'Person', name: '이동빈' } },
      { '@type': 'Service', name: '공용장비 Google Calendar 운영 지원', provider: { '@id': canonicalOrigin() + '/#organization' }, description: s.description },
      faqSchema(),
    ] }) }} />
    <section className="hero release-hero presentation-hero" aria-labelledby="hero-title">
      <div className="container hero-layout">
        <div className="hero-copy">
          <p className="hero-audience">대학·연구기관의 연구실 책임자와 장비 담당자를 위한 LabSync</p>
          <h1 id="hero-title">연구실 공용장비 예약 변경,<br /> <em>요청부터 승인까지 한곳에서.</em></h1>
          <p className="release-description">기존 Google Calendar를 그대로 쓰고, 예약 변경·취소와 권한 요청의 처리 상태는 LabSync에서 확인하세요.</p>
          <div className="hero-buttons">
            <a className="cta" href="#request-assistant">무료 데모 체험 <span aria-hidden="true">↓</span></a>
            <ContactCTA className="secondary-button" />
          </div>
          <p className="offer-note">샘플 데이터 · 로그인 없이 체험</p>
          <Link className="hero-workspace-link" href={workspaceHref('/dashboard')} prefetch={false}>
            연구실 요청 관리 <span aria-hidden="true">→</span>
          </Link>
        </div>
        <SemChangeExample />
      </div>
    </section>
    <section id="how-it-works" className="section release-demo" aria-labelledby="how-title">
      <div className="container demo-layout" id="request-assistant" tabIndex={-1}>
        <div className="demo-explainer">
          <h2 id="how-title">현미경 예약 변경 체험</h2>
          <p>SEM-2 예시를 열어 변경 전후 시간과 담당자의 처리 이력을 확인하세요.</p>
        </div>
        <RequestAssistant />
      </div>
    </section>
    <section id="pilot" className="section release-pilot" aria-labelledby="pilot-title">
      <div className="container pilot-offer">
        <div className="pilot-summary">
          <h2 id="pilot-title">연구실 파일럿</h2>
          <p className="pilot-description">도입 범위와 조건은 상담으로 확인합니다.</p>
          <ContactCTA />
        </div>
        <div className="pilot-details">
          <h3>{pilotOffer}</h3>
          <p>{pilotScope} 운영 요청의 접수·검토·이력을 관리합니다.</p>
          <Link href="/pricing">파일럿 요금과 지원 범위 보기 →</Link>
        </div>
      </div>
    </section>
    <section id="faq" className="section faq-section" aria-labelledby="faq-title">
      <div className="container faq-grid">
        <div>
          <h2 id="faq-title">자주 묻는 질문</h2>
          <p><Link href="/guide">예약 변경 요청 가이드 →</Link></p>
          <p><a href={googleCalendarSource}>Google Calendar 공유 권한 공식 안내</a></p>
        </div>
        <div>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
    <section id="contact" className="section release-contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="container intake-layout">
        <div>
          <h2 id="contact-title">파일럿 문의</h2>
          <p>연구실의 예약 운영 상황을 알려주시면 지원 범위와 조건을 함께 확인합니다.</p>
          <ContactEmail />
        </div>
        <PilotInquiry />
      </div>
    </section>
  </main><SiteFooter /></>;
}
