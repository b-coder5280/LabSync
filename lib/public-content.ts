import { siteConfig } from './site-config';

export const definition = 'LabSync는 대학·연구기관 연구실의 공용장비 예약 변경과 승인 이력을 관리하는 서비스입니다.';
export const scope = '기존 Google Calendar를 유지하면서 예약 변경·취소, 권한, 운영 오류 요청을 접수하고 처리 상태를 기록합니다.';
export const guideQuestion = '연구실에서 Google Calendar를 유지하면서 SEM 예약 시간을 어떻게 바꾸나요?';
export const guideAnswer = '기존 예약은 Google Calendar에 두고, LabSync에 SEM 장비 이름과 기존 예약 시간, 희망 시간, 변경 사유를 적어 요청합니다. 담당자가 요청을 확인해 승인·반려 상태와 메모를 남깁니다. 승인된 변경은 일정 수정 권한이 있는 담당자가 Google Calendar에 직접 반영합니다.';
export const googleCalendarSource = 'https://support.google.com/calendar/answer/15716974';
export const pilotOffer = `${siteConfig.pilotObservationPeriod} · 연구실당 ${siteConfig.pilotPrice} 제안`;
export const pilotScope = `최대 ${siteConfig.pilotCalendarLimit}개 공용장비 Google Calendar와 초기 온보딩을 포함합니다.`;

export const faqs = [
  ['LabSync는 누구를 위한 무엇인가요?', `${definition} ${scope} PI와 연구실 책임자는 도입을 결정하고, 랩 매니저·장비 담당자는 연구원의 요청을 검토합니다.`, 'what-is-labsync'],
  ['이미 장비 예약을 Google Calendar로 관리 중인데, LabSync로 어떤 문제를 해결할 수 있나요?', '메일·메신저로 흩어지는 변경·취소, 권한, 운영 오류 요청을 한곳에 모읍니다. 연구원은 담당자의 처리 상태와 메모를 확인하고, 장비 담당자는 검토 결과를 기록합니다.', 'equipment-operations'],
  [guideQuestion, guideAnswer, 'sem-reservation'],
  ['누가 파일럿을 문의하면 되나요?', '공용장비 Calendar를 운영하는 PI, 연구실 책임자 또는 운영 담당자가 현재 운영 부담과 필요한 지원 범위를 상담할 수 있습니다.', 'pilot-audience'],
  ['파일럿 기간과 가격은 어떻게 되나요?', `${pilotOffer}입니다. ${pilotScope} 자동 갱신은 없으며 계약 조건은 상담에서 확인합니다.`, 'pilot-price'],
  ['LabSync가 Google Calendar를 조회하거나 일정을 자동으로 수정하나요?', '무료 데모는 가상 데이터로 작동합니다. 파일럿에서 담당자는 LabSync에 요청과 승인·반려 이력을 기록합니다. Google Calendar 일정은 수정 권한이 있는 담당자가 직접 확인하고 반영합니다.', 'calendar-access'],
  ['로그인하면 바로 연구실 데이터를 볼 수 있나요?', '연구실 요청 기능이 연결된 환경에서도 연구실 담당자의 초대가 필요합니다. 처음 초대를 사용할 때는 이메일이 확인된 계정으로 로그인하세요. 신청자는 자신의 요청을 보고, 관리자는 담당 연구실의 요청을 검토합니다.', 'lab-access'],
  ['파일럿 문의는 어떻게 전달되나요?', '웹 접수가 활성화된 환경에서는 동의 후 접수번호가 표시됩니다. 웹 접수가 준비 중인 경우에는 작성 내용을 메일 앱으로 옮겨 직접 보내면 됩니다.', 'pilot-contact'],
] as const;

export const faqSchema = () => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map(([question, answer]) => ({
    '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
});
