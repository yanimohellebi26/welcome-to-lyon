import { test, expect } from '@playwright/test';
for (const locale of ['fr', 'en']) {
  test(`${locale}: search → detail → save → official link → return`, async ({
    page,
    request,
  }) => {
    const response = await request.get('/api/events');
    expect(response.ok()).toBeTruthy();
    const { events } = await response.json();
    expect(
      events.length,
      'The catalogue must contain an upcoming event for this journey',
    ).toBeGreaterThan(0);
    // Any source will do: a given organiser may have nothing scheduled.
    const event = events[0];
    const sourceFilter = new RegExp(`source=${event.sourceId}(&|#|$)`);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/${locale}/events`);
    await page.locator('input[name=q]').fill(event.title);
    await page.locator('.extra-filters summary').click();
    await page.locator('select[name=source]').selectOption(event.sourceId);
    await page.locator('.guided-search button[type=submit]').click();
    await expect(page).toHaveURL(sourceFilter);
    const card = page.locator(`a.event-card[href*="${event.id}"]`);
    await expect(card).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBeTruthy();
    await card.click();
    await expect(page.locator('h1')).toHaveText(event.title);
    const save = page.locator('.save-button');
    await expect(save).toBeEnabled();
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    const official = page.locator('.detail-ticket a.button');
    await expect(official).toHaveAttribute('href', event.sourceUrl);
    // Observe the outbound action without purchasing or depending on a third party.
    await page.route(event.sourceUrl, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<h1>Official destination test boundary</h1>',
      }),
    );
    await official.click();
    await expect(page).toHaveURL(event.sourceUrl);
    await page.goBack();
    await expect(page.locator('.save-button')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.locator('.detail-back').click();
    await expect(page).toHaveURL(sourceFilter);
    await expect(page.locator('input[name=q]')).toHaveValue(event.title);
    await expect(card).toBeVisible();
    await page.goto(`/${locale}/saved`);
    await expect(page.locator(`a[href*="${event.id}"]`).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
  test(`${locale}: empty search, missing event, theme and layout`, async ({
    page,
  }, testInfo) => {
    await page.goto(`/${locale}/events?q=zzzz-no-match-qa-782671`);
    await expect(page.locator('.empty-agenda')).toBeVisible();
    await page.locator('.clear-filters').click();
    await expect(page.locator('.event-card').first()).toBeVisible();
    await expect(page.locator('.theme-control select')).toBeEnabled();
    await page.locator('.theme-control select').selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute(
      'data-appearance',
      'dark',
    );
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute(
      'data-appearance',
      'dark',
    );
    await page.locator('.theme-control select').selectOption('light');
    await page.goto(`/${locale}/nightlife`);
    await expect(page.locator('html')).toHaveAttribute(
      'data-appearance',
      'light',
    );
    for (const path of ['explore', 'student-life', 'design-system']) {
      await page.goto(`/${locale}/${path}`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        path,
      ).toBeTruthy();
    }
    if (testInfo.project.name.includes('reduced')) {
      expect(
        await page
          .locator('.page-intro')
          .evaluate((el) => getComputedStyle(el).animationName),
      ).toBe('none');
    }
    await page.screenshot({
      path: testInfo.outputPath(`${locale}-design.png`),
      fullPage: true,
    });
    const missing = await page.goto(
      `/${locale}/events/000000000000000000000000`,
    );
    expect(missing?.status()).toBe(404);
    await expect(page.locator('#state-title')).toBeVisible();
  });
}

test('keyboard focus, pagination and 200% CSS zoom reflow', async ({
  page,
}, testInfo) => {
  await page.goto('/fr/events?page=2');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.locator('.event-card').first().click();
  await page.locator('.detail-back').click();
  await expect(page).toHaveURL(/page=2/);
  if (testInfo.project.name === 'desktop') {
    await page.goto('/fr/design-system');
    await page.evaluate(() => {
      document.body.style.zoom = '2';
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBeTruthy();
    await page.screenshot({
      path: testInfo.outputPath('zoom-200.png'),
      fullPage: true,
    });
  }
});
