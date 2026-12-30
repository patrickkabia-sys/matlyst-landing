// Første setning under h1: ett kort svar med tallet og kilden siden alt har. Samme setning starter meta description og Article-beskrivelsen.
// Oppføring: 'sti/': [hva, svar]. hva er antall setninger i ingressen som svaret erstatter (de sier det samme), eller 'flytt'
// (første setning flyttes ned til nummer to), eller ['ta', i] (setning i tas ut og svaret, eller setningen selv, settes først). svar null betyr at ingressen alt åpner med svaret, og bare beskrivelsen rettes.
// Et tredje ledd er en fast fortsettelse av beskrivelsen. Tallene må stå på siden fra før (familievakten). Oppføringene voktes i test/svar-forst.test.mjs. Ingen egne tall eller råd.
const BEHOLD = [0, null];

import { SNUDD } from './svar-snudd.mjs';
import { regelSporsmal } from './sporsmal-regler.mjs';
import { OMSKREVET } from './svar-omskrevet.mjs';
import { FLYTT } from './svar-flytt.mjs';
import { foran, smaksmerke, samlemerke, bransjekilder, medRadAar, MYNDIGHET } from './myndighet.mjs';

const flytt = (tekst) => Object.entries(FLYTT).reduce((t, [fra, til]) => t.replace(fra, til), tekst);
/** Kilden sist: samme bytte i ingress, beskrivelse, skjema og spørsmålssvar. */
function kildenSist(side) {
  const lang = flytt(side.description);
  // For lange beskrivelser kortes ved setningsgrense.
  const [forste, ...resten] = setninger(lang);
  const description = lang.length > MAKS ? beskrivelse(forste, resten) : lang;
  return {
    ...side,
    lead: flytt(side.lead),
    description,
    rik: side.rik.replace(/(<h2 data-sporsmal>[^<]*<\/h2>\n<p>)([^<]*)(<\/p>)/gu, (_, a, svar, b) => `${a}${flytt(svar)}${b}`),
    schemas: side.schemas.map((s) => (typeof s === 'object' && s.description === side.description ? { ...s, description } : s)),
  };
}

const GRUNN = Object.freeze({
  // Steketid
  'steketid/svinestek/': [1, 'En surret svinestek uten svor på 1,5 kg stekes i ca. 2 timer ved 125 °C, ifølge MatPrat (2025).'],
  'steketid/ribbe/': [1, 'Ribbe dampes ca. 45 minutter ved 230 °C og stekes deretter ca. 1 til 1,5 timer ved 200 °C, ifølge MatPrat (2025).'],
  'steketid/bakt-potet/': [1, 'En bakt potet i folie stekes 1 til 1,5 timer midt i ovnen på 220 °C, og kanskje lenger hvis den er stor, ifølge MatPrat (2014).'],
  'steketid/egg/': BEHOLD, 'steketid/hel-kylling/': BEHOLD, 'steketid/kalkun/': BEHOLD, 'steketid/kyllingfilet/': BEHOLD, 'steketid/laks-i-ovn/': BEHOLD,
  'steketid/lammelar/': BEHOLD, 'steketid/pinnekjott/': BEHOLD, 'steketid/poteter-og-ris/': BEHOLD, 'steketid/roastbiff/': BEHOLD,
  'sv/tillagningstid/biff-i-panna/': [2, 'En biff på 1,5 cm tar 2 till 3 minuter per sida och en karré på 2 cm tar 3 till 4 minuter per sida, enligt Svenskt Kött (2024).'],
  'sv/tillagningstid/hel-kyckling/': [1, 'En hel kyckling tillagas i ugnen på 150 till 175 °C i cirka 1 timme, eller tills termometern visar 82 °C, enligt Kronfågel (2026).'],
  'sv/tillagningstid/flaskstek/': BEHOLD, 'sv/tillagningstid/julskinka/': BEHOLD, 'sv/tillagningstid/kalkon/': BEHOLD, 'sv/tillagningstid/koka-agg/': BEHOLD,
  'sv/tillagningstid/koka-potatis/': BEHOLD, 'sv/tillagningstid/kycklingfile/': BEHOLD, 'sv/tillagningstid/lammstek/': BEHOLD, 'sv/tillagningstid/lax-i-ugn/': BEHOLD, 'sv/tillagningstid/rostbiff/': BEHOLD,
  'da/stegetid/aeg/': ['flytt', null], 'da/stegetid/bagt-kartoffel/': ['flytt', null],
  'da/stegetid/and/': BEHOLD, 'da/stegetid/flaeskesteg/': BEHOLD, 'da/stegetid/hel-kylling/': BEHOLD, 'da/stegetid/kalkun/': BEHOLD, 'da/stegetid/kyllingebryst/': BEHOLD,
  'da/stegetid/laks-i-ovn/': BEHOLD, 'da/stegetid/lammekoelle/': BEHOLD, 'da/stegetid/svinemoerbrad/': BEHOLD,
  'en/cooking-times/corned-beef/': [1, 'In the oven or on the stove, corned beef takes about 1 hour per pound, according to USDA FSIS (2024).'],
  'en/cooking-times/ham/': [3, 'A whole, bone-in smoked ham that needs cooking takes 18 to 20 minutes per pound at 325°F (163°C), and a fully cooked whole ham takes 15 to 18 minutes per pound, according to USDA FSIS (2025).'],
  'en/cooking-times/turkey/': [['ta', 1], 'A 16-pound unstuffed turkey takes 3 3/4 to 4 1/4 hours at 325°F (163°C), according to USDA FSIS (2024).'],
  'en/cooking-times/brisket-and-pot-roast/': BEHOLD, 'en/cooking-times/chicken-breast/': BEHOLD, 'en/cooking-times/chicken-thighs-and-wings/': BEHOLD, 'en/cooking-times/fried-smoked-grilled-turkey/': BEHOLD,
  'en/cooking-times/hard-boiled-eggs/': BEHOLD, 'en/cooking-times/leg-of-lamb/': BEHOLD, 'en/cooking-times/pork-roast/': BEHOLD, 'en/cooking-times/roast-beef/': BEHOLD, 'en/cooking-times/thaw-turkey/': BEHOLD,
  'en/cooking-times/turkey-breast/': BEHOLD, 'en/cooking-times/turkey-legs-and-wings/': BEHOLD, 'en/cooking-times/whole-chicken/': BEHOLD,

  // Mengde per person
  'mengde-per-person/kalkun/': [1, 'Regn 500 g hel kalkun per person, eller 200 g kalkunfilet eller kalkunbryst, ifølge MatPrat (2025).', 'Det er 4 kg til 8 personer, 5 kg til 10 og 6 kg til 12.'],
  'mengde-per-person/pinnekjott/': [1, 'Regn 400 g tørket pinnekjøtt per person, eller 530 g ferdig utvannet, ifølge MatPrat (2025).'],
  'mengde-per-person/ribbe/': [1, 'Regn 300 g ribbe per person, ifølge MatPrat (2025).'],
  'mengde-per-person/poteter/': [1, 'Regn 200 g poteter per person, ifølge MatPrat (2023).'],
  'mengde-per-person/laks/': [1, 'Til middag kan du regne 200 g fiskefilet per person, ifølge MatPrat (2023).'],
  'mengde-per-person/julemat/': [0, 'Regn 300 g ribbe, 400 g pinnekjøtt eller 500 g hel kalkun per person, ifølge MatPrat (2025).'],
  'mengde-per-person/biff/': [1, 'Regn 200 g biff eller filet per person, ifølge MatPrat (2014).'],
  'mengde-per-person/fisk/': [1, 'Regn 200 g fiskefilet per person, ifølge MatPrat (2023).'],
  'mengde-per-person/grillmat/': [0, 'Regn 150 g pølser eller 250 g koteletter per person, ifølge MatPrat (2023).'],
  'mengde-per-person/kjott/': [0, 'Regn 150 g kjøtt uten ben til gryte og 200 g filet eller biff per person, ifølge MatPrat (2014).'],
  'mengde-per-person/kjottdeig/': [1, 'Regn 100 til 150 g kjøttdeig per person, ifølge MatPrat (2023).'],
  'mengde-per-person/koldtbord/': [1, 'Regn 500 til 600 g mat per person til koldtbord, ifølge MatPrat (2025).'],
  'mengde-per-person/kylling/': [1, 'Regn 500 g hel kylling per person, ifølge MatPrat (2023).'],
  'mengde-per-person/lam/': [1, 'Regn 300 g per person til fårikål og lammekoteletter, ifølge MatPrat (2014).'],
  'mengde-per-person/lutefisk/': [1, 'Regn 500 g lutefisk per person, og 750 g for storspisere, ifølge MatPrat (2025).'],
  'mengde-per-person/mat-til-selskap/': [1, 'Regn ca. 500 g mat per person til selskap, ifølge MatPrat (2014).'],
  'mengde-per-person/pasta/': [1, 'Regn 60 til 100 g tørr spagetti eller tagliatelle per person, ifølge MatPrat (2023).'],
  'mengde-per-person/reker-og-skalldyr/': [1, 'Regn 400 til 500 g reker med skall per person til hovedrett, ifølge MatPrat (2023).'],
  'mengde-per-person/ris/': [1, 'Regn 1 dl tørr ris per person, omtrent 60 g, ifølge MatPrat (2023).'],
  'mengde-per-person/salat/': [1, 'Regn ca. 150 g salat og råkost per person, ifølge MatPrat (2023).'],
  'mengde-per-person/spekemat/': [1, 'Regn 150 g spekemat per person som anretning med lett tilbehør, ifølge MatPrat (2026).'],
  'mengde-per-person/suppe/': [2, 'Regn 2 dl suppe per person til forrett og 4 til 6 dl til hovedrett, ifølge MatPrat (2023).'],
  'mengde-per-person/svin/': [1, 'Regn 250 g svinekoteletter, 200 g skinkestek eller 300 g ribbe per person, ifølge MatPrat (2023 og 2025).'],
  'sv/hur-mycket-per-person/julskinka/': BEHOLD,
  'sv/hur-mycket-per-person/potatis/': [1, 'Räkna med runt 200 g potatis per person, enligt Arla (2026).'],
  'sv/hur-mycket-per-person/ris/': [1, 'Räkna ungefär 0,5 dl okokt ris per person, enligt Arla (2026).'],
  'sv/hur-mycket-per-person/biff/': BEHOLD, 'sv/hur-mycket-per-person/buffe/': BEHOLD, 'sv/hur-mycket-per-person/kalv/': BEHOLD, 'sv/hur-mycket-per-person/korv/': BEHOLD, 'sv/hur-mycket-per-person/kott/': BEHOLD,
  'sv/hur-mycket-per-person/kottfars/': BEHOLD, 'sv/hur-mycket-per-person/kyckling/': BEHOLD, 'sv/hur-mycket-per-person/lam/': BEHOLD, 'sv/hur-mycket-per-person/lax/': BEHOLD, 'sv/hur-mycket-per-person/midsommar/': BEHOLD,
  'sv/hur-mycket-per-person/pasta/': BEHOLD, 'sv/hur-mycket-per-person/rakor/': BEHOLD, 'sv/hur-mycket-per-person/sallad/': BEHOLD, 'sv/hur-mycket-per-person/svin/': BEHOLD,
  'da/hvor-meget-pr-person/flaeskesteg/': ['flytt', null],
  'da/hvor-meget-pr-person/julemad/': [0, 'Regn 300 g flæskesteg med ben pr. voksen til julemiddagen, skriver Danish Crown (2026).'],
  'da/hvor-meget-pr-person/and/': BEHOLD, 'da/hvor-meget-pr-person/fisk/': BEHOLD, 'da/hvor-meget-pr-person/gaester/': BEHOLD, 'da/hvor-meget-pr-person/groentsager/': BEHOLD,
  'da/hvor-meget-pr-person/hakket-koed/': BEHOLD, 'da/hvor-meget-pr-person/julefrokost/': BEHOLD, 'da/hvor-meget-pr-person/kalkun/': BEHOLD, 'da/hvor-meget-pr-person/kartofler/': BEHOLD,
  'da/hvor-meget-pr-person/kylling/': BEHOLD, 'da/hvor-meget-pr-person/laks/': BEHOLD, 'da/hvor-meget-pr-person/lam/': BEHOLD, 'da/hvor-meget-pr-person/pasta/': BEHOLD,
  'da/hvor-meget-pr-person/rejer/': BEHOLD, 'da/hvor-meget-pr-person/ris/': BEHOLD, 'da/hvor-meget-pr-person/risalamande/': BEHOLD,
  'en/how-much-per-person/thanksgiving-dinner/': [0, 'Plan on 1 1/4 lb (565 g) of turkey per person for Thanksgiving dinner, according to Whole Foods Market (2026).'],
  ...Object.fromEntries(['burgers', 'chicken', 'ham', 'mashed-potatoes', 'meat-for-a-party', 'pasta', 'potato-salad', 'prime-rib', 'rice', 'salad', 'stuffing', 'tacos', 'turkey', 'vegetables']
    .map((s) => [`en/how-much-per-person/${s}/`, BEHOLD])),

  // Holdbarhet
  'holdbarhet/rester/': [1, 'Restemat holder seg 2 til 4 dager i kjøleskapet, ifølge Mattilsynet (2026).'],
  'sv/hallbarhet/brod/': [1, 'Mjukt bröd möglar ofta efter ungefär 1 vecka, men vissa bröd håller längre, enligt Livsmedelsverket (2026).'],
  'sv/hallbarhet/elavbrott/': [2, 'Maten i kylen kan bedömas om strömavbrottet varat högst 7 timmar när kylen höll 4 °C, eller högst 4 timmar vid 8 °C, enligt Livsmedelsverket (2026).'],
  'sv/hallbarhet/framme/': [2, 'Kylvaror får stå framme högst 4 timmar vid högst 20 °C, enligt Livsmedelsverket (2026).'],
  'sv/hallbarhet/kylskapstemperatur/': BEHOLD, 'sv/hallbarhet/matrester/': BEHOLD,
  'da/holdbarhed/fisk/': [['ta', 1], 'Frisk fisk kan kun holde sig 1 døgn i køleskabet ved 5 °C, som er en typisk køleskabstemperatur, skriver Forbrugerrådet Tænk (2025).'],
  ...Object.fromEntries(['aeg', 'baer', 'groentsager', 'hakket-koed', 'maelk', 'ost', 'paalaeg', 'rester', 'roeget-fisk'].map((s) => [`da/holdbarhed/${s}/`, BEHOLD])),
  'en/how-long-does-it-last/cooked-pasta/': [1, 'Cooked pasta lasts 3 to 4 days in the refrigerator, says USDA FSIS (2020), under the leftovers rule because plain cooked pasta is not on the chart.'],
  'en/how-long-does-it-last/cooked-rice/': [['ta', 1], 'Cooked rice falls under the general leftovers rule of 3 to 4 days in the refrigerator, says USDA FSIS (2020).'],
  'en/how-long-does-it-last/ham/': [2, 'A whole cooked, store-wrapped ham lasts 1 week in the refrigerator, while slices, halves, and spiral cuts last 3 to 5 days, according to FoodSafety.gov (2023).'],
  'en/how-long-does-it-last/hard-boiled-eggs/': [1, 'Hard-boiled eggs last 1 week in the refrigerator, according to FoodSafety.gov (2023).'],
  'en/how-long-does-it-last/hot-dogs/': [2, 'Hot dogs last 1 week once the package is opened and 2 weeks unopened, according to FoodSafety.gov (2023).'],
  ...Object.fromEntries(['bacon', 'casseroles', 'deli-meat', 'egg-salad', 'eggs', 'ground-beef', 'leftovers', 'pizza', 'pumpkin-pie', 'raw-chicken', 'salmon', 'shrimp', 'soup', 'steak', 'turkey-leftovers']
    .map((s) => [`en/how-long-does-it-last/${s}/`, BEHOLD])),

  // Fløte og meieri
  'erstatning/floete/': [0, 'I mat kan matfløte ta over for kremfløte, men bare kremfløte kan piskes, ifølge Melk.no.'],
  'erstatning/creme-fraiche/': [0, 'I kalde retter kan rømme, kvarg og matyoghurt erstatte crème fraîche, mens de i varme retter må tilsettes rett før servering, ifølge Melk.no.'],
  'erstatning/romme/': [0, 'I stedet for rømme kan du bruke crème fraîche i varme retter og kvarg i kalde retter, ifølge Melk.no.'],
  'erstatning/melk/': [0, 'I muffins kan ris-, mandel- eller havremelk erstatte melk i samme mengde, ifølge Idun.'],
  'erstatning/kulturmelk-og-kefir/': [0, 'Kefir og kulturmelk kan erstatte hverandre i samme mengde, ifølge MatPrat.'],
  'da/erstatning/floede/': BEHOLD, 'da/erstatning/creme-fraiche/': BEHOLD,
  'da/erstatning/kaernemaelk/': [['ta', 1], null],
  'en/substitutes/half-and-half/': [0, 'Use 1 cup of undiluted evaporated milk for 1 cup of half-and-half, according to Illinois, Utah State, Colorado State, and NDSU Extension.'],
  'en/substitutes/heavy-cream/': [0, 'Use 3/4 cup of milk plus 1/3 cup of butter for each cup of heavy cream in baking, according to Colorado State, Utah State, and Illinois Extension.'],
  'en/substitutes/buttermilk/': [0, 'For 1 cup of buttermilk, stir 1 tablespoon of lemon juice or vinegar into enough regular milk to make 1 cup, according to Nebraska Extension.'],
  'en/substitutes/milk/': [0, 'Use 1/2 cup of evaporated milk plus 1/2 cup of water for 1 cup of whole milk, according to Colorado State Extension.'],
  'en/substitutes/sour-cream/': [0, 'Use 1 cup of plain yogurt for 1 cup of sour cream, according to Utah State Extension.'],
});

// Spørsmål slik folk stiller dem, som synlige underoverskrifter med kort svar. Samme tall og kilde som siden alt har, ingen FAQ-merking.
// Samme plassering som før; bare teksten byttes. Uten egen oppføring erstatter den ingressens første setning.
export const SVAR = { ...GRUNN };
for (const [sti, tekst] of Object.entries(SNUDD)) {
  const [hva, svar, ...hale] = GRUNN[sti] ?? [0, null];
  SVAR[sti] = [svar ? hva : hva === 'flytt' ? ['ta', 1] : (hva || 1), tekst, ...hale];
}
// Disse sa det samme to ganger i beskrivelsen.
for (const sti of ['erstatning/floete/', 'erstatning/kulturmelk-og-kefir/']) SVAR[sti] = [SVAR[sti][0], SVAR[sti][1], ''];

export const SPORSMAL = Object.freeze({
  'steketid/svinestek/': [
    ['Hvor lenge skal surret svinestek stå i ovnen?', 'En surret svinestek uten svor på 1,5 kg stekes i ca. 2 timer ved 125 °C, ifølge MatPrat (2025).'],
    ['Hvor lang steketid har skinkestek med svor?', 'Damp den først i 45 minutter ved 230 °C, og stek den så ca. 1,5 til 2 timer ved 175 °C, sier MatPrat (2025).'],
    ['Hvor lenge skal svinekam stekes?', 'Svinekam med svor dampes 45 minutter ved 230 °C og stekes så ca. 1 til 1,5 timer ved 175 °C, ifølge MatPrat (2025).'],
  ],
  'mengde-per-person/kalkun/': [
    ['Hvor stor kalkun trenger vi?', 'Regn 500 g hel kalkun til hver, sier MatPrat (2025). Til 8 personer blir det 4 kg, og til 10 personer 5 kg.'],
  ],
  'mengde-per-person/pinnekjott/': [
    ['Hvor mye pinnekjøtt skal man kjøpe per person?', 'Kjøper du det tørket, regner du 400 g til hver. Er det ferdig utvannet, regner du 530 g, ifølge MatPrat (2025).'],
  ],
  'steketid/ribbe/': [
    ['Når er ribba ferdig i ovnen?', 'Etter ca. 45 minutter damping ved 230 °C stekes ribba ca. 1 til 1,5 timer ved 200 °C, ifølge MatPrat (2025).'],
  ],
  'steketid/kalkun/': [
    ['Hvor lenge skal kalkunen stå i ovnen?', 'Regn 30 minutter per kilo ved 180 °C, sier MatPrat (2025). En kalkun på 6 kg trenger da 3 timer.'],
  ],
  'mengde-per-person/poteter/': [
    ['Hvor mange poteter skal man beregne per person?', 'MatPrat (2023) regner 200 g poteter til hver. Til 4 voksne blir det 800 g.'],
  ],
  'mengde-per-person/ribbe/': [
    ['Hvor mye ribbe skal man kjøpe?', 'Kjøp 300 g ribbe til hver, ifølge MatPrat (2025). Skal det bli nok til frokost også, kan du regne 450 g.'],
  ],
  'mengde-per-person/julemat/': [
    ['Hvor mye julemat skal man beregne?', 'Det kommer an på retten: 300 g ribbe, 400 g tørket pinnekjøtt eller 500 g hel kalkun til hver, ifølge MatPrat (2025).'],
    ['Hvor mye reinsdyrstek skal man beregne?', 'Regn 200 g reinsdyrstek til hver, ifølge MatPrat (2025).'],
  ],
  'kjernetemperatur/kylling/': [
    ['Når er kyllingen ferdig?', 'Mattilsynet (2023) skriver at alt fjørfekjøtt bør gjennomstekes, det vil si minst 75 °C i kjernen.'],
    ['Hvor varm skal kyllingen være inni?', 'Interntemperaturen, altså kjernetemperaturen, skal være minst 75 °C for gjennomstekt kylling, sier Mattilsynet.'],
  ],
  'kjernetemperatur/svinestek/': [
    ['Når er svinesteken ferdig?', 'På hele stykker holder det at overflaten er godt stekt, og gjennomstekt betyr minst 75 °C, skriver Mattilsynet (2023). MatPrat (2025) oppgir 75 °C for svinestek.'],
    ['Hvor varm skal svinekammen være?', 'MatPrat (2025) oppgir 75 °C i kjernen for gjennomstekt svinekam, det samme som for skinkestek.'],
  ],
  'erstatning/floete/': [
    ['Kan jeg bruke matfløte i stedet for kremfløte?', 'Ja, i mat, men ikke til pisking: bare kremfløte kan piskes til krem, ifølge Melk.no.'],
  ],
  'holdbarhet/': [
    ['Hvor lenge kan man spise restemat?', 'Restemat holder seg 2 til 4 dager i kjøleskapet, ifølge Mattilsynet (2026).'],
  ],
  'sv/hur-mycket-per-person/julskinka/': [
    ['Hur mycket julskinka ska man köpa?', 'Till ett julbord med många rätter räcker 50 till 75 g per person, enligt Svenskt Kött (2025). Lagar du skinkan själv är det 150 g utan ben och 200 g med ben, enligt Svenskt Kött (2020).'],
  ],
  'sv/tillagningstid/julskinka/': [
    ['När är julskinkan klar?', 'Skinkan är klar när innertemperaturen är 70 till 75 °C, beroende på hur saftig du vill ha den. Svenskt Kött (2025) kallar 72 °C perfekt.'],
  ],
  'da/hvor-meget-pr-person/kalkun/': [
    ['Hvor stor en kalkun skal man købe?', 'Madens Verden (2024) regner med cirka 500 g hel kalkun pr. person, så 4 kg passer til omkring 8 personer.'],
  ],
  'kjernetemperatur/svinefilet/': [
    ['Hvor varm skal indrefileten av svin være?', 'For gjennomstekt indrefilet og ytrefilet av svin oppgir MatPrat (2025) 75 °C. Medium pluss er 70 °C og medium 65 °C.'],
  ],
  'kjernetemperatur/lammefilet/': [
    ['Hvor varm skal ytrefilet av lam være?', 'Som smaksråd: 60 til 65 °C er medium og 75 °C gjennomstekt for ytrefilet og lammecarré, ifølge MatPrat (2020).'],
  ],
  'kjernetemperatur/roastbiff/': [
    ['Hva slags kjøtt kan bli roastbiff, og hvor varm skal den være?', 'Som smaksråd: roastbiff av ytrefilet, flatbiff eller mørbrad har kjernetemperatur 56 °C, ifølge MatPrat (2014).'],
  ],
  'kjernetemperatur/kalkun/': [
    ['Hvor varm skal kalkunfileten være?', 'Gjennomstekt er minst 75 °C i kjernen, ifølge Mattilsynet (2023). MatPrat (2025) oppgir 65 °C for kalkunfilet, og det er lavere enn gjennomstekt.'],
  ],
  'mengde-per-person/koldtbord/': [
    ['Hvor mye ørret trenger man på koldtbordet?', 'MatPrat (2025) regner 60 g kokt ørret per porsjon.'],
  ],
  'frysing/fisk/': [
    ['Hvor lenge kan laks og ørret ligge i fryseren?', 'Laks og makrell holder ca. 3 måneder, og sjøørret 3 til 4 måneder, ifølge MatPrat (2023).'],
    ['Hva med torsk, sei og kveite?', 'Torsk og sei holder ca. 6 måneder i fryseren, og kveite 3 til 4 måneder, sier MatPrat (2023).'],
  ],
  'sv/tillagningstid/biff-i-panna/': [
    ['Hur länge steker man entrecôte?', 'En entrecôte på 1,5 cm tar 2 till 3 minuter per sida, enligt Svenskt Kött (2024).'],
  ],
  'da/kernetemperatur/oksefilet/': [
    ['Hvor varm skal en tyndsteg være?', 'Madens Verden (2026) skriver 54-57 °C for medium-rare og 58-62 °C for medium.'],
  ],
  'en/air-fryer/steak/': [
    ['How long does a ribeye take in the air fryer?', 'Cosori (2026) lists a one-inch boneless ribeye at 450°F (232°C) for 6 to 12 minutes.'],
    ['What about filet mignon?', 'Mississippi State Extension (2024) lists an eight-ounce filet mignon at 400°F (204°C) for 18 minutes.'],
  ],
  'en/internal-temperature/salmon/': [
    ['What temperature should cod and trout be?', 'Cod and trout are safe at 145°F (63°C), the same as other fish on the FoodSafety.gov (2024) chart.'],
  ],
  'en/cooking-times/roast-beef/': [
    ['How long does it take to roast a beef tenderloin?', 'A whole tenderloin of 4 to 6 pounds takes 45 to 60 minutes at 425°F (218°C), says USDA FSIS (2024).'],
  ],
  'en/cooking-times/pork-roast/': [
    ['How long does pork tenderloin take?', 'A pork tenderloin of 1/2 to 1 1/2 pounds takes 20 to 27 minutes at 425°F (218°C) to 450°F (232°C), says USDA FSIS (2024).'],
  ],
});

const DL_KILDE = { nb: ', ifølge Matvaretabellen.', sv: ', enligt norska Matvaretabellen.', da: ', ifølge den norske Matvaretabellen.' };
// Deler ved punktum foran stor forbokstav, tall eller anførselstegn. Forkortelsene har punktum uten å avslutte setningen.
export const setninger = (tekst) => tekst.split(/(?<=[.!?»”«])(?<!\b(?:ca|pr)\.)\s+(?=[A-ZÆØÅÄÖ0-9«»”“])/u);

const MAKS = 165;
export function beskrivelse(svar, rest) {
  let ut = svar;
  for (const s of rest) {
    if (ut.length + 1 + s.length > MAKS) break;
    ut = `${ut} ${s}`;
  }
  return ut;
}

/** Siden med svaret først. `sti` er med språkmappe og uten ledende skråstrek. Sider uten oppføring kommer urørt tilbake. */
export function svarForst(side, sti, kontekst) {
  return myndighetForst(kildenSist(medSporsmal(side, sti, kontekst)), sti);
}

/**
 * Kortsvaret (ingressen) brukes ordrett i appen og må stå på egne bein. Myndighetens setning står først, med rådet til
 * risikogruppene, og stekegradene etter er merket som smaksråd (setningene står i myndighet.mjs).
 * Blir kortsvaret over 500 tegn, kuttes stekerådet bakfra, aldri myndighetens del.
 */
const GRENSE = Object.freeze({ nb: 75, sv: 70, da: 75 });
// Fugl og kjøttdeig får aldri smaksråd-merke: der er tallene fra bransjen ikke et valg av stekegrad.
const FUGL_FARS = /kylling|kyckling|kalkun|kalkon|fjerkræ|\bfugl|\bfågel\b(?!\s*\()|\band(?:en|ebryst)\b|hakke|köttfärs|kjøttdeig/iu;
const ALT_MERKET = /smaksråd|smakråd|smagsråd|trygghetsgrense|säkerhetsgräns|sikkerhedsgrænse/iu;
// Tall under 30 °C er ikke stekegrader (temperaturen stiger 1 til 3 °C under hvile).
export const lavesteGrad = (t) => Math.min(...[...t.replaceAll('º', '°').matchAll(/(\d+)(?:\s*(?:-|–|til|till)\s*\d+)?\s*°C/gu)].map((m) => Number(m[1])).filter((n) => n >= 30));

const DA_BESKRIVELSE = {
  'da/kernetemperatur/flaeskesteg/': 'Undgå svinekød, der ikke er gennemstegt, skriver Fødevarestyrelsen. Se også smagsråd fra Madens Verden og Landbrug & Fødevarer.',
  'da/kernetemperatur/svinemoerbrad/': 'Undgå svinekød, der ikke er gennemstegt, skriver Fødevarestyrelsen. Se smagsråd for svinemørbrad fra Madens Verden og Landbrug & Fødevarer.',
  'da/kernetemperatur/nakkesteg/': 'Undgå svinekød, der ikke er gennemstegt, skriver Fødevarestyrelsen. Se smagsråd for nakkesteg fra Madens Verden og Landbrug & Fødevarer.',
  'da/kernetemperatur/lammekoelle/': 'Undgå lammekød, der ikke er gennemstegt, skriver Fødevarestyrelsen. Se også stegegraderne fra Madens Verden, som er smagsråd.',
};
/** Metabeskrivelse uten tall: bransjens stekegrader kalles smaksråd, og myndighetens råd nevnes. */
function utenTall(side, sti, marked) {
  if (DA_BESKRIVELSE[sti]) return DA_BESKRIVELSE[sti];
  const kilder = bransjekilder(`${side.description} ${side.lead}`.replaceAll('&amp;', '&'), marked === 'nb');
  const emne = side.h1.endsWith('?') ? `${side.h1} ` : `${side.h1}: `;
  const fra = kilder.slice(0, 2).join({ nb: ' og ', sv: ' och ', da: ' og ' }[marked]);
  const ut = {
    nb: `${emne}stekegradene fra ${fra} er smaksråd. Her står også Mattilsynets og FHIs råd.`,
    sv: `${emne}stekgraderna från ${fra} är smakråd. Här står också Livsmedelsverkets råd till gravida.`,
    da: `${emne}stegegraderne fra ${fra} er smagsråd. Her står også Fødevarestyrelsens råd.`,
  }[marked];
  return side.h1.endsWith('?') ? ut.replace(/\? s/u, '? S') : ut;
}

function myndighetForst(side, sti) {
  const f = foran(sti);
  if (!f) return side;
  const grense = GRENSE[f.marked];
  // Bransjens del av en tekst: uten myndighetens sitater og setninger.
  const bransje = (t) => setninger(t.replace(/[”»][^”»«]*[”«]\s*\((?:Mattilsynet|FHI|Livsmedelsverket|Fødevarestyrelsen), \d{4}\)/gu, ' ')).filter((s) => !MYNDIGHET.test(s)).join(' ');
  // Spørsmålssvarene med en stekegrad under grensen merkes som smaksråd, slik kortsvaret er.
  const merk = (opprinnelig) => {
    const tall = lavesteGrad(bransje(opprinnelig));
    // Spørsmålssvaret leses uten resten av siden (JSON-LD): med et tall under grensen åpner myndigheten det.
    let svar = opprinnelig;
    // Svensk fisk har parasittgrensen, ikke salmonellatallet.
    if (f.foranSvar && tall < (/^Parasit/u.test(f.foranSvar) ? 60 : grense)) {
      svar = `${f.foranSvar} ${opprinnelig.replace(` ${f.foranSvar}`, '')}`;
      if (f.etterSvar) svar = `${svar} ${f.etterSvar}`;
    }
    const egen = bransje(svar);
    return f.grader && lavesteGrad(egen) < grense && !ALT_MERKET.test(svar) && !FUGL_FARS.test(egen.replaceAll('Svensk Fågel', '')) ? `${svar} ${smaksmerke(f.marked, bransjekilder(egen, f.marked === 'nb'))}` : svar;
  };
  // Overflateregelen står alt først. En omskriving av den uten egne tall gjentas ikke.
  const sagt = (s) => /overflat|overflad/iu.test(s) && !/°C|grader/u.test(s) && f.setninger.some((x) => /overflat|overflad/iu.test(x));
  const rest = setninger(side.lead).map((s) => s.replace(/^På hele stykker holder det at overflaten er godt stekt, og g/u, 'G'))
    .filter((s) => !f.setninger.includes(s) && !sagt(s) && !f.erstatter?.test(s));
  const merket = (grader) => {
    const egne = bransje(grader.join(' '));
    if (f.grader === 'alltid') {
      const rik = side.rik.replaceAll('&amp;', '&');
      return samlemerke(f.marked, medRadAar(f.marked, bransjekilder(rik), rik));
    }
    // Er setningen med kildenavnet kuttet, hentes navnet fra sidens egen ingress, så merket aldri står uten.
    const kilder = bransjekilder(egne, f.marked === 'nb');
    return f.grader && lavesteGrad(egne) < grense ? smaksmerke(f.marked, kilder.length ? kilder : bransjekilder(side.lead.replaceAll('&amp;', '&'), f.marked === 'nb')) : null;
  };
  // Tillegget (nedsatt immunforsvar) tas med når det er plass uten å kutte stekerådet.
  // Tillegget står foran «Ellers», ellers leses nedsatt immunforsvar som en av de andre.
  const lead = (grader, tillegg) => {
    const i = f.setninger.findIndex((x) => x.startsWith('Ellers '));
    const apning = i < 0 ? [...f.setninger, tillegg] : [...f.setninger.slice(0, i), tillegg, ...f.setninger.slice(i)];
    return [...apning, merket(grader), ...grader].filter(Boolean).join(' ');
  };
  // Blir det for langt, går Mattilsynets definisjon av «gjennomstekt» ut før bransjens svar med tallene.
  const definisjon = rest.findIndex((x) => /(?:slik Mattilsynet|Mattilsynet \(\d{4}\) (?:definerer|skriver at) «gjennomstekt»)/u.test(x));
  if (definisjon >= 0 && lead(rest).length > 500) rest.splice(definisjon, 1);
  while (rest.length && lead(rest).length > 500) rest.pop();
  const kort = f.tillegg && lead(rest, f.tillegg).length <= 500 ? lead(rest, f.tillegg) : lead(rest);
  // Metabeskrivelsen vises uten siden rundt. Har den en stekegrad under grensen, byttes den ut med en uten tall.
  const description = f.grader && lavesteGrad(bransje(side.description)) < grense ? utenTall(side, sti, f.marked) : side.description;
  // Er kortsvaret fullt, står rådet om nedsatt immunforsvar i brødteksten.
  let rik = side.rik;
  if (f.tillegg && !kort.includes(f.tillegg) && !rik.includes(f.tillegg)) {
    const etter = /<h2[^>]*>(?:Dette sier Mattilsynet|Mattilsynets tall)[^<]*<\/h2>\n?/u.exec(rik) ?? /(?=<h2[^>]*>Kilder)/u.exec(rik);
    if (!etter) throw new Error(`${sti}: fant ikke stedet for rådet om nedsatt immunforsvar`);
    const i = etter.index + etter[0].length;
    rik = `${rik.slice(0, i)}<p>${f.tillegg}</p>${rik.slice(i)}`;
  }
  return {
    ...side,
    lead: kort,
    description,
    faq: side.faq?.map(([q, a]) => [q, merk(a)]),
    schemas: side.schemas.map((s) => (typeof s === 'object' && s.description === side.description ? { ...s, description } : s)).map((s) => (s?.['@type'] === 'FAQPage'
      ? { ...s, mainEntity: s.mainEntity.map((e) => ({ ...e, acceptedAnswer: { ...e.acceptedAnswer, text: merk(e.acceptedAnswer.text) } })) }
      : s)),
    rik: rik.replace(/(<h2 data-sporsmal>[^<]*<\/h2>\n<p>)([^<]*)(<\/p>)/gu, (_, a, svar, b) => `${a}${merk(svar)}${b}`),
  };
}

function medSporsmal(side, sti, kontekst) {
  const ut = medSvar(side, sti, kontekst);
  let sporsmal = SPORSMAL[sti];
  if (!sporsmal && !/<h2[^>]*>[^<]*\?<\/h2>/u.test(`${ut.rik ?? ''}${JSON.stringify(ut.blokker ?? '')}`)) {
    const regel = regelSporsmal(ut, sti, kontekst, setninger);
    if (regel) sporsmal = [regel];
  }
  if (!sporsmal) return ut;
  // En overskrift som bare gjentar ingressen ordrett, får en egen ordlyd. Uten en slik tas den bort: spørsmålet står alt i lista nederst.
  sporsmal = sporsmal.flatMap(([q, a]) => {
    if (!ut.lead.includes(a)) return [[q, a]];
    return OMSKREVET[sti] ? [[q, OMSKREVET[sti]]] : [];
  });
  if (!sporsmal.length) return ut;
  // Spørsmålene står etter kalkulator og tabeller, foran «Les også» og kildene. attributtet holder app-bevis unna dem.
  const her = [ut.rik.indexOf('<div class="related">'), ut.rik.search(/<h2[^>]*>(?:Kilder|Källor|Sources)</u)].filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? ut.rik.length;
  const blokk = sporsmal.map(([q, a]) => `<h2 data-sporsmal>${q}</h2>\n<p>${a}</p>\n`).join('');
  return { ...ut, rik: `${ut.rik.slice(0, her)}${blokk}${ut.rik.slice(her)}` };
}

function medSvar(side, sti, { marked, familie, rad }) {
  let oppforing = SVAR[sti];
  const gamle = setninger(side.lead);
  if (!oppforing && familie === 'dl-til-gram' && rad && DL_KILDE[marked]) oppforing = [1, gamle[0].replace(/\.$/u, DL_KILDE[marked])];
  if (!oppforing) return side;
  const [hva, svar, tillegg] = oppforing;
  const deler = svar ? setninger(svar) : [];
  const setn = Array.isArray(hva) ? [...(svar ? deler : [gamle[hva[1]]]), ...gamle.filter((_, i) => i !== hva[1])]
    : hva === 'flytt' ? [gamle[1], gamle[0], ...gamle.slice(2)] : svar ? [...deler, ...gamle.slice(hva)] : gamle;
  // Fortsettelsen er helst den gamle beskrivelsens setninger uten tall («Med tider for skinkestek …»), ellers resten av ingressen.
  const hale = setninger(side.description).filter((s) => !/\d|\?$/u.test(s) && s !== setn[0]);
  const description = tillegg === undefined && side.description.startsWith(setn[0]) && side.description.length <= MAKS
    ? side.description
    : beskrivelse(setn[0], tillegg !== undefined ? [...deler.slice(1), tillegg].filter(Boolean) : deler.length > 1 ? deler.slice(1) : hale.length ? hale : setn.slice(1));
  return {
    ...side,
    lead: setn.join(' '),
    description,
    schemas: side.schemas.map((s) => (typeof s === 'object' && s.description === side.description ? { ...s, description } : s)),
  };
}
