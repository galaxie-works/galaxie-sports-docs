import { docs } from 'fumadocs-mdx:collections/server';
import { loader } from 'fumadocs-core/source';
import { createOpenAPI } from 'fumadocs-openapi/server';
import { i18n } from './i18n';

export const source = loader({
  baseUrl: '/',
  i18n,
  source: docs.toFumadocsSource(),
  // Selo do método (GET, POST…) e de webhook ao lado de cada rota da referência na barra lateral.
  plugins: [createOpenAPI().loaderPlugin()],
});
