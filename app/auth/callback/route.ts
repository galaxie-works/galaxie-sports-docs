import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_TTL_SEC,
  publicOrigin,
  safeReturn,
  signSession,
  ssoSecret,
  verifyPass,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

/** Troca o passe de 60 s do console pela sessão das docs e segue para o caminho pedido. */
export async function GET(request: NextRequest) {
  const secret = ssoSecret();
  if (!secret) return new NextResponse('Docs login is not configured', { status: 503 });

  const pass = await verifyPass(request.nextUrl.searchParams.get('pass') ?? undefined, secret);
  if (!pass) return new NextResponse('Sign-in link expired. Open the docs again.', { status: 401 });

  const origin = publicOrigin(request.headers, request.url);
  const res = NextResponse.redirect(new URL(safeReturn(request.nextUrl.searchParams.get('return')), origin));
  res.cookies.set(SESSION_COOKIE, await signSession(pass, secret), {
    httpOnly: true,
    secure: origin.startsWith('https:'),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SEC,
  });
  res.headers.set('cache-control', 'no-store');
  res.headers.set('referrer-policy', 'no-referrer');
  return res;
}
