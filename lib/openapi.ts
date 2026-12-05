import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

type Json = Record<string, unknown>;
type OperationRef = { path: string; method: string };
type WebhookRef = { name: string; method: string };

/** O id que as páginas geradas usam (`document="./data/openapi.json"`). */
export const OPENAPI_ID = './data/openapi.json';

let cached: Promise<Json> | undefined;
function loadDocument(): Promise<Json> {
  cached ??= readFile(join(process.cwd(), 'data', 'openapi.json'), 'utf8').then((s) => JSON.parse(s) as Json);
  return cached;
}

function collectRefs(node: unknown, schemas: Json, found: Set<string>) {
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, schemas, found);
    return;
  }
  if (!node || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    if (key === '$ref' && typeof value === 'string' && value.startsWith('#/components/schemas/')) {
      const name = value.slice('#/components/schemas/'.length);
      if (!found.has(name)) {
        found.add(name);
        collectRefs(schemas[name], schemas, found);
      }
    } else collectRefs(value, schemas, found);
  }
}

/**
 * O documento inteiro tem mais de 1 MB. Cada página leva ao navegador só as rotas dela e os schemas que
 * essas rotas usam, senão cada uma das ~200 páginas carregaria o documento todo.
 */
export async function documentFor(operations: OperationRef[] = [], webhooks: WebhookRef[] = []): Promise<Json> {
  const doc = await loadDocument();
  const allPaths = (doc.paths ?? {}) as Record<string, Json>;
  const allWebhooks = (doc.webhooks ?? {}) as Record<string, Json>;
  const components = (doc.components ?? {}) as Json;
  const schemas = (components.schemas ?? {}) as Json;

  const paths: Record<string, Json> = {};
  for (const { path } of operations) if (allPaths[path]) paths[path] = allPaths[path];
  const hooks: Record<string, Json> = {};
  for (const { name } of webhooks) if (allWebhooks[name]) hooks[name] = allWebhooks[name];

  const used = new Set<string>();
  collectRefs([paths, hooks], schemas, used);
  const keptSchemas = Object.fromEntries([...used].filter((n) => n in schemas).map((n) => [n, schemas[n]]));

  return { ...doc, paths, webhooks: hooks, components: { ...components, schemas: keptSchemas } };
}
