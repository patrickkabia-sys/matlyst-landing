// Personvernet beskriver den anonyme tellingen i oppstarten (onboarding-puls i appen). Fra 2.0 med OTA 11.12.2026
// sendes den bare etter ja til statistikk; eldre versjoner sender den uansett svar, og det må stå (PR #969 i appen).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const rot = fileURLToPath(new URL('..', import.meta.url));
const SIDER = {
  nb: { fil: 'personvern.html', puls: 'Anonym telling i oppstarten', uten: 'sender den uten dette samtykket', etterJa: 'Fra versjon 2.0 gjelder samtykket også den anonyme tellingen', usant: ['Vi samler ingenting før du har sagt ja', 'Ingen bruksstatistikk sendes før', 'av til du sier ja,'] },
  sv: { fil: 'sv/integritet/index.html', puls: 'Anonyma siffror från introduktionen', uten: 'skickar dem utan detta samtycke', etterJa: 'Från version 2.0 gäller samtycket även de anonyma siffrorna', usant: ['Ingen statistik skickas innan du har sagt ja'] },
  da: { fil: 'da/privatliv/index.html', puls: 'Anonym optælling i opsætningen', uten: 'sender den uden dette samtykke', etterJa: 'Fra version 2.0 gælder samtykket også den anonyme optælling', usant: ['Der sendes ingen statistik, før du har sagt ja'] },
  en: { fil: 'en/privacy/index.html', puls: 'Anonymous setup count', uten: 'send it without this consent', etterJa: 'From version 2.0, this consent also covers the anonymous setup count', usant: ['No usage statistics are sent before you agree'] },
};

for (const [sprak, s] of Object.entries(SIDER)) {
  test(`${sprak}: personvernet beskriver tellingen i oppstarten bak samtykket fra 2.0, med unntaket for eldre versjoner`, () => {
    const html = readFileSync(rot + s.fil, 'utf8');
    assert.ok(html.includes(s.puls), `mangler avsnittet «${s.puls}»`);
    assert.ok(html.includes(s.etterJa), 'rettslig grunnlag sier ikke at tellingen fra 2.0 krever samtykke');
    assert.ok(html.includes(s.uten), 'rettslig grunnlag nevner ikke at eldre versjoner sender uten samtykke');
    for (const u of s.usant) assert.ok(!html.includes(u), `usant løfte står igjen: ${u}`);
  });
}
