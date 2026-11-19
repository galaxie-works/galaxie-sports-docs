// Garante que cada código de ERROR_CODES do monorepo tem página nos três idiomas, com o status HTTP que a API usa.
// Lê do monorepo: GALAXIE_MONOREPO (pasta local) ou a main no GitHub (com GITHUB_TOKEN, se o repo virar privado).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ERRORS } from '../data/errors.mjs';

const RAW = 'https://raw.githubusercontent.com/galaxie-works/galaxie-sports/main/';

async function monorepoFile(path) {
  if (process.env.GALAXIE_MONOREPO) return readFileSync(join(process.env.GALAXIE_MONOREPO, path), 'utf8');
  const headers = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  const res = await fetch(RAW + path, { headers });
  assert.ok(res.ok, `não li ${path} do monorepo (HTTP ${res.status}); defina GALAXIE_MONOREPO ou GITHUB_TOKEN`);
  return res.text();
}

async function contractCodes() {
  const src = await monorepoFile('packages/contracts/src/common.ts');
  const block = src.match(/export const ERROR_CODES = \[([\s\S]*?)\] as const/);
  assert.ok(block, 'ERROR_CODES não encontrado no contrato');
  // tira comentários e pega cada string, com ou sem vírgula depois
  const body = block[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  return [...body.matchAll(/'([A-Z_]+)'/g)].map((m) => m[1]);
}

test('todo código do contrato tem página, e nenhuma página sobra', async () => {
  const codes = await contractCodes();
  assert.deepEqual(ERRORS.map((e) => e.code).sort(), [...codes].sort());
});

test('o status de cada página é o que a API usa', async () => {
  const src = await monorepoFile('apps/api/src/errors.ts');
  const seen = new Map();
  for (const m of src.matchAll(/new ProblemError\(\s*(\d{3}),\s*'([A-Z_]+)'/g)) {
    const set = seen.get(m[2]) ?? new Set();
    set.add(Number(m[1]));
    seen.set(m[2], set);
  }
  for (const e of ERRORS) {
    const statuses = seen.get(e.code);
    if (!statuses) continue; // códigos montados fora do errors.ts (ex.: MAINTENANCE, servido pelo Traefik)
    assert.ok(statuses.has(e.status), `${e.code}: página diz ${e.status}, API usa ${[...statuses].join('/')}`);
  }
});

test('cada código tem texto em en, es e pt', () => {
  for (const e of ERRORS) for (const l of ['en', 'es', 'pt']) {
    assert.ok(e[l]?.title && e[l]?.what && e[l]?.fix, `${e.code} sem texto em ${l}`);
  }
});
