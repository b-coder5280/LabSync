"use client";
import { useEffect, useRef, useState } from 'react';
import { inquirySources, parseInquiry, previewInquiry } from '@/lib/inquiry';
import { siteConfig } from '@/lib/site-config';

const emptyValues = { name: '', email: '', organization: '', calendarCount: '2–5', message: '', source: 'unspecified', consent: false, website: '' };
type Challenge = { enabled: boolean; testOnly?: boolean; fixtureOnly?: boolean; nonce?: string; retentionDays?: number };
async function getChallenge(): Promise<Challenge> {
  const response = await fetch('/api/inquiries/status', { cache: 'no-store' });
  return response.json();
}

export function PilotInquiry() {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(emptyValues);
  const [challenge, setChallenge] = useState<Challenge>({ enabled: false });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [receipt, setReceipt] = useState('');
  const id = useRef(''), locked = useRef(false), title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { getChallenge().then(next => {
    if (next.fixtureOnly) setValues({ ...previewInquiry, consent: false });
    setChallenge(next);
  }).catch(() => {}); }, []);
  function go(next: number) { setStep(next); setError(''); requestAnimationFrame(() => title.current?.focus({ preventScroll: true })); }
  function change(key: keyof typeof values, value: string | boolean) { setValues(v => ({ ...v, [key]: value })); id.current = ''; setError(''); }
  async function submit() {
    if (locked.current || !challenge.enabled) return;
    if (!parseInquiry(values)) { setError('이메일, 문의 내용(10자 이상), 동의를 확인해 주세요.'); return; }
    locked.current = true; setBusy(true); setError('');
    id.current ||= crypto.randomUUID();
    try {
      const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, id: id.current, nonce: challenge.nonce }) });
      const result = await response.json();
      if (response.status === 403 && result.error === 'inquiry/invalid-challenge') {
        setChallenge(await getChallenge());
        throw new Error('접수 확인 시간이 갱신되었습니다. 입력은 유지됩니다. 잠시 후 다시 저장해 주세요.');
      }
      if (!response.ok) throw new Error(result.error === 'inquiry/rate-limit' ? '짧은 시간에 여러 번 시도했습니다. 잠시 후 다시 시도해 주세요.' : '저장하지 못했습니다. 입력은 유지됩니다. 잠시 후 다시 시도해 주세요.');
      if (result.id !== id.current || result.testOnly !== challenge.testOnly) throw new Error('접수 결과를 확인하지 못했습니다.');
      setReceipt(result.id); setValues(challenge.fixtureOnly ? { ...previewInquiry, consent: false } : emptyValues);
    } catch (e) { setError(e instanceof Error ? e.message : '저장하지 못했습니다.'); }
    finally { locked.current = false; setBusy(false); }
  }
  const subject = "LabSync 파일럿 문의";
  const source = inquirySources[values.source as keyof typeof inquirySources];
  const body = `이름: ${values.name || '(미입력)'}\n이메일: ${values.email}\n소속: ${values.organization || '(미입력)'}\nCalendar: ${values.calendarCount}\n유입 경로: ${source}\n\n${values.message}`;
  const mail = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return <div className="intake" data-clarity-mask="true">
    <div className="intake-top"><span>파일럿 상담</span><span>{challenge.enabled ? challenge.testOnly ? '테스트 접수' : '웹 접수' : '문의 작성 도우미'}</span></div>
    {receipt ? <div className="intake-result" role="status"><span className="result-symbol">✓</span><h3>{challenge.testOnly ? "테스트 문의를 저장했습니다." : "파일럿 문의를 접수했습니다."}</h3><p>{challenge.testOnly ? "가상 정보가 테스트 데이터베이스에 저장되었습니다." : "운영자가 접수 내용을 확인하고 기입한 이메일로 답변합니다."}</p><code>{receipt}</code><button className="secondary-button" onClick={() => { setReceipt(''); id.current = ''; go(1); }}>새 문의 작성</button></div> : <>
      <ol className="intake-progress" aria-label="문의 작성 단계">{['연구실 상황', '연락처', '확인'].map((label, i) => <li key={label} aria-current={step === i + 1 ? 'step' : undefined}><span>{i + 1}</span>{label}</li>)}</ol>
      <form onSubmit={e => { e.preventDefault(); if (step < 3) go(step + 1); else void submit(); }}>
        <h3 ref={title} tabIndex={-1}>{step === 1 ? '어떤 운영 부담이 있나요?' : step === 2 ? '답변받을 연락처를 알려주세요.' : '전달할 내용을 확인해 주세요.'}</h3>
        <p className="intake-caption">{challenge.enabled ? challenge.testOnly ? challenge.fixtureOnly ? 'Preview에 미리 채워진 샘플 정보로 접수를 확인할 수 있습니다.' : '테스트 환경입니다. 가상의 정보만 입력해 주세요.' : '확인 후 웹에서 접수할 수 있습니다.' : '이 양식으로 이메일 초안을 작성할 수 있습니다. 내용을 확인한 뒤 메일 앱에서 직접 보내 주세요.'}</p>
        {step === 1 && <><label>운영 중인 Calendar 수<select disabled={challenge.fixtureOnly} value={values.calendarCount} onChange={e => change('calendarCount', e.target.value)}>{['1', '2–5', '6+', '미정'].map(v => <option key={v}>{v}</option>)}</select></label><label>운영상 어려움 또는 문의 <span>필수</span><textarea readOnly={challenge.fixtureOnly} required minLength={10} maxLength={2000} rows={4} placeholder="예: 장비 예약 변경을 담당자에게 개별 연락하고 있어 요청이 자주 누락됩니다." value={values.message} onChange={e => change('message', e.target.value)} /></label><small>{values.message.length} / 2,000 · 민감한 연구 정보는 입력하지 마세요.</small></>}
        {step === 2 && <><label>어디서 알고 오셨나요? <span>선택</span><select disabled={challenge.fixtureOnly} value={values.source} onChange={e => change('source', e.target.value)}>{Object.entries(inquirySources).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label>이메일 <span>필수</span><input readOnly={challenge.fixtureOnly} type="email" required maxLength={254} autoComplete="email" value={values.email} onChange={e => change('email', e.target.value)} /></label><div className="intake-pair"><label>이름 <span>선택</span><input readOnly={challenge.fixtureOnly} maxLength={80} autoComplete="name" value={values.name} onChange={e => change('name', e.target.value)} /></label><label>연구실 / 기관 <span>선택</span><input readOnly={challenge.fixtureOnly} maxLength={120} autoComplete="organization" value={values.organization} onChange={e => change('organization', e.target.value)} /></label></div></>}
        {step === 3 && <>{challenge.enabled ? <dl className="intake-summary"><div><dt>연락처</dt><dd>{values.email}</dd></div><div><dt>Calendar</dt><dd>{values.calendarCount}개</dd></div><div><dt>문의</dt><dd>{values.message}</dd></div></dl> : <dl className="intake-summary mail-preview"><div><dt>받는 사람</dt><dd>{siteConfig.contactEmail}</dd></div><div><dt>제목</dt><dd>{subject}</dd></div><div><dt>본문</dt><dd>{body}</dd></div></dl>}<p className="intake-privacy">{challenge.enabled ? challenge.testOnly ? '샘플 정보는 테스트 데이터베이스에 저장됩니다.' : `파일럿 상담과 회신에 이메일·문의·Calendar 수와 선택한 이름·소속·유입 경로를 사용합니다. 접수 기록의 보유기간은 ${challenge.retentionDays}일입니다. 동의를 거부하면 웹으로 접수되지 않습니다.` : '메일 앱에서 보내기를 눌러야 문의가 전달됩니다.'}</p>{challenge.enabled && <label className="intake-consent"><input type="checkbox" required checked={values.consent} onChange={e => change('consent', e.target.checked)} />{challenge.testOnly ? "위 테스트용 정보 처리에 동의합니다." : "상담 목적의 개인정보 수집·이용에 동의합니다."}</label>}</>}
        <label className="intake-trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={values.website} onChange={e => change('website', e.target.value)} /></label>
        {error && <p role="alert" className="intake-error">{error}</p>}
        <div className="intake-actions">{step > 1 && <button type="button" className="text-button" disabled={busy} onClick={() => go(step - 1)}>← 이전</button>}{step < 3 ? <button className="cta" type="submit">다음 <span>→</span></button> : challenge.enabled ? <button className="cta" disabled={busy} type="submit">{busy ? '저장 확인 중…' : challenge.testOnly ? '테스트 문의 저장' : '문의 접수'}</button> : <a className="cta" href={mail}>메일 앱에서 이어 보내기 <span>↗</span></a>}</div>
      </form></>}
  </div>;
}
