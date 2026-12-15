import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import { SIDEGRUPPER, SPRAKKODER, alternativerFor, filForSti, kanoniskMaal } from '../scripts/locale-sider.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const BASE = 'https://matlyst-app.no';
const les = (sti) => readFileSync(join(ROOT, filForSti(sti)), 'utf8');

function finnHtml(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'test-results') return [];
    const fil = join(dir, entry.name);
    return entry.isDirectory() ? finnHtml(fil) : entry.name.endsWith('.html') ? [fil] : [];
  });
}

function hreflang(html) {
  return Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/gu)]
    .map(([, kode, href]) => [kode, href]));
}

test('alle offentlige sidegrupper finnes på alle fire språk', () => {
  // Bloggartiklene finnes bare der karusellen er laget (koketid: nb og en; egg: nb, sv og da),
  // men alltid på norsk. Auto-artikler finnes bare på språkene som er publisert for emnet.
  // Alle andre grupper skal ha alle fire språk.
  const blogg = SIDEGRUPPER.filter(({ id }) => id.startsWith('blogg-'));
  for (const gruppe of blogg) assert.ok(gruppe.sider.nb, `${gruppe.id} mangler norsk`);
  const harVariabelSprakdekning = (id) => id.startsWith('blogg-') || id.startsWith('auto-');
  const unntak = SIDEGRUPPER.filter(({ id, sider }) => Object.keys(sider).length !== 4 && !harVariabelSprakdekning(id));
  assert.deepEqual(unntak.map(({ id }) => id), ['christine']);
  for (const gruppe of SIDEGRUPPER.filter(({ id }) => id !== 'christine' && !harVariabelSprakdekning(id))) {
    assert.deepEqual(Object.keys(gruppe.sider).sort(), ['da', 'en', 'nb', 'sv'], gruppe.id);
  }
});

test('alle tabellførte sider har eksisterende, gjensidig hreflang fra samme tabell', () => {
  for (const gruppe of SIDEGRUPPER) {
    let gruppensFaktiskeSett = null;
    for (const [sprak, sti] of Object.entries(gruppe.sider)) {
      const fil = join(ROOT, filForSti(sti));
      assert.equal(existsSync(fil), true, `${gruppe.id}: ${sti}`);
      // Innlegg med canonical til en temaside har ingen hreflang og er ikke mål for andres (test/blogg-canonical.test.mjs).
      if (kanoniskMaal(sti)) {
        assert.deepEqual(hreflang(readFileSync(fil, 'utf8')), {}, `${gruppe.id}: ${sti}`);
        continue;
      }
      const faktisk = hreflang(readFileSync(fil, 'utf8'));
      gruppensFaktiskeSett ??= faktisk;
      assert.deepEqual(faktisk, gruppensFaktiskeSett, `${gruppe.id}: ulikt faktisk hreflang-sett for ${sprak}`);
      const forventet = Object.fromEntries(alternativerFor(sti).map(([kode, maal]) => [kode, `${BASE}${maal}`]));
      assert.deepEqual(faktisk, forventet, `${gruppe.id}: ${sprak}`);

      for (const [kode, maal] of alternativerFor(sti)) {
        assert.equal(existsSync(join(ROOT, filForSti(maal))), true, `${sti} → ${maal}`);
        if (kode === 'x-default') continue;
        const tilbake = hreflang(les(maal));
        const egenKode = SPRAKKODER[sprak];
        assert.equal(tilbake[egenKode], `${BASE}${sti}`, `${maal} → ${sti}`);
      }
    }
  }
});

test('sider som bruker spørrestreng eller funksjonskall blir ikke språk-omdirigert', () => {
  for (const gruppe of SIDEGRUPPER) {
    for (const sti of Object.values(gruppe.sider)) {
      const html = les(sti);
      if (!/(?:URLSearchParams|functions\/v1)/u.test(html)) continue;
      assert.equal(gruppe.redirect, false, `${gruppe.id}: ${sti}`);
      assert.doesNotMatch(html, /<script src="\/locale\.js"><\/script>/u, sti);
    }
  }
});

test('alle hreflang-lenker i alle HTML-filer peker på en side som finnes', () => {
  for (const fil of finnHtml(ROOT)) {
    for (const [, href] of readFileSync(fil, 'utf8').matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)">/gu)) {
      const url = new URL(href);
      if (url.origin !== BASE) continue;
      assert.equal(existsSync(join(ROOT, filForSti(url.pathname))), true, `${fil}: ${url.pathname}`);
    }
  }
});

test('kildeguidene har fire ekte språkversjoner', () => {
  for (const id of ['matprat', 'koket', 'landleys-kok', 'alletiders-kogebog', 'dr-mad']) {
    const gruppe = SIDEGRUPPER.find((rad) => rad.id === id);
    assert.deepEqual(Object.keys(gruppe.sider).sort(), ['da', 'en', 'nb', 'sv'], id);
    for (const sti of Object.values(gruppe.sider)) {
      assert.equal(alternativerFor(sti).length, 5, sti);
    }
  }
});

test('x-default peker på engelsk når gruppen har det, ellers på bokmål (12.10, bekreftet 19.10)', () => {
  for (const gruppe of SIDEGRUPPER.filter(({ sider }) => sider.nb)) {
    // Innlegg med canonical til en temaside står utenfor (se hreflangSider i blogg.mjs og test/blogg-canonical.test.mjs).
    const sider = gruppe.hreflangSider ?? gruppe.sider;
    if (!Object.keys(sider).length) continue;
    const maal = sider.en ?? sider.nb ?? Object.values(sider)[0];
    for (const sti of Object.values(sider)) {
      const html = les(sti);
      assert.match(html, new RegExp(`<link rel="alternate" hreflang="x-default" href="https://matlyst-app\\.no${maal}">`, 'u'), sti);
    }
  }
});
