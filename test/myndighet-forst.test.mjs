// Mattrygghet: på hver side med en stekegrad under myndighetens tall står myndigheten først, og rådet til risikogrupper
// er med der det gjelder hele stykker. Grensene, tallene i setningene og sidelistene utledes av sitatene i datafilene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { setninger, lavesteGrad } from '../scripts/familier/svar-forst.mjs';

const les = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const fil = (sti) => readFileSync(`${sti}index.html`, 'utf8');
const main = (h) => h.match(/<main\b[\s\S]*?<\/main>/)?.[0].replace(/<script[\s\S]*?<\/script>/g, '') ?? '';
// Hver blokk får punktum, så en overskrift eller tabellcelle ikke flyter inn i neste setning.
const hoved = (h) => les(main(h).replace(/<\/(?:h\d|li|tr|th|td|summary|dt|dd|p|div)>/g, '. '));
const kortsvar = (h) => les((h.match(/<div class="(?:answer|kortsvar)">([\s\S]*?)<\/div>/) ?? h.match(/<p class="lead">([\s\S]*?)<\/p>/))?.[1] ?? '');
const beskrivelse = (h) => les(h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
const sprak = (sti) => /^(sv|da)\//u.exec(sti)?.[1] ?? 'nb';
const alle = readdirSync('.', { recursive: true }).filter((f) => f.endsWith('index.html') && !/^(node_modules|en)\//u.test(f)).map((f) => f.slice(0, -'index.html'.length));

const ROT = {
  nb: { kjernetemperatur: 'kjernetemperatur/', steketid: 'steketid/', airfryer: 'airfryer/' },
  sv: { kjernetemperatur: 'sv/innertemperatur/', steketid: 'sv/tillagningstid/', airfryer: 'sv/airfryer/' },
  da: { kjernetemperatur: 'da/kernetemperatur/', steketid: 'da/stegetid/', airfryer: 'da/airfryer/' },
};
// Hver rad med sitatene som [kildeId, sitat]. Norsk airfryer har kilde-id som nøkkel, resten «kildeId|sitat».
const RADER = Object.entries(ROT).flatMap(([marked, familier]) => Object.entries(familier).flatMap(([familie, rot]) => {
  const data = JSON.parse(readFileSync(`scripts/familier/${familie}/data.${marked}.json`, 'utf8'));
  return data.rader.map((r) => ({
    marked,
    slug: r.slug,
    sti: `${rot}${r.slug}/`,
    tall: Object.values(r.tall),
    sitater: Object.entries(r.tekst ?? {}).map(([k, v]) => (marked === 'nb' && familie === 'airfryer' ? [k.split(':')[0], v] : [v.split('|')[0], v.split('|').slice(1).join('|')])),
  }));
}));
const sitat = (marked, kilde, monster) => {
  for (const r of RADER.filter((x) => x.marked === marked)) for (const [k, s] of r.sitater) if (k === kilde && monster.test(s)) return s;
  throw new Error(`Fant ikke sitatet ${kilde} ${monster}`);
};
const tallene = (s) => [...s.matchAll(/\d+/gu)].map((m) => Number(m[0]));
const [SALMONELLA, SALMONELLA_LAVERE] = tallene(sitat('sv', 'lmv-salmonellasida', /Salmonella/u));
const [TOXO_SV_MIN, TOXO_SV_MAKS] = tallene(sitat('sv', 'lmv-toxoplasma', /vilt till minst/u));
const [TOXO_DA] = tallene(sitat('da', 'fvst-toxoplasma', /over \d+ grader/u));
const myndighetstall = (marked, kilde) => Math.max(...RADER.filter((r) => r.marked === marked).flatMap((r) => r.tall).filter((t) => t.kilde === kilde).map((t) => t.verdi).filter((v) => v <= 80));
const GRENSE = { nb: myndighetstall('nb', 'mt-sommer'), sv: SALMONELLA, da: myndighetstall('da', 'fvst-varm') };

const MYNDIGHET = { nb: /Mattilsynet|FHI/u, sv: /Livsmedelsverket/u, da: /Fødevarestyrelsen/u };
const RISIKOKILDE = { nb: 'fhi', sv: 'lmv-toxoplasma', da: 'fvst-graviditet' };
const RISIKO = {
  nb: (s) => /Gravide[^.]*gjennomstekt[^.]*FHI \(\d{4}\)/u.test(s),
  sv: (s) => new RegExp(`Gravida och personer med kraftigt nedsatt immunförsvar[^.]*${TOXO_SV_MIN}-${TOXO_SV_MAKS} °C[^.]*Livsmedelsverket \\(\\d{4}\\)`, 'u').test(s),
  da: (s) => /[Gg]ravide skal gennemstege kødet/u.test(s),
};
const grader = (tekst) => [...tekst.matchAll(/(\d+)(?:\s*(?:-|–|til|till|och|og)\s*\d+)?\s*(?:°\s?C|ºC|grader)/gu)].map((m) => ({ tall: Number(m[1]), ved: m.index }));
const forsteUnder = (tekst, grense) => grader(tekst).find((g) => g.tall >= 45 && g.tall < grense);

// Sider der tallene under grensen ikke er stekegrader: varmholding, oppvarming og ovn.
const UNNTAK = [
  [/^(ukemenyer|hva-kan-jeg-lage)\//u, 'oppskriftsforslag uten egne råd om stekegrad'],
  [/^(holdbarhet|da\/holdbarhed|sv\/hallbarhet)\//u, 'oppvarming og nedkjøling av rester'],
  [/blogg?\/rester-/u, 'oppvarming og nedkjøling av rester'],
  [/^(julebord|julemiddag)\/$/u, 'varmholding av mat på bordet'],
];
const sider = alle.filter((s) => !UNNTAK.some(([re]) => re.test(s)) && forsteUnder(hoved(fil(s)), GRENSE[sprak(s)]));
const HELE = RADER.filter((r) => r.sitater.some(([k]) => k === RISIKOKILDE[r.marked]));
const FUGL_FARS = /(kylling|kyckling|kalkun|kalkon|^and$|andebryst|hakket|kottfars|kjottdeig|kjottboller|hamburger)/u;
const FISK = /(laks|lax|torsk|fisk)/u;
const SAMLE = /^((sv|da)\/)?(kjernetemperatur|innertemperatur|kernetemperatur|steketid|stegetid|tillagningstid|airfryer)\/$|blogg?\//u;
const slug = (sti) => sti.split('/').at(-2);

test('utledningen av grenser og sidelister finner noe', () => {
  assert.deepEqual([GRENSE, TOXO_SV_MIN, TOXO_DA, SALMONELLA_LAVERE], [{ nb: 75, sv: 70, da: 75 }, 60, 67, 65]);
  assert.ok(sider.length > 80, `${sider.length} sider`);
  assert.ok(HELE.length > 40, `${HELE.length} rader med risikosetning`);
});

test('sider med stekegrad under myndighetens tall: myndigheten nevnes før den første graden', () => {
  const feil = sider.flatMap((sti) => {
    const t = hoved(fil(sti));
    const grense = GRENSE[sprak(sti)];
    const s = setninger(t);
    const grad = s.findIndex((x) => forsteUnder(x, grense));
    const myndighet = s.findIndex((x) => MYNDIGHET[sprak(sti)].test(x));
    return myndighet >= 0 && myndighet <= grad ? [] : [`${sti}: ${s[grad]}`];
  });
  assert.deepEqual(feil, []);
});

test('hele stykker: rådet til risikogrupper står før den første graden, også i kortsvaret', () => {
  const feil = HELE.flatMap(({ sti, marked }) => {
    const h = fil(sti);
    const t = hoved(h);
    if (!forsteUnder(t, GRENSE[marked])) return [];
    const k = kortsvar(h);
    const s = setninger(t);
    const grad = s.findIndex((x) => forsteUnder(x, GRENSE[marked]));
    const risiko = s.findIndex((x) => RISIKO[marked](x));
    const ut = risiko >= 0 && risiko <= grad ? [] : [`${sti}: mangler før «${s[grad]}»`];
    if ((marked !== 'nb' || forsteUnder(k, GRENSE.nb)) && !(RISIKO[marked](k) && k.length <= 500)) ut.push(`${sti} kortsvar (${k.length}): ${k}`);
    return ut;
  });
  assert.deepEqual(feil, []);
});

test('dansk svin og lam: toxoplasmatallet fra Fødevarestyrelsen står i kortsvaret', () => {
  const svin = HELE.filter((r) => r.marked === 'da' && r.sitater.some(([k, s]) => k === 'fvst-toxoplasma' && s.includes(`${TOXO_DA} grader`)));
  assert.ok(svin.length >= 6);
  assert.deepEqual(svin.filter((r) => forsteUnder(kortsvar(fil(r.sti)), GRENSE.da) && !kortsvar(fil(r.sti)).includes(`over ${TOXO_DA} °C`)).map((r) => r.sti), []);
});

test('svinefilet og svinenakke: MatPrats tall står i kortsvaret, etter myndigheten', () => {
  for (const sti of ['kjernetemperatur/svinefilet/', 'kjernetemperatur/svinenakke/']) assert.match(kortsvar(fil(sti)), /FHI \(\d{4}\).*oppgir MatPrat \(\d{4}\)[^.]*gjennomstekt \d+ °C/u, sti);
});

test('svensk kalkon under salmonellatallet: Livsmedelsverkets setning står foran', () => {
  const kalkon = alle.filter((s) => s.startsWith('sv/') && /kalkon/iu.test(hoved(fil(s))) && grader(hoved(fil(s))).some((g) => g.tall === SALMONELLA_LAVERE));
  assert.ok(kalkon.length >= 4, `fant ${kalkon}`);
  const setning = new RegExp(`Salmonella dör nästan direkt vid ca ${SALMONELLA} grader, och vid lägre temperaturer, till exempel ${SALMONELLA_LAVERE} grader, tar det något längre tid, skriver Livsmedelsverket`, 'u');
  const feil = kalkon.filter((s) => {
    const t = hoved(fil(s));
    const m = setning.exec(t);
    const tallet = new RegExp(`${SALMONELLA_LAVERE} till \\d+ °C`, 'u').exec(t);
    return !m || (tallet && tallet.index < m.index);
  });
  assert.deepEqual(feil, []);
});

test('svensk og dansk fugl og fisk: myndighetens råd først i kortsvaret', () => {
  const krav = RADER.filter((r) => r.marked !== 'nb').flatMap((r) => r.sitater.flatMap(([kilde, s]) => {
    if (r.marked === 'sv' && /kyckling/u.test(r.slug) && /[Gg]enomstek alltid|alltid genomstek/u.test(s)) return [[r.sti, /^Genomstek alltid kyckling, skriver Livsmedelsverket \(\d{4}\)/u]];
    if (r.marked === 'sv' && kilde === 'lmv-salmonellasida' && /kalkon/u.test(r.slug) && !r.sti.includes('airfryer')) return [[r.sti, new RegExp(`^Salmonella dör nästan direkt vid cirka ${SALMONELLA} grader, skriver Livsmedelsverket`, 'u')]];
    if (r.marked === 'sv' && kilde === 'lmv-pseudoterranova' && FISK.test(r.slug)) return [[r.sti, new RegExp(`^[^.]*${tallene(s).join('-')} °C i en minut, skriver Livsmedelsverket`, 'u')]];
    if (r.marked === 'da' && kilde === 'fvst-varm' && /(kylling|kalkun|^and|andebryst|laks)/u.test(r.slug)) return [[r.sti, /^(Kylling|Fjerkræ|Fisk) bør være (helt )?gennemstegt, skriver Fødevarestyrelsen \(\d{4}\)/u]];
    return [];
  }));
  assert.ok(krav.length >= 20, `fant ${krav.length}`);
  assert.deepEqual(krav.filter(([sti, start]) => !start.test(kortsvar(fil(sti))) || kortsvar(fil(sti)).length > 500).map(([sti]) => `${sti}: ${kortsvar(fil(sti)).slice(0, 160)}`), []);
});

test('metabeskrivelsen har aldri en stekegrad uten myndigheten først', () => {
  const feil = sider.flatMap((sti) => {
    const d = beskrivelse(fil(sti));
    const g = forsteUnder(d, GRENSE[sprak(sti)]);
    const m = MYNDIGHET[sprak(sti)].exec(d);
    return g && !(m && m.index < g.ved) ? [`${sti}: ${d}`] : [];
  });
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

test('fiskeparasitter nevnes bare på fiskesider og samlesider', () => {
  const feil = alle.filter((s) => /Pseudoterranova|[Pp]arasiter i fisk|parasitter i fisk/u.test(hoved(fil(s))) && !SAMLE.test(s) && !FISK.test(slug(s)) && !/sushi|graved|gravad/u.test(s));
  assert.deepEqual(feil, []);
});

// Et smaksråd-merke uten navngitt bransjekilde i samme setning kan leses som at det gjelder myndighetens råd foran.
const MERKEORD = /smaksråd|smakråd|smagsråd|trygghetsgrense|säkerhetsgräns|sikkerhedsgrænse/iu;
const BRANSJE = /MatPrat|Gilde|Svenskt Kött|Svensk Fågel|Arla|Madens Verden|Landbrug & Fødevarer|Danish Crown/u;
// Sitert ordrett fra bransjekilden, og kilden står rett foran i samme avsnitt.
const SITAT = /»Temperaturer markeret som "kulinarisk"/u;
const blokker = (h) => {
  const tekst = main(h).replace(/<\/(?:p|h\d|li|tr|td|th|div|summary|details|dt|dd|section|caption)>/g, '¶');
  const json = [...h.matchAll(/"(?:text|description)":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  return [...tekst.split('¶'), ...json, h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''].map(les).filter((t) => MERKEORD.test(t));
};
export const utenKilde = (tekst) => setninger(tekst).filter((s) => MERKEORD.test(s) && !BRANSJE.test(s) && !SITAT.test(s));
// Merker som bare gjelder hele stykker. På samlesider og i bloggen, der det også står fugl, er bare disse lov.
const AVGRENSET = /hele stykker a[vf]|stekgrader för nöt och lamm|Nöt och lamm|Okse og lam|^Svin,|hele kødstykker|hele udskæringer|hel udskæring/u;

test('smaksrådsmerket navngir bransjekilden i samme setning', () => {
  assert.equal(utenKilde('Till gravida skriver Livsmedelsverket: ”Hetta upp till minst 60 - 65 ºC.” (Livsmedelsverket, 2026) Det är ett smakråd, inte en säkerhetsgräns.').length, 1);
  assert.equal(utenKilde('Stekgraderna från Svenskt Kött är smakråd.').length, 0);
  const feil = alle.flatMap((sti) => blokker(fil(sti)).flatMap(utenKilde).map((s) => `${sti}: ${s}`));
  assert.deepEqual([...new Set(feil)], []);
});

test('fjørfe og kvernet kjøtt kalles aldri smaksråd', () => {
  const fugl = RADER.filter((r) => FUGL_FARS.test(r.slug)).map((r) => r.sti).filter((sti) => alle.includes(sti));
  assert.ok(fugl.length >= 20, `fant ${fugl.length}`);
  const feil = fugl.flatMap((sti) => blokker(fil(sti)).flatMap((b) => setninger(b).filter((s) => MERKEORD.test(s) && !AVGRENSET.test(s))).map((s) => `${sti}: ${s}`));
  const samle = alle.filter((s) => SAMLE.test(s) && /kylling|kyckling|fjerkræ/iu.test(hoved(fil(s))))
    .flatMap((sti) => blokker(fil(sti)).flatMap((b) => setninger(b).filter((s) => MERKEORD.test(s) && !AVGRENSET.test(s))).map((s) => `${sti}: ${s}`));
  assert.deepEqual([...new Set([...feil, ...samle])], []);
});

test('graden leses også når kilden skriver ºC', () => {
  assert.equal(lavesteGrad('Hetta upp helt kött till minst 60 - 65 ºC.'), 60);
});
