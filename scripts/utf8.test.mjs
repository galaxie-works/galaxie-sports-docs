// Todo o conteúdo em UTF-8: um meta.json salvo em Latin-1 quebra os acentos da barra lateral.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('content/ só tem UTF-8 válido', () => {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const bad = walk('content').filter((f) => {
    try {
      decoder.decode(readFileSync(f));
      return false;
    } catch {
      return true;
    }
  });
  assert.deepEqual(bad, []);
});
