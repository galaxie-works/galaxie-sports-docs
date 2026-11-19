// Garante que cada código de ERROR_CODES do monorepo tem página nos três idiomas.
// Lê o contrato da API pública: GALAXIE_CONTRACTS (caminho local) ou a main do monorepo no GitHub.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ERRORS } from '../data/errors.mjs';

const RAW = 'https://raw.githubusercontent.com/galaxie-works/galaxie-sports/main/packages/contracts/src/common.ts';

async function contractCodes() {
  const src = process.env.GALAXIE_CONTRACTS
    ? readFileSync(process.env.GALAXIE_CONTRACTS, 'utf8')
    : await (await fetch(RAW)).text();
  const block = src.match(/export const ERROR_CODES = \[([\s\S]*?)\] as const/);
  assert.ok(block, 'ERROR_CODES não encontrado no contrato');
  return [...block[1].matchAll(/^\s*'([A-Z_]+)',/gm)].map((m) => m[1]);
}

test('todo código do contrato tem página, e nenhuma página sobra', async () => {
  const codes = await contractCodes();
  const ours = ERRORS.map((e) => e.code);
  assert.deepEqual([...ours].sort(), [...codes].sort());
});

test('cada código tem texto em en, es e pt', () => {
  for (const e of ERRORS) for (const l of ['en', 'es', 'pt']) {
    assert.ok(e[l]?.title && e[l]?.what && e[l]?.fix, `${e.code} sem texto em ${l}`);
  }
});
