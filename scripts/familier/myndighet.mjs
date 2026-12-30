// Mattrygghet: myndighetens setning står først i kortsvaret, med rådet til risikogruppene. Stekegradene etter er smaksråd.
// Sitatene bak setningene står i datafilene (radens `tekst`), og avsnitt() setter dem på siden med kilde i kildelista.
// Voktes av test/myndighet-forst.test.mjs.

const NB_GRAVIDE = 'Gravide bør spise kjøttet fullstendig gjennomstekt på grunn av toksoplasmose, skriver FHI (2026).';
const SV_GRAVIDA = 'Gravida och personer med kraftigt nedsatt immunförsvar kan minska risken för toxoplasma genom att hetta upp helt kött till minst 60-65 °C, enligt Livsmedelsverket (2026).';
// Gäller kött i skivor eller bit. Står i kortsvaret på varje styckdetaljsida, så den aldrig kan kuttas bort av längdgränsen.
const SV_YTA = 'För kött i skivor eller bit räcker det att ytan blir ordentligt tillagad, skriver Livsmedelsverket (2026).';
const DA_GRAVIDE = 'Gravide skal gennemstege kødet.';
// Kortsvaret åpner med rådet til gravide og tallet, komplett innen 150 tegn: visningen kan kutte teksten.
// «Ellers» og «För övriga» er vårt bindeord mellom to råd, så overflateregelen ikke leses som et unntak for gravide.
const NB_ANDRE = 'Ellers er det nok at overflatene blir godt stekt på hele kjøttstykker som biff og koteletter, skriver Mattilsynet (2023).';
const SV_GRAVIDA_FORST = 'Gravida och personer med kraftigt nedsatt immunförsvar: hetta upp helt kött till minst 60-65 °C på grund av toxoplasma, enligt Livsmedelsverket (2026).';
const SV_OVRIGA = 'För övriga räcker det att ytan blir ordentligt tillagad på kött i skivor eller bit, enligt Livsmedelsverket (2026).';
const NB_IMMUN = 'Toksoplasmose kan også gi alvorlig sykdom hos personer med alvorlig svekket immunforsvar, skriver FHI (2026).';
const SV_KYLLING = 'Genomstek alltid kyckling, skriver Livsmedelsverket (2026).';
const SV_SALMONELLA = 'Salmonella dör nästan direkt vid cirka 70 °C, skriver Livsmedelsverket (2026).';
const DA_FJERKRAE = 'Fjerkræ bør være helt gennemstegt, skriver Fødevarestyrelsen (2026).';
const NB_FISK = 'Varmebehandling til en kjernetemperatur på over 60 °C i ett minutt dreper de fleste parasitter, skriver Mattilsynet (2025) i kravene til virksomheter.';
// Smaksrådsmerket navngir alltid bransjekilden i samme setning, så det aldri kan leses om myndighetens råd foran.
const MERKE = {
  nb: { tekst: (k) => `Stekegradene fra ${k} er smaksråd, ikke trygghetsgrenser.`, og: ' og ' },
  sv: { tekst: (k) => `Stekgraderna från ${k} är smakråd, inte säkerhetsgränser.`, og: ' och ' },
  da: { tekst: (k) => `Stegegraderne fra ${k} er smagsråd, ikke sikkerhedsgrænser.`, og: ' og ' },
};
const BRANSJE = /MatPrat|Gilde|Svenskt Kött|Svensk Fågel|Arla|Madens Verden|Landbrug & Fødevarer|Danish Crown/gu;
// Norsk skriver årstallet etter kilden (MatPrat (2014)), som ellers på de norske sidene.
export const bransjekilder = (tekst, medAar = false) => [...new Set(tekst.match(BRANSJE) ?? [])]
  .map((k) => (medAar && new RegExp(`${k} \\(\\d{4}\\)`, 'u').exec(tekst)?.[0]) || k);
export function smaksmerke(marked, kilder) {
  if (!kilder.length) throw new Error('Smaksråd uten navngitt bransjekilde');
  if (marked === 'da' && kilder.join() === 'Danish Crown') return 'Tallet fra Danish Crown er et smagsråd, ikke en sikkerhedsgrænse.';
  const m = MERKE[marked];
  return m.tekst([kilder.slice(0, -1).join(', '), kilder.at(-1)].filter(Boolean).join(m.og));
}
// Samlesidene har også fugl og kjøttdeig. Der sier merket uttrykkelig at det bare gjelder hele stykker.
const HELE = {
  nb: (k) => `For hele stykker av storfe, lam og svin er stekegradene fra ${k} smaksråd, ikke trygghetsgrenser.`,
  sv: (k) => {
    const [, navn, aar = ''] = /^(.*?)( \(.*\))?$/u.exec(k);
    return `${navn}s stekgrader för nöt och lamm${aar} är smakråd, inte säkerhetsgränser.`;
  },
  da: (k) => `For hele stykker af okse, kalv, svin og lam er stegegraderne fra ${k} smagsråd, ikke sikkerhedsgrænser.`,
};
// Samlesidene: årstallene for hele stykker hentes fra sidens egne tabellrader, aldri skrevet for hånd.
// Står kilden uten år i radene, hentes året fra sidens kildeliste. Flere enn to år skrives som spenn.
const IKKE_KJOTT_RAD = /kylling|kyckling|kalkun|kalkon|andebryst|laks|torsk|kartoffel|(?<!\p{L})æg/iu;
// «And» bare med stor forbokstav, så ordet «and» i annen tekst ikke treffer.
const AND_RAD = /\bAnd\b/u;
const SPENN = { nb: (a, b) => `sider fra ${a} til ${b}`, sv: (a, b) => `sidor från ${a} till ${b}`, da: (a, b) => `sider fra ${a} til ${b}` };
export function medRadAar(marked, kilder, rik) {
  const rader = (rik.match(/<tr>.*?<\/tr>/gsu) ?? []).filter((r) => !IKKE_KJOTT_RAD.test(r) && !AND_RAD.test(r)).join(' ');
  const finn = (tekst, re) => [...new Set([...tekst.matchAll(new RegExp(re, 'gu'))].map((m) => m[1]))].sort();
  return kilder.map((k) => {
    let aar = finn(rader, `${k} \\((\\d{4})\\)`);
    if (!aar.length) aar = finn(rik, `<li>${k}[^<]*<a [^>]*>[^<]*</a> \\((\\d{4})\\)`);
    if (!aar.length) return k;
    return `${k} (${aar.length > 2 ? SPENN[marked](aar[0], aar.at(-1)) : aar.join(MERKE[marked].og)})`;
  });
}
// Kilder som på samlesidene bare har tall for fugl eller egg.
const IKKE_HELE = ['Svensk Fågel', 'Arla'];
export function samlemerke(marked, kilder) {
  const k = kilder.filter((x) => !IKKE_HELE.some((y) => x.startsWith(y)));
  if (!k.length) throw new Error('Smaksråd uten navngitt bransjekilde');
  return HELE[marked]([k.slice(0, -1).join(', '), k.at(-1)].filter(Boolean).join(MERKE[marked].og));
}
/** Merket i ferdig tekst, for testene som sammenligner svar uten merket. */
export const MERKE_I_TEKST = / (?:(?:For hele stykker av storfe, lam og svin er stekegradene|Stekegradene) [^.]+? ikke trygghetsgrenser|(?:Stekgraderna från|Svenskt Kötts stekgrader) [^.]+? inte säkerhetsgränser|(?:For hele stykker af okse, kalv, svin og lam er stegegraderne|Stegegraderne) [^.]+? ikke sikkerhedsgrænser|Tallet fra Danish Crown er et smagsråd, ikke en sikkerhedsgrænse)\./gu;
// Myndighetens sitater og setninger teller ikke når det avgjøres om svaret har en stekegrad fra bransjen.
export const MYNDIGHET = /Mattilsynet|FHI|Livsmedelsverket|Fødevarestyrelsen/u;

const NB_KJOTT = ['Ved hele kjøttstykker som biff og koteletter er det nok at overflatene blir godt stekt, skriver Mattilsynet (2023).', NB_GRAVIDE];
const SV_KJOTT = [SV_GRAVIDA];
const SV_STYCKEN = [SV_GRAVIDA_FORST, SV_OVRIGA];
const NB_KORT = [NB_GRAVIDE, NB_ANDRE];
const DA_OKSE = ['Hele kødstykker har normalt kun bakterier på overfladen, skriver Fødevarestyrelsen (2026).', DA_GRAVIDE];
const DA_GRAVIDE_FORST = 'Gravide skal gennemstege kødet, skriver Fødevarestyrelsen (2026).';
const DA_OKSE_KORT = [DA_GRAVIDE_FORST, DA_OKSE[0]];
// Én setning med semikolon: kilden står foran alle tre leddene. Deles den, står 67 °C uten myndighet i appens port.
const DA_SVIN_LAM = ['Fødevarestyrelsen (2026): Gravide skal gennemstege kødet; undgå svin, lam og vildt, der ikke er gennemstegt; toxoplasma ødelægges ved over 67 °C.'];

const SV_PARASIT = 'Parasiten Pseudoterranova dör om fisken hettas upp till 55-60 °C i en minut, skriver Livsmedelsverket (2026).';
const SV_PARASITER = 'Parasiterna anisakis och Pseudoterranova dör om fisken hettas upp till 55-60 °C i en minut, skriver Livsmedelsverket (2026).';
const DA_FISK = 'Fisk bør være helt gennemstegt, skriver Fødevarestyrelsen (2026).';
const DA_KYLLING = 'Kylling bør være gennemstegt, skriver Fødevarestyrelsen (2026).';
const DA_TOXO = 'Toxoplasma ødelægges ved over 67 °C, skriver Fødevarestyrelsen (2026).';
const SV_LAX_MERKE = 'Temperaturerna från Findus och Arla är smakråd, inga säkerhetsgränser.';

// Hver setning har kilden sin, og kilden står i sidens kildeliste når setningen brukes (appen leser samme liste).
// En indre liste er alternative id-er for samme kilde i ulike datafiler.
export const KILDE_FOR = new Map([
  [NB_KJOTT[0], [['mt-sommer']]], [NB_GRAVIDE, [['fhi']]], [NB_IMMUN, [['fhi']]], [NB_FISK, [['mt-parasitt']]],
  [SV_GRAVIDA, [['lmv-toxoplasma']]], [SV_YTA, [['lmv-grilla']]], [SV_OVRIGA, [['lmv-grilla']]], [SV_GRAVIDA_FORST, [['lmv-toxoplasma']]],
  [NB_ANDRE, [['mt-sommer']]], [SV_KYLLING, [['lmv-campylobacter', 'campy']]], [SV_SALMONELLA, [['lmv-salmonellasida']]],
  [SV_PARASIT, [['lmv-pseudoterranova']]], [SV_PARASITER, [['lmv-anisakis'], ['lmv-pseudoterranova']]],
  [DA_OKSE[0], [['fvst-varm']]], [DA_GRAVIDE, [['fvst-graviditet']]], [DA_GRAVIDE_FORST, [['fvst-graviditet']]],
  [DA_SVIN_LAM[0], [['fvst-toxoplasma'], ['fvst-graviditet']]], [DA_TOXO, [['fvst-toxoplasma']]],
  [DA_FJERKRAE, [['fvst-varm']]], [DA_KYLLING, [['fvst-varm']]], [DA_FISK, [['fvst-varm']]],
]);

const GRUPPER = [
  // [marked, sider, setninger, stekegrader følger, setningen som åpner et spørsmålssvar med tall under grensen, merket etter det]
  ['nb', /^kjernetemperatur\/(biff|entrecote|culotte|flankstek|cote-de-boeuf|t-bone|tomahawk|wagyu|ytrefilet|oksefilet|roastbiff|lammelar|lammefilet|svinefilet|svinestek|svinenakke)\/$/u, NB_KORT, true, NB_KJOTT.join(' ')],
  ['nb', /^steketid\/lammelar\/$/u, NB_KORT, true, NB_KJOTT.join(' ')],
  // Samlesidene har stekegradene i tabellen, så smaksrådsmerket står alltid.
  ['nb', /^kjernetemperatur\/$/u, NB_KORT, 'alltid', NB_KJOTT.join(' ')],
  ['nb', /^airfryer\/torsk\/$/u, [NB_FISK], false],
  ['sv', /^sv\/innertemperatur\/$/u, [...SV_KJOTT, SV_KYLLING], 'alltid'],
  ['da', /^da\/(kernetemperatur|stegetid)\/$/u, [...DA_SVIN_LAM, DA_FJERKRAE], 'alltid'],
  ['da', /^da\/stegetid\/laks-i-ovn\/$/u, [DA_FISK], false, DA_FISK],
  ['sv', /^sv\/innertemperatur\/(entrecote|flankstek|griskott|notkott-och-lamm|oxfile|picanha|rostbiff|ryggbiff|t-bone|tomahawk|wagyu)\/$/u, SV_STYCKEN, true, SV_GRAVIDA_FORST],
  ['sv', /^sv\/(tillagningstid\/julskinka|airfryer\/flaskfile)\/$/u, SV_KJOTT, false, SV_KJOTT.join(' ')],
  ['sv', /^sv\/(innertemperatur\/kyckling|tillagningstid\/(hel-kyckling|kycklingfile)|airfryer\/(hel-kyckling|kycklingfile|kycklingben|kycklingvingar))\/$/u, [SV_KYLLING], false],
  ['sv', /^sv\/(innertemperatur|tillagningstid)\/kalkon\/$/u, [SV_SALMONELLA], false],
  ['sv', /^sv\/tillagningstid\/lax-i-ugn\/$/u, [SV_PARASIT], false, SV_PARASIT, SV_LAX_MERKE],
  ['sv', /^sv\/airfryer\/lax\/$/u, [SV_PARASITER], false, SV_PARASITER],
  ['da', /^da\/(kernetemperatur\/(boef|roastbeef|oksefilet|t-bone|tomahawk|cote-de-boeuf|bavette|culotte|flanksteak|flat-iron-steak|kalv)|stegetid\/roastbeef)\/$/u, DA_OKSE_KORT, true, DA_OKSE.join(' ')],
  ['da', /^da\/(kernetemperatur\/(flaeskesteg|svinemoerbrad|nakkesteg|lammekoelle)|stegetid\/(flaeskesteg|svinemoerbrad|lammekoelle)|airfryer\/flaeskesteg)\/$/u, DA_SVIN_LAM, true, DA_TOXO],
  ['da', /^da\/(kernetemperatur\/kylling|stegetid\/(hel-kylling|kyllingebryst)|airfryer\/(kyllingebryst|kyllingelaar|hel-kylling))\/$/u, [DA_KYLLING], false, DA_KYLLING],
  ['da', /^da\/(kernetemperatur\/(kalkun|and)|stegetid\/(kalkun|and)|airfryer\/andebryst)\/$/u, [DA_FJERKRAE], false, DA_FJERKRAE],
];

// Setninger i sidens egen ingress som åpningen allerede sier, i en annen ordlyd.
const ERSTATTET = new Map([
  [SV_STYCKEN, /^För kött i skivor eller bit räcker det/u],
  [DA_SVIN_LAM, /^(?:Fødevarestyrelsen \(\d{4}\) skriver, at man bør undgå kød af svin|Toxoplasma ødelægges ved over 67 °C, skriver)/u],
  [DA_OKSE_KORT, /^Gravide skal gennemstege kødet\.$/u],
]);

/** Setningene siden skal åpne med, eller null. `grader` sier om stekegradene etter dem skal merkes som smaksråd. */
export function foran(sti) {
  const g = GRUPPER.find(([, re]) => re.test(sti));
  return g ? { marked: g[0], setninger: g[2], grader: g[3], foranSvar: g[4] ?? null, etterSvar: g[5] ?? null, tillegg: g[2].includes(NB_GRAVIDE) ? NB_IMMUN : null, erstatter: ERSTATTET.get(g[2]) ?? null } : null;
}

/** Noterer kildene bak setningene siden får, før malen skriver kildelista. */
export function medKilder(sti, data, brukt) {
  const f = foran(sti.replace(/^\//u, ''));
  if (!f) return brukt;
  for (const setning of [...f.setninger, f.tillegg, ...(KILDE_FOR.has(f.foranSvar) ? [f.foranSvar] : [])].filter(Boolean)) {
    const kilder = KILDE_FOR.get(setning);
    if (!kilder) throw new Error(`${sti}: setningen mangler kilde: ${setning}`);
    for (const valg of kilder) {
      const id = valg.find((x) => brukt.has(x)) ?? valg.find((x) => data.kilder[x]);
      if (!id) throw new Error(`${sti}: datafila mangler kilden ${valg[0]}`);
      brukt.add(id);
    }
  }
  return brukt;
}

// Radens sitat-id → innledningen foran sitatet på siden.
const AVSNITT = {
  'fhi-toxo': 'Rådet til gravide:',
  'fhi-immun': 'Om nedsatt immunforsvar:',
  'mt-virksomhet': 'Mattilsynets krav til virksomheter om parasitter i fisk:',
  'lmv-toxo': 'Till gravida och personer med kraftigt nedsatt immunförsvar:',
  'lmv-frys': 'Om frysning:',
  'lmv-salmonella': 'Om salmonella:',
  'lmv-parasit': 'Om parasiter i fisk:',
  'lmv-kyckling': 'Om kyckling:',
  'fvst-toxo': 'Om toxoplasma:',
  'fvst-undga': 'Om svin, lam og vildt:',
  'fvst-gravid': 'Til gravide:',
  'mv-immun': 'Om risikogrupper:',
  'fvst-fisk-hel': 'Om fisk og fjerkræ:',
  'fvst-fjerkrae': 'Om fjerkræ:',
  'fvst-kylling': 'Om kylling:',
  'fvst-parasit': 'Fødevarestyrelsens vejledning til virksomheder om parasitter i fisk:',
};
/** Myndighetssitatene raden har, som avsnitt øverst i kildeteksten. `s` er hjelperen som noterer kilden. */
export const myndighetsAvsnitt = (rad, s) => Object.entries(AVSNITT).filter(([id]) => rad.tekst?.[id] && !(rad.tekst['fvst-hele'] && /^fvst-(undga|gravid)$/u.test(id))).map(([id, innledning]) => `${innledning} ${s(id)}`);
