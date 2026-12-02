import test from 'node:test';
import assert from 'node:assert/strict';
import { createVisitHandler } from '../server/visit.js';

async function call(handler, headers = {}) {
  const res = { setHeader() {}, writeHead(status) { this.status = status; }, end(text) { this.data = JSON.parse(text); } };
  await handler({
    body: { path: '/recruiter', stayedMs: 10_000 },
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': 'test-browser', ...headers },
    socket: { remoteAddress: '203.0.113.10' },
  }, res);
  return res;
}

test('does not email when SEND_EMAIL is off', async () => {
  let called = false;
  const visit = createVisitHandler({}, async () => { throw new Error('should not look up location'); }, async () => { called = true; });
  const res = await call(visit);
  assert.equal(res.status, 200);
  assert.equal(called, false);
});

test('does not email a visit shorter than 10 seconds', async () => {
  let called = false;
  const visit = createVisitHandler({ SEND_EMAIL: 'true' }, async () => { throw new Error('should not look up location'); }, async () => { called = true; });
  const res = { setHeader() {}, writeHead(status) { this.status = status; }, end(text) { this.data = JSON.parse(text); } };
  await visit({
    body: { path: '/', stayedMs: 9999 },
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    socket: { remoteAddress: '203.0.113.10' },
  }, res);
  assert.equal(res.status, 200);
  assert.equal(called, false);
});

test('emails the owner with IP and location when SEND_EMAIL is on, once per window', async () => {
  const notices = [];
  const visit = createVisitHandler({ SEND_EMAIL: 'true', NOTIFY_EMAIL: 'razaashhar2002@gmail.com', VERCEL: '1' }, async () => Response.json({
    success: true, city: 'Lucknow', region: 'Uttar Pradesh', country: 'India',
  }), async (_env, mail) => { notices.push(mail); });
  const headers = { 'x-vercel-forwarded-for': '203.0.113.10' };
  assert.equal((await call(visit, headers)).status, 200);
  assert.equal((await call(visit, headers)).status, 200);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].to, 'razaashhar2002@gmail.com');
  assert.equal(notices[0].from, 'ashhar.coder@gmail.com');
  assert.equal(notices[0].subject, 'Someone opened your portfolio');
  assert.match(notices[0].text, /203\.0\.113\.10/);
  assert.match(notices[0].text, /Lucknow, Uttar Pradesh, India/);
  assert.match(notices[0].text, /\/recruiter/);
});
