import { test, expect } from '@playwright/test';

test.skip(
  !process.env.EDITORIAL_ISOLATED,
  'Run npm run test:editorial against a disposable database',
);
const headers = {
  'oai-authenticated-user-id': 'editorial-test',
  'oai-authenticated-user-email': 'editorial@example.test',
};

test('collector rescheduling reaches the public path under the original ID', async ({
  request,
}, info) => {
  test.skip(
    info.project.name !== 'desktop',
    'One collection per isolated source; cadence is enforced',
  );
  const response = await request.post('/api/collect?source=shotgun&force=1', {
    headers: { Authorization: 'Bearer isolated-collector-test' },
    data: {
      pages: 1,
      truncated: false,
      failedDetails: [],
      events: [
        {
          name: 'Rescheduled fixture',
          url: 'https://shotgun.live/fr/events/isolated-fixture',
          startDate: '2099-10-08',
          previousStartDate: '2099-10-01',
          eventStatus: 'https://schema.org/EventRescheduled',
          location: {
            name: 'Source venue',
            address: { addressLocality: 'Lyon' },
          },
        },
      ],
    },
  });
  expect(response.status()).toBe(200);
  const result = (await response.json()).results[0];
  expect(result.status).toBe('success');
  expect(result.reconciliation).toEqual({ reused: 1, issues: [] });
  const listing = await request.get('/api/events?source=shotgun');
  const events = (await listing.json()).events;
  expect(events).toHaveLength(1);
  expect(events[0].id).toBe('e'.repeat(24));
  expect(events[0].start).toBe('2099-10-08');
  expect((await request.get(`/api/events/${'e'.repeat(24)}`)).status()).toBe(
    200,
  );
  expect(
    await (await request.get(`/api/events/${'e'.repeat(24)}/calendar`)).text(),
  ).toContain('20991008');
});

test('create private draft, publish bilingual facts, reject stale edit and hide', async ({
  page,
  request,
}, info) => {
  await page.setExtraHTTPHeaders(headers);
  await page.goto('/editor');
  await page
    .getByText('New verified event — private draft', { exact: true })
    .click();
  const create = page.locator('form').filter({
    has: page.getByRole('button', { name: 'Create private draft' }),
  });
  await create
    .locator('[name=sourceUrl]')
    .fill(`https://example.org/${info.project.name}`);
  await create
    .locator('[name=title]')
    .fill(`Editorial QA ${info.project.name}`);
  await create.locator('[name=venue]').fill('Test campus');
  await create.locator('[name=start]').fill('2099-10-01');
  await create.locator('[name=categories][value=student]').check();
  await create
    .locator('[name=evidenceNote]')
    .fill('Isolated test fixture; never a real public event.');
  await create.locator('[name=textFr]').fill('Présentation française de test.');
  await create.locator('[name=textEn]').fill('English test introduction.');
  const creation = page.waitForRequest(
    (req) =>
      req.url().endsWith('/api/editor/events') && req.method() === 'POST',
  );
  await create.getByRole('button', { name: 'Create private draft' }).click();
  const creationPayload = (await creation).postDataJSON();
  await expect(page).toHaveURL(/\/editor\?event=[a-f0-9]{24}$/);
  const id = new URL(page.url()).searchParams.get('event')!;
  const duplicate = await request.post('/api/editor/events', {
    headers: { ...headers, Origin: new URL(page.url()).origin },
    data: creationPayload,
  });
  expect(duplicate.status()).toBe(409);
  const form = page.locator('form').filter({
    has: page.getByRole('button', { name: 'Save correction', exact: true }),
  });
  await expect(form.getByText('Private event', { exact: true })).toBeVisible();
  for (const path of [
    `/api/events/${id}`,
    `/api/events/${id}/calendar`,
    `/fr/events/${id}`,
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  await form.locator('[name=publication]').selectOption('published');
  const sent = page.waitForRequest(
    (req) =>
      req.url().endsWith('/api/editor/events') && req.method() === 'POST',
  );
  await form
    .getByRole('button', { name: 'Save correction', exact: true })
    .click();
  const payload = (await sent).postDataJSON();
  await expect(form.locator('output')).toHaveText(
    'Saved. Reload to edit again.',
  );
  const stale = await request.post('/api/editor/events', {
    headers: { ...headers, Origin: new URL(page.url()).origin },
    data: payload,
  });
  expect(stale.status()).toBe(409);
  const publicEvent = await request.get(`/api/events/${id}`);
  expect(publicEvent.status()).toBe(200);
  expect((await publicEvent.json()).event.priceCents).toBeNull();
  for (const [locale, ownText, otherText] of [
    ['fr', 'Présentation française de test.', 'English test introduction.'],
    ['en', 'English test introduction.', 'Présentation française de test.'],
  ]) {
    await page.goto(`/${locale}/events/${id}`);
    await expect(page.getByText(ownText, { exact: true })).toBeVisible();
    await expect(page.getByText(otherText, { exact: true })).toHaveCount(0);
  }
  expect((await request.get(`/api/events/${id}/calendar`)).status()).toBe(200);
  await page.goto(`/editor?event=${id}`);
  await form.locator('[name=publication]').selectOption('hidden');
  await form
    .getByRole('button', { name: 'Save correction', exact: true })
    .click();
  await expect(form.locator('output')).toHaveText(
    'Saved. Reload to edit again.',
  );
  expect((await request.get(`/api/events/${id}`)).status()).toBe(404);
  expect((await request.get(`/api/events/${id}/calendar`)).status()).toBe(404);
  await page.reload();
  await expect(
    page.locator('details > summary').filter({ hasText: id }),
  ).toHaveCount(3);
});

test('compare and restore source facts while preserving private visibility', async ({
  page,
  request,
}, info) => {
  await page.setExtraHTTPHeaders(headers);
  const id = 'f'.repeat(24);
  await page.goto(`/editor?event=${id}`);
  const form = page.locator('form').filter({
    has: page.getByRole('button', { name: 'Save correction', exact: true }),
  });
  await form.locator('[name=title]').fill('Corrected fixture');
  await form.locator('[name=price]').fill('0');
  await form
    .locator('[name=evidenceNote]')
    .fill('Confirmed free in this isolated test.');
  await form.locator('[name=textFr]').fill('Texte de test à restaurer.');
  await form.locator('[name=publication]').selectOption('draft');
  await form
    .getByRole('button', { name: 'Save correction', exact: true })
    .click();
  await expect(form.locator('output')).toHaveText(
    'Saved. Reload to edit again.',
  );
  await page.reload();
  await form.locator('.source-comparison summary').click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy();
  await form
    .locator('.source-comparison')
    .screenshot({ path: info.outputPath('source-comparison.png') });
  const price = form
    .locator('.source-comparison tr')
    .filter({ has: page.getByRole('rowheader', { name: 'Price' }) });
  await expect(price).toContainText('0.00 EUR');
  await expect(price).toContainText('Unknown');
  await expect(form.locator('.source-difference').first()).toBeVisible();
  await form
    .getByRole('button', { name: 'Use latest source facts', exact: true })
    .click();
  await expect(form.locator('output')).toHaveText(
    'Saved. Reload to edit again.',
  );
  await page.reload();
  await expect(form.locator('[name=title]')).toHaveValue('Source fixture');
  await expect(form.locator('[name=price]')).toHaveValue('');
  await expect(form.locator('[name=textFr]')).toHaveValue('');
  await expect(form.locator('[name=publication]')).toHaveValue('draft');
  expect((await request.get(`/api/events/${id}`)).status()).toBe(404);
});

test('anonymous and cross-origin writes are rejected', async ({
  request,
  baseURL,
}) => {
  expect(
    (
      await request.post('/api/editor/events', { data: { action: 'create' } })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post('/api/editor/events', {
        headers: { ...headers, Origin: 'https://other.example' },
        data: { action: 'create' },
      })
    ).status(),
  ).toBe(403);
  const invalid = await request.post('/api/editor/events', {
    headers: { ...headers, Origin: baseURL! },
    data: { action: 'create' },
  });
  expect(invalid.status(), await invalid.text()).toBe(400);
});

test('duplicate review protects access and compares source facts without changing publication', async ({
  page,
  request,
}, info) => {
  const anonymous = await request.get('/editor/duplicates');
  const body = await anonymous.text();
  expect(body).toContain('Access is limited to configured editors.');
  expect(body).not.toContain('Duplicate QA');
  await page.setExtraHTTPHeaders(headers);
  await page.goto('/editor');
  await page
    .getByRole('link', { name: 'Possible duplicates across sources' })
    .click();
  const group = page.locator('.duplicate-group').filter({
    has: page.getByRole('heading', {
      name: 'Duplicate QA · 2099-10-01',
      exact: true,
    }),
  });
  await expect(group.locator('article')).toHaveCount(2);
  await expect(group).toContainText('0.00 EUR');
  await expect(group).toContainText('Unknown');
  await expect(
    group.getByText('At least one source does not confirm a time'),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy();
  await group.screenshot({ path: info.outputPath('duplicate-review.png') });
  const link = group.getByRole('link', { name: 'Review this record' }).first();
  const target = await link.getAttribute('href');
  await link.click();
  await expect(page).toHaveURL(new RegExp(target!.replace('?', '\\?') + '$'));
  for (const id of ['c', 'd'])
    expect((await request.get(`/api/events/${id.repeat(24)}`)).status()).toBe(
      200,
    );
});
