import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { i18n } from './i18n';

export function baseOptions(lang: string): BaseLayoutProps {
  return {
    i18n: true,
    nav: {
      title: (
        <span className="font-semibold tracking-tight">
          Galaxie Sports <span className="text-fd-muted-foreground font-normal">Docs</span>
        </span>
      ),
      url: lang === i18n.defaultLanguage ? '/' : `/${lang}`,
    },
  };
}
