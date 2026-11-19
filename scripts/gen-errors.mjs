// Gera content/docs/<lang>/errors/<slug>.mdx e o índice a partir de data/errors.mjs.
// Uso: node scripts/gen-errors.mjs  (o CI roda com --check e falha se algo estiver desatualizado)
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ERRORS, slugOf } from '../data/errors.mjs';

const LANGS = ['en', 'es', 'pt'];
const L = {
  en: { index: 'Errors', desc: 'Every error code the API returns, with what it means and how to fix it.', status: 'HTTP status', code: 'Code', what: 'What it means', fix: 'How to fix it', example: 'Example', lead: 'Errors follow RFC 9457 (`application/problem+json`). Handle them by `code`, which is stable; the `type` field links to the page of each code below. Error responses are never cached.' },
  es: { index: 'Errores', desc: 'Todos los códigos de error que devuelve la API, qué significan y cómo resolverlos.', status: 'Estado HTTP', code: 'Código', what: 'Qué significa', fix: 'Cómo resolverlo', example: 'Ejemplo', lead: 'Los errores siguen la RFC 9457 (`application/problem+json`). Manéjalos por `code`, que es estable; el campo `type` enlaza a la página de cada código. Las respuestas de error nunca se guardan en caché.' },
  pt: { index: 'Erros', desc: 'Todos os códigos de erro que a API devolve, o que significam e como resolver.', status: 'Status HTTP', code: 'Código', what: 'O que significa', fix: 'Como resolver', example: 'Exemplo', lead: 'Os erros seguem a RFC 9457 (`application/problem+json`). Trate pelo `code`, que é estável; o campo `type` aponta para a página de cada código. Respostas de erro nunca vão para cache.' },
};

const esc = (s) => s.replace(/"/g, '\\"');

export function render() {
  const files = new Map();
  for (const lang of LANGS) {
    const t = L[lang];
    const dir = join('content/docs', lang, 'errors');
    const rows = ERRORS.map((e) => `| [\`${e.code}\`](${lang === 'en' ? '' : `/${lang}`}/errors/${slugOf(e.code)}) | ${e.status} | ${e[lang].title} |`).join('\n');
    files.set(join(dir, 'index.mdx'), `---\ntitle: ${t.index}\ndescription: "${esc(t.desc)}"\n---\n\n{/* gerado por scripts/gen-errors.mjs a partir de data/errors.mjs; não edite à mão */}\n\n${t.lead}\n\n| ${t.code} | ${t.status} | |\n| --- | --- | --- |\n${rows}\n`);
    files.set(join(dir, 'meta.json'), JSON.stringify({ title: t.index, pages: ['index', ...ERRORS.map((e) => slugOf(e.code))] }, null, 2) + '\n');
    for (const e of ERRORS) {
      const x = e[lang];
      const sample = JSON.stringify({ type: `https://docs.galaxiesports.com/errors/${slugOf(e.code)}`, title: e.en.title, status: e.status, code: e.code }, null, 2);
      files.set(join(dir, `${slugOf(e.code)}.mdx`), `---\ntitle: "${e.code}"\ndescription: "${esc(x.title)}"\n---\n\n{/* gerado por scripts/gen-errors.mjs a partir de data/errors.mjs; não edite à mão */}\n\n**${t.status}:** \`${e.status}\`\n\n## ${t.what}\n\n${x.what}\n\n## ${t.fix}\n\n${x.fix}\n\n## ${t.example}\n\n\`\`\`json\n${sample}\n\`\`\`\n`);
    }
  }
  return files;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('gen-errors.mjs')) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [path, body] of render()) {
    const cur = existsSync(path) ? readFileSync(path, 'utf8') : null;
    if (cur === body) continue;
    stale++;
    if (check) console.error(`desatualizado: ${path}`);
    else { mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(path, body); }
  }
  if (check && stale) { console.error(`${stale} arquivo(s); rode: pnpm errors:gen`); process.exit(1); }
  console.log(check ? 'páginas de erro em dia' : `${stale} arquivo(s) escritos`);
}
