// Pages for single beef cuts. Same rules as tekst-en.mjs: the federal minimum first, numbers only from data.en.json.
// Doneness numbers are industry guidance on how the meat turns out, not safety advice, and the text says so.
const K = '/en/internal-temperature/';
const kk = (slug, text) => [`${K}${slug}/`, text];
const andre = (lenker) => [...lenker.map(([slug, text]) => kk(slug, `${text} internal temperature`)), kk('steak', 'Steak internal temperature: the safe minimum')];
const GRADES = [['Rare', 'rare'], ['Medium rare', 'mr'], ['Medium', 'med'], ['Well done', 'well']];

const side = ({ ord, name, spm, extra = [], faqExtra = [], grill, lenker, lead, description }) => (h, { tabell, p }) => ({
  ord,
  title: `${name} internal temperature`,
  h1: `What internal temperature is ${ord} done?`,
  description: description ? description(h) : `USDA recommends ${h.t('min')} and a ${h.t('hvile')} rest for ${ord}. Certified Angus Beef lists medium rare at ${h.t('mr')}.`,
  lead: `${lead ?? `${name} is a beef steak, and`} the federal minimum for beef steaks is ${h.t('min')} with a rest of at least ${h.t('hvile')}, according to ${h.k('fs-chart')}.`,
  blokker: [
    ['The safe minimum', p([h.s('usda')])],
    [spm, p([`Below ${h.t('min')} is under the USDA recommendation. ${h.k('cab-done')} lists:`])
      + tabell({ tittel: `${name} doneness, Certified Angus Beef`, kolonner: ['Doneness', 'Temperature'], rader: GRADES })
      + p([h.s('pull')]) + h.note('cab-done')],
    ...(grill ? [[`How long to grill ${ord}?`, p([grill.intro(h)]) + (grill.rader ? tabell({ tittel: `Total grill time for ${name.toLowerCase()}`, kolonner: ['Cut and thickness', 'Charcoal', 'Gas'], rader: grill.rader.map(([what, x]) => [`${what}, ${h.t(`${x}tykk`)}`, `${x}kull`, `${x}gass`]) }) : '') + p(['Total time, medium rare to medium.']) + h.note('bw-grill')]] : []),
    ...extra.map(([t, f]) => [t, p(f(h))]),
  ],
  faq: [
    [`What temperature is medium rare ${ord}?`, `${h.k('cab-done')} lists ${h.t('mr')}. The USDA recommendation is ${h.t('min')} with a rest of ${h.t('hvile')}.`],
    ...faqExtra.map(([q, f]) => [q, f(h)]),
  ],
  andre: andre(lenker),
});

const minutter = (h) => `over charcoal it takes ${h.t('kull')}, and on a gas grill ${h.t('gass')}`;
const tider = (hva, del, rader) => ({ rader, intro: (h) => `${AVDELING(h, hva, del)} These are its times by thickness.` });
const AVDELING = (h, hva, del) => `In its chart of beef cuts, ${h.k('bw-grill')} places ${hva} under ${del}.`;
const grillFaq = (ord, x = '') => [`How long does ${ord} take on the grill?`, (h) => `For ${x ? `a ${h.t(`${x}tykk`)} thick piece, ` : ''}${h.k('bw-grill')} gives ${h.t(`${x}kull`)} over charcoal and ${h.t(`${x}gass`)} on a gas grill.`];

export const STYKKER = {
  ribeye: side({ ord: 'ribeye', name: 'Ribeye', spm: 'What temperature is a medium rare ribeye?', grill: tider('ribeye', 'the rib section, with separate rows for bone-in and boneless', [['Bone-in', 'b34'], ['Bone-in', 'b1'], ['Bone-in', 'b15'], ['Boneless', 'u34'], ['Boneless', 'u1'], ['Boneless', 'u15']]), faqExtra: [grillFaq('a boneless ribeye', 'u1'), grillFaq('a bone-in ribeye', 'b1')], lenker: [['tomahawk', 'Tomahawk'], ['strip-steak', 'Strip steak']] }),
  't-bone': side({
    ord: 'a T-bone', name: 'T-bone and porterhouse', spm: 'When is a T-bone done?', grill: tider('porterhouse and T-bone', 'the loin, in one shared row for the two names', [['Porterhouse or T-bone', 'g34'], ['Porterhouse or T-bone', 'g1'], ['Porterhouse or T-bone', 'g15']]), faqExtra: [grillFaq('a porterhouse', 'g1')],
    lead: 'T-bone and porterhouse are beef steaks, and', lenker: [['tenderloin', 'Tenderloin steak'], ['strip-steak', 'Strip steak']],
    description: (h) => `T-bone and porterhouse: USDA recommends ${h.t('min')} and a rest. Grill times by thickness from the beef industry chart.`,
  }),
  tomahawk: side({
    ord: 'a tomahawk', name: 'Tomahawk', spm: 'What temperature is a medium rare tomahawk?', lead: 'A tomahawk is a whole cut of beef with the bone in, and',
    extra: [
      ['Can you judge a tomahawk by its color?', (h) => [h.s('pink')]],
      ['What we did not find for tomahawk', (h) => [`We did not find a source that gives a temperature or a grill time under the name tomahawk. The beef industry chart from ${h.k('bw-grill')} has rows for bone-in ribeye, but the page we read does not say that they cover a tomahawk. Those rows are on the <a href="${K}ribeye/">ribeye page</a>.`]],
    ],
    faqExtra: [['Is there a grill time for tomahawk?', () => 'We did not find a source with a grill time that names tomahawk.']],
    lenker: [['ribeye', 'Ribeye'], ['t-bone', 'T-bone and porterhouse']],
  }),
  oksefilet: side({
    ord: 'a tenderloin steak', name: 'Beef tenderloin steak', spm: 'What temperature is a medium rare tenderloin steak?', grill: tider('tenderloin steak', 'the loin, next to porterhouse, T-bone and strip steak', [['Tenderloin', 'g34'], ['Tenderloin', 'g1'], ['Tenderloin', 'g15']]), faqExtra: [grillFaq('a tenderloin steak', 'g1')],
    lenker: [['ribeye', 'Ribeye'], ['t-bone', 'T-bone and porterhouse']],
    description: (h) => `Beef tenderloin steak is safe at ${h.t('min')} after a rest. Medium rare on the industry chart is ${h.t('mr')}.`,
  }),
  ytrefilet: side({
    ord: 'a strip steak', name: 'Strip steak', spm: 'What temperature is a medium rare strip steak?', grill: tider('boneless strip steak', 'the loin, together with porterhouse and tenderloin', [['Boneless strip', 'g34'], ['Boneless strip', 'g1']]), faqExtra: [grillFaq('a strip steak', 'g1')],
    lenker: [['ribeye', 'Ribeye'], ['tenderloin', 'Tenderloin steak']],
    description: (h) => `Strip steak: USDA recommends ${h.t('min')}, and the industry doneness chart lists medium at ${h.t('med')}.`,
  }),
  'flat-iron': side({
    ord: 'a flat iron steak', name: 'Flat iron steak', spm: 'What temperature is a medium rare flat iron steak?', faqExtra: [grillFaq('a flat iron steak')],
    grill: { intro: (h) => `${h.k('bw-grill')} lists flat iron steak under the chuck, by weight and not by thickness: a steak of ${h.t('oz')}, and ${minutter(h)}.` },
    lenker: [['flank-steak', 'Flank steak'], ['ribeye', 'Ribeye']],
    description: (h) => `Flat iron steak: safe at ${h.t('min')} after a rest, with grill times for steaks of ${h.t('oz')}.`,
  }),
  flankstek: side({
    ord: 'a flank steak', name: 'Flank steak', spm: 'What temperature is a medium rare flank steak?', faqExtra: [grillFaq('a flank steak')],
    grill: { intro: (h) => `${h.k('bw-grill')} lists flank steak with plate and flank cuts, marinated, at ${h.t('lb')} of meat: ${minutter(h)}.` },
    lenker: [['flat-iron-steak', 'Flat iron steak'], ['ribeye', 'Ribeye']],
    description: (h) => `Flank steak is safe at ${h.t('min')} after a rest. Grill times are listed for a ${h.t('lb')} steak.`,
  }),
  wagyu: side({
    ord: 'wagyu steak', name: 'Wagyu steak', spm: 'What temperature is medium rare wagyu?', lead: 'Wagyu is beef, and',
    extra: [
      ['Going above the minimum', (h) => [h.s('higher'), h.s('varies')]],
      ['What we did not find for wagyu', (h) => [`Wagyu names the kind of cattle, not a single cut. We did not find a federal or industry page that gives wagyu its own doneness numbers, so this page shows the numbers for beef.`, `If your wagyu steak is a ribeye or a strip, the pages for <a href="${K}ribeye/">ribeye</a> and <a href="${K}strip-steak/">strip steak</a> list grill times by thickness. Those times are not measured for wagyu.`]],
    ],
    faqExtra: [['Is there a separate temperature for wagyu?', (h) => `We did not find one. ${h.k('fs-chart')} gives ${h.t('min')} for beef steaks.`]],
    lenker: [['ribeye', 'Ribeye'], ['steak', 'Steak']].slice(0, 1),
    description: (h) => `Wagyu is beef: the federal minimum for steaks is ${h.t('min')}, and the industry chart lists medium rare at ${h.t('mr')}.`,
  }),
};

export const OVERSIKT_STYKKER = Object.fromEntries(Object.entries({
  ribeye: 'Ribeye', 't-bone': 'T-bone and porterhouse', tomahawk: 'Tomahawk', oksefilet: 'Beef tenderloin steak', ytrefilet: 'Strip steak',
  'flat-iron': 'Flat iron steak', flankstek: 'Flank steak', wagyu: 'Wagyu steak',
}).map(([id, name]) => [id, [[name, 'min']]]));
