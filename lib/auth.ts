/**
 * Login das docs pelo console da Galaxie Sports (issue #3; lado do console: galaxie-works/galaxie-sports#1484).
 *
 * Sem sessão, o proxy manda o visitante para `<CONSOLE_URL>/docs-handoff?return=<caminho>`. O console exige o login
 * de lá e devolve para `/auth/callback?pass=…` com um passe HMAC de 60 s assinado com `DOCS_SSO_SECRET` (o mesmo
 * segredo nos dois lados). O callback troca o passe pela sessão das docs: um cookie assinado de 1 h. Vencida, a volta ao console é
 * silenciosa enquanto a sessão de lá vale; perder o acesso no console tira o das docs em até 1 h. Revogação de
 * emergência: trocar o `DOCS_SSO_SECRET` nos dois lados.
 *
 * Web Crypto (sem `node:crypto`) para rodar igual no proxy e nas rotas.
 */
export const SESSION_COOKIE = 'gs_docs_session';
export const SESSION_TTL_SEC = 60 * 60;
/** Folga para relógios diferentes entre o console e as docs. */
const CLOCK_LEEWAY_SEC = 30;
/** Segredo curto pode ser quebrado offline a partir de um passe ou cookie. */
export const MIN_SECRET_LENGTH = 32;
const PASS_AUDIENCE = 'galaxie-docs';
const SESSION_AUDIENCE = 'galaxie-docs-session';

export interface Claims {
  sub: string;
  role: string;
  aud: string;
  exp: number;
  jti?: string;
}

const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmac(body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(body))));
}

function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verify(token: string | undefined, secret: string, audience: string, now: number): Promise<Claims | null> {
  if (!token) return null;
  const [body, sig, extra] = token.split('.');
  if (!body || !sig || extra !== undefined) return null;
  if (!sameString(await hmac(body, secret), sig)) return null;
  try {
    const claims = JSON.parse(new TextDecoder().decode(fromB64url(body))) as Claims;
    if (claims.aud !== audience || typeof claims.sub !== 'string' || typeof claims.exp !== 'number') return null;
    if ((claims.exp + CLOCK_LEEWAY_SEC) * 1000 < now) return null;
    return claims;
  } catch {
    return null;
  }
}

/**
 * Passes já usados (por assinatura), guardados até vencerem. O passe vem na URL e pode ficar em histórico ou log de
 * proxy; usar uma vez só impede que quem o leia depois abra outra sessão. Um contêiner de docs só, então memória basta.
 */
const usedPasses = new Map<string, number>();

function claimOnce(token: string, exp: number, now: number): boolean {
  for (const [key, until] of usedPasses) if (until < now) usedPasses.delete(key);
  const sig = token.slice(token.lastIndexOf('.') + 1);
  if (usedPasses.has(sig)) return false;
  usedPasses.set(sig, (exp + CLOCK_LEEWAY_SEC) * 1000);
  return true;
}

/** Passe de 60 s que o console manda no `/auth/callback`. Vale uma vez só. */
export async function verifyPass(token: string | undefined, secret: string, now = Date.now()): Promise<Claims | null> {
  const claims = await verify(token, secret, PASS_AUDIENCE, now);
  if (!claims || !token || !claimOnce(token, claims.exp, now)) return null;
  return claims;
}

/** Sessão das docs (cookie). */
export const verifySession = (token: string | undefined, secret: string, now = Date.now()) =>
  verify(token, secret, SESSION_AUDIENCE, now);

export async function signSession(pass: Claims, secret: string, now = Date.now()): Promise<string> {
  const claims: Claims = {
    sub: pass.sub,
    role: pass.role,
    aud: SESSION_AUDIENCE,
    exp: Math.floor(now / 1000) + SESSION_TTL_SEC,
  };
  const body = b64url(enc.encode(JSON.stringify(claims)));
  return `${body}.${await hmac(body, secret)}`;
}

/**
 * Só caminhos deste site, resolvidos como o navegador resolveria: tab, quebra de linha, `\` e `//` que levariam a
 * outro domínio viram `/` (mesma regra do `internalPath` do console).
 */
export function safeReturn(raw: string | null | undefined): string {
  if (typeof raw !== 'string' || !raw.startsWith('/')) return '/';
  const base = new URL('http://docs.invalid');
  let url: URL;
  try {
    url = new URL(raw, base);
  } catch {
    return '/';
  }
  if (url.origin !== base.origin || url.pathname.startsWith('//')) return '/';
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Onde fica o login (o host do console/site da Galaxie Sports). */
export function consoleUrl(): string {
  return (process.env.CONSOLE_URL || 'https://platform.galaxiesports.com').replace(/\/+$/, '');
}

/**
 * Segredo do login. Em produção é obrigatório; no `pnpm dev` sem segredo o site abre sem login.
 * `undefined` = login desligado (só fora de produção).
 */
export function ssoSecret(): string | undefined {
  const secret = process.env.DOCS_SSO_SECRET || undefined;
  if (secret && secret.length < MIN_SECRET_LENGTH) {
    // Curto demais conta como não configurado: em produção o proxy responde 503 em vez de aceitar um segredo fraco.
    console.error(`DOCS_SSO_SECRET tem menos de ${MIN_SECRET_LENGTH} caracteres; login das docs desligado`);
    return undefined;
  }
  return secret;
}

/**
 * Origem pública do site para montar redirecionamentos: `DOCS_DOMAIN` em produção (atrás do Traefik o Next só vê o
 * próprio bind, ex.: 0.0.0.0), senão o Host da requisição.
 */
export function publicOrigin(headers: Headers, fallback: string): string {
  if (process.env.DOCS_DOMAIN) return `https://${process.env.DOCS_DOMAIN}`;
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  if (!host) return fallback;
  const proto = headers.get('x-forwarded-proto') ?? new URL(fallback).protocol.replace(':', '');
  return `${proto}://${host}`;
}
