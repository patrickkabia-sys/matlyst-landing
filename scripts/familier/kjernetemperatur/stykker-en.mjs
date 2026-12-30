// Pages for single beef cuts. Same rules as tekst-en.mjs: the federal minimum first, numbers only from data.en.json.
// Doneness numbers are industry guidance on how the meat turns out, not safety advice, and the text says so.
const K = '/en/internal-temperature/';
const kk = (slug, text) => [`${K}${slug}/`, text];
const andre = (lenker) => [...lenker.map(([slug, text]) => kk(slug, `${text} internal temperature`)), kk('steak', 'Steak internal temperature: the safe minimum')];
// Higher-risk groups: CDC's list and CDC's own wording for whole cuts of beef. The quotes are in data.en.json. No advice of our own.
export const RISK = (h) => `For whole cuts of beef, ${h.k('cdc-choices')} lists ${h.t('min')}, then a ${h.n('hvile')}-minute rest, as the safer choice for pregnant women, adults 65 and older, children under 5, and people with weakened immune systems.`;
export const RISK_BLOCK = (h, p) => ['People at higher risk', p([h.s('risk'), `For these groups, this is listed as the safer choice: ${h.s('risksafe')}`, `The riskier choice in the same table reads: ${h.s('riskraw')}`])];
const GRADES = [['Rare', 'rare'], ['Medium rare', 'mr'], ['Medium', 'med'], ['Well done', 'well']];

const side = ({ noun: ord, name, spm, extra = [], faqExtra = [], grill, lenker, lead, description }) => (h, { tabell, p }) => ({
  ord,
  title: `${name} internal temperature`,
  h1: `What internal temperature should a ${ord} reach?`,
  description: description ? description(h) : `${h.t('min')} and a rest of at least ${h.t('hvile')} is the federal minimum for a ${ord}. Medium rare, a taste level, is ${h.t('mr')} on the Certified Angus Beef chart.`,
  lead: `${lead ?? `${name} is a beef steak, and`} the federal minimum for beef steaks is ${h.t('min')} with a rest of at least ${h.t('hvile')}, according to ${h.k('fs-chart')}. Taste levels from ${h.k('cab-done')}, not safety limits: ${GRADES.map(([n, x]) => `${n.toLowerCase()} ${h.t(x)}`).join(', ')}.`,
  blokker: [
    ['People at higher risk', p([`A ${ord} is a whole cut of beef. ${RISK(h)}`])],
    ['The safe minimum', p([`For a ${ord}, the instruction from FSIS reads:`, h.s('fsis'), h.s('rest')])],
    [spm, p([`These are general beef taste levels from ${h.k('cab-done')}, not safety limits. The chart does not list ${ord} separately. For a ${ord} the safety limit is ${h.t('min')} with a rest of at least ${h.t('hvile')}, so a ${ord} below that is under the USDA recommendation.`])
      + tabell({ tittel: `${name} doneness, Certified Angus Beef`, kolonner: ['Doneness', 'Temperature'], rader: GRADES })
      + h.note('cab-done')],
    ...(grill ? [[`How long to grill ${ord}?`, p([grill.intro(h)]) + (grill.rader ? tabell({ tittel: `Total grill time for ${name.toLowerCase()}`, kolonner: ['Cut and thickness', 'Charcoal', 'Gas'], rader: grill.rader.map(([what, x]) => [`${what}, ${h.t(`${x}tykk`)}`, `${x}kull`, `${x}gass`]) }) : '') + p([`Total ${ord} time from medium rare, which this chart puts at ${h.t('chartmr')}, to medium at ${h.t('chartmed')}. Its ${ord} numbers differ from the Certified Angus Beef names.`, ...(h.rad.tall.notemr ? [`The chart's footnote for its 1 1/2 inch ${ord} row says to take the ${ord} off at ${h.t('notemr')} for medium rare or ${h.t('notemed')} for medium and let it stand ${h.t('stand')}. ${h.t('notemr')} is below the FSIS instruction above, which is ${h.t('min')} before removing meat from the heat.`] : [])]) + h.note('bw-grill')]] : []),
    ...extra.map(([t, f]) => [t, p(f(h))]),
  ],
  faq: [
    [`What temperature is a medium rare ${ord}?`, `The safety limit is ${h.t('min')} with a rest of at least ${h.t('hvile')}. As a taste level, ${h.t('mr')} is medium rare on the chart from ${h.k('cab-done')}, which is below that limit. A ${ord} is a whole cut of beef. ${RISK(h)}`],
    ...faqExtra.map(([q, f]) => [q, f(h)]),
  ],
  andre: andre(lenker),
});

const minutter = (h) => `over charcoal it takes ${h.t('kull')}, and on a gas grill ${h.t('gass')}`;
const tider = (hva, del, rader) => ({ rader, intro: (h) => `${AVDELING(h, hva, del)} These are its times by thickness.` });
const AVDELING = (h, hva, del) => `In its chart of beef cuts, ${h.k('bw-grill')} places ${hva} under ${del}.`;
const grillFaq = (ord, x = '') => [`How long does ${ord} take on the grill?`, (h) => `${h.t(`${x}kull`)} over charcoal and ${h.t(`${x}gass`)} on a gas grill${x ? ` for a piece ${h.t(`${x}tykk`)} thick` : ''}, for medium rare to medium as ${h.k('bw-grill')} defines them.`];

export const STYKKER = {
  ribeye: side({ noun: 'ribeye', name: 'Ribeye', spm: 'What temperature is a medium rare ribeye?', grill: tider('ribeye', 'the rib section, with separate rows for bone-in and boneless', [['Bone-in', 'b34'], ['Bone-in', 'b1'], ['Bone-in', 'b15'], ['Boneless', 'u34'], ['Boneless', 'u1'], ['Boneless', 'u15']]), faqExtra: [grillFaq('a boneless ribeye', 'u1'), grillFaq('a bone-in ribeye', 'b1')], lenker: [['tomahawk', 'Tomahawk'], ['strip-steak', 'Strip steak']] }),
  't-bone': side({
    noun: 'T-bone', name: 'T-bone and porterhouse', spm: 'When is a T-bone done?', grill: tider('porterhouse and T-bone', 'the loin, in one shared row for the two names', [['Porterhouse or T-bone', 'g34'], ['Porterhouse or T-bone', 'g1'], ['Porterhouse or T-bone', 'g15']]), faqExtra: [grillFaq('a porterhouse', 'g1')],
    lead: 'T-bone and porterhouse are beef steaks, and', lenker: [['tenderloin', 'Tenderloin steak'], ['strip-steak', 'Strip steak']],
    description: (h) => `${h.t('min')} and a rest is the federal minimum for T-bone and porterhouse. Grill times by thickness from the beef industry chart.`,
  }),
  tomahawk: side({
    noun: 'tomahawk', name: 'Tomahawk', spm: 'What temperature is a medium rare tomahawk?', lead: 'A tomahawk is a whole cut of beef with the bone in, and',
    extra: [
      ['Can you judge a tomahawk by its color?', (h) => [h.s('pink')]],
      ['What we did not find for tomahawk', (h) => [`We did not find a source that gives a temperature or a grill time under the name tomahawk. The beef industry chart from ${h.k('bw-grill')} has rows for bone-in ribeye, but the page we read does not say that they cover a tomahawk. Those rows are on the <a href="${K}ribeye/">ribeye page</a>.`]],
    ],
    faqExtra: [['Is there a grill time for tomahawk?', () => 'We did not find a source with a grill time that names tomahawk.']],
    lenker: [['ribeye', 'Ribeye'], ['t-bone', 'T-bone and porterhouse']],
  }),
  oksefilet: side({
    noun: 'tenderloin steak', name: 'Beef tenderloin steak', spm: 'What temperature is a medium rare tenderloin steak?', grill: tider('tenderloin steak', 'the loin, next to porterhouse, T-bone and strip steak', [['Tenderloin', 'g34'], ['Tenderloin', 'g1'], ['Tenderloin', 'g15']]), faqExtra: [grillFaq('a tenderloin steak', 'g1')],
    lenker: [['ribeye', 'Ribeye'], ['t-bone', 'T-bone and porterhouse']],
    description: (h) => `Beef tenderloin steak is safe at ${h.t('min')} after a rest. Medium rare on the industry chart is ${h.t('mr')}.`,
  }),
  ytrefilet: side({
    noun: 'strip steak', name: 'Strip steak', spm: 'What temperature is a medium rare strip steak?', grill: tider('boneless strip steak', 'the loin, together with porterhouse and tenderloin', [['Boneless strip', 'g34'], ['Boneless strip', 'g1']]), faqExtra: [grillFaq('a strip steak', 'g1')],
    lenker: [['ribeye', 'Ribeye'], ['tenderloin', 'Tenderloin steak']],
    description: (h) => `Strip steak has a federal minimum of ${h.t('min')}. Medium, a taste level, is ${h.t('med')} on the Certified Angus Beef chart.`,
  }),
  'flat-iron': side({
    noun: 'flat iron steak', name: 'Flat iron steak', spm: 'What temperature is a medium rare flat iron steak?', faqExtra: [grillFaq('a flat iron steak')],
    grill: { intro: (h) => `${h.k('bw-grill')} lists flat iron steak under the chuck, by weight and not by thickness: a steak of ${h.t('oz')}, and ${minutter(h)}.` },
    lenker: [['flank-steak', 'Flank steak'], ['ribeye', 'Ribeye']],
    description: (h) => `Flat iron steak is safe at ${h.t('min')} after a rest. Grill times are listed for steaks of ${h.t('oz')}.`,
  }),
  flankstek: side({
    noun: 'flank steak', name: 'Flank steak', spm: 'What temperature is a medium rare flank steak?', faqExtra: [grillFaq('a flank steak')],
    grill: { intro: (h) => `${h.k('bw-grill')} lists flank steak with plate and flank cuts, marinated, at ${h.t('lb')} of meat: ${minutter(h)}.` },
    lenker: [['flat-iron-steak', 'Flat iron steak'], ['ribeye', 'Ribeye']],
    description: (h) => `Flank steak is safe at ${h.t('min')} after a rest. Grill times are listed for steaks of ${h.t('lb')}.`,
  }),
  wagyu: side({
    noun: 'wagyu steak', name: 'Wagyu steak', spm: 'What temperature is medium rare wagyu?', lead: 'Wagyu is beef, and',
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
