// Egna sidor för styckdetaljer av nöt. Samma regler som tekst-sv.mjs: siffror bara ur data.sv.json, hela meningar ordagrant ur källan.
// Gäller källan nötkött i allmänhet och inte just detaljen, står det i texten. Stekgraderna är kvalitetsråd, inte säkerhetsråd.
const INNER = '/sv/innertemperatur/';
const I = (slug, text) => [`${INNER}${slug}/`, text];
const YTA = (h) => [h.s('lmv'), h.s('omalet')];
const YTAN = (h) => `För kött i skivor eller bit räcker det att ytan blir ordentligt tillagad, skriver ${h.k('lmv-grilla')}.`;
const SMAK = (h, kilde) => `Stekgraderna från ${h.k(kilde)} handlar om hur du vill ha köttet och är inga säkerhetsgränser.`;
const MAT = (h) => [`Om termometern: ${h.s('tjockaste')}`];
const GRAD = [['Rare', 'rare'], ['Medium', 'medium'], ['Well done', 'well']];
const grader = (h) => `rare ${h.t('rare')}, medium ${h.t('medium')} och well done ${h.t('well')}`;
const andre = (...x) => x.map(([slug, text]) => I(slug, text));
const FLER = [I('notkott-och-lamm', 'Innertemperatur nötkött och lamm'), I('vila', 'Vila och eftervärme')];

/** En detalj som har egen temperaturtabell hos Svenskt Kött. */
const egen = ({ ord, h1, spm, kilde, rader = GRAD, ledd, ekstra, faq, lenker, gradTekst = grader }) => (h) => ({
  ord,
  title: h1,
  h1,
  description: `Svenskt Kött anger för ${ord}: ${gradTekst(h)}.`,
  lead: `För ${ord} anger ${h.k(kilde)} ${gradTekst(h)}.${ledd ? ` ${ledd(h)}` : ''} ${YTAN(h)}`,
  kilder: [...YTA(h), ...ekstra(h), ...MAT(h)],
  tabell: { tittel: spm, kilde, intro: `${h.k(kilde)} anger de här innertemperaturerna för ${ord}. ${SMAK(h, kilde)}`, kolonner: ['Stekgrad', 'Innertemperatur'], rader },
  faq: faq(h),
  andre: [...andre(...lenker), ...FLER],
});

/** En detalj där källan bara ger tal för nötkött i allmänhet. */
const allmen = ({ ord, h1, spm, description, lead, ekstra, faq, lenker }) => (h) => ({
  ord,
  title: h1,
  h1,
  description: description(h),
  lead: `${lead(h)} ${YTAN(h)}`,
  kilder: [...YTA(h), ...ekstra(h), ...MAT(h)],
  tabell: {
    tittel: spm, kilde: 'sktemp', kolonner: ['Stekgrad', 'Innertemperatur'],
    intro: `Talen nedan gäller omalet nötkött enligt ${h.k('sktemp')}. Källan nämner inte ${ord} i tabellen. ${SMAK(h, 'sktemp')}`,
    rader: h.rad.tall['mrare-min'] ? [['Rare', 'rare'], ['Medium rare', 'mrare'], ['Medium', 'medium'], ['Genomstekt', 'genomstekt']] : [['Rare', 'rare'], ['Medium', 'medium'], ['Genomstekt', 'genomstekt']],
  },
  faq: faq(h),
  andre: [...andre(...lenker), ...FLER],
});

export const STYKKER = {
  entrecote: egen({
    ord: 'entrecôte', h1: 'Innertemperatur entrecôte', spm: 'Hur varm ska en entrecôte vara?', kilde: 'sk-entrecote',
    ekstra: (h) => [`Om entrecôte med ben: ${h.s('ben')}`, `Om mängd: ${h.s('port')}`],
    faq: (h) => [['Vilken innertemperatur har medium entrecôte?', `${h.k('sk-entrecote')} anger ${h.t('medium')}.`], ['Hur mycket entrecôte per person?', h.s('port')]],
    lenker: [['ryggbiff', 'Innertemperatur ryggbiff'], ['tomahawk', 'Innertemperatur tomahawk']],
  }),
  tomahawk: egen({
    ord: 'tomahawk', h1: 'Innertemperatur tomahawk', spm: 'När ska en tomahawk tas från värmen?', kilde: 'sk-tomahawk',
    rader: [['Rare, blodigt', 'rare'], ['Medium, rosa kärna', 'medium'], ['Genomstekt', 'well']],
    gradTekst: (h) => `rare ${h.t('rare')}, medium ${h.t('medium')} och genomstekt ${h.t('well')}`,
    ledd: () => 'Det är temperaturen när köttet tas från värmen.',
    ekstra: (h) => [h.s('butik'), h.s('grill')],
    faq: (h) => [['Vid vilken temperatur är en tomahawk medium?', `${h.k('sk-tomahawk')} anger ${h.t('medium')} för medium med rosa kärna.`], ['Hur grillar man en tomahawk?', h.s('grill')]],
    lenker: [['entrecote', 'Innertemperatur entrecôte'], ['t-bone', 'Innertemperatur T-bone']],
  }),
  ytrefilet: egen({
    ord: 'ryggbiff', h1: 'Innertemperatur ryggbiff', spm: 'Hur varm ska en ryggbiff vara?', kilde: 'sk-ryggbiff',
    ledd: (h) => `Samma sida anger ${h.t('hel')} för hel biff i ugn.`,
    ekstra: (h) => [`Om hel biff: ${h.s('hel')}`, `Om mängd: ${h.s('port')}`],
    faq: (h) => [['Vilken temperatur ska en hel biff ha i ugnen?', `${h.k('sk-ryggbiff')} anger ${h.t('hel')}.`], ['Hur mycket biff per person?', h.s('port')]],
    lenker: [['entrecote', 'Innertemperatur entrecôte'], ['oxfile', 'Innertemperatur oxfilé']],
  }),
  oksefilet: egen({
    ord: 'oxfilé', h1: 'Innertemperatur oxfilé', spm: 'Hur varm ska en oxfilé vara?', kilde: 'sk-oxfile',
    ekstra: (h) => [h.s('smak'), `Om mängd: ${h.k('sk-oxfile')} räknar ${h.t('port')} oxfilé per person.`],
    faq: (h) => [['Vilken innertemperatur har medium oxfilé?', `${h.k('sk-oxfile')} anger ${h.t('medium')}.`], ['Hur mycket oxfilé per person?', `${h.k('sk-oxfile')} anger ${h.t('port')} per person.`]],
    lenker: [['ryggbiff', 'Innertemperatur ryggbiff'], ['rostbiff', 'Innertemperatur rostbiff']],
  }),
  roastbiff: egen({
    ord: 'rostbiff', h1: 'Innertemperatur rostbiff', spm: 'Hur varm ska en rostbiff vara?', kilde: 'sk-rostbiff',
    ekstra: (h) => [`För riktigt rött kött anger ${h.k('sk-rostbiff')} även ${h.t('rott')}, och ${h.t('rosa')} för mediumstekt, rosa kött.`, `Om mängd: samma sida räknar ${h.t('port')} per person, oavsett om köttet är helt, skivat eller i strimlor.`],
    faq: (h) => [['Vilken temperatur ger rosa rostbiff?', `${h.t('rosa')} ger mediumstekt, rosa kött, skriver ${h.k('sk-rostbiff')}. Tabellen på samma sida anger medium ${h.t('medium')}.`], ['Hur mycket rostbiff per person?', `${h.k('sk-rostbiff')} anger ${h.t('port')}.`]],
    lenker: [['oxfile', 'Innertemperatur oxfilé'], ['picanha', 'Innertemperatur picanha']],
  }),
  culotte: egen({
    ord: 'picanha', h1: 'Innertemperatur picanha (rostlock med kappa)', spm: 'Hur varm ska picanha vara?', kilde: 'sk-picanha',
    ledd: (h) => `Samma sida anger ${h.t('rosa')} för röd eller rosa kärna.`,
    ekstra: (h) => [`För ett saftigt kött med röd eller rosa kärna anger ${h.k('sk-picanha')} ${h.t('rosa')}.`],
    faq: (h) => [['Vilken temperatur ger rosa picanha?', `${h.k('sk-picanha')} anger ${h.t('rosa')}.`], ['Är picanha och rostlock med kappa samma sak?', `${h.k('sk-picanha')} skriver om rostlock med kappa och picanha på samma sida.`]],
    lenker: [['rostbiff', 'Innertemperatur rostbiff'], ['flankstek', 'Innertemperatur flankstek']],
  }),
  flankstek: egen({
    ord: 'flankstek', h1: 'Innertemperatur flankstek', spm: 'Hur varm ska en flankstek vara?', kilde: 'sk-flankstek',
    ekstra: (h) => [h.s('snabb'), h.s('marinad')],
    faq: (h) => [['Vilken innertemperatur har medium flankstek?', `${h.k('sk-flankstek')} anger ${h.t('medium')}.`], ['Hur ska flankstek tillagas?', h.s('snabb')]],
    lenker: [['picanha', 'Innertemperatur picanha'], ['entrecote', 'Innertemperatur entrecôte']],
  }),
  't-bone': egen({
    ord: 'T-bone', h1: 'Innertemperatur T-bone', spm: 'Hur varm ska en T-bone vara?', kilde: 'sk-ryggbiff',
    ledd: (h) => `Sidan gäller biff och listar T-bensstek som biff med ben.`,
    ekstra: (h) => [`${h.k('sk-ryggbiff')} listar T-bensstek under rubriken för biff med ben.`, `För biff med ben räknar samma sida med ${h.t('ben')} per person.`],
    faq: (h) => [['Vilken temperatur har en medium T-bone?', `${h.t('medium')} är medium för biff, enligt ${h.k('sk-ryggbiff')}.`], ['Hur mycket biff med ben per person?', `${h.t('ben')} per person, enligt ${h.k('sk-ryggbiff')}.`]],
    lenker: [['tomahawk', 'Innertemperatur tomahawk'], ['ryggbiff', 'Innertemperatur ryggbiff']],
  }),
  wagyu: allmen({
    ord: 'wagyu', h1: 'Innertemperatur wagyu', spm: 'Hur varm ska wagyu vara?',
    description: (h) => `Wagyu är nötkött. Svenskt Kött anger för nöt rare ${h.t('rare')}, medium ${h.t('medium')} och genomstekt ${h.t('genomstekt')}.`,
    lead: (h) => `Wagyu är nötkött, och för omalet nötkött anger ${h.k('sktemp')} rare ${h.t('rare')}, medium ${h.t('medium')} och genomstekt ${h.t('genomstekt')}.`,
    ekstra: () => ['Vi har inte hittat någon svensk källa med en egen temperatur för wagyu.'],
    faq: (h) => [['Har wagyu en egen innertemperatur?', `Vi har inte hittat någon egen innertemperatur för wagyu. ${h.k('sktemp')} anger ${h.t('medium')} för medium nötkött.`]],
    lenker: [['entrecote', 'Innertemperatur entrecôte'], ['oxfile', 'Innertemperatur oxfilé']],
  }),
};

export const OVERSIKT_STYKKER = {
  entrecote: ['Medium', 'medium'], tomahawk: ['Medium, rosa kärna', 'medium'], 't-bone': ['Medium', 'medium'], ytrefilet: ['Medium', 'medium'],
  oksefilet: ['Medium', 'medium'], roastbiff: ['Medium', 'medium'], culotte: ['Medium', 'medium'], flankstek: ['Medium', 'medium'], wagyu: ['Medium', 'medium'],
};
