// /oda/ er en bare-norsk funksjonsside om å sende handlelista til Oda. Låser at siden finnes og er komplett,
// at den lenkes fra de norske sidene som skal nevne den, og at sv, da og en aldri nevner Oda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rot = fileURLToPath(new URL('..', import.meta.url));
const les = (sti) => readFileSync(join(rot, sti), 'utf8');
const BILDER = ['01-handleliste', '02-velg-vare', '03-legg-i-kurven'];

test('/oda/ finnes med tittel, FAQ-skjema, HowTo og de tre skjermbildene med alt-tekst', () => {
  assert.ok(existsSync(join(rot, 'oda/index.html')), 'oda/index.html mangler');
  const html = les('oda/index.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/matlyst-app\.no\/oda\/">/);
  assert.match(html, /<h1 class="disp">Matlyst og Oda: fra oppskrift til handlekurv<\/h1>/);
  const tittel = html.match(/<title>([^<]*) \| Matlyst<\/title>/)?.[1];
  assert.ok(tittel && tittel.length <= 60, `tittelen er for lang: ${tittel}`);
  const skjema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1]));
  const faq = skjema.find((s) => s['@type'] === 'FAQPage');
  assert.ok(faq && faq.mainEntity.length >= 5, 'FAQPage-skjema mangler');
  assert.ok(skjema.some((s) => s['@type'] === 'HowTo'));
  for (const b of BILDER) {
    const tag = html.match(new RegExp(`<img src="/images/blogg/nb/oda/${b}\\.webp"[^>]*>`))?.[0];
    assert.ok(tag, `bildet ${b} mangler`);
    assert.match(tag, /alt="[^"]{10,}"/);
    assert.ok(existsSync(join(rot, `images/blogg/nb/oda/${b}.webp`)));
  }
  assert.ok(!existsSync(join(rot, 'images/oda')), 'skjermbildene skal gjenbrukes, ikke kopieres');
  for (const l of ['/ukemeny/', '/handleliste/', '/ukemenyer/', '/blogg/handleliste-til-oda/']) assert.ok(html.includes(`href="${l}"`), `mangler lenke til ${l}`);
  assert.ok(html.includes('appstore') || html.includes('apps.apple.com'), 'butikknapper mangler');
  assert.ok(html.includes('play.google.com'));
});

test('/oda/ lover ikke mer enn det vi vet: ingen partner, ingen logo, ingen tall på plasser', () => {
  const tekst = les('oda/index.html').replace(/<script[\s\S]*?<\/script>/g, '');
  assert.doesNotMatch(tekst, /partner/iu);
  assert.doesNotMatch(tekst, /plasser|pilot/iu);
  assert.doesNotMatch(tekst, /[–—]/u, 'tankestrek som skilletegn');
  assert.doesNotMatch(tekst, /src="[^"]*oda[^"]*logo/iu);
});

test('/oda/ står i sidekartet og llms.txt, og blogginnlegget og /oda/ lenker til hverandre', () => {
  assert.match(les('sitemap.xml'), /<loc>https:\/\/matlyst-app\.no\/oda\/<\/loc>/);
  assert.match(les('llms.txt'), /matlyst-app\.no\/oda\//);
  assert.ok(les('blogg/handleliste-til-oda/index.html').includes('href="/oda/"'));
  assert.ok(les('oda/index.html').includes('href="/blogg/handleliste-til-oda/"'));
});

test('norske sider som skal nevne Oda lenker til /oda/', () => {
  for (const sti of ['handleliste/index.html', 'ukemeny/index.html', 'ukemenyer/billig/index.html', 'ukemenyer/familie/index.html']) {
    assert.ok(les(sti).includes('href="/oda/"'), `${sti} lenker ikke til /oda/`);
  }
  assert.match(les('index.html'), /sende lista til Oda-kurven/);
});

test('sv, da og en nevner ikke Oda og lenker ikke til /oda/', () => {
  const funn = [];
  const gaa = (mappe) => {
    for (const navn of readdirSync(join(rot, mappe))) {
      const sti = join(mappe, navn);
      const full = join(rot, sti);
      if (statSync(full).isDirectory()) gaa(sti);
      else if (navn.endsWith('.html')) {
        const html = readFileSync(full, 'utf8');
        if (/personvern|integritet|privatliv|privacy/u.test(sti)) continue; // personvernerklæringene beskriver databehandlingen og er eldre enn denne siden
        if (/\bOda\b|href="\/(?:sv\/|da\/|en\/)?oda\/"/u.test(html.replace(/hreflang="[^"]*"/g, ''))) funn.push(sti);
      }
    }
  };
  for (const m of ['sv', 'da', 'en']) gaa(m);
  assert.deepEqual(funn, []);
  assert.ok(!existsSync(join(rot, 'sv/oda')) && !existsSync(join(rot, 'da/oda')) && !existsSync(join(rot, 'en/oda')));
});
