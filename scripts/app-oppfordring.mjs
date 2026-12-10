// App-oppfordring: én kompakt blokk på oppslagssidene (omregner, guider, blogg) som kobler siden til appen.
// Blokken står ETTER hovedsvaret (før den andre h2-overskriften i main), aldri før: svaret på søket kommer først.
// Teksten lover bare det appen har (samme påstander som app-bevis og produktsidene: import med enhetsvalg, lagring fra nett/Instagram/TikTok, ukemeny, handleliste).
// Kjøres ETTER app-bevis: node scripts/app-oppfordring.mjs. Idempotent: blokken ligger mellom markører og skrives på nytt.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKALLTEKST } from './skall-tekst.mjs';

const START = '<!-- app-oppfordring:start -->';
const SLUTT = '<!-- app-oppfordring:slutt -->';
const UTELATT = new Set(['node_modules', '.git', 'test-results', 'playwright-report', 'qa', 'test', 'docs', '.superpowers']);
const TYPER = new Set(['omregner', 'guide-lang', 'blogg']);

// Tekstene er skrevet fra meningen per språk (matlyst-sprak), ikke oversatt setning for setning.
// en er amerikansk. Oda og skapere nevnes ikke.
export const TEKST = {
  omregner: {
    nb: { tittel: 'Slipp å regne om oppskriftene selv', tekst: 'Når du importerer en oppskrift i Matlyst, gjør appen cups, unser og pund om til dl og gram. Det velger du under Enheter i innstillingene.' },
    sv: { tittel: 'Slipp räkna om recepten själv', tekst: 'När du importerar ett recept i Matlyst räknar appen om cups, uns och pund till dl och gram. Det väljer du under Enheter i inställningarna.' },
    da: { tittel: 'Slip for at regne opskrifterne om selv', tekst: 'Når du importerer en opskrift i Matlyst, regner appen cups, ounces og pund om til dl og gram. Det vælger du under Enheder i indstillingerne.' },
    en: { tittel: 'Skip the conversion math', tekst: 'When you import a recipe into Matlyst, it can convert cups, ounces, and pounds to milliliters and grams. Pick Metric or US under Units in Settings.' },
  },
  // Temperatur og lengde: teksten om cups, unser og pund passer ikke, så de får en generell formulering.
  omregnerGenerell: {
    nb: { tittel: 'Slipp å regne om oppskriftene selv', tekst: 'Når du importerer en oppskrift i Matlyst, regner appen om enhetene for deg. Du velger selv under Enheter i innstillingene.' },
    sv: { tittel: 'Slipp räkna om recepten själv', tekst: 'När du importerar ett recept i Matlyst räknar appen om enheterna åt dig. Det väljer du själv under Enheter i inställningarna.' },
    da: { tittel: 'Slip for at regne opskrifterne om selv', tekst: 'Når du importerer en opskrift i Matlyst, regner appen enhederne om for dig. Det vælger du selv under Enheder i indstillingerne.' },
    en: { tittel: 'Skip the conversion math', tekst: 'When you import a recipe into Matlyst, it can convert the units for you. Pick Metric or US under Units in Settings.' },
  },
  guide: {
    nb: { tittel: 'Samle oppskriftene dine i Matlyst', tekst: 'I Matlyst lagrer du oppskrifter fra nettsider, Instagram og TikTok, planlegger uka og får handlelista laget fra oppskriftene dine.' },
    sv: { tittel: 'Samla dina recept i Matlyst', tekst: 'I Matlyst sparar du recept från webbplatser, Instagram och TikTok, planerar veckan och får en inköpslista utifrån dina recept.' },
    da: { tittel: 'Saml dine opskrifter i Matlyst', tekst: 'I Matlyst gemmer du opskrifter fra hjemmesider, Instagram og TikTok, planlægger ugen og får indkøbslisten lavet ud fra dine opskrifter.' },
    en: { tittel: 'Keep your recipes in Matlyst', tekst: 'Matlyst saves recipes from websites, Instagram, and TikTok, helps you plan the week, and builds your grocery list from your recipes.' },
  },
};

const esc = (s) => s.replace(/&/gu, '&amp;').replace(/</gu, '&lt;').replace(/"/gu, '&quot;');
const STRIPP = new RegExp(`${START}[\\s\\S]*?${SLUTT}`, 'gu');

export function blokk(sprak, nokkel) {
  const t = TEKST[nokkel][sprak];
  return `${START}<aside class="app-oppfordring" aria-label="Matlyst"><div class="app-oppfordring-tekst"><p class="app-oppfordring-tittel"><img src="/images/icon-64.png" width="22" height="22" alt="">${esc(t.tittel)}</p><p>${esc(t.tekst)}</p></div><a class="knapp app-oppfordring-knapp" href="/app" data-hent="blokk">${esc(SKALLTEKST[sprak].innhold.knapp)}</a></aside>${SLUTT}`;
}

export function behandle(html) {
  const ut = html.replace(STRIPP, '');
  const type = /<body\b[^>]*\sdata-sidetype="([^"]+)"/u.exec(ut)?.[1];
  if (!TYPER.has(type) || /<meta name="robots" content="[^"]*noindex/iu.test(ut) || /class="app-cta"/u.test(ut)) return ut;
  const lang = /<html[^>]*\slang="([^"]+)"/u.exec(ut)?.[1];
  const sprak = lang === 'no' ? 'nb' : lang;
  if (!TEKST.guide[sprak]) return ut;
  const hoved = ut.indexOf('<main'), slutt = ut.indexOf('</main>');
  if (hoved < 0 || slutt < hoved) return ut;
  const h2 = [...ut.slice(hoved, slutt).matchAll(/<h2\b/gu)].map((m) => hoved + m.index);
  const pos = h2.length >= 2 ? h2[1] : slutt;
  const slugg = /<link rel="canonical" href="https:\/\/matlyst-app\.no\/[^"]*?([^/"]+)\/?"/u.exec(ut)?.[1] ?? '';
  const generell = /^(celsius|fahrenheit|c-to-f|f-to-c|cm-|mm-|tommer-|inches-)/u.test(slugg);
  return ut.slice(0, pos) + blokk(sprak, type === 'omregner' ? (generell ? 'omregnerGenerell' : 'omregner') : 'guide') + ut.slice(pos);
}

function htmlFiler(mappe) {
  return readdirSync(mappe, { withFileTypes: true }).flatMap((d) => {
    if (d.isDirectory()) return UTELATT.has(d.name) ? [] : htmlFiler(join(mappe, d.name));
    return d.name.endsWith('.html') ? [join(mappe, d.name)] : [];
  });
}

export function kjor(rot) {
  const endret = [];
  for (const fil of htmlFiler(rot)) {
    const html = readFileSync(fil, 'utf8');
    const ny = behandle(html);
    if (ny !== html) { writeFileSync(fil, ny); endret.push(relative(rot, fil)); }
  }
  return endret;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(`app-oppfordring: ${kjor(fileURLToPath(new URL('..', import.meta.url))).length} sider oppdatert`);
}
