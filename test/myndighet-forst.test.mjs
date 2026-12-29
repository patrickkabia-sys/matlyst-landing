// Mattrygghet: på sider for storfe, lam og svin med en stekegrad under myndighetens tall står myndighetens setning først,
// og rådet til risikogrupper er med. På svensk og dansk står landets egen myndighet først også for fugl og fisk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { setninger, lavesteGrad } from '../scripts/familier/svar-forst.mjs';

const les = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const fil = (sti) => readFileSync(`${sti}index.html`, 'utf8');
const hoved = (h) => les(h.match(/<main\b[\s\S]*?<\/main>/)?.[0].replace(/<script[\s\S]*?<\/script>/g, '') ?? '');
const kortsvar = (h) => les((h.match(/<div class="(?:answer|kortsvar)">([\s\S]*?)<\/div>/) ?? h.match(/<p class="lead">([\s\S]*?)<\/p>/))?.[1] ?? '');

const KJOTT = /\/(biff|entrecote|culotte|flankstek|cote-de-boeuf|t-bone|tomahawk|wagyu|ytrefilet|oksefilet|roastbiff|lammelar|lammefilet|svinefilet|svinestek|svinenakke|svinekoteletter|boef|roastbeef|bavette|flanksteak|flat-iron-steak|kalv|flaeskesteg|svinemoerbrad|nakkesteg|lammekoelle|entrecote|oxfile|rostbiff|ryggbiff|picanha|notkott-och-lamm|griskott|flaskfile|julskinka|flaskstek)\/$/u;
const SAMLE = ['kjernetemperatur/', 'sv/innertemperatur/', 'da/kernetemperatur/', 'airfryer/', 'da/stegetid/', 'da/juleaften/', 'da/nytaarsmiddag/', 'blogg/kjernetemperatur/', 'sv/blogg/innertemperatur/', 'da/blog/kernetemperatur/'];
const REGEL = {
  nb: { grense: 75, myndighet: /Mattilsynet \(\d{4}\)/u, risiko: /Gravide [^.]*gjennomstekt[^.]*FHI \(\d{4}\)/u },
  sv: { grense: 70, myndighet: /Livsmedelsverket \(\d{4}\)/u, risiko: /Gravida och personer med kraftigt nedsatt immunförsvar[^.]*60 till 65 °C[^.]*Livsmedelsverket \(\d{4}\)/u },
  da: { grense: 75, myndighet: /Fødevarestyrelsen \(\d{4}\)/u, risiko: /(Gravide|gravide) skal gennemstege kødet/u },
};
const sprak = (sti) => /^(sv|da)\//u.exec(sti)?.[1] ?? 'nb';
const alle = readdirSync('.', { recursive: true }).filter((f) => f.endsWith('index.html') && !/^(node_modules|en)\//u.test(f)).map((f) => f.slice(0, -'index.html'.length));
const under = (tekst, grense) => [...tekst.matchAll(/(\d+)(?:\s*(?:-|–|til|till)\s*\d+)?\s*(?:°C|grader)/gu)].find((m) => Number(m[1]) >= 45 && Number(m[1]) < grense);
const sider = [...alle.filter((s) => KJOTT.test(`/${s}`) && /(temperatur|steketid|stegetid|tillagningstid|airfryer)\//u.test(s)), ...SAMLE]
  .filter((s) => under(hoved(fil(s)), REGEL[sprak(s)].grense));

test('sider med stekegrad under myndighetens tall: myndigheten står først, og rådet til risikogrupper er med', () => {
  assert.ok(sider.length > 50, `fant ${sider.length}`);
  const feil = sider.flatMap((sti) => {
    const r = REGEL[sprak(sti)];
    const t = hoved(fil(sti));
    const s = setninger(t);
    const grad = s.findIndex((x) => under(x, r.grense));
    const forst = (m) => { const i = s.findIndex((x) => m.test(x)); return i >= 0 && i <= grad; };
    return forst(r.myndighet) && forst(r.risiko) ? [] : [`${sti}: ${t.slice(0, 160)}`];
  });
  assert.deepEqual(feil, []);
});

test('kortsvaret på sider for storfe, lam og svin står på egne bein', () => {
  const feil = sider.filter((s) => KJOTT.test(`/${s}`)).flatMap((sti) => {
    const r = REGEL[sprak(sti)];
    const t = kortsvar(fil(sti));
    if (!under(t, r.grense) && sprak(sti) === 'nb') return [];
    return r.myndighet.test(t) && r.risiko.test(t) && t.length <= 500 ? [] : [`${sti} (${t.length}): ${t}`];
  });
  assert.deepEqual(feil, []);
});

const FORST = [
  [/^sv\/(innertemperatur\/kyckling|tillagningstid\/(hel-kyckling|kycklingfile|kalkon)|airfryer\/(hel-kyckling|kycklingfile|kycklingben|kycklingvingar))\/$/u, /^Genomstek alltid kyckling, skriver Livsmedelsverket \(\d{4}\)/u],
  [/^sv\/innertemperatur\/kalkon\/$/u, /^Salmonella dör nästan direkt vid cirka 70 grader, skriver Livsmedelsverket \(\d{4}\)/u],
  [/^sv\/(tillagningstid\/lax-i-ugn|airfryer\/lax)\/$/u, /^[^.]*55 till 60 °C i en minut, skriver Livsmedelsverket \(\d{4}\)/u],
  [/^da\/(kernetemperatur\/kylling|stegetid\/(hel-kylling|kyllingebryst)|airfryer\/(kyllingebryst|kyllingelaar|hel-kylling))\/$/u, /^Kylling bør være gennemstegt, skriver Fødevarestyrelsen \(\d{4}\)/u],
  [/^da\/(kernetemperatur\/(kalkun|and)|stegetid\/(kalkun|and)|airfryer\/andebryst)\/$/u, /^Fjerkræ bør være helt gennemstegt, skriver Fødevarestyrelsen \(\d{4}\)/u],
];
test('svensk og dansk fugl og fisk: myndigheten først i kortsvaret', () => {
  let antall = 0;
  const feil = alle.flatMap((sti) => FORST.filter(([side]) => side.test(sti)).slice(-1).flatMap(([, start]) => {
    antall += 1;
    const t = kortsvar(fil(sti));
    return start.test(t) && t.length <= 500 ? [] : [`${sti} (${t.length}): ${t.slice(0, 160)}`];
  }));
  assert.ok(antall >= 20, `fant ${antall}`);
  assert.deepEqual(feil, []);
});

test('svenske og danske bloggen viser ikke norske kilder for temperatur', () => {
  for (const sti of ['sv/blogg/innertemperatur/', 'da/blog/kernetemperatur/']) assert.doesNotMatch(fil(sti), /Mattilsynet|MatPrat|matprat\.no|mattilsynet\.no|images\/blogg\/(sv|da)\/kjernetemp/u, sti);
});

test('foreldede påstander om manglende tall er borte', () => {
  assert.doesNotMatch(fil('sv/innertemperatur/'), /För fisk har vi inte hittat någon siffra/u);
  assert.doesNotMatch(fil('da/stegetid/laks-i-ovn/'), /ikke fundet et tal fra Fødevarestyrelsen/u);
  for (const s of ['flaeskesteg', 'svinemoerbrad', 'nakkesteg', 'lammekoelle']) assert.doesNotMatch(fil(`da/kernetemperatur/${s}/`), /Vi fandt ingen kernetemperatur/u, s);
});

// Et smaksråd-merke uten navngitt bransjekilde i samme setning kan leses som at det gjelder myndighetens råd foran.
const MERKEORD = /smaksråd|smakråd|smagsråd|trygghetsgrense|säkerhetsgräns|sikkerhedsgrænse/iu;
const BRANSJE = /MatPrat|Gilde|Svenskt Kött|Svensk Fågel|Arla|Madens Verden|Landbrug & Fødevarer|Danish Crown/u;
// Sitert ordrett fra bransjekilden, og kilden står rett foran i samme avsnitt.
const SITAT = /»Temperaturer markeret som "kulinarisk"/u;
const blokker = (h) => {
  const main = (h.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<\/(?:p|h\d|li|tr|td|th|div|summary|details|dt|dd|section)>/g, '¶');
  const json = [...h.matchAll(/"(?:text|description)":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  return [...main.split('¶'), ...json, h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''].map(les).filter((t) => MERKEORD.test(t));
};
export const utenKilde = (tekst) => setninger(tekst).filter((s) => MERKEORD.test(s) && !BRANSJE.test(s) && !SITAT.test(s));

test('smaksrådsmerket navngir bransjekilden i samme setning', () => {
  assert.equal(utenKilde('Till gravida skriver Livsmedelsverket: ”Hetta upp till minst 60 - 65 ºC.” (Livsmedelsverket, 2026) Det är ett smakråd, inte en säkerhetsgräns.').length, 1);
  assert.equal(utenKilde('Stekgraderna från Svenskt Kött är smakråd.').length, 0);
  const feil = alle.flatMap((sti) => blokker(fil(sti)).flatMap(utenKilde).map((s) => `${sti}: ${s}`));
  assert.deepEqual([...new Set(feil)], []);
});

test('graden leses også når kilden skriver ºC', () => {
  assert.equal(lavesteGrad('Hetta upp helt kött till minst 60 - 65 ºC.'), 60);
});
