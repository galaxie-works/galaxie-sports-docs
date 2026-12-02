import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, consoleUrl } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/** Fecha a sessão das docs (apaga o cookie) e volta para o console. Não fecha a sessão do console. */
export function GET(_request: NextRequest) {
  const res = NextResponse.redirect(new URL('/', consoleUrl()));
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 });
  res.headers.set('cache-control', 'no-store');
  return res;
}
