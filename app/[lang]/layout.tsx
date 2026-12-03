import '../global.css';
import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { defineI18nUI } from 'fumadocs-ui/i18n';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { i18n } from '@/lib/i18n';
import { source } from '@/lib/source';
import { baseOptions } from '@/lib/layout.shared';

const { provider } = defineI18nUI(i18n, {
  en: { displayName: 'English' },
  es: { displayName: 'Español', search: 'Buscar' },
  pt: { displayName: 'Português', search: 'Buscar' },
});

export default async function Layout({ params, children }: { params: Promise<{ lang: string }>; children: ReactNode }) {
  const { lang } = await params;
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider
          i18n={provider(lang)}
          search={{ options: { api: '/api/search' } }}
        >
          <DocsLayout tree={source.getPageTree(lang)} {...baseOptions(lang)}>
            {children}
          </DocsLayout>
        </RootProvider>
      </body>
    </html>
  );
}

// Só os idiomas e páginas que existem: caminho desconhecido dá 404 sem montar o layout (e sem a árvore de navegação).
export const dynamicParams = false;

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}
