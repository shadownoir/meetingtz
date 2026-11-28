// Security smoke test for a RUNNING MeetingTZ API. Uses fictional accounts only.
//
// WARNING: this creates users, configurations and meetings in whatever database the
// target server uses. Only run it against a throw-away local database.
//
// Usage (from server/, with the API already running):
//   node scripts/security-smoke.mjs                      # functional / authorization checks
//   node scripts/security-smoke.mjs --rate-limits        # rate-limit checks (server must NOT set RATE_LIMIT_DISABLED)
//   node scripts/security-smoke.mjs --base http://127.0.0.1:5000
//
// The functional run needs a server started with RATE_LIMIT_DISABLED=true (non-production only),
// otherwise the many registrations and failed logins hit the limits.

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = argValue('--base', 'http://127.0.0.1:5000');
const RATE_MODE = args.includes('--rate-limits');

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` | ${detail}` : ''}`);
};

const call = async (method, path, { token, body, headers = {}, raw } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(raw === undefined && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* no body */
  }
  return { status: res.status, json, headers: res.headers };
};

const stamp = Date.now();
const PW = 'SmokeTest#2026';
const register = async (label) => {
  const r = await call('POST', '/api/auth/register', {
    body: { fullName: `Smoke ${label}`, email: `smoke.${label}.${stamp}@example.test`, password: PW }
  });
  return { ...r, email: `smoke.${label}.${stamp}@example.test`, token: r.json?.token, id: r.json?.user?.id };
};

const tz = (city) => ({
  name: `${city} Time`, city, country: 'Testland', identifier: 'Europe/London', offset: 'UTC+0',
  workingHoursStart: '09:00', workingHoursEnd: '17:00'
});

async function functionalChecks() {
  const a = await register('a');
  const b = await register('b');
  check('register user A and B', a.status === 201 && b.status === 201 && a.token && b.token, `${a.status}/${b.status}`);
  if (!a.token || !b.token) return;

  // ---- authentication
  for (const path of ['/api/meetings', '/api/timezone', '/api/user/profile', '/api/dashboard/stats', '/api/user/settings']) {
    const r = await call('GET', path);
    check(`unauthenticated GET ${path} -> 401`, r.status === 401, String(r.status));
  }
  check('garbage bearer token -> 401', (await call('GET', '/api/meetings', { token: 'not.a.jwt' })).status === 401);
  const noneToken = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({ id: a.id })).toString('base64url')}.`;
  check('unsigned (alg=none) token -> 401', (await call('GET', '/api/meetings', { token: noneToken })).status === 401);
  check('non-Bearer scheme -> 401', (await call('GET', '/api/meetings', { headers: { Authorization: `Basic ${a.token}` } })).status === 401);

  // ---- NoSQL injection and input validation
  const inj = await call('POST', '/api/auth/login', { body: { email: { $ne: '' }, password: { $ne: '' } } });
  check('NoSQL operator in login body -> 400', inj.status === 400, String(inj.status));
  const inj2 = await call('POST', '/api/auth/login', { body: { email: { $gt: '' }, password: 'x' } });
  check('NoSQL $gt in login email -> 400', inj2.status === 400, String(inj2.status));
  check('NoSQL operator in query string -> 400', (await call('GET', '/api/meetings?user[$ne]=1', { token: a.token })).status === 400);
  check('register: short password -> 400', (await call('POST', '/api/auth/register', { body: { fullName: 'X', email: `s.${stamp}@example.test`, password: 'short' } })).status === 400);
  check('register: bad email -> 400', (await call('POST', '/api/auth/register', { body: { fullName: 'X', email: 'nope', password: PW } })).status === 400);
  check('register: non-string name -> 400', (await call('POST', '/api/auth/register', { body: { fullName: { a: 1 }, email: `t.${stamp}@example.test`, password: PW } })).status === 400);
  const mass = await call('POST', '/api/auth/register', { body: { fullName: 'Mass', email: `mass.${stamp}@example.test`, password: PW, membershipPlan: 'pro', role: 'admin' } });
  check('register ignores membershipPlan/role in body', mass.status === 201 && mass.json?.user?.membershipPlan === 'basic' && !('role' in (mass.json?.user || {})), mass.json?.user?.membershipPlan);
  check('malformed JSON body -> 400 without internals', (await call('POST', '/api/auth/login', { raw: '{bad json', headers: { 'Content-Type': 'application/json' } })).status === 400);
  const big = await call('POST', '/api/auth/login', { raw: JSON.stringify({ email: 'a@b.co', password: 'x'.repeat(200_000) }), headers: { 'Content-Type': 'application/json' } });
  check('oversized body (200 KB) -> 413', big.status === 413, String(big.status));
  check('invalid ObjectId param -> 400', (await call('GET', '/api/timezone/not-an-id', { token: a.token })).status === 400);
  check('unknown route -> 404 JSON', (await call('GET', '/api/does-not-exist', { token: a.token })).status === 404);
  check('timezone config: missing fields -> 400', (await call('POST', '/api/timezone', { token: a.token, body: { name: 'x', timezones: [{ name: 'only name' }] } })).status === 400);
  check('timezone config: non-boolean isDefault -> 400', (await call('POST', '/api/timezone', { token: a.token, body: { name: 'x', timezones: [tz('London')], isDefault: { $ne: 1 } } })).status === 400);
  check('settings: invalid theme -> 400', (await call('PUT', '/api/user/settings', { token: a.token, body: { theme: 'neon' } })).status === 400);

  // ---- resource ownership (A owns the data, B attacks)
  const cfg = await call('POST', '/api/timezone', { token: a.token, body: { name: 'A config', timezones: [tz('London'), tz('Berlin')] } });
  const cfgId = cfg.json?.timezoneConfig?._id;
  check('A creates a configuration', cfg.status === 201 && cfgId, String(cfg.status));
  const start = new Date(Date.UTC(2026, 11, 1, 14)).toISOString();
  const end = new Date(Date.UTC(2026, 11, 1, 15)).toISOString();
  const mtg = await call('POST', '/api/meetings', { token: a.token, body: { title: 'A meeting', startDateTime: start, endDateTime: end, color: '#3B82F6', timezoneConfig: cfgId } });
  const mtgId = mtg.json?._id;
  check('A creates a meeting', mtg.status === 201 && mtgId, String(mtg.status));

  check('B cannot read A configuration', (await call('GET', `/api/timezone/${cfgId}`, { token: b.token })).status === 404);
  check('B cannot update A configuration', (await call('PUT', `/api/timezone/${cfgId}`, { token: b.token, body: { name: 'hacked' } })).status === 404);
  check('B cannot delete A configuration', (await call('DELETE', `/api/timezone/${cfgId}`, { token: b.token })).status === 404);
  const listB = await call('GET', '/api/timezone', { token: b.token });
  check('B configuration list does not include A data', listB.status === 200 && listB.json?.count === 0, `count=${listB.json?.count}`);
  check('B cannot read A meeting', [401, 403, 404].includes((await call('GET', `/api/meetings/${mtgId}`, { token: b.token })).status));
  check('B cannot update A meeting', [401, 403, 404].includes((await call('PUT', `/api/meetings/${mtgId}`, { token: b.token, body: { title: 'hacked' } })).status));
  check('B cannot delete A meeting', [401, 403, 404].includes((await call('DELETE', `/api/meetings/${mtgId}`, { token: b.token })).status));
  check('B cannot list meetings of A configuration', [401, 403, 404].includes((await call('GET', `/api/meetings/config/${cfgId}`, { token: b.token })).status));
  const inject = await call('POST', '/api/meetings', { token: b.token, body: { title: 'inject', startDateTime: start, endDateTime: end, timezoneConfig: cfgId } });
  check('B cannot create a meeting inside A configuration', inject.status === 404, String(inject.status));
  const listBm = await call('GET', '/api/meetings', { token: b.token });
  check('B meeting list is empty', listBm.status === 200 && Array.isArray(listBm.json) && listBm.json.length === 0);
  const aMeetings = await call('GET', '/api/meetings', { token: a.token });
  check('A data intact after B attacks', aMeetings.json?.length === 1 && aMeetings.json[0].title === 'A meeting');
  // A user id in the body/URL must not change whose data is returned
  const spoof = await call('GET', `/api/meetings?user=${a.id}`, { token: b.token });
  check('?user=<A id> does not expose A data to B', spoof.status === 200 && Array.isArray(spoof.json) && spoof.json.length === 0);

  // ---- profile / simulated upgrade cannot escalate privileges
  const prof = await call('PUT', '/api/user/profile', { token: b.token, body: { fullName: 'Renamed B', membershipPlan: 'pro', email: 'x@example.test', role: 'admin', isAdmin: true } });
  const profGet = await call('GET', '/api/user/profile', { token: b.token });
  check('profile update ignores plan/email/role fields', prof.status === 200 && profGet.json?.user?.membershipPlan === 'basic' && profGet.json?.user?.email === b.email && profGet.json?.user?.fullName === 'Renamed B');
  const up = await call('POST', '/api/user/upgrade-to-pro', { token: b.token });
  check('simulated upgrade flags itself as simulated', up.status === 200 && up.json?.simulated === true && /simulated/i.test(up.json?.message || ''), up.json?.message);
  const after = await call('GET', '/api/user/profile', { token: b.token });
  check('upgrade only affects the caller and adds no admin fields', after.json?.user?.membershipPlan === 'pro' && !('role' in after.json.user) && !('isAdmin' in after.json.user));
  const aProf = await call('GET', '/api/user/profile', { token: a.token });
  check('other users are unaffected by the upgrade', aProf.json?.user?.membershipPlan === 'basic');

  // ---- cleanup own test data
  await call('DELETE', `/api/meetings/${mtgId}`, { token: a.token });
  await call('DELETE', `/api/timezone/${cfgId}`, { token: a.token });

  // ---- error bodies
  const errs = [inj, big, listB, await call('GET', '/api/timezone/not-an-id', { token: a.token })];
  check('error responses expose no stack/error fields', errs.every((r) => !r.json || (!('stack' in r.json) && !('error' in r.json))));

  // ---- CORS
  const evil = await call('GET', '/', { headers: { Origin: 'https://evil.example' } });
  check('CORS: disallowed origin gets no Access-Control-Allow-Origin', !evil.headers.get('access-control-allow-origin'));
  const pre = await fetch(BASE + '/api/auth/login', { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' } });
  check('CORS: preflight from disallowed origin not approved', !pre.headers.get('access-control-allow-origin'));
  const good = await call('GET', '/', { headers: { Origin: 'http://localhost:5173' } });
  const goodOrigin = good.headers.get('access-control-allow-origin');
  console.log(`INFO | CORS for http://localhost:5173 -> ${goodOrigin || '(not allowed)'} (allowed in development, not in production unless listed in CORS_ORIGINS)`);
  check('security headers present, x-powered-by absent', good.headers.get('x-content-type-options') === 'nosniff' && !good.headers.get('x-powered-by'));
}

async function rateLimitChecks() {
  // Failed logins (limit 10 / 15 min)
  let last;
  for (let i = 1; i <= 12; i++) {
    last = await call('POST', '/api/auth/login', { body: { email: `nobody.${stamp}@example.test`, password: 'wrong-password' } });
    if (last.status === 429) {
      check('login: 429 after repeated failed attempts', i === 11, `blocked on attempt ${i}`);
      check('login: Retry-After header present', Boolean(last.headers.get('retry-after')));
      break;
    }
  }
  if (last.status !== 429) check('login: 429 after repeated failed attempts', false, `last status ${last.status}`);

  // Newsletter (limit 10 / hour)
  let blocked = 0;
  for (let i = 1; i <= 12; i++) {
    const r = await call('POST', '/api/newsletter/subscribe', { body: { email: `rl.news.${stamp}.${i}@example.test` } });
    if (r.status === 429) { blocked = i; break; }
  }
  check('newsletter: 429 after the hourly limit', blocked === 11, `blocked on request ${blocked}`);

  // Registration (limit 10 / hour)
  blocked = 0;
  for (let i = 1; i <= 12; i++) {
    const r = await call('POST', '/api/auth/register', { body: { fullName: 'RL', email: `rl.reg.${stamp}.${i}@example.test`, password: PW } });
    if (r.status === 429) { blocked = i; break; }
  }
  check('register: 429 after the hourly limit', blocked === 11, `blocked on request ${blocked}`);

  const ok = await call('GET', '/');
  check('unrelated routes still respond', ok.status === 200);
}

console.log(`Target: ${BASE}  mode: ${RATE_MODE ? 'rate limits' : 'functional'}\n`);
try {
  await (RATE_MODE ? rateLimitChecks() : functionalChecks());
} catch (error) {
  check('script completed without exceptions', false, error.message);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
