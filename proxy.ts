import { createI18nMiddleware } from 'fumadocs-core/i18n/middleware';
import { i18n } from '@/lib/i18n';

export default createI18nMiddleware(i18n);

export const config = {
  // Tudo menos a API interna, os arquivos do Next e arquivos com extensão.
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
