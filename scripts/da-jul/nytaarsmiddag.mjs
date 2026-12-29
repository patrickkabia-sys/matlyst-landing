// Nytårsmiddag (da): kogt torsk eller oksemørbrad, mængder efter antal gæster og klokkeslæt regnet baglæns fra middagen.
// Egne danske kilder i nytaar.data.da.json (se felles-da.mjs, NYTAAR). Ikke en oversættelse af /nyttarsmiddag/ eller /sv/nyarsmiddag/ (kalkun).
import { byggRik } from '../rik-sider.mjs';
import { NYTAAR, kg, kl, lagDaSide, p, tabell, ul } from './felles-da.mjs';

export const STI = 'da/nytaarsmiddag/';
const s = lagDaSide(NYTAAR);
const { t, rad, tall, tekst, fvst, tk, mv } = s;

// Gæster i tabellen og tidspunktet for middagen. Regnestykket står her og gentages uafhængigt i testen.
export const GAESTER = [4, 6, 8, 10, 12];
export const MIDDAG_MIN = 19 * 60;
export const TORSK_START = MIDDAG_MIN - tall('to-kog').min - tall('to-traek').min;
export const OKSE_UD = MIDDAG_MIN - tall('ok-hvile').min;
export const OKSE_START = OKSE_UD - tall('ok-tid').min;

const vaeske = (dl) => (dl >= 10 ? `${String(dl / 10).replace('.', ',')} l` : `${dl} dl`);
export const maengdeRad = (n) => [
  String(n),
  kg((n * rad('to-vaegt').g) / rad('to-pers').n),
  kg((n * rad('ok-vaegt').g) / rad('ok-pers').n),
  kg(n * rad('g-kartofler').g),
  vaeske(n * rad('g-sovs').dl),
];

const menu = p(`Der er ikke én fast menu, skriver ${mv('mv-aften')}.${tekst('af-menu')} Kogt torsk med sennepssovs er en gammel dansk nytårstradition, og oksemørbrad er også et klassisk valg.${tekst('af-torsk')}${tekst('af-okse')} I Sønderjylland spiser mange hamburgerryg, kålpølser, grønlangkål og brunede kartofler.${tekst('af-soender')} Ved midnat er der kransekage og bobler.${tekst('af-midnat')}`);

const tidslinje = '<h3>Mandag 28. december</h3>'
  + ul(
    'Vælg menu, tæl gæsterne, og skriv indkøbslisten.',
    `Er kødet eller fisken frossen, så tø den op i køleskabet, som ${fvst('fvst-opto')} anbefaler.${tekst('fvst-opto')} Kilderne på siden har ingen optøningstid for torsk eller oksemørbrad, så følg emballagen.`,
    `Bag kransekagen, og frys den. Vent med glasuren, til den er tøet helt op, skriver ${mv('mv-krans')}.${tekst('kr-frys')}`)
  + '<h3>Onsdag 30. december</h3>'
  + ul(
    'Køb det friske.',
    `Tjek, at køleskabet er højst ${t('fvst-kjol')}, og fyld det ikke for meget, skriver ${fvst('fvst-koel')}.${tekst('fvst-tjek')}${tekst('fvst-overfyld')}`,
    `Mange desserter kan laves i dag og anrettes i morgen, skriver ${mv('mv-aften')}.${tekst('af-dessert')}`)
  + '<h3>Nytårsaften, torsdag 31. december</h3>'
  + p(`Planen regner med middag ${kl(MIDDAG_MIN)}, efter kongens nytårstale kl. 18.00.${tekst('af-tale')} Spiser I på et andet tidspunkt, flytter du alle tiderne lige meget.`)
  + `<h4>Kogt torsk, ca. ${t('to-vaegt')}</h4>`
  + ul(
    '<strong>Tidligere på dagen:</strong> hak æg og persille, og riv peberroden.',
    '<strong>I god tid:</strong> kog kartoflerne, og lav sennepssovsen.',
    `<strong>${kl(TORSK_START)}:</strong> i det kogende vand. ${t('to-kog')}s kogning, derefter ca. ${t('to-traek')} under låg uden varme.`,
    `<strong>${kl(MIDDAG_MIN)}:</strong> middag.`)
  + `<h4>Oksemørbrad, ca. ${t('ok-vaegt')}</h4>`
  + ul(
    `<strong>Tidligere på dagen:</strong> afpuds kødet, og gør tilbehøret klar.${tekst('ok-foer')}`,
    `<strong>I god tid:</strong> salt kødet, og lad det hvile i ${t('ok-salt')}. Brun det derefter på alle sider.`,
    `<strong>${kl(OKSE_START)}:</strong> i ovnen ved ${t('ok-ovn')} over- og undervarme.`,
    `<strong>${kl(OKSE_UD)}:</strong> ud ved ${t('ok-kerne')} i midten. Hviler i ${t('ok-hvile')}.`,
    `<strong>${kl(MIDDAG_MIN)}:</strong> middag.`)
  + p('Ved midnat: kransekage og bobler.')
  + '<h3>Nytårsdag, fredag 1. januar</h3>'
  + ul(
    `Rester af kød kan holde sig i cirka ${t('taenk-rester')} i køleskabet, hvis kødet er varmet grundigt igennem og kølet hurtigt ned, skriver ${tk('taenk-hold')}.`,
    `Rosa oksemørbrad er ikke varmet grundigt igennem, så det tal gælder ikke den. Spis resterne dagen efter.${tekst('ok-rester')}`,
    `Rester af torsk kan bruges kolde eller varmes forsigtigt op dagen efter, skriver ${mv('mv-torsk')}.${tekst('to-rester')}`,
    'Se også <a href="/da/holdbarhed/rester/">hvor længe rester holder sig</a>.');

const maengder = tabell(['Gæster', 'Torsk', 'Mørbrad', 'Kartofler', 'Sovs'], GAESTER.map(maengdeRad))
  + p(`Hel torsk og afpudset oksemørbrad er regnet ud fra Madens Verdens opskrifter til ${t('to-pers')}. Kartofler og sovs følger mængderne til gæster hos ${mv('mv-gaester')}: ca. ${t('g-kartofler')} kartofler før skrælning og ca. ${t('g-sovs')} sovs pr. voksen. Børn i alderen ${t('g-barn')} tæller som en halv voksen.`)
  + p(`Køber du torskefilet i stedet for hel fisk, regner ${mv('mv-person')} med ${t('to-filet')} pr. person. Se også <a href="/da/hvor-meget-pr-person/fisk/">hvor meget fisk pr. person</a>.`)
  + p(`<strong>Kransekage:</strong> Opskriften hos ${mv('mv-krans')} giver ${t('kr-stk')} af ${t('kr-marcipan')} marcipan. Et tårn med ${t('kr-ringe')} kræver ${t('kr-taarn')}.`);

const torsk = p(`${mv('mv-torsk')} koger en torsk på ca. ${t('to-vaegt')} i ${t('to-kog')} i ${t('to-vand')} vand med salt, peberkorn, laurbær og eddike. Derefter trækker den i ca. ${t('to-traek')} under låg. Tiden gælder ikke små fileter, som bliver færdige hurtigere.${tekst('to-fileter')} ${fvst('fvst-varm')} skriver, at fisk bør være helt gennemstegt, så tjek den tykkeste del, før du serverer.${tekst('fvst-fjerkrae')}`)
  + p(`Tilbehør: kogte kartofler, sennepssovs, hakket æg, revet peberrod, rødbeder, citron og persille.${tekst('to-tilbehoer')}`);

const okse = p(`${mv('mv-okse')} bruner mørbraden i smør og steger den ved ${t('ok-ovn')}.${tekst('ok-smoer')} ${t('ok-vaegt')} får omkring ${t('ok-tid')}, men tykkelsen betyder mere end vægten.${tekst('ok-tykkelse')} Brug derfor et stegetermometer.${tekst('ok-termo')} Kødet tages ud ved ${t('ok-kerne')} og hviler i cirka ${t('ok-hvile')} uden at blive pakket tæt ind.${tekst('ok-pakke')}`)
  + p(`${fvst('fvst-varm')} skriver, at hele kødstykker normalt kun har bakterier på overfladen og derfor ikke behøver at blive gennemstegt.${tekst('fvst-hele')} Det gælder ikke hakket kød, som skal have mindst ${t('hakket')}.`)
  + p('Se også <a href="/da/kernetemperatur/oksefilet/">kernetemperatur for oksefilet og oksemørbrad</a>.');

const liste = ul(
  '<strong>Torsk:</strong> hel torsk, laurbærblade, sorte peberkorn, eddike, æg, peberrod, rødbeder, citron, persille',
  `<strong>Sennepssovs:</strong> smør, hvedemel, mælk, sennep${tekst('so-ingredienser')}`,
  `<strong>Oksemørbrad:</strong> mørbrad, smør, timian eller rosmarin, peber${tekst('ok-krydderi')}`,
  '<strong>Til begge:</strong> kartofler, salt, grøntsager',
  `<strong>Kransekage:</strong> ren rå marcipan, flormelis, pasteuriseret æggehvide${tekst('kr-ingredienser')}`,
  `<strong>Drikkevarer:</strong> bobler, også uden alkohol${tekst('af-alkoholfri')}`);

const avsnitt = () => [
  ['Hvad spiser man nytårsaften?', menu],
  ['Tidslinje', tidslinje],
  ['Mængder efter antal gæster', maengder],
  ['Kogt torsk', torsk],
  ['Oksemørbrad', okse],
  ['Indkøbsliste', liste],
  ['Sådan bruger du Matlyst',
    ul(
      'Gem opskrifterne, og vælg antal portioner. Mængderne følger med.',
      'Læg dem i <a href="/da/madplan-app/">madplanen</a> på den dag, du skal lave dem.',
      'Send ingredienserne til én <a href="/da/indkoebsliste-app/">indkøbsliste</a>, sorteret efter afdeling.')
    + p('Matlyst minder dig ikke om, hvornår maden skal i ovnen. Brug tidsplanen ovenfor.')],
  ['Kilder og tal', NYTAAR.KILDEINTRO + s.kilderListe()],
];

export const FAQ = [
  ['Hvor længe skal nytårstorsk koge?', `En torsk på ca. ${t('to-vaegt')} koger i ${t('to-kog')} og trækker i ca. ${t('to-traek')}, skriver ${mv('mv-torsk')}.`],
  ['Hvor meget oksemørbrad pr. person?', `${t('ok-pp')} afpudset kød. Opskriften hos ${mv('mv-okse')} bruger ${t('ok-vaegt')} til ${t('ok-pers')}.`],
  ['Kan man lave kogt torsk dagen før?', `${mv('mv-torsk')} foretrækker at servere den direkte fra gryden, fordi konsistensen er bedst der.${tekst('to-dagen')}`],
  ['Kan man lave kransekage i forvejen?', 'Ja. Den kan bages flere dage før og fryses. Vent med glasuren, til den er tøet op.'],
];

const TITTEL = 'Nytårsmiddag: torsk, oksemørbrad og tidsplan';
const BESKRIVELSE = 'Tidsplan for nytårsaften med kogt torsk eller oksemørbrad: mængder pr. gæst, tilberedning og klokkeslæt. Alle tal har kilde og dato.';
const H1 = 'Nytårsmiddag derhjemme: tidsplan, mængder og tilberedning';

const svarTekst = `Hele kødstykker har normalt kun bakterier på overfladen, skriver ${fvst('fvst-varm')}.${tekst('fvst-hele')} Gravide skal gennemstege kødet.${tekst('fvst-gravid')} Regn ${t('to-vaegt')} hel torsk eller ${t('ok-vaegt')} afpudset oksemørbrad til ${t('to-pers')}. Torsken koger i ${t('to-kog')} og trækker i ca. ${t('to-traek')}. Oksemørbraden får omkring ${t('ok-tid')} ved ${t('ok-ovn')} og hviler i ${t('ok-hvile')}. Spiser I ${kl(MIDDAG_MIN)}, skal torsken i gryden ${kl(TORSK_START)} eller mørbraden i ovnen ${kl(OKSE_START)}.`;
const rik = byggRik({ lang: 'da', svarTekst, seksjoner: avsnitt() }).html;

export const side = {
  title: TITTEL,
  description: BESKRIVELSE,
  eyebrow: 'Nytårsaften',
  h1: H1,
  lead: 'Tidsplan for kogt torsk eller oksemørbrad, mængder efter antal gæster og klokkeslæt for nytårsaften. Hvert tal har en kilde med adresse og læsedato.',
  publisert: NYTAAR.HENTET,
  schemas: [...NYTAAR.skjemaFor({ sti: STI, tittel: TITTEL, h1: H1, beskrivelse: BESKRIVELSE, kilder: s.brukt().kilder }), 'faq'],
  forst: '',
  stegTittel: 'Sådan bruger du siden',
  steg: [
    ['Vælg menu og antal gæster', 'Kogt torsk eller oksemørbrad.'],
    ['Følg tidslinjen', 'Tø frossen fisk eller frossent kød op i køleskabet.'],
    ['Sæt maden over til tiden', 'Regn baglæns fra middagen.'],
  ],
  alternativ: '',
  grense: '',
  seksjoner: [],
  faqTittel: 'Spørgsmål om nytårsmiddag',
  rik,
  faq: FAQ,
  cta: 'Gem nytårets opskrifter i Matlyst',
};
export const BRUKT = () => s.brukt();
