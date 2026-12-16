// Ingen intern lenke href="/..." i genererte sider skal peke på noe som ikke finnes (fil, mappe/index.html eller .html).
// Rotårsak som ble funnet: tekstfilene lenket til søsterrader med rad-id i stedet for markedets slug (scripts/familier/register.mjs, rettFamilieLenker).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = fileURLToPath(new URL('..', import.meta.url));
const HOPP = new Set(['node_modules', '.git', 'test', 'docs', 'qa', 'scripts', 'blogg-kilde', 'seo-data', 'seo-motor']);

// MIDLERTIDIG unntaksliste: verktøy-samlesidene lages av en annen PR. Fjern linjene når den er merget.
const MIDLERTIDIG_UNNTAK = ['/verktoy/', '/sv/verktyg/', '/da/vaerktoejer/', '/en/tools/'];

function* htmlFiler(mappe) {
  for (const navn of readdirSync(mappe)) {
    if (HOPP.has(navn) || navn.startsWith('.')) continue;
    const sti = join(mappe, navn);
    const st = statSync(sti);
    if (st.isDirectory()) yield* htmlFiler(sti);
    else if (navn.endsWith('.html')) yield sti;
  }
}

export function finnes(href) {
  const sti = decodeURIComponent(href.split('#')[0].split('?')[0]);
  const fil = join(ROT, sti);
  if (existsSync(fil) && statSync(fil).isFile()) return true;
  if (existsSync(join(fil, 'index.html'))) return true;
  return existsSync(`${fil.replace(/\/$/u, '')}.html`);
}

export function dodeLenker(html) {
  const ut = [];
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/gu)) {
    if (href.startsWith('//')) continue;
    if (MIDLERTIDIG_UNNTAK.some((u) => href.startsWith(u))) continue;
    if (!finnes(href)) ut.push(href);
  }
  return ut;
}

test('ingen døde interne lenker i genererte HTML-sider', () => {
  const feil = [];
  for (const fil of htmlFiler(ROT)) {
    for (const href of dodeLenker(readFileSync(fil, 'utf8'))) feil.push(`${fil.slice(ROT.length)} → ${href}`);
  }
  assert.deepEqual(feil, [], `Døde interne lenker:\n${feil.join('\n')}`);
});

test('vakten kan bli rød: en lenke til en side som ikke finnes avvises, en som finnes godtas', () => {
  assert.deepEqual(dodeLenker('<a href="/sv/frysa/finnes-ikke-xyz/">x</a>'), ['/sv/frysa/finnes-ikke-xyz/']);
  assert.deepEqual(dodeLenker('<a href="/sv/frysa/agg/#a">x</a><a href="/personvern">y</a>'), []);
});

test('rettFamilieLenker: id byttes mot slug, ukjent rad utelates, samleside og andre sider røres ikke', async () => {
  const { rettFamilieLenker } = await import('../scripts/familier/register.mjs');
  const side = { rik: '<ul><li><a href="/sv/hallbarhet/rester/">a</a></li><li><a href="/sv/hallbarhet/finnes-ikke/">b</a></li><li><a href="/sv/hallbarhet/">c</a></li><li><a href="/sv/frysa/agg/">d</a></li></ul>Se <a href="/sv/hallbarhet/ukjent/">e</a>.' };
  assert.equal(
    rettFamilieLenker(side, 'sv').rik,
    '<ul><li><a href="/sv/hallbarhet/matrester/">a</a></li><li><a href="/sv/hallbarhet/">c</a></li><li><a href="/sv/frysa/agg/">d</a></li></ul>Se e.',
  );
});
