// Smaksrådsmerket på samlesidene sier hvilke år bransjesidene er fra: årene i tabellradene for hele kjøttstykker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { medRadAar } from '../scripts/familier/myndighet.mjs';

const rad = (...c) => `<tr>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`;

test('medRadAar: en rad der bare én grad mangler teller, mat som ikke er kjøtt gjør det ikke', () => {
  const rik = [
    rad('Svinefilet', 'Ikke oppgitt', '65 °C', 'MatPrat (2025)'),
    rad('Biff', '60 °C', 'MatPrat (2014)'),
    rad('Bagt kartoffel', '50 minutter', 'MatPrat (2011)'),
    rad('Æg', '9 minutter', 'MatPrat (2012)'),
    rad('And', '45 min.', 'MatPrat (2013)'),
    rad('KALKUN', '68 °C', 'MatPrat (2027)'),
  ].join('');
  assert.deepEqual(medRadAar('nb', ['MatPrat'], rik), ['MatPrat (2014 og 2025)']);
  assert.deepEqual(medRadAar('nb', ['MatPrat'], rad('Biff', 'and', 'MatPrat (2014)')), ['MatPrat (2014)']);
});

test('medRadAar: uten år i radene hentes året fra sidens kildeliste', () => {
  const rik = '<li>Landbrug & Fødevarer (voresmad.dk): <a href="x">Stegetider 2018</a> (2018). Læst.</li>';
  assert.deepEqual(medRadAar('da', ['Landbrug & Fødevarer'], rik), ['Landbrug & Fødevarer (2018)']);
});

test('de fire samlesidene har årene i radene for hele kjøttstykker', () => {
  for (const [side, merke] of [
    ['kjernetemperatur', 'stekegradene fra MatPrat (sider fra 2014 til 2025) smaksråd'],
    ['da/kernetemperatur', 'stegegraderne fra Madens Verden (2025 og 2026), Landbrug &amp; Fødevarer (2018) og Danish Crown (2026) smagsråd'],
    ['da/stegetid', 'stegegraderne fra Madens Verden (2026) og Landbrug &amp; Fødevarer (2018) smagsråd'],
    ['sv/innertemperatur', 'Svenskt Kötts stekgrader för nöt och lamm (2023 och 2024) är smakråd'],
  ]) {
    const lead = /<p class="lead">(.*?)<\/p>/u.exec(readFileSync(`${side}/index.html`, 'utf8'))[1].replaceAll(' & ', ' &amp; ');
    assert.ok(lead.includes(merke), `${side}: ${lead}`);
  }
});
