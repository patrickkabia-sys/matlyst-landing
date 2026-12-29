// Kjernetemperaturartikkelen: myndigheten først. På svensk og dansk byttes karusellens tall ut helt, fordi de var norske.
// Ligger her og ikke i karuseller.json, fordi eksporter-karuseller.mjs skriver den fila på nytt fra marketing-mappa.
// Karusellbildene vises ikke på sv og da, for de har de norske tallene i seg.
import { readFileSync } from 'node:fs';

const data = (lang, familie = 'kjernetemperatur') => JSON.parse(readFileSync(new URL(`./familier/${familie}/data.${lang}.json`, import.meta.url), 'utf8')).kilder;
const kort = (lang, id) => {
  const k = data(lang)[id] ?? data(lang, 'steketid')[id];
  return { navn: `${k.utgiver}: ${k.navn}`, url: k.adresse, dato: String(k.aar), hentet: k.hentet };
};
const SV = { 'sv-toxo': 'lmv-toxoplasma', 'sv-grilla': 'lmv-grilla', 'sv-fars': 'kottfars', 'sv-campy': 'campy', 'sv-salmonella': 'lmv-salmonellasida', 'sv-fisk': 'lmv-pseudoterranova', 'sv-sktemp': 'sktemp', 'sv-sfsakra': 'sfsakra', 'sv-skhantera': 'skhantera' };
const DA = { 'da-toxo': 'fvst-toxoplasma', 'da-gravid': 'fvst-graviditet', 'da-varm': 'fvst-varm', 'da-fisk': 'fvst-fiskevarer', 'da-mv': 'mv-kerne' };

export const KJERNE_KILDE = {
  fhi: { navn: 'FHI: Toksoplasmose', url: data('nb').fhi.adresse, dato: String(data('nb').fhi.aar), hentet: data('nb').fhi.hentet },
  ...Object.fromEntries(Object.entries(SV).map(([id, k]) => [id, kort('sv', k)])),
  ...Object.fromEntries(Object.entries(DA).map(([id, k]) => [id, kort('da', k)])),
};

// kilde-id → [hva, tall], i samme form som KARUSELL_KILDER i blogg.mjs. Myndigheten først.
export const KJERNE_KILDER = {
  sv: {
    'sv-toxo': [['helt kött, rådet till gravida och personer med kraftigt nedsatt immunförsvar', 'minst 60-65 °C']],
    'sv-grilla': [['för kött i skivor eller bit räcker det att ytan blir ordentligt tillagad', '']],
    'sv-fars': [['köttfärs', '70 °C']],
    'sv-campy': [['genomstek alltid kyckling', '']],
    'sv-salmonella': [['salmonella dör nästan direkt', 'cirka 70 °C']],
    'sv-fisk': [['fisk, parasiten Pseudoterranova', '55-60 °C i en minut']],
    'sv-sktemp': [['nöt och lamm, rare', '55 °C'], ['nöt och lamm, medium rare', '58 till 60 °C'], ['nöt och lamm, medium', '60-65 °C'], ['nöt, lamm, gris och färs, genomstekt', '70 °C']],
    'sv-sfsakra': [['kycklingfilé', '70 °C'], ['hel kyckling, intill benet', '80 °C']],
    'sv-skhantera': [['temperaturen stiger medan köttet vilar', 'någon eller några grader']],
  },
  da: {
    'da-toxo': [['undgå kød af svin, lam og vildt, der ikke er gennemstegt', ''], ['toxoplasma ødelægges ved', 'over 67 °C']],
    'da-gravid': [['gravide skal gennemstege kødet', '']],
    'da-varm': [['hakkebøf', 'mindst 75 °C'], ['fisk og fjerkræ bør være helt gennemstegt', '']],
    'da-fisk': [['parasitter i fisk, fra vejledningen til virksomheder', 'over 60 °C i et minut']],
    'da-mv': [['bøf, rød', '52 til 54 °C'], ['bøf, medium', '58 til 62 °C'], ['bøf, gennemstegt', '68 til 70 °C'], ['lammekølle, rosa', '58 til 62 °C'], ['lammekølle, medium', '63 til 66 °C'], ['svinemørbrad, rosa', '63 til 65 °C'], ['svinemørbrad, gennemstegt', '68 til 70 °C'], ['kylling', '75 °C'], ['temperaturen stiger under hvile', '2 til 4 °C']],
  },
};

const tabell = (tittel, rader, notis) => ({ type: 'tabell', tittel, rader: rader.map(([a, b]) => [a, b.replace(/\d+(?:(?: til{1,2} |-)\d+)?/u, '<b>$&</b>')]), ...(notis ? { notis } : {}) });
const EGEN = {
  sv: {
    ingress: 'Gravida och personer med kraftigt nedsatt immunförsvar kan minska risken för toxoplasma genom att hetta upp helt kött till minst 60-65 °C, enligt Livsmedelsverket (2026). Genomstek alltid kyckling, skriver Livsmedelsverket (2026). Svenskt Kötts stekgrader för nöt och lamm är smakråd.',
    sider: [
      tabell('Livsmedelsverkets råd', [['helt kött, för gravida och personer med kraftigt nedsatt immunförsvar', 'minst 60-65 °C'], ['köttfärs', '70 °C'], ['salmonella dör nästan direkt', 'cirka 70 °C'], ['fisk, parasiten Pseudoterranova', '55-60 °C i en minut']]),
      tabell('Nöt och lamm, smakråd från Svenskt Kött', [['rare', '55 °C'], ['medium rare', '58 till 60 °C'], ['medium', '60-65 °C'], ['genomstekt', '70 °C']], 'Siffrorna kommer från Svenskt Kött (2024). Temperaturen stiger någon eller några grader medan köttet vilar, skriver Svenskt Kött (2023).'),
      tabell('Gris och kyckling', [['griskött, genomstekt', '70 °C'], ['kycklingfilé', '70 °C'], ['hel kyckling, intill benet', '80 °C']], 'Griskött enligt Svenskt Kött (2024), kyckling enligt Svensk Fågel (2024).'),
    ],
  },
  da: {
    ingress: 'Fødevarestyrelsen (2026) skriver, at man bør undgå kød af svin, lam og vildt, der ikke er gennemstegt. Parasitten toxoplasma ødelægges ved over 67 °C, og gravide skal gennemstege kødet. Fjerkræ bør være helt gennemstegt, skriver Fødevarestyrelsen (2026). For hele stykker af okse, svin og lam er stegegraderne fra Madens Verden smagsråd.',
    sider: [
      tabell('Fødevarestyrelsens råd', [['svin, lam og vildt', 'gennemstegt'], ['toxoplasma ødelægges ved', 'over 67 °C'], ['hakkebøf', 'mindst 75 °C'], ['fjerkræ', 'helt gennemstegt'], ['fisk', 'helt gennemstegt'], ['parasitter i fisk, fra vejledningen til virksomheder', 'over 60 °C i et minut']]),
      tabell('Okse og lam, smagsråd fra Madens Verden', [['bøf, rød', '52 til 54 °C'], ['bøf, medium', '58 til 62 °C'], ['bøf, gennemstegt', '68 til 70 °C'], ['lammekølle, rosa', '58 til 62 °C'], ['lammekølle, medium', '63 til 66 °C']], 'Tallene kommer fra Madens Verden (2026) og gælder hele kødstykker.'),
      tabell('Svin, smagsråd fra Madens Verden', [['svinemørbrad, rosa', '63 til 65 °C'], ['svinemørbrad, gennemstegt', '68 til 70 °C']], 'Tallene kommer fra Madens Verden (2026). Temperaturen stiger ofte 2 til 4 grader, mens kødet hviler.'),
      tabell('Kylling ifølge Madens Verden (2026)', [['kylling', '75 °C']]),
    ],
  },
};
const NB_RAAD = 'Ved hele kjøttstykker som biff er det nok at overflatene blir godt stekt, skriver Mattilsynet (2023). Gravide bør spise kjøttet fullstendig gjennomstekt på grunn av toksoplasmose, skriver FHI (2026). For hele stykker av storfe, lam og svin er stekegradene fra MatPrat smaksråd.';

/** Karusellinnholdet slik kjernetemperaturartikkelen skal vise det. */
export function medMyndighet(lang, k) {
  if (lang === 'nb') return { ...k, ingress: k.ingress.replace('(2023). ', `(2023). ${NB_RAAD} `) };
  const egen = EGEN[lang];
  if (!egen) return k;
  return { ...k, ingress: egen.ingress, sider: [k.sider[0], ...egen.sider, k.sider.at(-1)], bilder: [] };
}
