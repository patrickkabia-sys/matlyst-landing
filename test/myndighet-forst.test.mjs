// Mattrygghet: på hver side med en stekegrad under myndighetens tall står myndigheten først, og rådet til risikogrupper
// er med der det gjelder hele stykker. Grensene, tallene i setningene og sidelistene utledes av sitatene i datafilene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { setninger, lavesteGrad } from '../scripts/familier/svar-forst.mjs';
import { KILDE_FOR, foran } from '../scripts/familier/myndighet.mjs';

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
  const setning = new RegExp(`Salmonella dör nästan direkt vid ca ${SALMONELLA} (?:grader|°C), och vid lägre temperaturer, till exempel ${SALMONELLA_LAVERE} grader, tar det något längre tid, skriver Livsmedelsverket`, 'u');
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
    if (r.marked === 'sv' && kilde === 'lmv-salmonellasida' && /kalkon/u.test(r.slug) && !r.sti.includes('airfryer')) return [[r.sti, new RegExp(`^Salmonella dör nästan direkt vid cirka ${SALMONELLA} °C, skriver Livsmedelsverket`, 'u')]];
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

// Kildene: appen leser kildelista, så en setning som navngir en myndighet må ha kilden der.
const ADRESSER = new Map();
for (const marked of Object.keys(ROT)) for (const familie of Object.keys(ROT[marked])) {
  for (const [id, k] of Object.entries(JSON.parse(readFileSync(`scripts/familier/${familie}/data.${marked}.json`, 'utf8')).kilder)) {
    ADRESSER.set(id, (ADRESSER.get(id) ?? new Set()).add(k.adresse));
  }
}
const jsonTekster = (h) => [...h.matchAll(/"(?:text|description)":"((?:[^"\\]|\\.)*)"/g)].map((m) => les(m[1]));
const kildelenker = (h) => [...(h.match(/<ol class="kilder"[\s\S]*?<\/ol>/g) ?? []).join(' ').matchAll(/href="([^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
const familiesider = alle.filter((s) => Object.values(ROT).some((f) => Object.values(f).some((rot) => s.startsWith(rot))));

test('myndighetens setning har kilden sin i sidens kildeliste', () => {
  let brukt = 0;
  const feil = familiesider.flatMap((sti) => {
    const h = fil(sti);
    const tekster = [hoved(h), ...jsonTekster(h)].join(' ');
    const lenker = kildelenker(h);
    return [...KILDE_FOR].filter(([setning]) => tekster.includes(setning)).flatMap(([setning, kilder]) => {
      brukt += 1;
      return kilder.filter((valg) => !valg.some((id) => [...(ADRESSER.get(id) ?? [])].some((a) => lenker.includes(a)))).map((valg) => `${sti}: ${valg[0]} mangler for «${setning.slice(0, 50)}»`);
    });
  });
  assert.ok(brukt > 60, `${brukt} bruk`);
  assert.deepEqual(feil, []);
});

test('en myndighet som siteres med år i kortsvar eller spørsmålssvar, står i kildelista', () => {
  const DOMENE = { Mattilsynet: 'mattilsynet.no', FHI: 'fhi.no', Livsmedelsverket: 'livsmedelsverket.se', Fødevarestyrelsen: 'foedevarestyrelsen.dk' };
  const feil = familiesider.flatMap((sti) => {
    const h = fil(sti);
    const tekst = [kortsvar(h), ...jsonTekster(h)].join(' ');
    return Object.entries(DOMENE).filter(([navn, domene]) => new RegExp(`${navn}(?: \\(|, )\\d{4}`, 'u').test(tekst) && !kildelenker(h).some((l) => l.includes(domene))).map(([navn]) => `${sti}: ${navn}`);
  });
  assert.deepEqual(feil, []);
});

const svarene = (h) => [
  ...[...h.matchAll(/"acceptedAnswer":\{"@type":"Answer","text":"((?:[^"\\]|\\.)*)"/g)].map((m) => les(m[1])),
  ...[...h.matchAll(/<h2 data-sporsmal>[^<]*<\/h2>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => les(m[1])),
  // De synlige svarene: de norske står ikke alltid i JSON-LD.
  ...[...h.matchAll(/<details[^>]*><summary>[\s\S]*?<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((m) => les(m[1])),
];

test('dansk svin, lam og andebryst: spørsmålssvar med grad under grensen åpner med Fødevarestyrelsen', () => {
  const svin = HELE.filter((r) => r.marked === 'da' && r.sitater.some(([k, s]) => k === 'fvst-toxoplasma' && s.includes(`${TOXO_DA} grader`)));
  const sidene = [...svin.map((r) => [r.sti, `Toxoplasma ødelægges ved over ${TOXO_DA} °C, skriver Fødevarestyrelsen`]), ['da/airfryer/andebryst/', 'Fjerkræ bør være helt gennemstegt, skriver Fødevarestyrelsen']];
  let sett = 0;
  const feil = sidene.flatMap(([sti, start]) => svarene(fil(sti)).filter((a) => forsteUnder(a, GRENSE.da)).filter((a) => { sett += 1; return !a.startsWith(start) && !a.startsWith('Fødevarestyrelsen'); }).map((a) => `${sti}: ${a}`));
  assert.ok(sett >= 10, `${sett} svar`);
  assert.deepEqual(feil, []);
  assert.match(svarene(fil('da/juleaften/')).find((a) => a.includes(`over ${TOXO_DA} °C`)), /^Fødevarestyrelsen \(\d{4}\)/u);
});

test('svensk laks: svar med grad under parasittgrensen har Livsmedelsverket først og smakråd-merke', () => {
  const PARASITT = Number(/(\d+)-\d+ °C/u.exec(sitat('sv', 'lmv-pseudoterranova', /Pseudoterranova/u))[1]);
  for (const sti of ['sv/tillagningstid/lax-i-ugn/', 'sv/airfryer/lax/']) {
    const lave = svarene(fil(sti)).filter((a) => forsteUnder(a, PARASITT));
    assert.ok(lave.length, sti);
    for (const a of lave) {
      assert.match(a, /^Parasite[^.]*, skriver Livsmedelsverket \(\d{4}\)/u, sti);
      assert.match(a, /smakråd/u, sti);
    }
    assert.match(main(fil(sti)).replace(/<section class="faq">[\s\S]*$/u, ''), /smakråd/u, `${sti}: merket ved tabellen`);
  }
});

test('norske sider: rådet om nedsatt immunforsvar og parasittsetningen står på siden', () => {
  const gravid = familiesider.filter((s) => sprak(s) === 'nb' && RISIKO.nb(kortsvar(fil(s))));
  assert.ok(gravid.length >= 17, `${gravid.length}`);
  assert.deepEqual(gravid.filter((s) => !/immunforsvar[^.]*FHI \(\d{4}\)|[Ii]mmunsupprimerte/u.test(hoved(fil(s)))), []);
  assert.match(hoved(fil('steketid/laks-i-ovn/')), /dreper de fleste parasitter, skriver Mattilsynet \(\d{4}\)/u);
});

// Et merke rett etter en setning om fugl leses som at tallet for fuglen er smaksråd.
const FUGL_ORD = /kylling|kyckling|kalkun|kalkon|fjerkræ|andebryst/iu;
const fuglemerket = (blokk) => {
  const s = setninger(blokk);
  return s.filter((x, i) => MERKEORD.test(x) && !AVGRENSET.test(x) && (FUGL_ORD.test(x.replaceAll('Svensk Fågel', '')) || FUGL_ORD.test((s[i - 1] ?? '').replaceAll('Svensk Fågel', ''))));
};

test('ingen setning om fugl får smaksråd-merke, heller ikke på samle- og høytidssider', () => {
  assert.equal(fuglemerket('Arla anger 65 °C för kalkon. Det är ett smakråd, inte en säkerhetsgräns.').length, 1);
  const feil = alle.flatMap((sti) => blokker(fil(sti)).flatMap(fuglemerket).map((x) => `${sti}: ${x}`));
  assert.deepEqual([...new Set(feil)], []);
});

// Et svar leses alene: myndigheten må være nevnt før bransjens tall under grensen, ikke etter det i samme setning.
export const myndighetForstISvaret = (svar, marked) => {
  const s = setninger(svar);
  const grad = s.findIndex((x) => forsteUnder(x, GRENSE[marked]));
  if (grad < 0) return true;
  if (s.slice(0, grad).some((x) => MYNDIGHET[marked].test(x))) return true;
  const m = MYNDIGHET[marked].exec(s[grad]);
  return Boolean(m) && (m.index < forsteUnder(s[grad], GRENSE[marked]).ved || !BRANSJE.test(s[grad]));
};

test('spørsmålssvar med grad under grensen nevner myndigheten før bransjens tall', () => {
  assert.equal(myndighetForstISvaret('MatPrat (2026) oppgir 68 °C, mens Mattilsynet definerer gjennomstekt som minimum 75 °C.', 'nb'), false);
  assert.equal(myndighetForstISvaret('Svenskt Kött (2024) anger 55 °C.', 'sv'), false);
  let sett = 0;
  const feil = alle.flatMap((sti) => [...new Set(svarene(fil(sti)))].filter((a) => forsteUnder(a, GRENSE[sprak(sti)])).filter((a) => { sett += 1; return !myndighetForstISvaret(a, sprak(sti)); }).map((a) => `${sti}: ${a}`));
  assert.ok(sett > 60, `${sett} svar`);
  assert.deepEqual(feil, []);
});

test('dansk juleaften: toxoplasmatallet står før flæskestegens lavere grad i hvert avsnitt', () => {
  const avsnitt = [...main(fil('da/juleaften/')).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => les(m[1])).filter((t) => t.includes(`over ${TOXO_DA} °C`) && forsteUnder(t, TOXO_DA));
  assert.ok(avsnitt.length >= 2, `${avsnitt.length}`);
  assert.deepEqual(avsnitt.filter((t) => t.indexOf(`over ${TOXO_DA} °C`) > forsteUnder(t, TOXO_DA).ved), []);
});

test('rådet om nedsatt immunforsvar på samlesiden står under Mattilsynets tall', () => {
  const h = main(fil('kjernetemperatur/'));
  const del = h.split(/(?=<h2\b)/u).find((x) => les(x).includes('immunforsvar') && x.startsWith('<h2'));
  assert.match(del, /^<h2[^>]*>Mattilsynets tall/u);
});

// Rådet til gravide og tallet står først: visningen kan kutte kortsvaret, og da skal det viktigste allerede være lest.
const FORST = 150;
const APNING = {
  nb: [/Gravide bør spise kjøttet fullstendig gjennomstekt på grunn av toksoplasmose, skriver FHI \(\d{4}\)/u],
  sv: [/Gravida och personer med kraftigt nedsatt immunförsvar/u, new RegExp(`minst ${TOXO_SV_MIN}-${TOXO_SV_MAKS} °C`, 'u')],
  da: [/[Gg]ravide skal gennemstege kødet/u],
};
const OVERFLATE = /overflat|overflad|ytan blir/iu;
// Sidene der åpningen har rådet til gravide: stykksider og samlesider for storfe, kalv, svin og lam.
const RISIKOSIDER = [...alle.filter((s) => foran(s)?.setninger.some((x) => RISIKO[sprak(s)](x))), 'airfryer/biff/'];

test('storfe, kalv, svin og lam: rådet til gravide og tallet er komplett i de første 150 tegnene av kortsvaret', () => {
  for (const [marked, antall] of [['nb', 19], ['sv', 11], ['da', 22]]) {
    assert.ok(RISIKOSIDER.filter((s) => sprak(s) === marked).length >= antall, `${marked}: ${RISIKOSIDER.filter((s) => sprak(s) === marked).length}`);
  }
  const feil = RISIKOSIDER.flatMap((sti) => {
    const k = kortsvar(fil(sti));
    const forst = k.slice(0, FORST);
    // Norsk råd til gravide har ikke noe tall i kilden. Dansk svin og lam har et tall fra Fødevarestyrelsen. For okse og kalv oppgir den ingen grad til gravide.
    const krav = [...APNING[sprak(sti)], ...(sprak(sti) === 'da' && k.includes(`over ${TOXO_DA} °C`) ? [new RegExp(`over ${TOXO_DA} °C`, 'u')] : [])];
    return krav.every((r) => r.test(forst)) && k.length <= 500 ? [] : [`${sti} (${k.length}): ${forst}`];
  });
  assert.deepEqual(feil, []);
});

test('rådet til gravide står før overflatesetningen i kortsvaret', () => {
  const med = RISIKOSIDER.filter((s) => OVERFLATE.test(kortsvar(fil(s))));
  assert.ok(med.filter((s) => sprak(s) === 'sv').length === 11, med.join(', '));
  assert.ok(med.length >= 40, `${med.length}`);
  assert.deepEqual(med.filter((s) => {
    const k = kortsvar(fil(s));
    return k.search(APNING[sprak(s)][0]) > k.search(OVERFLATE);
  }), []);
});

// Rådet til alle om svin, lam og vilt skal ikke kuttes bort, ellers ser det ut som bare gravide må gjennomsteke.
test('dansk svin og lam: rådet til alle er komplett i de første 150 tegnene av kortsvaret', () => {
  const sider = RISIKOSIDER.filter((s) => sprak(s) === 'da' && foran(s).setninger.some((x) => x.includes(`over ${TOXO_DA} °C`)));
  assert.equal(sider.length, 10, sider.join(', '));
  assert.deepEqual(sider.filter((s) => !kortsvar(fil(s)).slice(0, FORST).includes('undgå svin, lam og vildt, der ikke er gennemstegt;')), []);
});

// Står rådet om svekket immunforsvar etter «Ellers», leses gruppen som en av de andre.
test('norsk: rådet om nedsatt immunforsvar står før overflaterådet når begge er i kortsvaret', () => {
  const begge = RISIKOSIDER.map((s) => [s, kortsvar(fil(s))]).filter(([s, k]) => sprak(s) === 'nb' && /immunforsvar/u.test(k) && OVERFLATE.test(k));
  assert.ok(begge.length >= 3, `${begge.length}`);
  assert.deepEqual(begge.filter(([, k]) => k.indexOf('immunforsvar') > k.search(OVERFLATE)).map(([s]) => s), []);
});

test('overflaterådet på stykksidene åpner med bindeordet', () => {
  const krav = { nb: /(?<=\. )Ellers er det nok at overflatene blir godt stekt/u, sv: /(?<=\. )För övriga räcker det att ytan blir/u };
  // Svensk: bare stykksidene har to råd. Samlesiden, flaskfile og julskinka har ikke overflaterådet.
  const sider = RISIKOSIDER.filter((s) => sprak(s) === 'nb' || /^sv\/innertemperatur\/[^/]+\/$/u.test(s));
  assert.equal(sider.length, 30, sider.join(', '));
  assert.deepEqual(sider.filter((s) => !krav[sprak(s)].test(kortsvar(fil(s)))), []);
});
