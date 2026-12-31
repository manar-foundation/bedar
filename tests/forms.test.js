import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import contact from '../api/contact.js';
import newsletter from '../api/newsletter.js';

/* The two form endpoints, with the network replaced. Nothing here can
   reach the real database: every `fetch` is answered below, and an
   unexpected URL fails the test. */

const realFetch = globalThis.fetch;
const realEnv = { ...process.env };
let calls;
let mailjet;

beforeEach(() => {
  calls = [];
  mailjet = () => new Response('{}', { status: 200 });
  process.env = {
    PATH: realEnv.PATH,
    SUPABASE_URL: 'https://db.test',
    SUPABASE_SERVICE_ROLE_KEY: 'test',
    SITE_URL: 'https://site.test',
    VERCEL_ENV: 'production',
  };
  globalThis.fetch = async (url, options) => {
    const { host } = new URL(url);
    calls.push({ host, body: JSON.parse(options?.body ?? 'null') });
    if (host === 'db.test') return new Response('[{"id":1}]', { status: 201 });
    if (host === 'api.mailjet.com') return mailjet();
    throw new Error(`unexpected request to ${host}`);
  };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  process.env = { ...realEnv };
});

const alertOn = () =>
  Object.assign(process.env, {
    MAILJET_API_KEY: 'k',
    MAILJET_SECRET_KEY: 's',
    NOTIFY_FROM: 'from@site.test',
    NOTIFY_TO: 'one@site.test, two@site.test',
  });

const message = {
  'Name-7': 'Visitor Name',
  'Email-7': 'visitor@mail.test',
  'Message-7': 'Private words',
};

async function post(handler, body) {
  const out = {};
  const res = {
    setHeader() {},
    status(code) {
      out.status = code;
      return res;
    },
    json(value) {
      out.body = value;
      return res;
    },
  };
  await handler({ method: 'POST', headers: {}, body }, res);
  return out;
}

const hosts = () => calls.map((call) => call.host);

test('a contact request is stored, and no email is sent by default', async () => {
  const res = await post(contact, message);
  assert.equal(res.status, 200);
  assert.deepEqual(hosts(), ['db.test']);
});

test('the alert links to the dashboard and carries no visitor data', async () => {
  alertOn();
  const res = await post(contact, message);
  assert.equal(res.status, 200);
  assert.deepEqual(hosts(), ['db.test', 'api.mailjet.com']);
  const mail = JSON.stringify(calls[1].body);
  assert.match(mail, /https:\/\/site\.test\/admin\/submissions/);
  assert.match(mail, /two@site\.test/);
  assert.doesNotMatch(mail, /Visitor Name|visitor@mail\.test|Private words/);
});

test('a failing alert does not fail the request', async () => {
  alertOn();
  mailjet = () => new Response('no', { status: 401 });
  assert.equal((await post(contact, message)).status, 200);
  mailjet = () => {
    throw new Error('offline');
  };
  assert.equal((await post(contact, message)).status, 200);
});

test('an incomplete request is refused before anything is written', async () => {
  assert.equal((await post(contact, { ...message, 'Email-7': 'nope' })).status, 422);
  assert.equal((await post(newsletter, { email: 'nope' })).status, 422);
  assert.deepEqual(calls, []);
});

test('previews store nothing and say so', async () => {
  alertOn();
  for (const env of ['preview', 'development']) {
    process.env.VERCEL_ENV = env;
    assert.equal((await post(contact, message)).status, 503);
    assert.equal((await post(newsletter, { email: 'a@b.test' })).status, 503);
  }
  assert.deepEqual(calls, []);
});

test('a missing VERCEL_ENV counts as the live site', async () => {
  delete process.env.VERCEL_ENV;
  assert.equal((await post(newsletter, { email: 'a@b.test' })).status, 200);
  assert.deepEqual(hosts(), ['db.test']);
});
