export const semChange = {
  equipment: 'SEM-2',
  date: '2026-11-25',
  displayDate: '11월 25일',
  before: '15:00–16:00',
  after: '16:00–17:00',
  reason: '시료 준비가 늦어 예약을 한 시간 미루고 싶습니다.',
  memo: '장비 일정과 사용 권한을 확인했습니다. 일정 변경은 Calendar 수정 권한이 있는 담당자가 직접 반영합니다.',
  history: [
    { label: '접수', dateTime: '2026-11-24T14:10:00+09:00', time: '11월 24일 14:10' },
    { label: '승인 예시', dateTime: '2026-11-24T14:35:00+09:00', time: '11월 24일 14:35' },
  ],
};

export function SemChangeTimes() {
  return <dl className="review-sample-times">
    <div><dt>기존 예약</dt><dd>{semChange.before}</dd></div>
    <div><dt>변경 희망</dt><dd>{semChange.after}</dd></div>
  </dl>;
}

export function SemChangeHistory() {
  return <>
    <ol className="review-sample-timeline" aria-label="처리 이력">
      {semChange.history.map(({ label, dateTime, time }) => <li key={label}>
        <div><strong>{label}</strong><time dateTime={dateTime}>{time}</time></div>
      </li>)}
    </ol>
    <p className="review-sample-memo"><strong>담당자 메모</strong><br />{semChange.memo}</p>
  </>;
}

export function SemChangeExample() {
  return <article className="review-sample" id="approval-example" tabIndex={-1} aria-labelledby="review-sample-title">
    <header className="review-sample-header">
      <div>
        <p className="review-sample-label">샘플 요청</p>
        <h2 id="review-sample-title">{semChange.equipment} 현미경 예약 변경</h2>
      </div>
    </header>
    <p className="review-sample-date"><time dateTime={semChange.date}>{semChange.displayDate}</time> · 한국 시간</p>
    <SemChangeTimes />
    <SemChangeHistory />
  </article>;
}
