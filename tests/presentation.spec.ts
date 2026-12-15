import { expect, test, type Locator } from '@playwright/test';

async function expectBelowHeader(target: Locator) {
  await expect(target).toBeInViewport();
  await expect.poll(() => target.evaluate(element =>
    Math.round(element.getBoundingClientRect().top - document.querySelector('.header')!.getBoundingClientRect().bottom),
  )).toBeGreaterThanOrEqual(0);
}

for (const [width, height] of [[1440, 900], [1280, 720], [390, 844]]) {
  test(`fresh presentation from home to contact at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const start = Date.now();
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const demoLink = page.getByRole('link', { name: '무료 데모 체험', exact: true });
    await expect(demoLink).toBeInViewport();
    const home = Date.now() - start;
    const output = `artifacts/presentation/${width}x${height}`;
    await page.screenshot({ path: `${output}-home.png` });

    const requests: string[] = [];
    page.on('request', request => {
      const { hostname, pathname } = new URL(request.url());
      if (request.method() !== 'GET' ||
        /(?:firebase|firestore|googleapis|calendar\.google)/i.test(hostname) ||
        /^\/api\/(?:operations|inquiries(?!\/status))/.test(pathname)) {
        requests.push(`${request.method()} ${hostname}${pathname}`);
      }
    });
    const interactionStart = Date.now();
    await demoLink.click();
    await expect(page).toHaveURL(/#request-assistant$/);
    const demo = page.getByRole('region', { name: 'LabSync Request Assistant 예시' });
    const startButton = demo.getByRole('button', { name: 'SEM-2 예시 시작' });
    await expectBelowHeader(startButton);
    await startButton.click();
    const summary = demo.getByRole('heading', { name: 'SEM-2 예약 변경 요약' });
    await expect(summary).toBeFocused();
    await expect(demo).toContainText('15:00–16:00');
    await expect(demo).toContainText('16:00–17:00');
    await expect(demo).toContainText('예시 예약');
    await demo.getByRole('button', { name: '예시 요청 보내기' }).click();

    const approval = demo.getByRole('heading', { name: 'SEM-2 예약 변경 승인 예시' });
    await expect(approval).toBeFocused();
    await expectBelowHeader(approval);
    const approvedAt = Date.now() - interactionStart;
    await expect(demo.getByRole('list', { name: '처리 이력' }).getByRole('listitem')).toHaveText([
      /접수/, /승인 예시/,
    ]);
    await expect(demo.getByText('담당자 메모')).toBeInViewport();
    await expect(demo).toContainText('Calendar 수정 권한이 있는 담당자가 직접 반영합니다.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `${output}-approval.png` });
    await demo.getByRole('link', { name: '파일럿 문의', exact: true }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expectBelowHeader(page.getByRole('heading', { name: '파일럿 문의', exact: true }));
    await expect(page.getByRole('button', { name: '이메일 주소 복사' })).toBeInViewport();
    console.log(`${width}×${height} home=${home}ms approval=${approvedAt}ms contact=${Date.now() - interactionStart}ms`);
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('keyboard, reduced motion and replay from the approval example', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const demo = page.getByRole('region', { name: 'LabSync Request Assistant 예시' });
  const start = demo.getByRole('button', { name: 'SEM-2 예시 시작' });
  await page.getByRole('link', { name: '무료 데모 체험', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(start).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(demo.getByRole('button', { name: '예시 요청 보내기' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(demo.getByRole('link', { name: '파일럿 문의' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(demo.getByRole('button', { name: '처음부터' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(demo.getByRole('heading', { name: '무엇을 도와드릴까요?' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(start).toBeFocused();
  await start.press('Enter');
  await demo.getByRole('button', { name: '예시 요청 보내기' }).press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#contact')).toBeFocused();
  await page.goto('/#approval-example');
  await expectBelowHeader(page.getByRole('heading', { name: 'SEM-2 현미경 예약 변경' }));
  await expect(page.locator('#approval-example')).toContainText('승인 예시');
});
