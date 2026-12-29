// Appen viser kortsvaret på nettsiden ordrett (Spotlight) og legger ikke til noe selv. På temperatursider for hele
// stykker med en grad under trygghetsreferansen må myndighetens utsagn stå først. Forbeholdet for risikogruppene voktes i myndighet-forst.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
// Fugl, fisk og kjøttdeig er ikke hele stykker og har egne regler.
const IKKE_HELT_STYKKE = /\/(laks|torsk|kylling|kyckling|kalkun|kalkon|and|kjottdeig|hakket-koed|kottfars)\/$/u;

const les = (s) => s.replace(/<[^>]+>/g, '').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ');
const SPRAK = [
  { rot: 'kjernetemperatur', grense: 75, enhet: 'C', utsagn: /overflatene blir godt stekt[^.]*, skriver Mattilsynet \(\d{4}\)/u },
  { rot: 'sv/innertemperatur', grense: 70, enhet: 'C', utsagn: /minst 60-65 °C på grund av toxoplasma, enligt Livsmedelsverket \(\d{4}\)/u },
  { rot: 'da/kernetemperatur', grense: 75, enhet: 'C', utsagn: /(kun bakterier på overfladen, skriver Fødevarestyrelsen \(\d{4}\)|Fødevarestyrelsen \(\d{4}\): Gravide skal gennemstege kødet; undgå svin, lam og vildt, der ikke er gennemstegt; toxoplasma ødelægges ved over 67 °C)/u },
  { rot: 'en/internal-temperature', grense: 145, enhet: 'F', utsagn: /(federal minimum|safe at|raw ham needs|raw beef roast is safe)[^.]*145°F|145°F[^.]*FoodSafety/u },
];
// Fisk har parasittregelen i stedet for et utsagn om overflaten: myndighetene har ikke noe slikt utsagn for fisk.
const kortsvar = (fil) => {
  const h = readFileSync(fil, 'utf8');
  return les((h.match(/<div class="(?:answer|kortsvar)">([\s\S]*?)<\/div>/) ?? h.match(/<p class="lead">([\s\S]*?)<\/p>/))?.[1] ?? '').replace(/\s+/g, ' ').trim();
};
const sider = (rot) => readdirSync(rot).filter((n) => existsSync(`${rot}/${n}/index.html`)).map((n) => `${rot}/${n}/`);

for (const { rot, grense, enhet, utsagn } of SPRAK) {
  test(`${rot}: myndighetens utsagn står før grader under ${grense} °${enhet}`, () => {
    const feil = [];
    for (const sti of sider(rot).filter((s) => !IKKE_HELT_STYKKE.test(s))) {
      const t = kortsvar(`${sti}index.html`);
      const grader = [...t.matchAll(new RegExp(`(\\d+)(?:\\s*(?:-|–|til|till|to)\\s*\\d+)?\\s*°${enhet}`, 'gu'))];
      const under = grader.filter((m) => Number(m[1]) < grense);
      if (!under.length) continue;
      const u = utsagn.exec(t);
      if (!u || u.index > under[0].index) feil.push(`${sti}: ${t}`);
    }
    assert.deepEqual(feil, []);
  });
  test(`${rot}: kortsvaret er kort nok for appen og bruker gradtegn`, () => {
    for (const sti of sider(rot)) {
      const t = kortsvar(`${sti}index.html`);
      assert.ok(t.length <= 500, `${sti}: ${t.length} tegn`);
      assert.doesNotMatch(t, /[º˚]/u, sti);
      assert.doesNotMatch(t, /lenger ned|nedenfor|längre ned|längere nede|længere nede|further down|tabellen (under|nedan)/iu, `${sti} peker på siden`);
    }
  });
}

test('spørsmålssvar med en stekegrad under grensen er merket som smaksråd', () => {
  const feil = [];
  for (const { rot, grense } of SPRAK.filter((s) => s.enhet === 'C')) {
    for (const sti of sider(rot).filter((s) => !IKKE_HELT_STYKKE.test(s))) {
      const h = readFileSync(`${sti}index.html`, 'utf8');
      const svar = [...h.matchAll(/<h2 data-sporsmal>[^<]*<\/h2>\n<p>([\s\S]*?)<\/p>|<summary>[\s\S]*?<\/summary><p>([\s\S]*?)<\/p>/g)].map((m) => les(m[1] ?? m[2]));
      for (const a of svar) {
        // Myndighetens egne tall er ikke smaksråd: bare bransjens del av svaret teller.
        const bransje = a.replace(/[”»][^”»«]*[”«]\s*\((?:Mattilsynet|FHI|Livsmedelsverket|Fødevarestyrelsen), \d{4}\)/gu, ' ').split(/(?<=[.!?:])\s+/u).filter((s) => !/Mattilsynet|FHI|Livsmedelsverket|Fødevarestyrelsen/u.test(s)).join(' ').replaceAll('º', '°');
        const under = [...bransje.matchAll(/(\d+)(?:\s*(?:-|–|til|till)\s*\d+)?\s*°C/gu)].some((m) => Number(m[1]) >= 30 && Number(m[1]) < grense);
        if (under && !/smaksråd|smakråd|smagsråd|trygghetsgrense|säkerhetsgräns|sikkerhedsgrænse/iu.test(a)) feil.push(`${sti}: ${a}`);
      }
    }
  }
  assert.deepEqual(feil, []);
});
