// Mattrygghet: myndighetens setning står først i kortsvaret, med rådet til risikogruppene. Stekegradene etter er smaksråd.
// Sitatene bak setningene står i datafilene (radens `tekst`), og avsnitt() setter dem på siden med kilde i kildelista.
// Voktes av test/myndighet-forst.test.mjs.

const NB_GRAVIDE = 'Gravide bør spise kjøttet fullstendig gjennomstekt på grunn av toksoplasmose, skriver FHI (2026).';
const SV_GRAVIDA = 'Gravida och personer med kraftigt nedsatt immunförsvar kan minska risken för toxoplasma genom att hetta upp helt kött till minst 60-65 °C, enligt Livsmedelsverket (2026).';
const DA_GRAVIDE = 'Gravide skal gennemstege kødet.';
const NB_IMMUN = 'Toksoplasmose kan også gi alvorlig sykdom hos personer med alvorlig svekket immunforsvar, skriver FHI (2026).';
const SV_KYLLING = 'Genomstek alltid kyckling, skriver Livsmedelsverket (2026).';
const SV_SALMONELLA = 'Salmonella dör nästan direkt vid cirka 70 grader, skriver Livsmedelsverket (2026).';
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
  sv: (k) => `${k}s stekgrader för nöt och lamm är smakråd, inte säkerhetsgränser.`,
  da: (k) => `For hele stykker af okse, kalv, svin og lam er stegegraderne fra ${k} smagsråd, ikke sikkerhedsgrænser.`,
};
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
const DA_OKSE = ['Hele kødstykker har normalt kun bakterier på overfladen, skriver Fødevarestyrelsen (2026).', DA_GRAVIDE];
const DA_SVIN_LAM = ['Fødevarestyrelsen (2026) skriver, at man bør undgå kød af svin, lam og vildt, der ikke er gennemstegt.', 'Parasitten toxoplasma ødelægges ved over 67 °C, og gravide skal gennemstege kødet.'];

const GRUPPER = [
  // [marked, sider, setninger, stekegrader følger]
  ['nb', /^kjernetemperatur\/(biff|entrecote|culotte|flankstek|cote-de-boeuf|t-bone|tomahawk|wagyu|ytrefilet|oksefilet|roastbiff|lammelar|lammefilet|svinefilet|svinestek|svinenakke)\/$/u, NB_KJOTT, true],
  ['nb', /^steketid\/lammelar\/$/u, NB_KJOTT, true],
  // Samlesidene har stekegradene i tabellen, så smaksrådsmerket står alltid.
  ['nb', /^kjernetemperatur\/$/u, NB_KJOTT, 'alltid'],
  ['nb', /^airfryer\/(laks|torsk)\/$/u, [NB_FISK], false],
  ['sv', /^sv\/innertemperatur\/$/u, [...SV_KJOTT, SV_KYLLING], 'alltid'],
  ['da', /^da\/(kernetemperatur|stegetid)\/$/u, [...DA_SVIN_LAM, DA_FJERKRAE], 'alltid'],
  ['da', /^da\/stegetid\/laks-i-ovn\/$/u, ['Fisk bør være helt gennemstegt, skriver Fødevarestyrelsen (2026).'], false],
  ['sv', /^sv\/innertemperatur\/(entrecote|flankstek|griskott|notkott-och-lamm|oxfile|picanha|rostbiff|ryggbiff|t-bone|tomahawk|wagyu)\/$/u, SV_KJOTT, true],
  ['sv', /^sv\/(tillagningstid\/julskinka|airfryer\/flaskfile)\/$/u, SV_KJOTT, false],
  ['sv', /^sv\/(innertemperatur\/kyckling|tillagningstid\/(hel-kyckling|kycklingfile)|airfryer\/(hel-kyckling|kycklingfile|kycklingben|kycklingvingar))\/$/u, [SV_KYLLING], false],
  ['sv', /^sv\/(innertemperatur|tillagningstid)\/kalkon\/$/u, [SV_SALMONELLA], false],
  ['sv', /^sv\/tillagningstid\/lax-i-ugn\/$/u, ['Parasiten Pseudoterranova dör om fisken hettas upp till 55-60 °C i en minut, skriver Livsmedelsverket (2026).'], false],
  ['sv', /^sv\/airfryer\/lax\/$/u, ['Parasiterna anisakis och Pseudoterranova dör om fisken hettas upp till 55-60 °C i en minut, skriver Livsmedelsverket (2026).'], false],
  ['da', /^da\/(kernetemperatur\/(boef|roastbeef|oksefilet|t-bone|tomahawk|cote-de-boeuf|bavette|culotte|flanksteak|flat-iron-steak|kalv)|stegetid\/roastbeef)\/$/u, DA_OKSE, true],
  ['da', /^da\/(kernetemperatur\/(flaeskesteg|svinemoerbrad|nakkesteg|lammekoelle)|stegetid\/(flaeskesteg|svinemoerbrad|lammekoelle)|airfryer\/flaeskesteg)\/$/u, DA_SVIN_LAM, true],
  ['da', /^da\/(kernetemperatur\/kylling|stegetid\/(hel-kylling|kyllingebryst)|airfryer\/(kyllingebryst|kyllingelaar|hel-kylling))\/$/u, ['Kylling bør være gennemstegt, skriver Fødevarestyrelsen (2026).'], false],
  ['da', /^da\/(kernetemperatur\/(kalkun|and)|stegetid\/(kalkun|and)|airfryer\/andebryst)\/$/u, ['Fjerkræ bør være helt gennemstegt, skriver Fødevarestyrelsen (2026).'], false],
];

/** Setningene siden skal åpne med, eller null. `grader` sier om stekegradene etter dem skal merkes som smaksråd. */
export function foran(sti) {
  const g = GRUPPER.find(([, re]) => re.test(sti));
  return g ? { marked: g[0], setninger: g[2], grader: g[3], tillegg: g[2].includes(NB_GRAVIDE) ? NB_IMMUN : null } : null;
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
