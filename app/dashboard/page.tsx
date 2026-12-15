import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { LabWorkspace } from '@/components/LabWorkspace';
import { workspaceHref } from '@/lib/workspace-access';

export const metadata: Metadata = {
  title: '연구실 요청 관리 | LabSync',
  alternates: { canonical: '/dashboard' },
  robots: { index: false, follow: false },
};

export default function Dashboard() {
  const href = workspaceHref('/dashboard');
  return <><SiteHeader /><main id="main" className="container workspace">
    <h1>연구실 요청 관리</h1>
    <p>운영 요청을 접수하고 처리 상태를 확인하세요. 관리자가 상태를 저장해도 Google Calendar 일정은 그대로 유지됩니다.</p>
    {href === '/dashboard' ? <LabWorkspace /> : <div className="workspace-card">
      <p>기존 계정으로 로그인하려면 LabSync 운영 사이트로 이동하세요.</p>
      <a className="secondary-button" href={href}>운영 사이트에서 연구실 요청 관리</a>
    </div>}
    <Link href="/account-deletion">계정 및 데이터 삭제 신청</Link>
  </main><SiteFooter /></>;
}
