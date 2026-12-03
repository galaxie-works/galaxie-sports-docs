import { NextResponse, type NextRequest } from "next/server";
import { createI18nMiddleware } from "fumadocs-core/i18n/middleware";
import { i18n } from "@/lib/i18n";
import {
  SESSION_COOKIE,
  consoleUrl,
  ssoSecret,
  verifySession,
} from "@/lib/auth";

const localize = createI18nMiddleware(i18n);

/**
 * Todo o site fica atrás do login da Galaxie Sports (issue #3), inclusive a busca e as páginas /errors.
 * Só `/auth/callback` (abre a sessão), `/auth/logout` (fecha) e `/healthz` (healthcheck do contêiner, só "ok") passam
 * sem sessão. Qualquer outro caminho, inclusive
 * `/auth/x` ou com ponto no nome, passa pelo login: senão o 404 mostraria a árvore de navegação.
 */
export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (
    pathname === "/auth/callback" ||
    pathname === "/auth/logout" ||
    pathname === "/healthz"
  ) {
    return NextResponse.next();
  }

  const secret = ssoSecret();
  if (!secret) {
    if (process.env.NODE_ENV === "production")
      return new NextResponse("Docs login is not configured", { status: 503 });
  } else if (
    !(await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret))
  ) {
    if (pathname.startsWith("/api/"))
      return NextResponse.json({ title: "Sign in required" }, { status: 401 });
    const login = new URL("/docs-handoff", consoleUrl());
    login.searchParams.set("return", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  if (pathname.startsWith("/api/")) return NextResponse.next();
  return localize(request, undefined as never);
}

export const config = {
  // Tudo menos os arquivos estáticos do Next e o favicon. Caminho com ponto também passa pelo login.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
