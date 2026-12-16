#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alternativerFor, kanoniskMaal } from './locale-sider.mjs';
import { norskeImportGuider } from './import-guider-lokale.mjs';
import { kildesider, norskeFunksjonssider } from './undersider-alle-sprak.mjs';
import { norskeAppsider } from './nordiske-appsider.mjs';
import { appCta } from './app-cta.mjs';
import { verktoyNivaa } from './verktoy-samle.mjs';
import { STIL } from './skall-paa.mjs';
import { RIK_DATO, RIKE, medRik, utvid } from './rike-sider-register.mjs';
import { middagssider } from './middagssider.mjs';
import { FORFATTERLINJE, harForfatter } from './forfatter.mjs';
import {
  autoArtikkelMain,
  autoArtikkelSchema,
  autoArtikler,
  bloggArtikler,
  artikkelMain,
  artikkelSchema,
  indeksMain,
  indeksMeta,
  PUBLISERT,
} from './blogg.mjs';

const butikkKnapper = '<div class="store-badges"><a class="btn-store" href="https://apps.apple.com/no/app/matlyst/id6762563515" rel="noopener"><img src="/images/appstore-badge.svg" width="120" height="40" alt="Last ned i App Store"></a><a class="btn-store" href="https://play.google.com/store/apps/details?id=app.matlyst&amp;hl=no&amp;gl=NO" rel="noopener"><img src="/images/googleplay-badge-en.png" width="134" height="40" alt="Last ned fra Google Play"></a></div>';

const base = 'https://matlyst-app.no';
const root = fileURLToPath(new URL('..', import.meta.url));
const esc = (tekst) => String(tekst).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const json = (verdi) => JSON.stringify(verdi).replaceAll('<', '\\u003c');
const regexEsc = (verdi) => String(verdi).replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');

function hode(v) {
  const sti = `/${v.path}`;
  const canonical = `${base}${kanoniskMaal(sti) ?? sti}`;
  const hreflang = alternativerFor(sti).map(([kode, href]) => `<link rel="alternate" hreflang="${kode}" href="${base}${href}">\n`).join('');
  const verktoy = verktoyNivaa('nb', v.path);
  const schemas = v.schemas ?? [{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Forside', item: `${base}/`},
      ...(verktoy ? [{'@type': 'ListItem', position: 2, name: verktoy.navn, item: `${base}${verktoy.adresse}`}] : []),
      {'@type': 'ListItem', position: verktoy ? 3 : 2, name: v.h1, item: canonical},
    ],
  }, {
    '@context': 'https://schema.org', '@type': 'HowTo', name: v.stegTittel,
    step: v.steg.map(([name, text], index) => ({'@type': 'HowToStep', position: index + 1, name, text: text.replace(/<[^>]+>/gu, '')})),
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: v.faq.map(([name, text]) => ({'@type': 'Question', name, acceptedAnswer: {'@type': 'Answer', text}})),
  }];
  return `<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(v.title)} | Matlyst</title>
<meta name="description" content="${esc(v.description)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${canonical}">
${hreflang}<meta name="theme-color" content="#F7F3EC">
<meta property="og:title" content="${esc(v.title)} | Matlyst">
<meta property="og:description" content="${esc(v.description)}">
<meta property="og:image" content="${base}/images/og.jpg">
<meta property="og:image:alt" content="${esc(v.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Matlyst">
<meta property="og:locale" content="nb_NO">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(v.title)} | Matlyst">
<meta name="twitter:description" content="${esc(v.description)}">
<meta name="twitter:image" content="${base}/images/og.jpg">
<meta name="twitter:image:alt" content="${esc(v.description)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/images/favicon-192.png">
${STIL}
<script type="application/ld+json">${json(schemas)}</script>
<script src="/locale.js" defer></script>
</head>`;
}

function ramme(v, main) {
  return `${hode(v)}<body data-locale="nb">
<a class="skip-link" href="#hovedinnhold">Hopp til innholdet</a>
<nav aria-label="Hovednavigasjon"><a href="/" class="brand">Mat<em>lyst</em></a><div class="nav-right"><a class="link" href="/#funksjoner">Funksjoner</a></div></nav>
${main}
<footer><a href="/" class="brand">Mat<em>lyst</em></a><div class="f-l"><a href="/vilkar.html">Vilkår</a><a href="/personvern.html">Personvern</a><a href="#samtykke" data-consent-withdraw>Endre samtykke</a><a href="mailto:hei@matlyst-app.no">Kontakt</a></div><span class="c">© 2026 Matlyst · Oppskrifter, ukemeny og handleliste.</span></footer>
<div class="cookie" id="cookie" hidden><div class="cookie-inner" id="samtykke"><p>Vi bruker nødvendig lagring for at siden skal virke. Sier du ja, bruker vi også analyse (PostHog og Google Analytics) til å forbedre Matlyst. Les mer i <a href="/personvern.html">personvernerklæringen</a>.</p><div class="cookie-actions"><button class="ck-btn ck-accept" id="ck-accept" type="button">Godta</button><button class="ck-btn ck-reject" id="ck-reject" type="button">Bare nødvendige</button></div></div></div><script src="/site.js" defer></script></body></html>`;
}

// `topp` (valgfritt, HTML) står i heroen rett under ingressen og forfatterlinjen, for eksempel kalkulatorkortet. En side med topp bygger `rik` selv og får ingen innholdsfortegnelse-markør.
function side(v) {
  return ramme(v, `<main id="hovedinnhold"><header class="locale-page-hero"><p class="eyebrow">${v.eyebrow}</p><h1 class="disp">${v.h1}</h1><p class="lead">${v.lead}</p>${harForfatter(v.path) ? FORFATTERLINJE : ''}${v.topp ?? ''}</header>
<section class="${v.rik ? (v.topp ? 'prose locale-prose' : 'prose locale-prose has-toc') : 'prose locale-prose'}">${v.rik ? v.rik : `${(v.ideer ?? []).map(([h, liste]) => `<h2>${h}</h2><ul class="ide-liste">${liste.map(([navn, tekst]) => `<li><strong>${navn}.</strong> ${tekst}</li>`).join('')}</ul>`).join('\n')}<h2>${v.stegTittel}</h2>${v.forst ? `<p>${v.forst}</p>` : ''}<ol>${v.steg.map(([tittel, tekst]) => `<li><strong>${tittel}.</strong> ${tekst}</li>`).join('')}</ol>${v.alternativ ? `<p>${v.alternativ}</p>` : ''}${v.grense ? `<p>${v.grense}</p>` : ''}
${v.seksjoner.map(([tittel, innhold]) => `<h2>${tittel}</h2>${innhold}`).join('\n')}`}</section>
${v.bilde ? appCta('nb', v, butikkKnapper) : ''}<section class="faq"><h2>${v.faqTittel}</h2>${v.faq.map(([sporsmal, svar], index) => `<details${index === 0 ? ' open' : ''}><summary>${sporsmal}</summary><p>${svar}</p></details>`).join('')}</section>
<section class="page-cta"><h2 class="disp">${v.cta}</h2>${butikkKnapper}</section></main>`);
}

const produktsider = utvid('nb', [...norskeAppsider, ...middagssider.nb]);
const appsideStier = new Set(produktsider.map((v) => v.path));
const funksjonsguider = norskeFunksjonssider.filter(([path]) => !appsideStier.has(path)).map(([path,title,description,h1,p1,p2,q,a]) => ({
  path, title, description, eyebrow: 'Matlyst', h1, lead: description,
  stegTittel: 'Slik fungerer det', forst: '',
  steg: [['Begynn med samlingen din', p1], ['Bruk resultatet i hverdagen', p2]],
  alternativ: '', grense: '', seksjoner: [], faqTittel: 'Spørsmål og svar', faq: [[q,a]],
  cta: 'Få bedre oversikt med Matlyst',
}));

const kildeguider = kildesider.nb.slice(1).map(([path,title,description,source,sourceUrl]) => ({
  path, title, description, eyebrow: 'Lagre med kilden bevart', h1: title, lead: description,
  stegTittel: 'Slik gjør du det', forst: '',
  steg: [
    ['Åpne oppskriften', `Åpne en oppskrift hos ${source}.`],
    ['Velg Matlyst', 'Åpne delingsmenyen og velg Matlyst, eller lim inn lenken under Legg til oppskrift.'],
    ['Kontroller og lagre', 'Sammenlign ingredienser, mengder og fremgangsmåte med originalen før du lagrer.'],
  ],
  alternativ: '',
  grense: `Matlyst beholder kildelenken når den er tilgjengelig. Matlyst samarbeider ikke med ${source} og gjør ikke krav på tekstene eller bildene deres.`,
  seksjoner: [['Besøk originalkilden', `<p><a href="${sourceUrl}" rel="noopener">Gå til ${source}</a></p>`]],
  faqTittel: 'Spørsmål og svar',
  faq: [[`Kan jeg lagre oppskrifter fra ${source}?`, 'Ja. Del en offentlig oppskriftsside med Matlyst eller lim inn lenken, og kontroller resultatet før du lagrer.']],
  cta: 'Samle oppskriftene der du lager maten',
}));

const alleNorskeGuider = [...norskeImportGuider.map((v) => medRik('nb', v)), ...funksjonsguider, ...kildeguider, ...produktsider.map((v) => ({...v, lastmod: '2026-10-28'}))].map((v) => (RIKE.nb[v.path] ? { ...v, lastmod: RIKE.nb[v.path].publisert ?? RIK_DATO } : v));
const ekstraNorskeSitemapSider = [{ path: 'slett-konto.html', priority: '0.3', changefreq: 'yearly' }];

for (const v of alleNorskeGuider) {
  const fil = `${root}/${v.path}index.html`;
  mkdirSync(dirname(fil), {recursive: true});
  writeFileSync(fil, side(v));
}

// Bloggen: karusellene som artikler (scripts/blogg.mjs).
const nbIndeks = indeksMeta('nb');
const nbBlogg = [
  { path: nbIndeks.path.slice(1), title: nbIndeks.title, description: nbIndeks.description, schemas: nbIndeks.schema, lastmod: PUBLISERT, main: indeksMain('nb') },
  ...bloggArtikler('nb').map((a) => ({ path: a.path.slice(1), title: a.title, description: a.description, schemas: artikkelSchema(a), lastmod: PUBLISERT, main: artikkelMain(a, butikkKnapper) })),
  ...autoArtikler('nb').map((a) => ({ path: a.path.slice(1), title: a.title, description: a.description, schemas: autoArtikkelSchema(a), lastmod: a.auto.publisert, main: autoArtikkelMain(a, butikkKnapper) })),
];
for (const v of nbBlogg) {
  const fil = `${root}/${v.path}index.html`;
  mkdirSync(dirname(fil), {recursive: true});
  writeFileSync(fil, ramme(v, v.main));
}

const sitemapFil = `${root}/sitemap.xml`;
let sitemap = readFileSync(sitemapFil, 'utf8');
for (const v of [...alleNorskeGuider, ...nbBlogg]) {
  const loc = `${base}/${v.path}`;
  if (kanoniskMaal(`/${v.path}`)) {
    // Innlegg med canonical til en temaside står ikke i sidekartet.
    sitemap = sitemap.replace(new RegExp(`  <url>\\s*<loc>${regexEsc(loc)}<\\/loc>[\\s\\S]*?<\\/url>\n?`, 'u'), '');
    continue;
  }
  const blokk = `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${v.lastmod ?? '2026-10-27'}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
  const monster = new RegExp(`  <url>\\s*<loc>${regexEsc(loc)}<\\/loc>[\\s\\S]*?<\\/url>`, 'u');
  sitemap = monster.test(sitemap) ? sitemap.replace(monster, blokk) : sitemap.replace('</urlset>', `${blokk}\n</urlset>`);
}
for (const v of ekstraNorskeSitemapSider) {
  const loc = `${base}/${v.path}`;
  const blokk = `  <url>\n    <loc>${loc}</loc>\n    <lastmod>2026-10-22</lastmod>\n    <changefreq>${v.changefreq}</changefreq>\n    <priority>${v.priority}</priority>\n  </url>`;
  const monster = new RegExp(`  <url>\\s*<loc>${regexEsc(loc)}<\\/loc>[\\s\\S]*?<\\/url>`, 'u');
  sitemap = monster.test(sitemap) ? sitemap.replace(monster, blokk) : sitemap.replace('</urlset>', `${blokk}\n</urlset>`);
}
writeFileSync(sitemapFil, sitemap);
