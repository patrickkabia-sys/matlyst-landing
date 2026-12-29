// Egne sider for stykker (biff og annet helt kjøtt av storfe). Samme regler som tekst-nb.mjs: Mattilsynet først, ingen tall uten kilde.
// Der kilden gjelder biff generelt og ikke nevner stykket, sier teksten nettopp det. Stekegrader er smaksråd, ikke trygghetsråd.
const R = '/kjernetemperatur/';
const L = (slug, tekst) => [`${R}${slug}/`, tekst];
const SAMLE = (ider) => ider.map(([slug, tekst]) => L(slug, tekst));
const HELE = (h, hva) => h.p([h.s('mt-hele'), `${hva} er et helt stykke storfe.`]);
const SMAK = 'Stekegradene handler om hvordan du vil ha kjøttet. Trygghetsrådet fra Mattilsynet står øverst.';
const kilde = (h, id, navn) => `<small>Kilde: ${h.k(id)}, «${navn}».</small>`;
const GRADER = [['Lite stekt', 'lite'], ['Medium', 'medium'], ['Medium pluss', 'pluss'], ['Gjennomstekt', 'gj']];
const fire = (h, forst = '') => `lite stekt ${h.t(`${forst}lite`)}, medium ${h.t(`${forst}medium`)}, medium pluss ${h.t(`${forst}pluss`)} og gjennomstekt ${h.t(`${forst}gj`)}`;

export const STYKKER = {
  't-bone': (h) => ({
    ord: 't-bone',
    title: 'Kjernetemperatur t-bone',
    h1: 'Kjernetemperatur t-bone',
    description: `T-bone er helt storfekjøtt. For biff oppgir ${h.k('mp-storfe')} medium ${h.t('medium')} og gjennomstekt ${h.t('gj')}.`,
    lead: `Det er overflaten som må bli godt stekt, skriver Mattilsynet. T-bone er et helt stykke storfe med bein, og for biff oppgir ${h.k('mp-storfe')} medium ved ${h.t('medium')} og gjennomstekt ved ${h.t('gj')}.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'T-bone') + h.p([h.s('mt-grill')])],
      ['Hvor varm skal en t-bone være?', h.tabell({ tittel: 'Biff av storfe, slik MatPrat oppgir det', kolonner: ['Grad', 'Kjernetemperatur'], rader: [['Medium', 'medium'], ['Gjennomstekt', 'gj']] }) + h.p([`Tallene gjelder biff av storfe. Kilden nevner ikke t-bone ved temperaturen. ${SMAK}`, `${h.k('mp-grill')} beskriver biff slik: rødt kjøtt ved ${h.n('rod-min')} til ${h.t('rod-maks')}, rosa ved ${h.t('rosa')} og godt stekt ved ${h.t('godt')}.`, kilde(h, 'mp-storfe', 'Steke- og koketips for storfekjøtt')])],
      ['Hvor lenge skal t-bonen stekes?', h.p([`Her nevner kilden t-bensteken: ${h.s('stek')}`])],
    ],
    faq: [
      ['Hvilken kjernetemperatur har medium t-bone?', `${h.k('mp-storfe')} oppgir ${h.t('medium')} for medium stekt biff av storfe.`],
      ['Hvor lenge skal en t-bone stekes på hver side?', `${h.k('mp-storfe')} oppgir ${h.t('side')} på hver side for t-benstek.`],
    ],
    andre: SAMLE([['tomahawk', 'Kjernetemperatur tomahawk'], ['biff', 'Kjernetemperatur biff'], ['ytrefilet', 'Kjernetemperatur ytrefilet']]),
  }),

  tomahawk: (h) => ({
    ord: 'tomahawk',
    title: 'Kjernetemperatur tomahawk',
    h1: 'Kjernetemperatur tomahawk',
    description: `Tomahawk: ${fire(h)}. Tallene er fra én oppskrift hos ${h.k('mp-tomahawk')}.`,
    lead: `Overflaten på hele kjøttstykker må bli godt stekt, skriver Mattilsynet. Tomahawk har disse gradene: ${fire(h)}. Tallene er fra én oppskrift hos ${h.k('mp-tomahawk')}, ikke en generell tabell.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'Tomahawk')],
      ['Hvor varm skal en tomahawk være?', h.tabell({ tittel: 'Kjernetemperatur for tomahawk, MatPrat', kolonner: ['Grad', 'Kjernetemperatur'], rader: GRADER }) + h.p([SMAK, h.s('stiger'), kilde(h, 'mp-tomahawk', 'Tomahawk med grillet søtpotet')])],
      ['Slik griller kilden den', h.p([h.s('indirekte'), 'Deretter legges kjøttet over på indirekte varme til det har temperaturen du ønsker.'])],
    ],
    faq: [
      ['Hvilken kjernetemperatur har medium tomahawk?', `${h.k('mp-tomahawk')} oppgir ${h.t('medium')} for medium og ${h.t('pluss')} for medium pluss.`],
      ['Stiger temperaturen mens tomahawken hviler?', `${h.k('mp-tomahawk')} skriver: ${h.s('stiger')}`],
    ],
    andre: SAMLE([['cote-de-boeuf', 'Kjernetemperatur côte de boeuf'], ['t-bone', 'Kjernetemperatur t-bone'], ['entrecote', 'Kjernetemperatur entrecôte']]),
  }),

  'cote-de-boeuf': (h) => ({
    ord: 'côte de boeuf',
    title: 'Kjernetemperatur côte de boeuf',
    h1: 'Kjernetemperatur côte de boeuf',
    description: `Côte de boeuf: ${fire(h)}. Fra én oppskrift hos ${h.k('mp-cote')}.`,
    lead: `På hele stykker holder det at overflaten er godt stekt, skriver Mattilsynet. Côte de boeuf har disse gradene: ${fire(h)}. Tallene er fra én oppskrift hos ${h.k('mp-cote')}, der kjøttet hviler i ${h.t('hvile')}.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'Côte de boeuf')],
      ['Hvor varm skal en côte de boeuf være?', h.tabell({ tittel: 'Kjernetemperatur for côte de boeuf, MatPrat', kolonner: ['Grad', 'Kjernetemperatur'], rader: GRADER }) + h.p([SMAK, kilde(h, 'mp-cote', 'Côte de boeuf')])],
      ['Hvor lenge skal den stå i ovnen?', h.p([h.s('ovnsett'), h.s('porsjon')])],
    ],
    faq: [
      ['Hvilken ovnstemperatur bruker oppskriften?', `${h.k('mp-cote')} bruker ${h.t('ovn')}.`],
      ['Hvor lenge skal côte de boeuf hvile?', `${h.k('mp-cote')} oppgir ${h.t('hvile')} før kjøttet skjæres i skiver.`],
    ],
    andre: SAMLE([['tomahawk', 'Kjernetemperatur tomahawk'], ['entrecote', 'Kjernetemperatur entrecôte'], ['biff', 'Kjernetemperatur biff']]),
  }),

  ytrefilet: (h) => ({
    ord: 'ytrefilet',
    title: 'Kjernetemperatur ytrefilet',
    h1: 'Kjernetemperatur ytrefilet',
    description: `Ytrefilet: ${fire(h, 'filet-')}, ifølge ${h.k('mp-storfe')}.`,
    lead: `På hele stykker holder det at overflaten er godt stekt, skriver Mattilsynet. ${h.k('mp-storfe')} oppgir for hel ytrefilet: ${fire(h, 'filet-')}. For skiver av ytrefilet som biff oppgir samme kilde medium ved ${h.t('medium')}.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'Ytrefilet')],
      ['Hvor varm skal ytrefilet være?', h.tabell({ tittel: 'Hel ytrefilet, MatPrat', kolonner: ['Grad', 'Kjernetemperatur'], rader: GRADER.map(([navn, f]) => [navn, `filet-${f}`]) }) + h.p([SMAK, `For ytrefiletbiff i panne oppgir kilden medium ${h.t('medium')} og gjennomstekt ${h.t('gj')}.`, kilde(h, 'mp-storfe', 'Steke- og koketips for storfekjøtt')])],
      ['Hel ytrefilet på grillen', h.p([h.s('hel'), `${h.k('mp-grill')} beskriver kjøttet slik: rosa ved ${h.t('rosa')} og godt stekt ved ${h.t('godt')}.`])],
    ],
    faq: [
      ['Hvilken kjernetemperatur har medium ytrefilet?', `${h.k('mp-storfe')} oppgir ${h.t('filet-medium')} for medium og ${h.t('filet-pluss')} for medium pluss.`],
      ['Hvor varm skal ytrefiletbiff være?', `${h.k('mp-storfe')} oppgir ${h.t('medium')} for medium stekt biff.`],
    ],
    andre: SAMLE([['oksefilet', 'Kjernetemperatur oksefilet'], ['roastbiff', 'Kjernetemperatur roastbiff'], ['t-bone', 'Kjernetemperatur t-bone']]),
  }),

  culotte: (h) => ({
    ord: 'culotte',
    title: 'Kjernetemperatur culotte',
    h1: 'Kjernetemperatur culotte i ovn',
    description: `Culotte i ovn tas ut ved ${h.t('ferdig')} etter steking på ${h.t('ovn')}. Tallet er fra én oppskrift hos ${h.k('mp-culotte')}.`,
    lead: `På hele stykker holder det at overflaten er godt stekt, skriver Mattilsynet. Hel culotte stekes ved ${h.t('ovn')} til kjernetemperaturen er ${h.t('ferdig')} og hviler i minst ${h.t('hvile')}. Det er fra én oppskrift hos ${h.k('mp-culotte')}.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'Culotte')],
      ['Hvor varm skal en culotte være?', h.p([h.s('ovnsteg'), `Tallet er fra én oppskrift hos ${h.k('mp-culotte')} og er et smaksråd.`, kilde(h, 'mp-culotte', 'Culotte i ovn')])],
      ['Hvile og skjæring', h.p([`Kilden lar culotten hvile i minst ${h.t('hvile')}.`, h.s('fibre')])],
    ],
    faq: [
      ['Hvilken ovnstemperatur bruker oppskriften?', `${h.k('mp-culotte')} bruker ${h.t('ovn')}.`],
      ['Hvor lenge skal culotten hvile?', `${h.k('mp-culotte')} oppgir minst ${h.t('hvile')}.`],
    ],
    andre: SAMLE([['roastbiff', 'Kjernetemperatur roastbiff'], ['flankstek', 'Kjernetemperatur flankstek'], ['biff', 'Kjernetemperatur biff']]),
  }),

  flankstek: (h) => ({
    ord: 'flankstek',
    title: 'Kjernetemperatur flankstek',
    h1: 'Kjernetemperatur flankstek',
    description: `Medium rosa flankstek ligger mellom ${h.n('rosa-min')} og ${h.t('rosa-maks')}. Tallet er fra én oppskrift hos ${h.k('mp-flank')}.`,
    lead: `Overflaten på hele kjøttstykker må bli godt stekt, skriver Mattilsynet. Medium rosa flankstek bør ligge mellom ${h.n('rosa-min')} og ${h.t('rosa-maks')}, etter én oppskrift hos ${h.k('mp-flank')}.`,
    blokker: [
      ['Dette sier Mattilsynet', HELE(h, 'Flankstek')],
      ['Hvor varm skal flankstek være?', h.p([`Oppskriften hos ${h.k('mp-flank')} oppgir ${h.t('rosa')} for medium rosa. Tallet fra ${h.k('mp-flank')} er et smaksråd.`, kilde(h, 'mp-flank', 'Flank steak fajitas')])],
      ['Hvor lenge i panna?', h.p([`Oppskriften steker flankstek i ${h.t('side')} på hver side, i to runder på hver side.`, h.s('panne'), h.s('hvile')])],
    ],
    faq: [
      ['Hvilken kjernetemperatur har medium rosa flankstek?', `${h.k('mp-flank')} oppgir ${h.t('rosa')}.`],
      ['Hvordan skjærer man flankstek?', `${h.k('mp-flank')} skriver: ${h.s('hvile')}`],
    ],
    andre: SAMLE([['culotte', 'Kjernetemperatur culotte'], ['biff', 'Kjernetemperatur biff'], ['entrecote', 'Kjernetemperatur entrecôte']]),
  }),

  wagyu: (h) => ({
    ord: 'wagyu',
    title: 'Kjernetemperatur og steketid wagyu',
    h1: 'Kjernetemperatur og steketid for wagyu',
    description: `Wagyu er storfekjøtt, og skiver på 1 ½ til 2 cm stekes kort. For biff oppgir ${h.k('mp-storfe')} medium ${h.t('medium')}.`,
    lead: `På hele stykker holder det at overflaten er godt stekt, skriver Mattilsynet. Wagyu er storfekjøtt, og biff av storfe er medium ved ${h.t('medium')} og gjennomstekt ved ${h.t('gj')}, ifølge ${h.k('mp-storfe')}.`,
    blokker: [
      ['Dette sier Mattilsynet', h.p([h.s('mt-hele'), 'Et helt stykke wagyu er et helt stykke storfe.'])],
      ['Hva er wagyu?', h.p([h.s('hva')])],
      ['Hvor lenge skal wagyu stekes?', h.p([h.s('tykk'), h.s('tid'), h.s('panne'), kilde(h, 'mp-wagyu', 'Wagyu, verdens beste biff')])],
      ['Hvor varm skal en tykk wagyubiff være?', h.p([`Vi fant ingen egen kjernetemperatur for wagyu i kilden. For biff av storfe oppgir ${h.k('mp-storfe')} medium ${h.t('medium')} og gjennomstekt ${h.t('gj')}.`])],
    ],
    faq: [
      ['Trenger wagyu fett i pannen?', `${h.k('mp-wagyu')} skriver: ${h.s('panne')}`],
      ['Hvor lang steketid har wagyu i skiver på 1 ½ til 2 cm?', `${h.k('mp-wagyu')} skriver: ${h.s('tid')}`],
    ],
    andre: SAMLE([['biff', 'Kjernetemperatur biff'], ['entrecote', 'Kjernetemperatur entrecôte'], ['oksefilet', 'Kjernetemperatur oksefilet']]),
  }),
};

/** Radene samlesiden viser: [id, lite, medium, pluss, gj, kilde] (null = ikke oppgitt). */
export const NAV_GRADER = [
  ['t-bone', null, 'medium', null, 'gj', 'mp-storfe'],
  ['tomahawk', 'lite', 'medium', 'pluss', 'gj', 'mp-tomahawk'],
  ['cote-de-boeuf', 'lite', 'medium', 'pluss', 'gj', 'mp-cote'],
  ['ytrefilet', 'filet-lite', 'filet-medium', 'filet-pluss', 'filet-gj', 'mp-storfe'],
  ['wagyu', null, 'medium', null, 'gj', 'mp-storfe'],
];
export const NAV_ETT = [['culotte', 'ferdig', 'Culotte i ovn', 'mp-culotte'], ['flankstek', 'rosa', 'Medium rosa', 'mp-flank']];
