// Svaret først (scripts/familier/svar-forst.mjs): hver oppføring har en side, og ingressen og beskrivelsen åpner med svaret.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { setninger, SPORSMAL, SVAR } from '../scripts/familier/svar-forst.mjs';
import { MERKE_I_TEKST } from '../scripts/familier/myndighet.mjs';
import { OMSKREVET } from '../scripts/familier/svar-omskrevet.mjs';
import { FLYTT } from '../scripts/familier/svar-flytt.mjs';
import { foran } from '../scripts/familier/myndighet.mjs';

const les = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ');
const side = (sti) => {
  const html = readFileSync(`${sti}index.html`, 'utf8');
  return {
    lead: les(html.match(/<\/h1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, '')).trim(),
    desc: les(html.match(/<meta name="description" content="([^"]*)"/)[1]),
    og: les(html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] ?? ''),
  };
};

test('svaret står først i ingressen og i meta description, og og:description er lik og kort nok', () => {
  const feil = [];
  for (const [sti, [, svar]] of Object.entries(SVAR)) {
    const { lead, desc, og } = side(sti);
    // På mattrygghetssidene står myndighetens setning foran svaret, og svaret kan kuttes om kortsvaret blir for langt (myndighet.mjs).
    const myndighetForst = foran(sti);
    // Med myndigheten foran skal svaret fortsatt stå i kortsvaret. En ren definisjon av «gjennomstekt» kan vike for tallene, og på da/stegetid/ får svaret ikke plass under 500 tegn.
    if (svar && !(myndighetForst ? lead.startsWith(myndighetForst.setninger[0]) && (lead.includes(svar) || (sti === 'da/stegetid/' && lead.length + 1 + svar.length > 500) || /overflat|overflad|«gjennomstekt»/iu.test(svar)) : lead.startsWith(svar))) feil.push(`${sti} ingress: ${lead.slice(0, 90)}`);
    // Beskrivelser med stekegrad under myndighetens tall byttes ut med en uten tall som navngir myndigheten.
    const utenTall = myndighetForst?.grader && /Mattilsynet|Livsmedelsverket|Fødevarestyrelsen/u.test(desc) && !/°C/u.test(desc);
    if (svar && !utenTall && !desc.startsWith(setninger(svar)[0])) feil.push(`${sti} beskrivelse: ${desc}`);
    if (og !== desc) feil.push(`${sti} og: ${og}`);
    if (desc.length > 165) feil.push(`${sti} er ${desc.length} tegn`);
  }
  assert.deepEqual(feil, []);
});

const omregnere = ['verktoy/', 'sv/verktyg/', 'da/vaerktoejer/', 'en/tools/'].flatMap((mappe) => readdirSync(mappe, { withFileTypes: true })
  .flatMap((d) => (d.isDirectory() ? [`${mappe}${d.name}/`] : [])))
  .filter((sti) => /\/[a-z-]+-(til|till|to)-[a-z-]+\/$/.test(sti) && /<h1[^>]*>/.test(readFileSync(`${sti}index.html`, 'utf8')))
  .filter((sti) => /name="description" content="1 /.test(readFileSync(`${sti}index.html`, 'utf8')));

test('oppføringer uten eget svar har ingress og beskrivelse som åpner med et tall', () => {
  const feil = [];
  for (const [sti, [, svar]] of Object.entries(SVAR)) {
    if (svar) continue;
    const { lead, desc } = side(sti);
    for (const [hva, t] of [['ingress', lead], ['beskrivelse', desc]]) if (!/\d/.test(setninger(t)[0])) feil.push(`${sti} ${hva}: ${setninger(t)[0]}`);
  }
  assert.deepEqual(feil, []);
});

test('omregnerne åpner med regnestykket i beskrivelsen', () => {
  assert.ok(omregnere.length >= 700, `fant ${omregnere.length}`);
  for (const sti of omregnere) {
    const { desc } = side(sti);
    assert.match(desc, /^[^.]*\d[^=]*=/, `${sti}: ${desc}`);
    assert.ok(desc.length <= 165, `${sti} er ${desc.length} tegn`);
  }
});

test('alle innholdssider har beskrivelse på høyst 165 tegn', () => {
  const lange = innholdssider.map((sti) => [sti, side(sti).desc.length]).filter(([, n]) => n > 165);
  assert.deepEqual(lange, []);
});

// Mattilsynet og søsknene skriver «gjennomstekt» og «trygg», ikke «ferdig».
const MYNDIGHET = /Mattilsynet|Livsmedelsverket|Fødevarestyrelsen|FoodSafety|FSIS/u;
const FERDIG = /(ferdig|färdig|færdig|klar) (ved|vid|på)\b|\bdone at\b|\ber (ferdig|færdig) når\b|\bär (klar|färdig) när\b/iu;
export const loverMer = (tekst) => setninger(tekst).filter((s) => MYNDIGHET.test(s) && FERDIG.test(s));

const FAMILIEMAPPER = /(^|\/)(kjernetemperatur|steketid|holdbarhet|frysing|mengde-per-person|airfryer|erstatning|innertemperatur|tillagningstid|hallbarhet|frysa|hur-mycket-per-person|ersatta|kernetemperatur|stegetid|holdbarhed|kan-man-fryse|hvor-meget-pr-person|internal-temperature|cooking-times|how-long-does-it-last|can-you-freeze|how-much-per-person|air-fryer|substitutes)\/(.*\/)?index\.html$/u;
const innholdssider = readdirSync('.', { recursive: true }).filter((f) => FAMILIEMAPPER.test(f) && !f.includes('node_modules')).map((f) => f.slice(0, -'index.html'.length));

test('svar som viser til en myndighet, lover ikke «ferdig»', () => {
  assert.equal(loverMer('Kylling er ferdig ved minst 75 °C i kjernen, ifølge Mattilsynet.').length, 1);
  assert.ok(innholdssider.length > 300, `fant ${innholdssider.length}`);
  const tekster = innholdssider.flatMap((sti) => {
    const html = les(readFileSync(`${sti}index.html`, 'utf8'));
    const lead = html.match(/<\/h1>[\s\S]*?<p class="lead">([\s\S]*?)<\/p>/)?.[1].replace(/<[^>]+>/g, '') ?? '';
    const svar = [...html.matchAll(/<h2 data-sporsmal>[^<]*<\/h2>\n<p>([^<]*)<\/p>/g)].map((m) => m[1]);
    return [lead, html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '', ...svar].map((t) => [sti, t]);
  });
  assert.deepEqual(tekster.filter(([, t]) => loverMer(t).length).map(([sti, t]) => `${sti}: ${t}`), []);
});

test('spørsmålene står synlig som underoverskrift med svaret rett under, etter appkort og tabeller', () => {
  for (const [sti, sporsmal] of Object.entries(SPORSMAL)) {
    const html = les(readFileSync(`${sti}index.html`, 'utf8'));
    const { lead } = side(sti);
    for (const [q, ra] of sporsmal) {
      const a = Object.entries(FLYTT).reduce((t, [fra, til]) => t.replace(fra, til), ra);
      // Et svar som gjentar ingressen ordrett, får egen ordlyd eller tas bort.
      const svar = lead.includes(a) ? OMSKREVET[sti] : a;
      // Stekegrader under grensen får et merke etter seg (test/kortsvar-trygghet.test.mjs).
      // På mattrygghetssidene kan myndighetens setning stå foran (myndighet.mjs).
      const myndighet = foran(sti)?.foranSvar;
      const uten = myndighet ? html.replaceAll(`<p>${myndighet} `, '<p>') : html;
      if (svar) assert.ok(uten.replace(MERKE_I_TEKST, '').includes(`<h2 data-sporsmal>${q}</h2>\n<p>${svar}</p>`), `${sti}: ${q}`);
    }
  }
});

test('ingen spørsmålssvar gjentar ingressen ordrett, og ingen side har samme svar to ganger', () => {
  for (const sti of innholdssider) {
    const svar = [...readFileSync(`${sti}index.html`, 'utf8').matchAll(/<h2 data-sporsmal>[^<]*<\/h2>\n<p>([^<]*)<\/p>/g)].map((m) => les(m[1]));
    if (!svar.length) continue;
    const { lead } = side(sti);
    assert.equal(new Set(svar).size, svar.length, sti);
    for (const a of svar) assert.ok(!lead.includes(a), `${sti}: ${a}`);
  }
});

// Innholdssidene har spørsmålet som overskrift (H1 eller H2). Andelen skal ikke falle.
test('innholdssidene har spørsmål som overskrift, høyst tre regelspørsmål per side', () => {
  let med = 0;
  for (const sti of innholdssider) {
    const html = readFileSync(`${sti}index.html`, 'utf8');
    const antall = (html.match(/<h2 data-sporsmal>/g) ?? []).length;
    assert.ok(antall <= 3, `${sti}: ${antall}`);
    if (/<h[12][^>]*>[^<]*\?<\/h[12]>/.test(html)) med += 1;
  }
  assert.ok(med / innholdssider.length >= 0.9, `${med} av ${innholdssider.length} sider har spørsmål i H1 eller H2`);
});
