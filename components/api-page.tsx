import type { ComponentProps } from 'react';
import { APIPageClient } from './api-page.client';
import { documentFor, OPENAPI_ID } from '@/lib/openapi';

type Props = {
  document: string;
  operations?: { path: string; method: string }[];
  webhooks?: { name: string; method: string }[];
};

/** `<OpenAPIPage>` das páginas geradas em content/docs/en/reference. */
export async function OpenAPIPage({ document, operations, webhooks }: Props) {
  const bundled = await documentFor(operations, webhooks);
  const props = {
    document,
    operations,
    webhooks,
    preloaded: { docs: { [document ?? OPENAPI_ID]: bundled } },
  } as unknown as ComponentProps<typeof APIPageClient>;
  return <APIPageClient {...props} />;
}
