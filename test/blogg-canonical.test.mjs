// Blogginnlegg som konkurrerer med egne temasider får canonical til temasiden (BLOGG_KANONISK i scripts/blogg.mjs).
// Testen leser de bygde sidene og sidekartene, og utleder forventningen fra kartkonstanten og BLOGGTEMAER.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { BLOGGROT, BLOGGTEMAER, BLOGG_KANONISK, bloggKanonisk } from '../scripts/blogg.mjs';
import { alternativerFor } from '../scripts/locale-sider.mjs';
import { byggLlms } from '../scripts/llms.mjs';

const rot = fileURLToPath(new URL('..', import.meta.url));
const BASE = 'https://matlyst-app.no';
const fil = (sti) => join(rot, sti.endsWith('/') ? `${sti.slice(1)}index.html` : sti.slice(1));
const les = (sti) => readFileSync(fil(sti), 'utf8');
const innleggSti = (tema, lang) => `${BLOGGROT[lang]}${BLOGGTEMAER[tema][lang][0]}/`;
const alleSprak = ['nb', 'sv', 'da', 'en'];

// [tema, lang, innlegg, temaside] for hvert innlegg som skal ha canonical.
const kanoniske = Object.entries(BLOGG_KANONISK).flatMap(([tema, per]) => Object.entries(per).map(([lang, maal]) => [tema, lang, innleggSti(tema, lang), maal]));
// Alle andre innlegg (koketid, doble, eggtest og svensk egg).
const uendrede = Object.keys(BLOGGTEMAER).flatMap((tema) => Object.keys(BLOGGTEMAER[tema]).map((lang) => [tema, lang, innleggSti(tema, lang)]))
  .filter(([tema, lang]) => !BLOGG_KANONISK[tema]?.[lang]);
const sitemapFiler = ['sitemap.xml', 'sitemap-sv.xml', 'sitemap-da.xml', 'sitemap-en.xml'];

test('kartet dekker nøyaktig de avtalte temaene og 18 innlegg', () => {
  assert.deepEqual(Object.keys(BLOGG_KANONISK).sort(), ['airfryer', 'egg', 'fryser', 'kjernetemp', 'rester']);
  assert.equal(kanoniske.length, 18);
  assert.equal(BLOGG_KANONISK.egg.sv, undefined);
  for (const tema of ['koketid', 'doble', 'eggtest']) assert.equal(BLOGG_KANONISK[tema], undefined);
});

test('hver temaside finnes, og kartet bruker bare absolutte stier med skråstrek til slutt', () => {
  for (const [, , , maal] of kanoniske) {
    assert.ok(maal.startsWith('/') && maal.endsWith('/'), maal);
    assert.ok(existsSync(fil(maal)), `Mangler temaside ${maal}`);
  }
});

test('innleggene har canonical til temasiden, ingen hreflang og lenkeboksen rett etter ingressen', () => {
  for (const [tema, lang, sti, maal] of kanoniske) {
    const html = les(sti);
    assert.ok(html.includes(`<link rel="canonical" href="${BASE}${maal}">`), `${sti}: canonical`);
    assert.equal((html.match(/<link rel="canonical"/gu) ?? []).length, 1, `${sti}: én canonical`);
    assert.ok(!html.includes('rel="alternate" hreflang'), `${sti}: ingen hreflang`);
    const boks = html.indexOf('data-kanonisk-lenke');
    assert.ok(boks > -1, `${sti}: lenkeboks`);
    assert.ok(html.slice(boks, boks + 700).includes(`<a href="${maal}">`), `${sti}: lenke til ${maal}`);
    assert.ok(boks > html.indexOf('<p class="lead">') && boks < html.indexOf('class="blogg-forside"'), `${sti}: boksen står mellom ingress og forsidebilde`);
    assert.ok(!/[–—]/u.test(html.slice(boks, boks + 400).split('</section>')[0]), `${sti}: ingen tankestrek i boksen`);
    assert.equal(bloggKanonisk(sti), maal, tema + lang);
  }
});

test('de andre temaene er uendret: egen canonical, ingen lenkeboks, hreflang til søsken', () => {
  assert.ok(uendrede.length >= 10);
  for (const [tema, lang, sti] of uendrede) {
    const html = les(sti);
    assert.ok(html.includes(`<link rel="canonical" href="${BASE}${sti}">`), `${sti}: egen canonical`);
    assert.ok(!html.includes('data-kanonisk-lenke'), `${sti}: ingen lenkeboks`);
    assert.equal(bloggKanonisk(sti), null, `${tema} ${lang}`);
    if (tema === 'egg') continue; // svensk egg står alene i hreflang-gruppa, se under
    assert.ok(html.includes(`hreflang="${lang === 'en' ? 'en' : { nb: 'nb-NO', sv: 'sv-SE', da: 'da-DK' }[lang]}" href="${BASE}${sti}"`), `${sti}: hreflang til seg selv`);
    assert.ok(html.includes('rel="alternate" hreflang="x-default"'), `${sti}: x-default`);
  }
  // Koketid har fortsatt hreflang til alle språkene det finnes på.
  for (const lang of Object.keys(BLOGGTEMAER.koketid)) assert.ok(alternativerFor(innleggSti('koketid', lang)).length >= 3);
});

test('svensk egg er uendret i canonical, men peker ikke på kanoniserte søsken', () => {
  const sti = innleggSti('egg', 'sv');
  const html = les(sti);
  assert.ok(html.includes(`<link rel="canonical" href="${BASE}${sti}">`));
  const alt = [...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/gu)].map(([, , href]) => href);
  assert.deepEqual([...new Set(alt)], [`${BASE}${sti}`]);
});

test('ingen side har hreflang som peker til et kanonisert innlegg', () => {
  const maal = new Set(kanoniske.map(([, , sti]) => `${BASE}${sti}`));
  const funn = [];
  const gaa = (mappe) => {
    for (const e of readdirSync(mappe, { withFileTypes: true })) {
      if (['node_modules', '.git', 'images'].includes(e.name)) continue;
      if (e.isDirectory()) gaa(join(mappe, e.name));
      else if (e.name.endsWith('.html')) {
        for (const [, href] of readFileSync(join(mappe, e.name), 'utf8').matchAll(/rel="alternate" hreflang="[^"]+" href="([^"]+)"/gu)) if (maal.has(href)) funn.push(`${join(mappe, e.name)} -> ${href}`);
      }
    }
  };
  gaa(rot);
  assert.deepEqual(funn, []);
});

test('kanoniserte innlegg står ikke i sidekartene, de andre innleggene og bloggindeksene gjør', () => {
  const kart = sitemapFiler.map((f) => readFileSync(join(rot, f), 'utf8')).join('\n');
  for (const [, , sti] of kanoniske) {
    assert.ok(!kart.includes(`${BASE}${sti}<`), `${sti} står i sidekart`);
    assert.ok(!kart.includes(`href="${BASE}${sti}"`), `${sti} står som alternativ i sidekart`);
  }
  for (const [, , sti] of uendrede) assert.ok(kart.includes(`<loc>${BASE}${sti}</loc>`), `${sti} mangler i sidekart`);
  for (const lang of alleSprak) assert.ok(kart.includes(`<loc>${BASE}${BLOGGROT[lang]}</loc>`), `bloggindeks ${lang}`);
});

test('innleggene er fortsatt lenket fra bloggindeksene og har ikke noindex', () => {
  for (const lang of alleSprak) {
    const indeks = les(BLOGGROT[lang]);
    for (const [, l, sti] of [...kanoniske, ...uendrede].filter(([, l]) => l === lang)) assert.ok(indeks.includes(`href="${sti}"`), `${sti} i indeks ${l}`);
  }
  for (const [, , sti] of kanoniske) assert.ok(!/noindex/u.test(les(sti)), `${sti}: noindex`);
});

test('llms.txt har ikke sider med canonical til en annen side', () => {
  const llms = readFileSync(join(rot, 'llms.txt'), 'utf8');
  for (const [, , sti] of kanoniske) assert.ok(!llms.includes(`(${BASE}${sti})`), `${sti} i llms.txt`);
  for (const [, , sti] of uendrede) assert.ok(llms.includes(`(${BASE}${sti})`), `${sti} mangler i llms.txt`);
  // Generatoren: en side med fremmed canonical filtreres, en med egen beholdes.
  const tekst = { head: 'H', personvern: 'P', hale: 'T', sprak: { nb: { navn: 'N', intro: 'I', blogg: 'B', verktoy: 'V', juss: 'J' }, da: { navn: 'N', intro: 'I', blogg: 'B', verktoy: 'V', juss: 'J' }, sv: { navn: 'N', intro: 'I', blogg: 'B', verktoy: 'V', juss: 'J' }, en: { navn: 'N', intro: 'I', blogg: 'B', verktoy: 'V', juss: 'J' } } };
  const side = (sti, canonical) => ({ sprak: 'nb', sti, type: 'blogg', tittel: sti, beskrivelse: 'b', canonical });
  const ut = byggLlms([side('/blogg/a/', `${BASE}/tema/`), side('/blogg/b/', `${BASE}/blogg/b/`)], tekst, []);
  assert.ok(!ut.includes('/blogg/a/') && ut.includes('/blogg/b/'));
});
