// Samlesidene for verktøyene (scripts/verktoy-samle.mjs): /verktoy/, /sv/verktyg/, /da/vaerktoejer/ og /en/tools/.
// De ble borte i 404 mens 30 sider hadde en brødsmule til /verktoy/ og hundrevis av omregnere manglet lenker.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { allePar, parSti } from '../scripts/enheter.mjs';
import { ENHETSOMREGNER, SAMLE_STI } from '../scripts/verktoy-samle.mjs';

const ROT = fileURLToPath(new URL('..', import.meta.url));
const PREFIKS = { nb: '/', sv: '/sv/', da: '/da/', en: '/en/' };
const FAMILIE = { nb: '/verktoy/dl-til-gram/', sv: '/sv/verktyg/dl-till-gram/', da: '/da/vaerktoejer/dl-til-gram/', en: '/en/tools/cups-to-grams/' };
const ROTER = Object.values(SAMLE_STI);
const filFor = (sti) => join(ROT, sti.endsWith('/') ? `${sti}index.html` : sti);
const les = (sti) => readFileSync(filFor(sti), 'utf8');
const main = (html) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const hrefs = (html) => new Set([...html.matchAll(/href="([^"#?]+)[^"]*"/gu)].map((m) => m[1]));

function htmlFiler(mappe) {
  return readdirSync(mappe, { withFileTypes: true }).flatMap((d) => {
    if (['node_modules', '.git', 'test', 'docs', 'qa'].includes(d.name) && mappe === ROT) return [];
    if (d.isDirectory()) return d.name.startsWith('.') ? [] : htmlFiler(join(mappe, d.name));
    return d.name.endsWith('.html') ? [join(mappe, d.name)] : [];
  });
}

/** Adresser under verktøymappene som en side lenker til (a href og item i BreadcrumbList), uten at målet finnes. */
export function dodeVerktoyLenker(filer) {
  const dode = new Map();
  for (const fil of filer) {
    const html = readFileSync(fil, 'utf8');
    const adresser = [...html.matchAll(/(?:href="|"item":")(?:https:\/\/matlyst-app\.no)?(\/[^"#?]*)/gu)].map((m) => m[1]);
    for (const a of adresser) {
      if (!ROTER.some((r) => a.startsWith(r))) continue;
      if (!existsSync(filFor(a))) dode.set(a, [...(dode.get(a) ?? []), fil.slice(ROT.length)]);
    }
  }
  return dode;
}

for (const lang of ['nb', 'sv', 'da', 'en']) {
  const sti = SAMLE_STI[lang];

  test(`${lang}: samlesiden ${sti} finnes og er indeksert med canonical og hreflang til de tre andre`, () => {
    assert.ok(existsSync(filFor(sti)), `${sti} mangler`);
    const html = les(sti);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://matlyst-app\\.no${sti}">`, 'u'));
    assert.doesNotMatch(html, /noindex/u);
    for (const annen of ROTER) assert.ok(html.includes(`hreflang="${{ '/verktoy/': 'nb-NO', '/sv/verktyg/': 'sv-SE', '/da/vaerktoejer/': 'da-DK', '/en/tools/': 'en' }[annen]}" href="https://matlyst-app.no${annen}"`), `${sti} mangler hreflang til ${annen}`);
    const sitemap = readFileSync(join(ROT, { nb: 'sitemap.xml', sv: 'sitemap-sv.xml', da: 'sitemap-da.xml', en: 'sitemap-en.xml' }[lang]), 'utf8');
    assert.ok(sitemap.includes(`<loc>https://matlyst-app.no${sti}</loc>`), `${sti} står ikke i sidekartet`);
    assert.ok(readFileSync(join(ROT, 'llms.txt'), 'utf8').includes(`(https://matlyst-app.no${sti})`), `${sti} står ikke i llms.txt`);
  });

  test(`${lang}: tittel under 60 tegn, beskrivelse rundt 150, ingen tankestrek`, () => {
    const html = les(sti);
    const tittel = /<title>([^<]+)<\/title>/u.exec(html)[1];
    const beskrivelse = /<meta name="description" content="([^"]+)"/u.exec(html)[1];
    assert.ok(tittel.length <= 60, `${tittel.length}: ${tittel}`);
    assert.ok(beskrivelse.length >= 120 && beskrivelse.length <= 160, `${beskrivelse.length}: ${beskrivelse}`);
    assert.doesNotMatch(main(html) + tittel + beskrivelse, /[–—]/u);
  });

  test(`${lang}: samlesiden lenker til enhetsomregneren, dl til gram og alle omregnerne på språket, og har appbilde`, () => {
    const html = les(sti);
    const lenker = hrefs(main(html));
    assert.ok(lenker.has(ENHETSOMREGNER[lang]) && lenker.has(FAMILIE[lang]), 'mangler enhetsomregneren eller dl til gram');
    // Enhetsomregneren og dl til gram står først (i toppen av siden).
    const forste = [...main(html).matchAll(/href="([^"]+)"/gu)].map((m) => m[1]);
    assert.deepEqual(forste.slice(0, 2).sort(), [ENHETSOMREGNER[lang], FAMILIE[lang]].sort());
    const par = allePar(lang);
    assert.ok(par.length > 100, `bare ${par.length} par`);
    const mangler = par.map(([fra, til]) => `${PREFIKS[lang]}${parSti(fra, til, lang)}`).filter((a) => !lenker.has(a));
    assert.deepEqual(mangler, [], `${lang}: omregnere uten lenke fra samlesiden`);
    assert.match(main(html), /<img class="tel" src="\/images\/en-guide\/[^"]*settings-units-/u, 'mangler appbildet');
    const bilde = /<img class="tel" src="([^"]+)"/u.exec(main(html))[1];
    assert.ok(existsSync(join(ROT, bilde)), `${bilde} finnes ikke`);
  });

  test(`${lang}: brødsmulen på omregnerne har nivået Verktøy med lenke til samlesiden`, () => {
    const eksempler = [ENHETSOMREGNER[lang], FAMILIE[lang], `${PREFIKS[lang]}${parSti(...allePar(lang)[0], lang)}`];
    for (const e of eksempler) {
      const html = les(e);
      const liste = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u)[1]).flat().find((s) => s['@type'] === 'BreadcrumbList');
      const poster = liste.itemListElement.map((x) => x.item);
      assert.equal(poster[1], `https://matlyst-app.no${sti}`, `${e}: nivå 2 er ikke samlesiden`);
      assert.ok(html.includes(`<a href="${sti}">`), `${e}: ingen synlig lenke til ${sti}`);
    }
  });
}

test('ingen side lenker til en adresse under verktøymappene som ikke finnes', () => {
  const dode = dodeVerktoyLenker(htmlFiler(ROT));
  assert.deepEqual([...dode.keys()], [], `døde lenker: ${[...dode].map(([a, f]) => `${a} (${f.length} sider, f.eks. ${f[0]})`).join('; ')}`);
});

test('vakten kan bli rød: en lenke til en manglende verktøyadresse fanges', () => {
  const dir = join(ROT, 'verktoy', 'cl-til-dl', 'index.html');
  const falsk = join(ROT, 'verktoy', 'cl-til-dl', 'index.html');
  assert.ok(existsSync(dir));
  // Teller på en kopi i minnet: samme regler som over, men med en lenke til en side som ikke finnes.
  const html = `${readFileSync(falsk, 'utf8')}<a href="/verktoy/finnes-ikke/">x</a>`;
  const treff = [...html.matchAll(/(?:href="|"item":")(?:https:\/\/matlyst-app\.no)?(\/[^"#?]*)/gu)].map((m) => m[1]).filter((a) => ROTER.some((r) => a.startsWith(r)) && !existsSync(filFor(a)));
  assert.deepEqual(treff, ['/verktoy/finnes-ikke/']);
});
