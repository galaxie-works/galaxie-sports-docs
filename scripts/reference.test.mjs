import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicDocument, shortTitle, slug } from './gen-reference.mjs';

test('título curto: resumo curto fica inteiro', () => {
  assert.equal(shortTitle('Guardian page: read the request'), 'Guardian page: read the request');
  assert.equal(shortTitle('Ranking for the period (server)'), 'Ranking for the period (server)');
});

test('título curto: resumo longo fica com a parte antes dos dois pontos', () => {
  assert.equal(
    shortTitle('Team statistics in a competition and season: matches, wins, draws and losses at home and away'),
    'Team statistics in a competition and season',
  );
});

test('slug sem acento nem pontuação', () => {
  assert.equal(slug("A country's competitions"), 'a-country-s-competitions');
  assert.equal(slug('Classificação'), 'classificacao');
});

test('documento público sem /mirror', () => {
  const doc = publicDocument({
    paths: { '/v1/events': {}, '/mirror/{sport}/{endpoint}': {} },
    tags: [{ name: 'Events' }, { name: 'Mirror' }],
  });
  assert.deepEqual(Object.keys(doc.paths), ['/v1/events']);
  assert.deepEqual(doc.tags, [{ name: 'Events' }]);
});

test('o snapshot não tem rota interna', async () => {
  const { readFile } = await import('node:fs/promises');
  const doc = JSON.parse(await readFile(new URL('../data/openapi.json', import.meta.url), 'utf8'));
  assert.ok(Object.keys(doc.paths).length > 100);
  assert.equal(Object.keys(doc.paths).filter((p) => p.startsWith('/mirror')).length, 0);
});
