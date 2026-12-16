// Samlesiden for verktøyene på hvert språk: /verktoy/, /sv/verktyg/, /da/vaerktoejer/ og /en/tools/.
// Siden lister alle omregnerne generatorene lager (enhetsparene fra enheter.mjs, enhetsomregneren og familien dl-til-gram),
// så en ny enhet eller en ny vare får lenke her uten at noen skriver den inn. Også brødsmulenivået «Verktøy» hentes herfra.
import { readFileSync } from 'node:fs';
import { ENHETER, allePar, parSti } from './enheter.mjs';
import { FAMILIER, SPRAKMAPPE } from './familier/register.mjs';

/** Mappen under språkroten som huser omregnerne, og adressen til samlesiden. */
export const VERKTOY_MAPPE = { nb: 'verktoy', sv: 'verktyg', da: 'vaerktoejer', en: 'tools' };
export const SAMLE_STI = { nb: '/verktoy/', sv: '/sv/verktyg/', da: '/da/vaerktoejer/', en: '/en/tools/' };
export const VERKTOY_NAVN = { nb: 'Verktøy', sv: 'Verktyg', da: 'Værktøjer', en: 'Tools' };
/** Nøkkelen i RIKE (sti uten språkmappe) for samlesiden. */
export const SAMLE_NOKKEL = Object.fromEntries(Object.entries(VERKTOY_MAPPE).map(([lang, mappe]) => [lang, `${mappe}/`]));

/** Brødsmulenivået «Verktøy» for en side (sti uten språkmappe), eller null for samlesiden selv og for sider utenfor verktøymappa. */
export function verktoyNivaa(lang, path) {
  const rot = SAMLE_NOKKEL[lang];
  if (!rot || path === rot || !path.startsWith(rot)) return null;
  return { navn: VERKTOY_NAVN[lang], adresse: SAMLE_STI[lang] };
}

/** Eyebrow-teksten «Verktøy › <siste ledd>» der første ledd lenker til samlesiden. */
export const verktoyEyebrow = (lang, siste) => `<a href="${SAMLE_STI[lang]}">${VERKTOY_NAVN[lang]}</a><span aria-hidden="true"> › </span>${siste}`;

const esc = (s) => String(s).replace(/&/gu, '&amp;').replace(/</gu, '&lt;').replace(/"/gu, '&quot;');
const stor = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const p = (t) => `<p>${t}</p>`;
const PREFIKS = { nb: '/', sv: '/sv/', da: '/da/', en: '/en/' };
const LEDD = { nb: 'til', sv: 'till', da: 'til', en: 'to' };
const href = (lang, fra, til) => `${PREFIKS[lang]}${parSti(fra, til, lang)}`;
const kort = (lang, id) => ENHETER[id][lang].kort;
const lenkeTekst = (lang, fra, til) => (`${kort(lang, fra)} ${LEDD[lang]} ${kort(lang, til)}`);

/** De vanligste omregningene per gruppe, i denne rekkefølgen. Par som ikke finnes på språket hoppes over. */
const VANLIGE = {
  volum: ['cups>ml', 'ml>cups', 'cups>dl', 'dl>cups', 'ss>ml', 'msk>ml', 'spsk>ml', 'ts>ml', 'tsk>ml', 'tbsp>ml', 'tsp>ml', 'oz>ml', 'ml>dl', 'dl>ml'],
  vekt: ['oz-vekt>g', 'g>oz-vekt', 'lb>kg', 'kg>lb', 'lb>g', 'g>lb'],
  lengde: ['inches>cm', 'cm>inches', 'inches>mm', 'mm>inches'],
  temperatur: ['f>c', 'c>f'],
};
const VANLIGE_ANTALL = 8;

/** Volum deles i tre blokker etter hvilken enhet man regner fra, så ingen liste blir lang. */
const VOLUM_DELER = [
  { id: 'metrisk', ids: ['ml', 'cl', 'dl', 'l'] },
  { id: 'skjeer', ids: ['krm', 'ts', 'ss', 'tsk', 'msk', 'spsk'] },
  { id: 'amerikansk', ids: ['tsp', 'tbsp', 'oz', 'cups', 'pints', 'quarts', 'gallons'] },
];

/** Varene i dl-til-gram-familien som vises som snarveier (rad-id-er som finnes på alle språk), i denne rekkefølgen. */
const FAMILIEVARER = ['hvetemel', 'sukker', 'brunt-sukker', 'melis', 'smor', 'melk', 'havregryn', 'ris', 'kakao'];

function familien(lang) {
  const familie = FAMILIER.find((f) => f.id === 'dl-til-gram');
  // Kopier av generatorene i tester kan ha et annet register; da har samlesiden ingen dl-til-gram-del.
  if (!familie?.markeder[lang]) return null;
  const rot = `${PREFIKS[lang]}${familie.markeder[lang].rot}`.replace(/^\/\//u, '/');
  const data = JSON.parse(readFileSync(new URL(`./familier/dl-til-gram/data.${lang}.json`, import.meta.url), 'utf8'));
  const publiserte = data.rader.filter((r) => r.status === 'kontrollert');
  const varer = FAMILIEVARER.map((id) => publiserte.find((r) => r.id === id)).filter(Boolean).map((r) => ({ navn: r.navn, adresse: `${rot}${r.slug}/` }));
  return { rot, antall: publiserte.length, varer };
}

const TEKST = {
  nb: {
    title: 'Omregning på kjøkkenet: dl, gram, cups og grader',
    h1: 'Omregnere for kjøkkenet',
    lead: 'Alle omregnerne for matlaging samlet på ett sted. De er gratis, og du trenger ikke logge inn.',
    description: (n) => `${n} gratis omregnere for kjøkkenet, uten innlogging: dl til gram, cups til ml, unser til gram, °F til °C og mange flere, hver med tabell og formel.`,
    forst: 'Start med enhetsomregneren eller dl til gram, og velg en omregner under hvis du trenger noe annet.',
    stegTittel: 'Slik bruker du omregnerne',
    steg: [['Velg omregner', 'Finn enhetene oppskriften bruker og enhetene du vil ha, i listene under.'], ['Skriv inn mengden', 'Svaret vises mens du skriver.'], ['Sjekk tabellen', 'Hver side har en tabell med de vanligste mengdene.']],
    start: 'Start her',
    startRader: (f) => [
      ['Enhetsomregner', 'Alle kjøkkenmål samlet: ml, dl, ss, ts, cups, gram, unser, pund, cm, tommer og °C til °F.'],
      ['Dl til gram', `Hva veier 1 dl? Regn om dl, ss, ts og gram for ${f.antall} varer, fra mel og sukker til smør og melk.`],
    ],
    vanlige: 'Mest brukte',
    varerTittel: 'Dl til gram: hva veier varen?',
    varerIntro: (f) => `Dl måler volum og gram måler vekt, så svaret avhenger av varen. 1 dl hvetemel veier 55 g, mens 1 dl sukker veier 90 g. Tabellen for hver vare har dl, ss, ts og gram, med kilde.`,
    varerMest: 'Mest brukte varer',
    varerAlle: (f) => `Se alle ${f.antall} varene`,
    gruppe: { volum: 'Volum: ml, dl, ss, ts, cups og mer', vekt: 'Vekt: gram, kilo, unser og pund', lengde: 'Lengde: cm, mm og tommer til former og deig', temperatur: 'Temperatur: celsius og fahrenheit' },
    volumDeler: { metrisk: 'Fra ml, cl, dl og liter', skjeer: 'Fra kryddermål, teskje og spiseskje', amerikansk: 'Fra amerikanske mål: cups, unser, pints og gallon' },
    fraTil: (t) => `til ${t}`,
    appTittel: 'Slutt å regne om for hånd',
    appTekst: 'Med Enheter på Metrisk blir cups, unser og pund gjort om til dl og gram når du importerer. Gjelder nye importer.',
    appLenke: '/oppskriftsbok-app/', appLes: 'Les mer', appAlt: 'Innstillinger i Matlyst med Enheter satt til Metrisk',
    bilde: '/images/en-guide/nb/matlyst-settings-units-metric', bildeHoyde: 867, appNavn: 'I Matlyst',
    faqTittel: 'Spørsmål om omregnerne',
    faq: [
      ['Er omregnerne gratis?', 'Ja. Alle omregnerne er gratis, og du trenger ikke logge inn eller lage konto.'],
      ['Hvorfor veier 1 dl ikke det samme for alle varer?', 'Dl måler volum, og gram måler vekt. 1 dl vann veier 100 g, 1 dl hvetemel 55 g og 1 dl sukker 90 g. Derfor har dl til gram en egen tabell for hver vare.'],
      ['Hvor mange dl er en cup?', 'En amerikansk cup er 236,6 ml, altså litt over 2,3 dl. Mange oppskrifter runder av til 2,4 dl eller 240 ml.'],
      ['Regner Matlyst om enhetene i oppskrifter?', 'Når Enheter står på Metrisk i Innstillinger, regnes cups, unser og pund fra en oppskrift om til milliliter og gram ved import. Innstillingen gjelder nye importer.'],
    ],
    cta: 'Regn om oppskrifter i Matlyst',
  },
  sv: {
    title: 'Köksomvandlare: dl, gram, cup och grader',
    h1: 'Omvandlare för köket',
    lead: 'Alla omvandlare för matlagning samlade på ett ställe. De är gratis, och du behöver inte logga in.',
    description: (n) => `${n} gratis omvandlare för köket, utan inloggning: dl till gram, cup till ml, uns till gram, °F till °C och många fler, var och en med tabell och formel.`,
    forst: 'Börja med enhetsomvandlaren eller dl till gram, och välj en omvandlare nedan om du behöver något annat.',
    stegTittel: 'Så använder du omvandlarna',
    steg: [['Välj omvandlare', 'Hitta enheterna receptet använder och enheterna du vill ha, i listorna nedan.'], ['Skriv mängden', 'Svaret visas medan du skriver.'], ['Kolla tabellen', 'Varje sida har en tabell med vanliga mängder.']],
    start: 'Börja här',
    startRader: (f) => [
      ['Enhetsomvandlare', 'Alla köksmått samlade: ml, dl, msk, tsk, cup, gram, uns, pund, cm, tum och °C till °F.'],
      ['Dl till gram', `Vad väger 1 dl? Räkna om dl, msk, tsk och gram för ${f.antall} ingredienser, från mjöl och socker till smör och mjölk.`],
    ],
    vanlige: 'Vanligast',
    varerTittel: 'Dl till gram: vad väger ingrediensen?',
    varerIntro: () => 'Dl mäter volym och gram mäter vikt, så svaret beror på ingrediensen. 1 dl vetemjöl väger 55 g, medan 1 dl socker väger 90 g. Tabellen för varje ingrediens har dl, msk, tsk och gram, med källa.',
    varerMest: 'Vanligaste ingredienserna',
    varerAlle: (f) => `Se alla ${f.antall} ingredienserna`,
    gruppe: { volum: 'Volym: ml, dl, msk, tsk, cup och mer', vekt: 'Vikt: gram, kilogram, uns och pund', lengde: 'Längd: cm, mm och tum för formar och deg', temperatur: 'Temperatur: Celsius och Fahrenheit' },
    volumDeler: { metrisk: 'Från ml, cl, dl och liter', skjeer: 'Från kryddmått, tesked och matsked', amerikansk: 'Från amerikanska mått: cups, uns, pints och gallon' },
    fraTil: (t) => `till ${t}`,
    appTittel: 'Sluta räkna om för hand',
    appTekst: 'Med Enheter på Metriskt räknas cups, uns och pund om till dl och gram när du importerar. Gäller nya importer.',
    appLenke: '/sv/receptbok-app/', appLes: 'Läs mer', appAlt: 'Inställningar i Matlyst med Enheter satt till Metriskt',
    bilde: '/images/en-guide/sv/matlyst-settings-units-metric', bildeHoyde: 867, appNavn: 'I Matlyst',
    faqTittel: 'Frågor om omvandlarna',
    faq: [
      ['Är omvandlarna gratis?', 'Ja. Alla omvandlare är gratis, och du behöver varken logga in eller skapa konto.'],
      ['Varför väger 1 dl olika för olika ingredienser?', 'Dl mäter volym, och gram mäter vikt. 1 dl vatten väger 100 g, 1 dl vetemjöl 55 g och 1 dl socker 90 g. Därför har dl till gram en egen tabell för varje ingrediens.'],
      ['Hur många dl är en cup?', 'En amerikansk cup är 236,6 ml, alltså drygt 2,3 dl. Många recept avrundar till 2,4 dl eller 240 ml.'],
      ['Räknar Matlyst om enheter i recept?', 'Med inställningen Enheter på Metriskt räknas cups, uns och pund från ett recept om till milliliter och gram vid import. Inställningen gäller nya importer.'],
    ],
    cta: 'Räkna om recept i Matlyst',
  },
  da: {
    title: 'Omregnere til køkkenet: dl, gram, cups og grader',
    h1: 'Omregnere til køkkenet',
    lead: 'Alle omregnerne til madlavning samlet ét sted. De er gratis, og du behøver ikke logge ind.',
    description: (n) => `${n} gratis omregnere til køkkenet, uden login: dl til gram, cups til ml, ounces til gram, °F til °C og mange flere, hver med tabel og formel.`,
    forst: 'Start med enhedsomregneren eller dl til gram, og vælg en omregner nedenfor, hvis du har brug for noget andet.',
    stegTittel: 'Sådan bruger du omregnerne',
    steg: [['Vælg omregner', 'Find de enheder, opskriften bruger, og dem du vil have, i listerne nedenfor.'], ['Skriv mængden', 'Svaret vises, mens du skriver.'], ['Tjek tabellen', 'Hver side har en tabel med de almindelige mængder.']],
    start: 'Start her',
    startRader: (f) => [
      ['Enhedsomregner', 'Alle køkkenmål samlet: ml, dl, spsk, tsk, cups, gram, ounces, pund, cm, tommer og °C til °F.'],
      ['Dl til gram', `Hvad vejer 1 dl? Regn dl, spsk, tsk og gram om for ${f.antall} ingredienser, fra mel og sukker til smør og mælk.`],
    ],
    vanlige: 'Mest brugte',
    varerTittel: 'Dl til gram: hvad vejer varen?',
    varerIntro: () => 'Dl måler volumen, og gram måler vægt, så svaret afhænger af varen. 1 dl hvedemel vejer 55 g, mens 1 dl sukker vejer 90 g. Tabellen for hver vare har dl, spsk, tsk og gram, med kilde.',
    varerMest: 'Mest brugte varer',
    varerAlle: (f) => `Se alle ${f.antall} varer`,
    gruppe: { volum: 'Volumen: ml, dl, spsk, tsk, cups og mere', vekt: 'Vægt: gram, kilo, ounces og pund', lengde: 'Længde: cm, mm og tommer til forme og dej', temperatur: 'Temperatur: celsius og fahrenheit' },
    volumDeler: { metrisk: 'Fra ml, cl, dl og liter', skjeer: 'Fra teskefulde og spiseskefulde', amerikansk: 'Fra amerikanske mål: cups, ounces, pints og gallon' },
    fraTil: (t) => `til ${t}`,
    appTittel: 'Slip for at regne om i hånden',
    appTekst: 'Med Enheder på Metrisk bliver cups, ounces og pund til dl og gram, når du importerer. Gælder nye importer.',
    appLenke: '/da/opskrifts-app/', appLes: 'Læs mere', appAlt: 'Indstillinger i Matlyst med Enheder sat til Metrisk',
    bilde: '/images/en-guide/da/matlyst-settings-units-metric', bildeHoyde: 867, appNavn: 'I Matlyst',
    faqTittel: 'Spørgsmål om omregnerne',
    faq: [
      ['Er omregnerne gratis?', 'Ja. Alle omregnerne er gratis, og du behøver hverken at logge ind eller oprette en konto.'],
      ['Hvorfor vejer 1 dl ikke det samme for alle varer?', 'Dl måler volumen, og gram måler vægt. 1 dl vand vejer 100 g, 1 dl hvedemel 55 g og 1 dl sukker 90 g. Derfor har dl til gram en tabel for hver vare.'],
      ['Hvor mange dl er en cup?', 'En amerikansk cup er 236,6 ml, altså lidt over 2,3 dl. Mange opskrifter runder af til 2,4 dl eller 240 ml.'],
      ['Regner Matlyst enhederne om i opskrifter?', 'Når Enheder står på Metrisk i Indstillinger, bliver cups, ounces og pund fra en opskrift regnet om til milliliter og gram ved import. Indstillingen gælder nye importer.'],
    ],
    cta: 'Regn opskrifter om i Matlyst',
  },
  en: {
    title: 'Kitchen conversion calculators: cups, grams, °F',
    h1: 'Kitchen conversion calculators',
    lead: 'Every cooking conversion in one place. They are free, and you do not need to sign in.',
    description: (n) => `${n} free kitchen conversion calculators, no sign-in: cups to grams, cups to ml, ounces to grams, °F to °C and many more, each with a chart and a formula.`,
    forst: 'Start with the unit converter or cups to grams, and pick a calculator below if you need something else.',
    stegTittel: 'How to use the calculators',
    steg: [['Pick a calculator', 'Find the unit your recipe uses and the unit you want in the lists below.'], ['Type the amount', 'The answer appears as you type.'], ['Check the chart', 'Each page has a chart of common amounts.']],
    start: 'Start here',
    startRader: (f) => [
      ['Unit converter', 'Every kitchen measure in one place: cups, tablespoons, teaspoons, ml, ounces, pounds, grams, inches, and °F to °C.'],
      ['Cups to grams', `How much does a cup weigh? Convert cups, tablespoons, and teaspoons to grams and ounces for ${f.antall} ingredients, from flour and sugar to butter and milk.`],
    ],
    vanlige: 'Most used',
    varerTittel: 'Cups to grams: what does an ingredient weigh?',
    varerIntro: () => 'A cup measures volume and a gram measures weight, so the answer depends on the ingredient. One cup of all-purpose flour weighs about 125 g, while a cup of granulated sugar weighs about 200 g. Each ingredient has its own chart, with the source.',
    varerMest: 'Most used ingredients',
    varerAlle: (f) => `See all ${f.antall} ingredients`,
    gruppe: { volum: 'Volume: cups, tablespoons, teaspoons, ml and more', vekt: 'Weight: ounces, pounds, grams and kilograms', lengde: 'Length: inches, cm and mm for pans and dough', temperatur: 'Temperature: Fahrenheit and Celsius' },
    volumDeler: { metrisk: 'From ml, cl, dl, and liters', skjeer: 'From teaspoons and tablespoons', amerikansk: 'From US measures: cups, fluid ounces, pints, quarts, and gallons' },
    fraTil: (t) => `to ${t}`,
    appTittel: 'Stop converting by hand',
    appTekst: 'Converting by hand gets old fast, especially when a whole recipe is in the wrong units. When you import a recipe into Matlyst, you choose how amounts are shown.',
    appLenke: '/en/recipe-book-app/', appLes: 'About the app', appAlt: 'Settings screen with Units set to US and the language set to English',
    bilde: '/images/en-guide/matlyst-settings-units-language', bildeHoyde: 870, appNavn: 'In Matlyst',
    faqTittel: 'Questions about the calculators',
    faq: [
      ['Are the calculators free?', 'Yes. Every calculator is free, and you do not need to sign in or create an account.'],
      ['Why does a cup not weigh the same for every ingredient?', 'A cup measures volume, and grams measure weight. A cup of water weighs about 237 g, a cup of all-purpose flour about 125 g, and a cup of granulated sugar about 200 g. That is why cups to grams has its own chart for each ingredient.'],
      ['How many ml are in a US cup?', 'A US cup is 236.6 ml. Many recipes round it to 240 ml, and a metric cup in some countries is 250 ml.'],
      ['Does Matlyst convert recipe units?', 'With the Units setting on Metric, cups, ounces, and pounds from a recipe are converted to milliliters and grams on import. The setting applies to new imports.'],
    ],
    cta: 'Convert recipes in Matlyst',
  },
};

const idsFor = (lang) => new Set(allePar(lang).map(([a, b]) => `${a}>${b}`));

/** Gruppene i samlesiden (volum, vekt, lengde, temperatur) med enhetene som finnes på språket. */
function enheterIGruppe(lang, gruppe) {
  return Object.keys(ENHETER).filter((id) => ENHETER[id].gruppe === gruppe && (ENHETER[id].spr ?? ['en', 'nb', 'sv', 'da']).includes(lang) && ENHETER[id][lang]);
}

const liste = (lang, ids) => {
  const T = TEKST[lang];
  const rader = ids.map((a) => `<li><strong>${esc(stor(ENHETER[a][lang].fl))}</strong>: ${ids.filter((b) => b !== a).map((b) => `<a href="${href(lang, a, b)}">${esc(T.fraTil(kort(lang, b)))}</a>`).join(', ')}</li>`);
  return `<ul>${rader.join('')}</ul>`;
};

const gruppeHtml = (lang, g) => {
  const T = TEKST[lang];
  const finnes = idsFor(lang);
  const vanlige = VANLIGE[g].filter((n) => finnes.has(n)).slice(0, VANLIGE_ANTALL).map((n) => { const [a, b] = n.split('>'); return `<a href="${href(lang, a, b)}">${esc(lenkeTekst(lang, a, b))}</a>`; });
  const ids = enheterIGruppe(lang, g);
  const intro = `<p><strong>${esc(T.vanlige)}:</strong> ${vanlige.join(', ')}</p>`;
  if (g !== 'volum') return `${intro}${liste(lang, ids)}`;
  // Hver rad lenker til alle andre volumenheter, så en blokk er en delmengde av radene.
  const blokker = VOLUM_DELER.map((del) => {
    const rader = del.ids.filter((id) => ids.includes(id));
    if (!rader.length) return '';
    const alle = ids;
    const li = rader.map((a) => `<li><strong>${esc(stor(ENHETER[a][lang].fl))}</strong>: ${alle.filter((b) => b !== a).map((b) => `<a href="${href(lang, a, b)}">${esc(T.fraTil(kort(lang, b)))}</a>`).join(', ')}</li>`).join('');
    return `<h3>${esc(T.volumDeler[del.id])}</h3><ul>${li}</ul>`;
  });
  return `${intro}${blokker.join('')}`;
};

const appKort = (lang) => {
  const T = TEKST[lang];
  return `<aside class="i-appen i-enheter"><div class="i-appen-tekst"><p class="i-appen-tittel"><img src="/images/icon-64.png" width="22" height="22" alt="">${esc(T.appNavn)}</p><p>${esc(T.appTekst)}</p><a class="more" href="${T.appLenke}">${esc(T.appLes)}</a></div><div class="i-appen-media"><img class="tel" src="${T.bilde}-400.webp" srcset="${T.bilde}-400.webp 400w, ${T.bilde}-800.webp 800w" sizes="200px" width="400" height="${T.bildeHoyde}" loading="lazy" decoding="async" alt="${esc(T.appAlt)}"></div></aside>`;
};

/** Enhetsomregneren (hubben for enhetsparene) per språk. */
export const ENHETSOMREGNER = { nb: '/verktoy/enhetsomregner/', sv: '/sv/verktyg/enhetsomvandlare/', da: '/da/vaerktoejer/enhedsomregner/', en: '/en/tools/unit-converter/' };

/** Antall omregnere på språket: enhetsparene, enhetsomregneren og dl-til-gram. */
export const antallOmregnere = (lang) => allePar(lang).length + 2;

/** Siden som legges i RIKE for språket (felt som guidePage/side() forventer). */
export function samleSide(lang) {
  const enhetsomregnerSti = ENHETSOMREGNER[lang];
  const T = TEKST[lang];
  const f = familien(lang);
  const start = T.startRader(f ?? { antall: '' });
  const toppListe = `<ul class="ide-liste">${[[start[0], enhetsomregnerSti], ...(f ? [[start[1], f.rot]] : [])].map(([[navn, tekst], adresse]) => `<li><strong><a href="${adresse}">${esc(navn)}</a>.</strong> ${esc(tekst)}</li>`).join('')}</ul>`;
  const seksjoner = [
    ...(f ? [[T.varerTittel, `${p(esc(T.varerIntro(f)))}<p><strong>${esc(T.varerMest)}:</strong> ${f.varer.map((v) => `<a href="${v.adresse}">${esc(v.navn)}</a>`).join(', ')}. <a href="${f.rot}">${esc(T.varerAlle(f))}</a>.</p>`]] : []),
    [T.gruppe.volum, gruppeHtml(lang, 'volum')],
    [T.gruppe.vekt, gruppeHtml(lang, 'vekt')],
    [T.gruppe.lengde, gruppeHtml(lang, 'lengde')],
    [T.gruppe.temperatur, gruppeHtml(lang, 'temperatur')],
    [T.appTittel, appKort(lang)],
  ];
  const slugg = (t) => t.toLowerCase().replace(/[åä]/gu, 'a').replace(/[æø]/gu, 'o').replace(/ö/gu, 'o').replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '');
  const rik = seksjoner.map(([h, body]) => `<h2 id="${slugg(h)}">${esc(h)}</h2>${body}`).join('\n');
  return {
    title: T.title,
    description: T.description(antallOmregnere(lang)),
    eyebrow: VERKTOY_NAVN[lang],
    h1: T.h1,
    lead: T.lead,
    forst: T.forst,
    stegTittel: T.stegTittel,
    steg: T.steg,
    alternativ: '', grense: '', seksjoner: [],
    faqTittel: T.faqTittel,
    faq: T.faq,
    topp: `<p><strong>${esc(T.start)}</strong></p>${toppListe}`,
    rik,
    cta: T.cta,
  };
}
