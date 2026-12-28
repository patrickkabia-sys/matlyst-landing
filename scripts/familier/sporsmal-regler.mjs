// Spørsmål som overskrift for alle innholdssider med et kort svar med kilde, når siden ikke har en spørreoverskrift fra før.
// Spørreformen styres av sidetype og språk; svaret er ingressens egne ord, så ingen tall eller råd skrives her.
const KILDE = /MatPrat|Mattilsynet|Svensk|Arla|Kronfågel|Findus|Livsmedelsverket|Madens Verden|Danish Crown|Fødevarestyrelsen|Tænk|USDA|FSIS|FoodSafety|Extension|Whole Foods|Melk\.no|Lerøy|Philips|Idun|TINE|Allergimat|Kungsörnen|Gilde|Godt\.no|Nortura|Matvaretabellen|Fredriksstad Blad|Cosori|KronJäst|Nebraska|Svenska Ägg|Danish|Mattilsynet|Kitchen|University|Iowa|Utah|Illinois|Colorado|SDSU|Oregon/u;
const stor = (s) => s[0].toUpperCase() + s.slice(1);

const FORM = {
  nb: {
    kjernetemperatur: (n) => `Hvilken kjernetemperatur skal ${n} ha?`, steketid: (n) => `Hvor lenge skal ${n} stekes?`,
    holdbarhet: (n) => `Hvor lenge holder ${n} seg i kjøleskapet?`, frysing: (n) => `Kan man fryse ${n}?`,
    'mengde-per-person': (n) => `Hvor mye ${({ svin: 'svinekjøtt', lam: 'lammekjøtt' })[n] ?? n} bør man beregne per person?`, airfryer: (n) => `${stor(n)} i airfryer: hvor lenge og på hvor mange grader?`,
    erstatning: (n) => `Hva kan erstatte ${n}?`, 'dl-til-gram': (n) => `Hvor mange gram er 1 dl ${n}?`,
  },
  sv: {
    kjernetemperatur: (n) => `Vilken innertemperatur ska ${n} ha?`, steketid: (n) => `Hur länge ska ${n} tillagas?`,
    holdbarhet: (n) => `Hur länge håller ${n} i kylen?`, frysing: (n) => `Kan man frysa ${n}?`,
    'mengde-per-person': (n) => `Hur mycket ${n} ska man räkna med per person?`, airfryer: (n) => `${stor(n)} i airfryer: hur länge och på hur många grader?`,
    erstatning: (n) => `Vad kan ersätta ${n}?`, 'dl-til-gram': (n) => `Hur många gram är 1 dl ${n}?`,
  },
  da: {
    kjernetemperatur: (n) => `Hvilken kernetemperatur skal ${n} have?`, steketid: (n) => `Hvor lang tid skal ${n} have?`,
    holdbarhet: (n) => `Hvor længe kan ${n} holde sig i køleskabet?`, frysing: (n) => `Kan man fryse ${n}?`,
    'mengde-per-person': (n) => `${['rejer', 'kartofler'].includes(n) ? 'Hvor mange' : 'Hvor meget'} ${({ lam: 'lammekød', and: 'and' })[n] ?? n} skal man regne med pr. person?`, airfryer: (n) => `${stor(n)} i airfryer: hvor længe og ved hvor mange grader?`,
    erstatning: (n) => `Hvad kan erstatte ${n}?`, 'dl-til-gram': (n) => `Hvor mange gram er 1 dl ${n}?`,
  },
  en: {
    kjernetemperatur: (n) => `What internal temperature should ${n} reach?`, steketid: (n) => `How long does it take to cook ${n}?`,
    holdbarhet: (n) => `${stor(n)}: how long in the fridge?`, frysing: (n) => `Can you freeze ${n}?`,
    'mengde-per-person': (n) => `How much ${n} should you plan per person?`, airfryer: (n) => `How long should you air fry ${n}, and at what temperature?`,
    erstatning: (n) => `What can you use instead of ${n}?`,
  },
};

// Rader der malen gir dårlig språk eller feil spørsmål. null: ingen spørreoverskrift.
const UNNTAK = {
  'steketid/pinnekjott/': 'Hvor lenge skal pinnekjøtt dampes?',
  'steketid/poteter-og-ris/': 'Hvor lenge skal poteter og ris koke?', 'steketid/egg/': 'Hvor lenge skal egg koke?',
  'steketid/laks-i-ovn/': 'Hvor lenge skal laks stekes i ovnen?', 'sv/tillagningstid/lax-i-ugn/': 'Hur länge ska lax vara i ugnen?',
  'sv/hallbarhet/brod/': 'Hur länge håller bröd?',
  'sv/tillagningstid/koka-agg/': 'Hur länge ska man koka ägg?', 'sv/tillagningstid/koka-potatis/': 'Hur länge ska potatis koka?',
  'da/stegetid/laks-i-ovn/': 'Hvor længe skal laks have i ovnen?', 'da/stegetid/aeg/': 'Hvor længe skal æg koge?',
  'en/air-fryer/reheat-pizza-leftovers/': 'How long do you reheat pizza and leftovers in the air fryer?',
  'en/cooking-times/thaw-turkey/': 'How long does it take to thaw a turkey?', 'en/cooking-times/hard-boiled-eggs/': 'How long to boil eggs?',
  'en/cooking-times/fried-smoked-grilled-turkey/': 'How long to fry, smoke or grill a turkey?',
  'mengde-per-person/mat-til-selskap/': 'Hvor mye mat per person til selskap?',
  'sv/hur-mycket-per-person/buffe/': 'Hur mycket mat per person till buffé?',
  'da/hvor-meget-pr-person/gaester/': 'Hvor meget mad pr. person til gæster?',
  'da/hvor-meget-pr-person/julefrokost/': 'Hvor meget mad pr. person til julefrokost?',
  'en/how-much-per-person/tacos/': 'How many tacos per person?', 'en/how-much-per-person/burgers/': 'How much burger meat per person?',
  'en/how-much-per-person/thanksgiving-dinner/': 'How much turkey per person for Thanksgiving dinner?',
  'en/how-much-per-person/meat-for-a-party/': 'How much meat per person for a party?',
  'en/internal-temperature/thermometer/': null, 'sv/innertemperatur/vila/': null, 'sv/frysa/frysa-om/': null,
  'sv/hallbarhet/framme/': null, 'sv/hallbarhet/elavbrott/': null, 'sv/hallbarhet/kylskapstemperatur/': null,
  'airfryer/ovn-til-airfryer/': null, 'sv/airfryer/ugn-till-airfryer/': null, 'da/airfryer/ovn-til-airfryer/': null, 'en/air-fryer/oven-to-air-fryer/': null,
  'erstatning/friske-og-torkede-urter/': null, 'erstatning/smor/': null, 'erstatning/sukker/': null, 'en/substitutes/eggs/': null,
  'sv/airfryer/kycklingfile/': null, // tallet på siden gjelder lårfilet
  'en/substitutes/fresh-vs-dried-herbs/': null,
};

/** Spørsmålet og svaret for en rad, eller null når siden ikke har et kort svar med kilde. */
export function regelSporsmal({ lead, description, h1 = '' }, sti, { marked, familie, rad }, setninger) {
  const form = FORM[marked]?.[familie];
  if (!rad || !form || (sti in UNNTAK && UNNTAK[sti] === null)) return null;
  const utenTall = ['erstatning', 'frysing'].includes(familie);
  // Holdbarhet svarer med en tid og airfryer med minutter. Et sitat som er delt midt i, er ikke et svar.
  const krav = { holdbarhet: /\d.*?(døgn|dag|uke|uge|time|måned|day|week|hour|month|vecka|veckor|dygn|timmar)/iu, airfryer: /minut/iu }[familie];
  const svarer = (s) => KILDE.test(s) && !s.includes('?') && (utenTall || /\d/u.test(s)) && (krav?.test(s) ?? true) && (s.split('”').length % 2 === 1);
  // Ingressen først, ellers beskrivelsen. To setninger når den første bare er «Ja.», eller når neste gir neste kildes tall.
  let svar = null;
  for (const tekst of [lead, description]) {
    const setn = setninger(tekst);
    const i = setn.findIndex(svarer);
    if (i < 0) continue;
    const med = i > 0 && setn[i - 1].length < 30 && /^(Ja|Nei|Nej|Yes|No)[,.]/u.test(setn[i - 1]) ? [setn[i - 1], setn[i]] : [setn[i]];
    if (setn[i + 1] && svarer(setn[i + 1]) && `${med.join(' ')} ${setn[i + 1]}`.length <= 220) med.push(setn[i + 1]);
    if (med.join(' ').length <= 260) { svar = med.join(' '); break; }
  }
  if (!svar) return null;
  const navn = rad.navn[0].toLowerCase() + rad.navn.slice(1);
  const sporsmal = UNNTAK[sti] ?? form(navn);
  // En underoverskrift som gjentar H1-en, hjelper verken leseren eller søket.
  const ord = (t) => new Set(t.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  const a = ord(h1), b = ord(sporsmal);
  const felles = [...a].filter((w) => b.has(w)).length;
  return felles / new Set([...a, ...b]).size < 0.75 ? [sporsmal, svar] : null;
}
