import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Toppsøket først i tittelen, og full tittel (med « | Matlyst») under ca. 60 tegn. GSC 01.11 til 12.12.
const sider = [
  ['en/import-recipes-from-instagram/', /^Save recipes from Instagram/u],
  ['en/import-recipes-from-tiktok/', /^Save recipes from TikTok/u],
  ['en/best-grocery-list-app/', /^Grocery list app/u],
];
for (const [sti, monster] of sider) {
  test(`tittel: ${sti}`, () => {
    const html = readFileSync(new URL(`../${sti}index.html`, import.meta.url), 'utf8');
    const t = html.match(/<title>([^<]*)<\/title>/u)[1];
    assert.match(t, monster);
    assert.ok(t.length <= 62, `${t.length} tegn: ${t}`);
    const faq = (html.match(/"@type":\s*"Question"/gu) || []).length;
    assert.ok(faq >= 4 && faq <= 6, `FAQ: ${faq}`);
  });
}
