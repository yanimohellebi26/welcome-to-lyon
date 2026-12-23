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

// Access is refused before the body is read. workerd then closes the connection,
// and Wrangler's proxy can answer 503 to the next POST. Send no unread body.
const refusedSenders = [{}, { ...headers, Origin: 'https://other.example' }];

test('anonymous and cross-origin writes are rejected', async ({
  request,
  baseURL,
}) => {
  for (const path of ['/api/editor/events', '/api/editor/merges'])
    for (const sender of refusedSenders)
      expect(
        (await request.post(path, { headers: sender })).status(),
        path,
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

test('duplicate merge is persistent, redirects the old link, is audited and can be undone', async ({
  page,
  request,
  baseURL,
}, info) => {
  const kept = 'c'.repeat(24);
  const duplicate = 'd'.repeat(24);
  const listed = async (query = '') =>
    (
      await (await request.get(`/api/events?q=Duplicate+QA${query}`)).json()
    ).events.map((event: { id: string }) => event.id);
  const stale = await request.post('/api/editor/merges', {
    headers: { ...headers, Origin: baseURL! },
    data: {
      action: 'merge',
      canonicalId: kept,
      canonicalRevision: 0,
      duplicateId: duplicate,
      duplicateRevision: 99,
      note: 'Isolated fixture: same event.',
    },
  });
  expect(stale.status(), await stale.text()).toBe(409);
  expect(await listed()).toEqual([kept, duplicate]);

  await page.setExtraHTTPHeaders(headers);
  await page.goto('/editor/duplicates');
  const group = page
    .locator('.duplicate-group')
    .filter({ hasText: 'Duplicate QA' });
  await group.getByText('Merge two of these events').click();
  await group.getByLabel('Event to keep').selectOption(kept);
  await expect(group.getByLabel('Duplicate to merge into it')).toHaveValue(
    duplicate,
  );
  await group
    .getByLabel('How you checked it is the same event')
    .fill('Isolated fixture: same event.');
  await group.screenshot({ path: info.outputPath('merge-form.png') });
  await group.getByRole('button', { name: 'Merge these two events' }).click();
  await expect(group.locator('output')).toHaveText(
    'Merged. Reload to see the decision.',
  );

  expect(await listed()).toEqual([kept]);
  expect(await listed('&source=ninkasi')).toEqual([kept]);
  const redirect = await request.get(`/fr/events/${duplicate}?q=qa`, {
    maxRedirects: 0,
  });
  expect(redirect.status()).toBe(307);
  expect(redirect.headers().location).toContain(`/fr/events/${kept}?q=qa`);
  await page.goto(`/en/events/${duplicate}`);
  await expect(page).toHaveURL(new RegExp(`/en/events/${kept}$`));
  // Saved lists ask the API with the old ID and get the kept facts.
  const saved = (await (await request.get(`/api/events/${duplicate}`)).json())
    .event;
  expect([saved.id, saved.sourceId]).toEqual([duplicate, 'rayonne']);
  expect(
    (await request.get(`/api/events/${duplicate}/calendar`)).status(),
  ).toBe(200);

  await page.goto('/editor/duplicates');
  await expect(group).toHaveCount(0);
  const decision = page
    .locator('.merge-decision')
    .filter({ hasText: 'Duplicate QA' });
  await expect(decision).toContainText('Isolated fixture: same event.');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy();
  await decision.screenshot({ path: info.outputPath('merge-decision.png') });
  await decision.getByRole('button', { name: 'Undo merge' }).click();
  await expect(decision.locator('output')).toHaveText(
    'Merge undone. Reload to compare the events again.',
  );

  expect(await listed()).toEqual([kept, duplicate]);
  const restored = await request.get(`/fr/events/${duplicate}`, {
    maxRedirects: 0,
  });
  expect(restored.status()).toBe(200);
  await page.reload();
  await expect(group).toHaveCount(1);
  await expect(decision).toHaveCount(0);
  await page.goto('/editor');
  const history = page
    .locator('details')
    .filter({ hasText: duplicate })
    .filter({ hasText: 'mergedInto' });
  expect(await history.count()).toBeGreaterThanOrEqual(2);
});
