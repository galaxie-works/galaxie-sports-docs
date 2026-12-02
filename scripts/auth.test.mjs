// Login das docs: o passe que o console assina (apps/demo/src/lib/docs-sso.ts no monorepo) abre a sessão daqui.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { safeReturn, signSession, verifyPass, verifySession } from '../lib/auth.ts';

const SECRET = 'segredo-de-teste';

/** Mesmo formato do signDocsPass do console. */
function consolePass(claims, secret = SECRET) {
  const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}

test('passe do console vira sessão', async () => {
  const now = 1_000_000_000;
  const pass = consolePass({ sub: 'u1', role: 'admin', aud: 'galaxie-docs', exp: now / 1000 + 60 });
  const claims = await verifyPass(pass, SECRET, now);
  assert.equal(claims?.sub, 'u1');
  const session = await signSession(claims, SECRET, now);
  assert.equal((await verifySession(session, SECRET, now))?.role, 'admin');
  // o passe não serve de sessão, nem a sessão de passe
  assert.equal(await verifySession(pass, SECRET, now), null);
  assert.equal(await verifyPass(session, SECRET, now), null);
});

test('recusa vencido, outro segredo e adulterado', async () => {
  const pass = consolePass({ sub: 'u1', role: 'user', aud: 'galaxie-docs', exp: 100 });
  assert.equal(await verifyPass(pass, SECRET, 131_000), null);
  assert.equal(await verifyPass(consolePass({ sub: 'u1', role: 'user', aud: 'galaxie-docs', exp: 9e9 }, 'outro'), SECRET), null);
  const [, sig] = pass.split('.');
  const forged = Buffer.from(JSON.stringify({ sub: 'u2', role: 'admin', aud: 'galaxie-docs', exp: 9e9 })).toString('base64url');
  assert.equal(await verifyPass(`${forged}.${sig}`, SECRET), null);
  assert.equal(await verifyPass(undefined, SECRET), null);
});

test('return só para caminhos daqui', () => {
  assert.equal(safeReturn('/errors/invalid-key'), '/errors/invalid-key');
  const bad = ['https://evil.test', '//evil.test', '/\\evil.test', '/\t/evil.test', '/\n/evil.test', '/\r\n/evil.test/x', null];
  for (const b of bad) assert.equal(safeReturn(b), '/', JSON.stringify(b));
});

test('passe vale uma vez só e exp precisa ser número', async () => {
  const now = Date.now();
  const pass = consolePass({ sub: 'u9', role: 'user', aud: 'galaxie-docs', exp: now / 1000 + 60 });
  assert.ok(await verifyPass(pass, SECRET, now));
  assert.equal(await verifyPass(pass, SECRET, now), null);
  assert.equal(await verifyPass(consolePass({ sub: 'u9', role: 'user', aud: 'galaxie-docs' }), SECRET, now), null);
});

test('folga de 30 s no relógio', async () => {
  const now = Date.now();
  const exp = Math.floor(now / 1000) - 10;
  assert.ok(await verifyPass(consolePass({ sub: 'u8', role: 'user', aud: 'galaxie-docs', exp }), SECRET, now));
  assert.equal(await verifyPass(consolePass({ sub: 'u7', role: 'user', aud: 'galaxie-docs', exp: exp - 60 }), SECRET, now), null);
});
