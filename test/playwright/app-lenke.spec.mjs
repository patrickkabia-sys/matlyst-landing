import { test, expect } from '@playwright/test'

// /app er reklamelenken: iPhone/iPad til App Store, Android til Play, resten
// får begge knappene. Butikkene stoppes i nettverket, så testen måler hvor
// siden PRØVER å sende brukeren, uten å laste Apple eller Google.
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'

async function målForUa(browser, ua, sti) {
  const ctx = await browser.newContext({ userAgent: ua })
  const side = await ctx.newPage()
  let mål = null
  await side.route(/apps\.apple\.com|play\.google\.com/, (rute) => {
    mål = rute.request().url()
    return rute.fulfill({ status: 200, body: 'butikk' })
  })
  await side.goto(sti)
  await expect.poll(() => mål).not.toBeNull()
  await ctx.close()
  return mål
}

test('iPhone går rett til App Store uten landkode, med kilde', async ({ browser }) => {
  const mål = await målForUa(browser, IPHONE, '/app/?k=ig-en')
  expect(mål).toBe('https://apps.apple.com/app/matlyst/id6762563515?pt=2154151&ct=ig-en&mt=8')
})

test('Android går rett til Play med kilden i install-referreren', async ({ browser }) => {
  const mål = await målForUa(browser, ANDROID, '/app/?k=ig-en')
  expect(mål.startsWith('https://play.google.com/store/apps/details?id=app.matlyst&referrer=')).toBe(true)
  expect(decodeURIComponent(new URL(mål).searchParams.get('referrer'))).toBe('utm_source=ig-en&utm_medium=app-lenke')
})

test('ugyldig kilde faller tilbake til app-lenke', async ({ browser }) => {
  const mål = await målForUa(browser, IPHONE, '/app/?k=%22%3E%3Cscript%3E')
  expect(mål).toBe('https://apps.apple.com/app/matlyst/id6762563515?pt=2154151&ct=app-lenke&mt=8')
})

test('PC blir stående og viser begge butikkene', async ({ page }) => {
  await page.goto('/app/?k=ig-en')
  await expect(page.locator('#btn-ios')).toHaveAttribute('href', 'https://apps.apple.com/app/matlyst/id6762563515?pt=2154151&ct=ig-en&mt=8')
  await expect(page.locator('#btn-android')).toHaveAttribute('href', /^https:\/\/play\.google\.com\/store\/apps\/details\?id=app\.matlyst&referrer=utm_source%3Dig-en/)
  expect(new URL(page.url()).pathname).toBe('/app/')
})

test('?s= fra knappene på nettsiden: Apple får pt, ct og mt, Play får utm_source=nettside og utm_content', async ({ browser }) => {
  const ios = await målForUa(browser, IPHONE, '/app/?s=nb-erstatning-blokk')
  expect(ios).toBe('https://apps.apple.com/app/matlyst/id6762563515?pt=2154151&ct=nb-erstatning-blokk&mt=8')
  const android = await målForUa(browser, ANDROID, '/app/?s=nb-erstatning-blokk')
  expect(decodeURIComponent(new URL(android).searchParams.get('referrer'))).toBe('utm_source=nettside&utm_content=nb-erstatning-blokk')
})

test('QR-koden går til /app?s=qr', async ({ page }) => {
  await page.goto('/app/?s=qr')
  await expect(page.locator('#btn-ios')).toHaveAttribute('href', 'https://apps.apple.com/app/matlyst/id6762563515?pt=2154151&ct=qr&mt=8')
})

// QR-kodene på plakatene telles med sendBeacon før hoppet. Tellingen stoppes i nettverket her.
async function tellinger(browser, ua, sti, svar = 200) {
  const ctx = await browser.newContext({ userAgent: ua })
  const side = await ctx.newPage()
  const talt = []
  let mål = null
  await ctx.route(/functions\/v1\/lenke-telling/, (rute) => {
    talt.push({ metode: rute.request().method(), kropp: rute.request().postData() })
    return svar ? rute.fulfill({ status: svar, body: '{}' }) : rute.abort()
  })
  await side.route(/apps\.apple\.com|play\.google\.com/, (rute) => { mål = rute.request().url(); return rute.fulfill({ status: 200, body: 'butikk' }) })
  await side.goto(sti)
  await expect.poll(() => mål).not.toBeNull()
  await side.waitForTimeout(300)
  await ctx.close()
  return { talt, mål }
}

test('plakatkoden telles én gang, bare med koden, og brukeren sendes videre som før', async ({ browser }) => {
  for (const ua of [IPHONE, ANDROID]) {
    const { talt, mål } = await tellinger(browser, ua, '/app/?k=eckers-fro-1')
    expect(talt).toEqual([{ metode: 'POST', kropp: 'eckers-fro-1' }])
    expect(mål).toContain('eckers-fro-1')
  }
})

test('andre kilder telles ikke', async ({ browser }) => {
  for (const sti of ['/app/?k=ig-en', '/app/?k=eckers-app', '/app/?k=eckers-fro-3']) {
    expect((await tellinger(browser, IPHONE, sti)).talt).toEqual([])
  }
})

test('svikter tellingen, kommer brukeren likevel til butikken', async ({ browser }) => {
  for (const svar of [503, 0]) {
    expect((await tellinger(browser, IPHONE, '/app/?k=eckers-fro-1', svar)).mål).toContain('ppid=')
  }
})
