// Titler og beskrivelser for sidene som sto på plass 7 til 16 med mange visninger og nesten ingen klikk (GSC 15.11 til 12.12).
// Låser at toppsøket står først i tittelen, at tittelen med « | Matlyst» er høyst 60 tegn, og at beskrivelsen har svaret.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const SIDER = [
  ['erstatning/gjaer', /^Tørrgjær vs fersk gjær: 1 pakke tilsvarer 1 pose$/, ['tørrgjær', '2,25 ts']],
  ['holdbarhet/egg', /^Egg i kjøleskapet: holder 3 til 4 måneder$/, ['eggeplommer 2 til 3 dager', 'Mattilsynet:']],
  ['holdbarhet/kokte-egg', /^Kokt egg i kjøleskapet: 2 til 3 dager$/, ['hardkokte egg holder 2 til 3 dager', 'Mattilsynet:']],
  ['frysing/egg', /^Kan man fryse egg\? Ja, men ikke i skallet$/, ['eggehviter 8 måneder', 'Mattilsynet:']],
  ['frysing/brod', /^Brød i fryseren: holder 6 til 7 måneder$/, ['6 til 7 måneder', 'Mattilsynet:']],
  ['holdbarhet', /^Holdbarhet: hvor lenge holder maten i kjøleskapet\?$/, ['restemat 2 til 4 dager', 'Mattilsynet']],
  ['mengde-per-person/kalkun', /^Kalkun til 8, 10 og 12 personer: 4 kg, 5 kg, 6 kg$/, ['4 kg til 8 personer', '6 kg til 12']],
  ['sv/airfryer/pommes-frites', /^Pommes frites airfryer: 180 °C i cirka 25 minuter$/, ['180 °C', 'Arla (2026)']],
  ['sv/airfryer/hamburgare', /^Hamburgare i airfryer: 8 minuter på 180 °C$/, ['tid och temperatur', 'Arla (2026)']],
  ['sv/vad-ska-jag-laga', /^Middagsförslag: 22 middagstips för vardagen$/, ['22 middagsförslag', 'familjefavoriter']],
];
const ent = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
const ord = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

for (const [sti, tittelRe, deler] of SIDER) {
  test(`CTR: ${sti}`, () => {
    const html = readFileSync(`${sti}/index.html`, 'utf8');
    const full = ent(html.match(/<title>([^<]*)<\/title>/)[1]);
    const desc = ent(html.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.ok(full.endsWith(' | Matlyst'), full);
    const tittel = full.slice(0, -' | Matlyst'.length);
    assert.match(tittel, tittelRe);
    assert.ok(full.length <= 60, `${full.length} tegn: ${full}`);
    assert.ok(desc.length <= 165, `${desc.length} tegn: ${desc}`);
    for (const d of deler) assert.ok(desc.includes(d), `beskrivelsen mangler «${d}»: ${desc}`);
    if (/^(holdbarhet|frysing)/.test(sti)) assert.ok(desc.indexOf('Mattilsynet') === 0, `Mattilsynet først: ${desc}`);
    assert.ok(!/[–—]/.test(full + desc));
    const lead = html.match(/<\/h1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
    assert.ok(ord(lead) >= 25, `ingressen er for kort: ${ord(lead)} ord`);
  });
}

test('CTR: kalkun har regnestykket for 8, 10 og 12 personer', () => {
  const html = readFileSync('mengde-per-person/kalkun/index.html', 'utf8');
  for (const [n, kg] of [[8, '4 kg'], [10, '5 kg'], [12, '6 kg']]) assert.ok(html.includes(`${n} × 500 g = ${kg}`), `${n} personer`);
});

test('CTR: svensk «vägledande», ikke norsk «veiledande»', () => {
  assert.ok(!readFileSync('sv/airfryer/pommes-frites/index.html', 'utf8').includes('veiledande'));
});
