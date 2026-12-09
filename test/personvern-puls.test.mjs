// Personvernet beskriver den anonyme tellingen i oppstarten (onboarding-puls i appen), som sendes uansett
// svar på statistikkspørsmålet. Løftet «ingenting før du har sagt ja» var usant så lenge pulsen finnes (09.12.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const rot = fileURLToPath(new URL('..', import.meta.url));
const SIDER = {
  nb: { fil: 'personvern.html', puls: 'Anonym telling i oppstarten', uten: 'sendes uten dette samtykket', usant: ['Vi samler ingenting før du har sagt ja', 'Ingen bruksstatistikk sendes før', 'av til du sier ja,'] },
  sv: { fil: 'sv/integritet/index.html', puls: 'Anonyma siffror från introduktionen', uten: 'skickas utan detta samtycke', usant: ['Ingen statistik skickas innan du har sagt ja'] },
  da: { fil: 'da/privatliv/index.html', puls: 'Anonym optælling i opsætningen', uten: 'sendes uden dette samtykke', usant: ['Der sendes ingen statistik, før du har sagt ja'] },
  en: { fil: 'en/privacy/index.html', puls: 'Anonymous setup count', uten: 'is sent without this consent', usant: ['No usage statistics are sent before you agree'] },
};

for (const [sprak, s] of Object.entries(SIDER)) {
  test(`${sprak}: personvernet beskriver tellingen i oppstarten og lover ikke at ingenting sendes før et ja`, () => {
    const html = readFileSync(rot + s.fil, 'utf8');
    assert.ok(html.includes(s.puls), `mangler avsnittet «${s.puls}»`);
    assert.ok(html.includes(s.uten), 'rettslig grunnlag sier ikke at tellingen sendes uten samtykke');
    for (const u of s.usant) assert.ok(!html.includes(u), `usant løfte står igjen: ${u}`);
  });
}
