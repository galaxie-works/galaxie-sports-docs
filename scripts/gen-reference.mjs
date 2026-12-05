// Gera a referência da API (content/docs/en/reference/) a partir do OpenAPI da API pública.
//
//   pnpm reference:gen            regera a partir de data/openapi.json (o snapshot versionado)
//   pnpm reference:gen --fetch    baixa antes o documento da API no ar e atualiza o snapshot
//   pnpm reference:check          falha se as páginas não batem com o snapshot (roda no CI)
//
// O snapshot fica no repositório para o build não depender da API estar no ar. Rotas internas
// (/mirror) não entram na referência pública.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { generateFilesOnly } from 'fumadocs-openapi';
import { createOpenAPI } from 'fumadocs-openapi/server';

const SNAPSHOT = './data/openapi.json';
const OUT = 'content/docs/en/reference';
const API_URL = process.env.GALAXIE_OPENAPI_URL ?? 'https://api.galaxiesports.com/openapi.json';
const HIDDEN_PATH_PREFIXES = ['/mirror/'];
const HIDDEN_TAGS = ['Mirror'];

const args = new Set(process.argv.slice(2));

export function slug(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Título curto para a barra lateral e o nome do arquivo. Alguns resumos da API são frases longas
 * ("Team statistics in a competition and season: matches, wins, ..."): fica a parte antes dos dois
 * pontos ou do parêntese, e o resumo inteiro continua na página.
 */
export function shortTitle(summary) {
  let t = summary.trim();
  if (t.length <= 60) return t;
  const colon = t.indexOf(': ');
  if (colon >= 12) t = t.slice(0, colon);
  const paren = t.indexOf(' (');
  if (paren >= 8) t = t.slice(0, paren);
  if (t.length > 70) t = `${t.slice(0, t.lastIndexOf(' ', 69))}…`;
  return t;
}

/** Tira do documento o que não é público. */
export function publicDocument(doc) {
  const paths = Object.fromEntries(
    Object.entries(doc.paths ?? {}).filter(([p]) => !HIDDEN_PATH_PREFIXES.some((prefix) => p.startsWith(prefix))),
  );
  const tags = (doc.tags ?? []).filter((t) => !HIDDEN_TAGS.includes(t.name));
  return { ...doc, paths, tags };
}

async function snapshotFromApi() {
  const res = await fetch(API_URL, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`GET ${API_URL} respondeu ${res.status}`);
  const doc = publicDocument(await res.json());
  await writeFile(SNAPSHOT, `${JSON.stringify(doc)}\n`);
  console.log(`snapshot atualizado de ${API_URL}: ${Object.keys(doc.paths).length} rotas`);
}

/** Ordem das pastas na barra lateral: a ordem das tags no documento. */
function folderMeta(doc, folders) {
  const order = (doc.tags ?? []).map((t) => slug(t.name)).filter((f) => folders.has(f));
  for (const f of [...folders].sort()) if (!order.includes(f)) order.push(f);
  return order;
}

export async function generate() {
  const doc = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
  const openapi = createOpenAPI({ input: [SNAPSHOT] });
  const files = await generateFilesOnly({
    input: openapi,
    per: 'operation',
    groupBy: 'tag',
    name(output) {
      if (output.type === 'webhook') return slug(output.item.name);
      return slug(shortTitle(output.info.title));
    },
    slugify: slug,
    frontmatter(title, description) {
      const short = shortTitle(title);
      if (short === title) return { title, description };
      return { title: short, description: description ? `${title}. ${description}` : title };
    },
  });

  const out = new Map();
  const folders = new Map();
  for (const file of files) {
    if (out.has(join(OUT, file.path))) throw new Error(`Duas rotas geram ${file.path}: diferencie o summary delas na API`);
    const [folder, ...rest] = file.path.split('/');
    out.set(join(OUT, file.path), file.content);
    if (!folders.has(folder)) folders.set(folder, []);
    folders.get(folder).push(rest.join('/').replace(/\.mdx$/, ''));
  }

  const tagTitle = new Map((doc.tags ?? []).map((t) => [slug(t.name), t.name]));
  for (const [folder, pages] of folders) {
    const title = tagTitle.get(folder) ?? folder.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
    out.set(join(OUT, folder, 'meta.json'), `${JSON.stringify({ title, pages: pages.sort() }, null, 2)}\n`);
  }
  out.set(
    join(OUT, 'meta.json'),
    `${JSON.stringify({ title: 'API reference', pages: ['index', ...folderMeta(doc, new Set(folders.keys()))] }, null, 2)}\n`,
  );
  return out;
}

async function listFiles(dir) {
  const found = [];
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) found.push(...(await listFiles(p)));
    else found.push(p);
  }
  return found;
}

// index.mdx é escrito à mão: não é gerado nem apagado.
const HANDWRITTEN = new Set([join(OUT, 'index.mdx')]);

async function main() {
  if (args.has('--fetch')) await snapshotFromApi();
  const out = await generate();
  const existing = (await listFiles(OUT)).filter((f) => !HANDWRITTEN.has(f));

  if (args.has('--check')) {
    const stale = [];
    for (const [path, content] of out) {
      const current = await readFile(path, 'utf8').catch(() => null);
      if (current !== content) stale.push(path);
    }
    for (const f of existing) if (!out.has(f)) stale.push(f);
    if (stale.length) {
      console.error(`Referência fora de dia com ${SNAPSHOT} (${stale.length} arquivos). Rode: pnpm reference:gen`);
      for (const f of stale.slice(0, 20)) console.error(`  ${f}`);
      process.exit(1);
    }
    console.log(`referência em dia: ${out.size} arquivos`);
    return;
  }

  for (const f of existing) if (!out.has(f)) await rm(f);
  for (const [path, content] of out) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }
  console.log(`referência gerada: ${out.size} arquivos em ${OUT}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
