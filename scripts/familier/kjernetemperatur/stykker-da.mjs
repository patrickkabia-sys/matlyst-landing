// Egne sider for udskæringer af oksekød. Samme regler som tekst-da.mjs: tal kun fra data.da.json, sætninger ordret fra kilden.
// Gælder kilden oksekød generelt og ikke netop udskæringen, står det i teksten. Stegegrader er kvalitetsråd, ikke sikkerhedsråd.
const ROT = '/da/kernetemperatur/';
const K = (slug, tekst) => [`${ROT}${slug}/`, tekst];
const SIKKER = (h) => [h.s('fvst'), h.s('hel')];
const SMAK = 'Stegegraden handler om, hvordan du vil have kødet. Sikkerheden gælder overfladen, se ovenfor.';
const KOL = ['Stegegrad', 'Kernetemperatur'];
const BOF = [['Rød', 'rod'], ['Medium-rare', 'mr'], ['Medium', 'medium'], ['Gennemstegt', 'gennem']];
const andre = (lenker) => [...lenker.map(([slug, tekst]) => K(slug, tekst)), K('boef', 'Kernetemperatur bøf og entrecote')];

const side = ({ ord, h1, spm, description, lead, ekstra, kilde, intro, rader, faq, lenker }) => (h) => ({
  ord,
  title: h1,
  h1,
  description: description(h),
  lead: lead(h),
  kilder: [...SIKKER(h), ...ekstra(h), `Om termometeret: ${h.s('tykkeste')}`],
  tabell: { tittel: spm, kilde, intro: `${intro(h)} ${SMAK}`, kolonner: KOL, rader },
  faq: faq(h),
  andre: andre(lenker),
});

const generel = (h, ord) => `Tallene nedenfor gælder bøf, entrecote og ribeye hos ${h.k('mv-kerne')}. Tabellen nævner ikke ${ord}.`;

export const STYKKER = {
  't-bone': side({
    ord: 't-bone', h1: 'Kernetemperatur t-bone', spm: 'Hvad skal kernetemperaturen være i en t-bone?', kilde: 'mv-kerne', rader: BOF,
    description: (h) => `T-bone er en bøf med ben. For bøf angiver Madens Verden medium-rare ${h.t('mr')} og medium ${h.t('medium')}.`,
    lead: (h) => `T-bone er en bøf af oksekød med ben, og for bøf angiver ${h.k('mv-kerne')} medium-rare ${h.t('mr')}, medium ${h.t('medium')} og gennemstegt ${h.t('gennem')}.`,
    ekstra: () => [], intro: (h) => generel(h, 't-bone'),
    faq: (h) => [['Hvad er medium i en t-bone?', `${h.k('mv-kerne')} angiver ${h.t('medium')} for medium bøf.`], ['Gælder tallene også omkring benet?', `${h.s('tykkeste')} Vi fandt ikke andre tal for kød med ben.`]],
    lenker: [['tomahawk', 'Kernetemperatur tomahawk'], ['cote-de-boeuf', 'Kernetemperatur côte de boeuf']],
  }),
  tomahawk: side({
    ord: 'tomahawk', h1: 'Kernetemperatur tomahawk', spm: 'Hvornår er en tomahawk færdig?', kilde: 'mv-kerne', rader: BOF,
    description: (h) => `Tomahawk: for bøf angiver Madens Verden medium-rare ${h.t('mr')}. For wagyu tomahawk ca. ${h.t('wagyu')} af varmen.`,
    lead: (h) => `For bøf af oksekød angiver ${h.k('mv-kerne')} medium-rare ${h.t('mr')} og medium ${h.t('medium')}, og ${h.k('mv-wagyu')} griller en wagyu tomahawk til ca. ${h.t('wagyu')}.`,
    ekstra: (h) => [`Om wagyu tomahawk: ${h.s('wagyu')}`], intro: (h) => generel(h, 'tomahawk'),
    faq: (h) => [['Hvilken kernetemperatur til medium tomahawk?', `${h.k('mv-kerne')} angiver ${h.t('medium')} for medium bøf.`], ['Hvor varm skal en wagyu tomahawk være?', `${h.k('mv-wagyu')} griller den til ca. ${h.t('wagyu')}.`]],
    lenker: [['wagyu', 'Kernetemperatur wagyu'], ['t-bone', 'Kernetemperatur t-bone']],
  }),
  'cote-de-boeuf': side({
    ord: 'côte de boeuf', h1: 'Kernetemperatur côte de boeuf', spm: 'Hvor varm skal en côte de boeuf være?', kilde: 'mv-cote', rader: [['Rosa efter hvile', 'rosa']],
    description: (h) => `Côte de boeuf skal have cirka ${h.t('rosa')} i kernen for at være rosa, skriver Madens Verden.`,
    lead: (h) => `${h.k('mv-cote')} skriver, at côte de boeuf skal have en kernetemperatur på cirka ${h.t('rosa')}. I opskriften står den i ovnen ved ${h.t('ovn')}.`,
    ekstra: (h) => [`Om ovnen: ${h.s('ovnen')}`, `Om størrelsen: ${h.s('vaegt')}`], intro: (h) => `${h.k('mv-cote')} giver ét tal for côte de boeuf.`,
    faq: (h) => [['Hvor mange grader skal ovnen have?', `${h.k('mv-cote')} bruger ${h.t('ovn')} varmluft efter bruning på panden.`], ['Hvad vejer en côte de boeuf?', `${h.k('mv-cote')} skriver: ${h.s('vaegt')}`]],
    lenker: [['tomahawk', 'Kernetemperatur tomahawk'], ['oksefilet', 'Kernetemperatur oksefilet']],
  }),
  wagyu: side({
    ord: 'wagyu', h1: 'Kernetemperatur wagyu', spm: 'Hvor varm skal wagyu være?', kilde: 'mv-wagyu', rader: [['Medium', 'medium']],
    description: (h) => `Madens Verden går efter en kernetemperatur på ca. ${h.t('medium')} i wagyu ribeye.`,
    lead: (h) => `Til wagyu ribeye går ${h.k('mv-wagyu')} efter en kernetemperatur på ca. ${h.t('medium')}.`,
    ekstra: (h) => [h.s('smag'), h.s('af')], intro: (h) => `${h.k('mv-wagyu')} giver dette tal for wagyu ribeye.`,
    faq: (h) => [['Hvornår tages wagyu af varmen?', `${h.k('mv-wagyu')} skriver: ${h.s('af')}`]],
    lenker: [['tomahawk', 'Kernetemperatur tomahawk'], ['oksefilet', 'Kernetemperatur oksefilet']],
  }),
  bavette: side({
    ord: 'bavette', h1: 'Kernetemperatur bavette', spm: 'Hvad er kernetemperaturen for bavette?', kilde: 'mv-bavette', rader: [['Rød', 'rod'], ['Rosa (medium rare)', 'mr'], ['Medium', 'medium']],
    description: (h) => `Bavette: rød ${h.t('rod')}, rosa ${h.t('mr')} og medium ${h.t('medium')}, ifølge Madens Verden.`,
    lead: (h) => `${h.k('mv-bavette')} angiver for bavette rød ${h.t('rod')}, rosa ${h.t('mr')} og medium ${h.t('medium')}.`,
    ekstra: (h) => [h.s('hele'), h.s('hvile')], intro: (h) => `${h.k('mv-bavette')} giver disse tal for bavette.`,
    faq: (h) => [['Hvad er rosa bavette?', `${h.k('mv-bavette')} angiver ${h.t('mr')}.`], ['Hvor længe skal bavette hvile?', `${h.k('mv-bavette')} skriver: ${h.s('hvile')}`]],
    lenker: [['flanksteak', 'Kernetemperatur flanksteak'], ['flat-iron-steak', 'Kernetemperatur flat iron steak']],
  }),
  culotte: side({
    ord: 'culotte', h1: 'Kernetemperatur culotte', spm: 'Hvor varm skal en culotte være?', kilde: 'mv-kerne', rader: [['Medium-rare', 'mr'], ['Medium', 'medium']],
    description: (h) => `Culotte af oksekød: medium-rare ${h.t('mr')} og medium ${h.t('medium')}, ifølge Madens Verden.`,
    lead: (h) => `${h.k('mv-kerne')} angiver for culotte af oksekød medium-rare ${h.t('mr')} og medium ${h.t('medium')}.`,
    ekstra: (h) => [`Om udskæringen: ${h.s('skaer')}`], intro: (h) => `${h.k('mv-kerne')} har en egen linje for culotte.`,
    faq: (h) => [['Hvad er medium culotte?', `${h.k('mv-kerne')} angiver ${h.t('medium')}.`], ['Hvordan skæres culotte?', `${h.k('mv-kerne')} skriver: ${h.s('skaer')}`]],
    lenker: [['roastbeef', 'Kernetemperatur roastbeef'], ['flanksteak', 'Kernetemperatur flanksteak']],
  }),
  flankstek: side({
    ord: 'flanksteak', h1: 'Kernetemperatur flanksteak', spm: 'Hvornår er flanksteak medium-rare?', kilde: 'dc-flank', rader: [['Medium-rare', 'mr']],
    description: (h) => `Sigt efter ${h.t('mr')} i kernen i flanksteak, skriver Danish Crown.`,
    lead: (h) => `${h.k('dc-flank')} skriver, at du skal sigte efter en kernetemperatur på ${h.t('mr')} i flanksteak.`,
    ekstra: (h) => [`Om hvile: ${h.s('hvile')}`], intro: (h) => `${h.k('dc-flank')} giver dette tal i sin vejledning til flanksteak på panden.`,
    faq: (h) => [['Skal flanksteak hvile?', `${h.k('dc-flank')} skriver: ${h.s('hvile')}`]],
    lenker: [['bavette', 'Kernetemperatur bavette'], ['culotte', 'Kernetemperatur culotte']],
  }),
  'flat-iron': side({
    ord: 'flat iron steak', h1: 'Kernetemperatur flat iron steak', spm: 'Hvor varm skal en flat iron være?', kilde: 'mv-flatiron', rader: [['Rosa', 'rosa']],
    description: (h) => `Flat iron skal have cirka ${h.t('rosa')} i kernen for at være rosa, skriver Madens Verden.`,
    lead: (h) => `${h.k('mv-flatiron')} skriver, at en flat iron skal have en kernetemperatur på cirka ${h.t('rosa')}, hvor den er rosa uden at være rå.`,
    ekstra: (h) => [h.s('pande'), h.s('hvile')], intro: (h) => `${h.k('mv-flatiron')} giver dette tal for flat iron steak.`,
    faq: (h) => [['Hvor længe på panden?', `${h.k('mv-flatiron')} skriver: ${h.s('pande')}`], ['Hvor længe skal den hvile?', `${h.k('mv-flatiron')} skriver: ${h.s('hvile')}`]],
    lenker: [['bavette', 'Kernetemperatur bavette'], ['flanksteak', 'Kernetemperatur flanksteak']],
  }),
};

export const OVERSIKT_STYKKER = {
  't-bone': [['T-bone, medium', 'medium']], tomahawk: [['Tomahawk, medium', 'medium']], 'cote-de-boeuf': [['Côte de boeuf, rosa', 'rosa']], wagyu: [['Wagyu ribeye', 'medium']],
  bavette: [['Bavette, rosa', 'mr']], culotte: [['Culotte, medium', 'medium']], flankstek: [['Flanksteak', 'mr']], 'flat-iron': [['Flat iron, rosa', 'rosa']],
};
