import { test, expect } from '@playwright/test';

test('guided inquiry validates, preserves values on failure, and blocks duplicate clicks', async ({ page }) => {
  test.skip(process.env.INQUIRY_EMULATOR_READY !== '1', 'Requires approved local emulator preview; never live collection.');
  await page.goto('/#contact');
  const form = page.locator('.intake');
  await form.getByRole('button', { name: '다음' }).click();
  await expect(form.getByRole('heading')).toHaveText('어떤 운영 부담이 있나요?');
  await form.getByLabel('운영상 어려움 또는 문의').fill('Synthetic inquiry used only for validation testing.');
  await form.getByRole('button', { name: '다음' }).click();
  await form.getByLabel('이메일').fill('invalid');
  await form.getByRole('button', { name: '다음' }).click();
  await expect(form.getByRole('heading')).toHaveText('답변받을 연락처를 알려주세요.');
  await form.getByLabel('이메일').fill('retry@example.invalid');
  await form.getByRole('button', { name: '다음' }).click();
  await form.getByRole('checkbox').check();
  let requests = 0;
  let release: (() => void) | undefined;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/inquiries', async route => { requests++; await pending; await route.fulfill({ status:503, contentType:'application/json', body:JSON.stringify({error:'inquiry/storage-unavailable'}) }); });
  await form.getByRole('button', { name: '테스트 문의 저장' }).click();
  await expect(form.getByRole('button', { name: '저장 확인 중…' })).toBeDisabled();
  release!();
  await expect(form.getByRole('alert')).toContainText('저장하지 못했습니다');
  expect(requests).toBe(1);
  await expect(form).toContainText('retry@example.invalid');
  await expect(form.getByRole('status')).toHaveCount(0);
});

test('disabled intake previews the same message passed to the mail app', async ({ page, context }) => {
  await page.route('**/api/inquiries/status', route => route.fulfill({ json: { enabled:false } }));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('link', { name: '파일럿 문의', exact: true }).first().click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('.contact-email').getByRole('link', { name: 'dongbeen@gm.gist.ac.kr' }))
    .toHaveAttribute('href', 'mailto:dongbeen@gm.gist.ac.kr');
  await page.getByRole('button', { name: '이메일 주소 복사' }).click();
  await expect(page.getByText('이메일 주소를 복사했습니다.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('dongbeen@gm.gist.ac.kr');
  const form=page.locator('.intake');
  await expect(form).toContainText('이메일 초안을 작성할 수 있습니다.');
  await form.getByLabel('운영상 어려움 또는 문의').fill('Synthetic inquiry for email handoff.');
  await form.getByRole('button', { name:'다음' }).click();
  await form.getByLabel('이메일').fill('fallback@example.invalid');
  await expect(form.getByLabel('어디서 알고 오셨나요?')).toHaveValue('unspecified');
  await form.getByLabel('어디서 알고 오셨나요?').selectOption('search');
  await form.getByRole('button', { name:'다음' }).click();
  const link=form.getByRole('link',{name:'메일 앱에서 이어 보내기'});
  await expect(link).toHaveAttribute('href', /^mailto:dongbeen@gm\.gist\.ac\.kr\?/);
  const mail = new URL((await link.getAttribute('href'))!);
  const preview = await form.locator('.mail-preview dd').allTextContents();
  expect([mail.pathname, mail.searchParams.get('subject'), mail.searchParams.get('body')]).toEqual(preview);
  expect(preview[2]).toContain('유입 경로: 검색');
  expect(preview[2]).toContain('Synthetic inquiry for email handoff.');
  await expect(form.getByRole('status')).toHaveCount(0);
  await form.screenshot({path:'artifacts/presentation/email-preview.png'});
  const handoff = await link.evaluate(element => {
    return (element as HTMLAnchorElement).protocol;
  });
  expect(handoff).toBe('mailto:');
  await link.click();
  await expect(form.getByRole('status')).toHaveCount(0);
});
