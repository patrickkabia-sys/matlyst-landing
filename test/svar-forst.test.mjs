// Svaret først (scripts/familier/svar-forst.mjs): hver oppføring har en side, og ingressen og beskrivelsen åpner med svaret.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SVAR } from '../scripts/familier/svar-forst.mjs';

const les = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&nbsp;|\u00a0/g, ' ');

test('svaret står først i ingressen og i meta description, og og:description er lik', () => {
  for (const [sti, [, svar]] of Object.entries(SVAR)) {
    if (!svar) continue;
    const html = readFileSync(`${sti}index.html`, 'utf8');
    const lead = les(html.match(/<\/h1>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, ''));
    const desc = les(html.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.ok(lead.trim().startsWith(svar), `${sti}: ${lead}`);
    assert.ok(desc.startsWith(svar), `${sti}: ${desc}`);
    assert.equal(les(html.match(/<meta property="og:description" content="([^"]*)"/)[1]), desc, sti);
  }
});
