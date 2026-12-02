// The Direct channel end to end: a guest asks on a phone, Staff accept on a laptop, the calendars follow.
import { createServer, type Server } from 'node:http';
import { expect, test } from '@playwright/test';
import { clearMail, dayButton, db, isoIn, mailTo, tinyPng } from './helpers';

const PLACE = 'coastal-coast';
const GUEST = 'maria.santos@guest.test';
const STAFF = 'staff@amihan.test';
const SHOTS = 'shots/direct-channel';
const checkIn = isoIn(10);
const checkOut = isoIn(13);
const airbnbIn = isoIn(20);
const airbnbOut = isoIn(23);

let feed: Server;

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  const sb = db();
  await sb.from('stays').delete().eq('destination', PLACE);
  await sb.from('blocks').delete().eq('destination', PLACE);
  await sb.from('request_attempts').delete().neq('ip_hash', '');
  await sb.from('destination_settings').update({ airbnb_ical_url: null, booking_com_ical_url: null, last_sync_error: null }).neq('destination', '');
  await clearMail();
  // a stand-in for Airbnb's calendar export
  const compact = (s: string) => s.replaceAll('-', '');
  feed = createServer((_, res) => {
    res.writeHead(200, { 'content-type': 'text/calendar' });
    res.end(['BEGIN:VCALENDAR', 'PRODID:-//Airbnb Inc//Hosting Calendar 0.8.8//EN', 'BEGIN:VEVENT',
      `DTSTART;VALUE=DATE:${compact(airbnbIn)}`, `DTEND;VALUE=DATE:${compact(airbnbOut)}`, 'UID:e2e-airbnb-1@airbnb.com',
      'SUMMARY:Reserved', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'));
  }).listen(4599);
});

test.afterAll(() => feed?.close());

test('a guest sends a Booking request from a phone', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(`/book/${PLACE}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Request to book Coastal Coast Residence/);
  await page.screenshot({ path: `${SHOTS}/phone-1-request-page.png` });

  await (await dayButton(page, checkIn)).click();
  await expect(page.getByText(/Now choose your check-out date/)).toBeVisible();
  await (await dayButton(page, checkOut)).click();
  await expect(page.locator('.book__hint')).toContainText('3 nights');
  await expect(page.locator('.book__bar')).toContainText('₱15,600');

  await page.getByLabel('Full name, as on your ID').fill('Maria Santos');
  await page.getByLabel('Email').fill(GUEST);
  await page.getByLabel('Mobile number').fill('+63 917 555 0101');
  await page.getByLabel(/Arrival time/).selectOption('16:00 to 18:00');
  await page.locator('#f-id').setInputFiles({ name: 'id.png', mimeType: 'image/png', buffer: tinyPng });
  await expect(page.locator('.book__file')).toBeVisible();
  await page.getByRole('checkbox').check();
  await page.screenshot({ path: `${SHOTS}/phone-2-filled.png`, fullPage: true });

  await page.locator('.book__bar').getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByRole('heading', { name: 'We have your request' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/phone-3-sent.png` });

  const mail = await mailTo(GUEST, 'We have your request');
  expect(mail.Text).toContain('Coastal Coast Residence');
  expect(mail.Text).toContain('Estimated total: ₱15,600');
  await mailTo(STAFF, 'New request');

  // the held nights are no longer offered to the next guest
  await page.goto(`/book/${PLACE}`);
  await expect(await dayButton(page, isoIn(11))).toBeDisabled();
  await ctx.close();
});

test('the form asks for an ID before it sends', async ({ page }) => {
  await page.goto(`/book/${PLACE}`);
  // the form refuses to send without an ID, before the server is asked
  await (await dayButton(page, isoIn(30))).click();
  await (await dayButton(page, isoIn(31))).click();
  await page.getByLabel('Full name, as on your ID').fill('No Id');
  await page.getByLabel('Email').fill('noid@guest.test');
  await page.getByLabel('Mobile number').fill('+63 917 555 0102');
  await page.getByRole('checkbox').check();
  await page.locator('.book__aside').getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('#e-id')).toHaveText('Add a photo or PDF of a government ID.');
});

test('Staff sign in by email link, accept, and mark paid', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/sign-in/);
  await page.getByLabel('Email').fill(STAFF);
  await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
  await expect(page.getByRole('status')).toContainText('sign-in link is on its way');
  const mail = await mailTo(STAFF, '');
  const link = /(http[^\s)"]+verify[^\s)"]+)/.exec(mail.Text)?.[1];
  expect(link, 'magic link in the email').toBeTruthy();
  await page.goto(link!.replaceAll('&amp;', '&'));
  await expect(page).toHaveURL(/\/dashboard$/);

  const card = page.locator('.stay', { hasText: 'Maria Santos' });
  await expect(card).toContainText('Expires in');
  await expect(card.getByRole('link', { name: 'View ID' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/desktop-1-requests.png`, fullPage: true });

  await card.getByRole('button', { name: 'Accept' }).click();
  const sheet = page.getByRole('dialog', { name: 'Accept Maria Santos' });
  await expect(sheet.getByLabel('Payment message')).toHaveValue(/GCash/);
  await page.screenshot({ path: `${SHOTS}/desktop-2-accept.png` });
  await sheet.getByRole('button', { name: 'Accept and send' }).click();
  await expect(page.getByText(/Accepted\. Maria Santos has the payment details/)).toBeVisible();
  const accepted = await mailTo(GUEST, 'Accepted');
  expect(accepted.Text).toContain('GCash');

  const owed = page.locator('section', { has: page.getByRole('heading', { name: /Awaiting payment/ }) }).locator('.stay', { hasText: 'Maria Santos' });
  await owed.getByRole('button', { name: 'Mark paid' }).click();
  await expect(page.locator('section', { has: page.getByRole('heading', { name: /Coming up/ }) })).toContainText('Maria Santos');

  // the ID opens for Staff through a signed link
  const id = await page.request.get(`/dashboard/id/${(await db().from('stays').select('id').eq('email', GUEST).single()).data!.id}`, { maxRedirects: 0 });
  expect(id.status()).toBe(307);
  expect(id.headers().location).toContain('/storage/v1/object/sign/proof-of-identity/');
});

test('the Amihan feed exports the stay, and an Airbnb feed blocks nights', async ({ page, request }) => {
  const sb = db();
  const { data } = await sb.from('destination_settings').select('export_token').eq('destination', PLACE).single();
  const ics = await (await request.get(`/api/ical/${PLACE}/${data!.export_token}.ics`)).text();
  expect(ics).toContain(`DTSTART;VALUE=DATE:${checkIn.replaceAll('-', '')}`);
  expect(ics).not.toContain('Maria');
  expect((await request.get(`/api/ical/${PLACE}/wrong-token.ics`)).status()).toBe(404);

  // jobs answer only to the cron secret
  expect((await request.post('/api/jobs/sync')).status()).toBe(404);
  await sb.from('destination_settings').update({ airbnb_ical_url: 'http://127.0.0.1:4599/feed.ics' }).eq('destination', PLACE);
  const sync = await request.post('/api/jobs/sync', { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(sync.status()).toBe(200);
  expect((await sync.json()).results).toContainEqual(expect.objectContaining({ destination: PLACE, source: 'airbnb', ok: true, events: 1 }));
  const house = await request.post('/api/jobs/housekeeping', { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(house.status()).toBe(200);

  await page.goto(`/book/${PLACE}`);
  await expect(await dayButton(page, airbnbIn)).toBeDisabled();
});

test('Staff see every channel on the calendar and block nights, on a phone', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(STAFF);
  await clearMail();
  await page.getByRole('button', { name: 'Email me a sign-in link' }).click();
  const mail = await mailTo(STAFF, '');
  await page.goto(/(http[^\s)"]+verify[^\s)"]+)/.exec(mail.Text)![1].replaceAll('&amp;', '&'));
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.screenshot({ path: `${SHOTS}/phone-4-dashboard.png` });

  await page.getByRole('navigation', { name: 'Dashboard' }).getByRole('link', { name: 'Calendar' }).click();
  await page.getByLabel('Place').selectOption(PLACE);
  await expect(page.locator('.cal__list')).toContainText('Maria Santos, paid');
  await expect(page.locator('.cal__list')).toContainText('Reserved');

  const first = isoIn(40), last = isoIn(41);
  await (await dayButton(page, first)).click();
  await (await dayButton(page, last)).click();
  await page.getByPlaceholder(/Reason/).fill('Owner visit');
  await page.screenshot({ path: `${SHOTS}/phone-5-calendar.png`, fullPage: true });
  await page.getByRole('button', { name: 'Block these nights' }).click();
  await expect(page.getByText(/^Blocked\./)).toBeVisible();
  await expect(page.locator('.cal__list')).toContainText('Owner visit');

  await page.getByRole('navigation', { name: 'Dashboard' }).getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Calendars' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/phone-6-settings.png` });
  await ctx.close();
});
