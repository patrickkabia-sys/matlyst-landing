// Håndskrevne spørsmålssvar skal ikke gjengi halve tider eller temperaturer: alle minutt- og gradtall i kildesetningen
// svaret bygger på, skal stå i svaret. Unntak står i UNNTAK med grunnen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAMILIER } from '../scripts/familier/register.mjs';
import { SPORSMAL, HELE_STYKKER } from '../scripts/familier/svar-forst.mjs';
import { OMSKREVET } from '../scripts/familier/svar-omskrevet.mjs';

const les = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ');
const PREFIKS = { nb: '', sv: 'sv/', da: 'da/', en: 'en/' };
const RADER = new Map();
for (const f of FAMILIER) {
  for (const [marked, m] of Object.entries(f.markeder)) {
    let data;
    try { data = JSON.parse(readFileSync(new URL(`data.${marked}.json`, f.mappe), 'utf8')); } catch { continue; }
    for (const rad of data.rader ?? []) RADER.set(`${PREFIKS[marked]}${m.rot}${rad.slug}/`, rad);
  }
}

// Bare familiene der svaret er en framgangsmåte (tider og ovnstemperatur). Stegegrader på kjernetemperatursidene er valg, ikke steg.
const FAMILIER_MED_STEG = /(^|\/)(steketid|tillagningstid|stegetid|cooking-times|airfryer|air-fryer)\//u;
const MAALENHET = /minutt|minut|minute|°\s?[CF]|grader/iu;
const tallene = (t) => new Set((les(t).match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(',', '.')));

// Tallet hører til en annen setning om samme kilde: en annen stykning, metode eller bruk enn den svaret gjelder.
const UNNTAK = {
  'steketid/ribbe/': '30 minutter er oppvarming av ferdig ribbe, ikke steking',
  'steketid/kalkun/': '45 minutter er tillegget for fylt kalkun, 160 °C er steking i pose',
  'sv/tillagningstid/kalkon/': '225 °C er et annet recept (Hellberg)',
  'sv/tillagningstid/julskinka/': '45 kommer fra tiden per kilo, svaret gjelder innertemperatur',
  'sv/tillagningstid/lammstek/': '3 minutter gjelder kotelett',
  'sv/tillagningstid/biff-i-panna/': '4 minutter gjelder en tykkere biff',
  'da/stegetid/flaeskesteg/': '65 °C hører til en annen kildes metode',
  'da/stegetid/roastbeef/': 'rød, gjennemstegt, udtagning og hvile står i tabellen',
  'da/stegetid/lammekoelle/': 'kernetemperaturene står i tabellen, svaret gjelder tid',
  'da/stegetid/svinemoerbrad/': 'kernetemperaturen står i tabellen, svaret gjelder tid',
  'en/cooking-times/roast-beef/': '35 minutter gjelder en annen stykning',
  'sv/airfryer/lax/': '10 til 12 minutter og 52 °C gjelder torsk',
  'sv/airfryer/kycklingben/': '75 °C er en annen kilde (OBH Nordica), tabellen viser begge',
  'sv/airfryer/kycklingvingar/': '30 minutter er valgfri marinering og bløtlegging av spyd',
  'sv/airfryer/klyftpotatis/': '30 minutter er valgfri bløtlegging',
  'sv/airfryer/koka-agg/': '1 til 2 minutter er justering etter smak',
  'sv/airfryer/fiskpinnar/': '225 °C og 12 minutter gjelder ovn, 1 minutt er hviletid ved servering',
  'da/airfryer/laks/': '15 minutter gjelder Actifry',
  'da/airfryer/andebryst/': '68 °C er forfatterens egen smak for rosa kjøtt',
  'da/airfryer/kyllingelaar/': '30 minutter gjelder hele lår i en annen kilde',
};

export function mangler(sti, svar) {
  const rad = RADER.get(sti);
  if (!rad || !FAMILIER_MED_STEG.test(sti)) return [];
  const iSvaret = tallene(svar);
  const setninger = new Map();
  for (const t of Object.values(rad.tall ?? {})) {
    if (!MAALENHET.test(t.enhet ?? '')) continue;
    // I airfryer-familiene står oppskriftens steg i hver sin setning (8 minutter, vend, 4 minutter), så der samles hele kilden.
    const nokkel = /(^|\/)(airfryer|air-fryer)\//u.test(sti) ? t.kilde : t.merknad;
    if (!setninger.has(nokkel)) setninger.set(nokkel, []);
    setninger.get(nokkel).push(String(t.verdi));
  }
  const ut = [...setninger.values()].filter((v) => v.some((n) => iSvaret.has(n))).flat().filter((n) => !iSvaret.has(n));
  return [...new Set(ut)];
}

test('håndskrevne svar mangler ingen minutt- eller gradtall fra kildesetningen', () => {
  const feil = [];
  const vist = (sti) => [...readFileSync(`${sti}index.html`, 'utf8').matchAll(/<h2 data-sporsmal>[^<]*<\/h2>\n<p>([^<]*)<\/p>/g)].map((m) => Object.values(HELE_STYKKER).reduce((t, { merke }) => t.replace(` ${merke}`, ''), les(m[1])));
  const haand = new Set([...Object.values(OMSKREVET), ...Object.values(SPORSMAL).flatMap((l) => l.map(([, a]) => a))]);
  for (const sti of RADER.keys()) {
    let svar;
    try { svar = vist(sti); } catch { continue; }
    for (const a of svar.filter((x) => haand.has(x))) {
      const m = mangler(sti, a);
      if (m.length && !UNNTAK[sti]) feil.push(`${sti} mangler ${m.join(', ')}: ${a}`);
    }
  }
  assert.deepEqual(feil, []);
});

test('vakten ser halve steketider', () => {
  assert.deepEqual(mangler('sv/airfryer/hamburgare/', 'Ställ in 180 °C: 8 minuter.'), ['4']);
});
