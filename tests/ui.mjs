// Renderer checks for the Living Room shell plugin.
// Install the theme in a throwaway Hermes home, set HERMES_TEST_HOME, then run: node tests/ui.mjs
import { chromium, link, testHome } from './helper.mjs'
import fs from 'node:fs'

const theme = 'bob-living-room'
const label = 'Living Room'
const markers = ['.bob-title', '.bob-sign', '.bob-guide', '.bob-objects', '.bob-desk']
const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')) }

const built = fs.readFileSync(new URL('../desktop/plugin.js', import.meta.url), 'utf8')
check('built file has no unreplaced asset tokens', !/ASSET\(|\/\*css\*\//.test(built))
check('built file registers the theme', built.includes("'" + theme + "'") && built.includes('THEMES_AREA'))
check('manifest is standalone', /kind:\s*standalone/.test(fs.readFileSync(new URL('../plugin.yaml', import.meta.url), 'utf8')))
for (const bad of ['winamp', 'myspace.com', 'microsoft']) check('no trademark text: ' + bad, !built.toLowerCase().includes(bad))

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' })
const errors = []
page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
await page.goto(link()); await page.waitForTimeout(5000)
const u = new URL(page.url()); u.searchParams.set('shell', 'redesign')
await page.goto(u.href); await page.waitForTimeout(6000)
async function pick(text) {
  await page.keyboard.press('Control+k'); await page.waitForTimeout(1000)
  await page.keyboard.type(text); await page.waitForTimeout(1500)
  await page.keyboard.press('Enter'); await page.waitForTimeout(1500)
  await page.keyboard.press('Escape'); await page.waitForTimeout(2500)
}
await pick(label)
check('theme selected in redesign shell', await page.evaluate(t => document.documentElement.dataset.hermesTheme === t && document.documentElement.dataset.shell === 'portal', theme))
const counts = () => page.evaluate(ms => ms.map(s => document.querySelectorAll(s).length), markers)
let c = await counts()
check('decorations mounted once', c.every(n => n === 1), JSON.stringify(c))
await page.reload(); await page.waitForTimeout(3000)
let u2 = new URL(page.url()); if (u2.searchParams.get('shell') !== 'redesign') { u2.searchParams.set('shell', 'redesign'); await page.goto(u2.href) }
await page.waitForTimeout(7000)
if (await page.evaluate(t => document.documentElement.dataset.hermesTheme !== t, theme)) await pick(label)
c = await counts()
check('reload does not duplicate decorations', c.every(n => n <= 1), JSON.stringify(c))
// Hermes controls still work: open Settings from the left rail, then go back to chats.
await page.locator('[data-slot=global-nav-settings]').click(); await page.waitForTimeout(3000)
check('Settings opens', await page.evaluate(() => !!document.querySelector('[data-slot=settings-content], [data-slot=settings-home]')))
await page.locator('.portal-global-nav [data-nav-spot=chat]').click(); await page.waitForTimeout(2500)
check('Chats reachable from the rail', await page.evaluate(() => !!document.querySelector('[data-chat-surface]')))
const composer = page.locator('[data-slot=composer-rich-input]').first()
await composer.click(); await page.keyboard.type('draft stays'); await page.waitForTimeout(500)
check('composer accepts typing', (await composer.innerText()).includes('draft stays'))
await page.keyboard.press('Control+a'); await page.keyboard.press('Backspace')

await pick(label)
// Gap checks
await page.getByText('Weekly release notes').first().click(); await page.waitForTimeout(4000)
const geo = await page.evaluate(() => {
  const R = e => { const r = e.getBoundingClientRect(); return { x:r.x, y:r.y, r:r.right, b:r.bottom, w:r.width, h:r.height } }
  const vp = document.querySelector('[data-chat-surface]:not([data-chat-landing=true]) [data-slot=aui_thread-viewport]')
  const tail = document.querySelector('.bob-tail')
  const dog = document.querySelector('.bob-dog')
  const desk = document.querySelector('.bob-desk')
  const clock = document.querySelector('.bob-object-clock')
  const mail = document.querySelector('.bob-object-mail')
  const titles = [...document.querySelectorAll('[data-tree-group=grp-sessions] .portal-session-title')].map(e => ({ text: e.textContent.trim(), clipped: e.scrollWidth > e.clientWidth + 1, h: e.getBoundingClientRect().height }))
  const toast = document.querySelector('.hermes-toast-region')
  const hit = (el) => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); return t === el || el.contains(t) }
  return {
    tail: tail && !tail.hidden && getComputedStyle(tail).display !== 'none',
    tailBox: tail ? R(tail) : null,
    vp: vp ? R(vp) : null,
    dog: dog ? R(dog) : null,
    dogHit: dog ? hit(dog) : false,
    deskOpacity: desk ? getComputedStyle(desk, '::before').opacity : null,
    props: [...document.querySelectorAll('.bob-desk button')].map(e => getComputedStyle(e).display),
    clockOpacity: clock ? getComputedStyle(clock).opacity : null,
    mailOpacity: mail ? getComputedStyle(mail).opacity : null,
    mailBg: mail ? getComputedStyle(mail).backgroundImage.slice(0, 30) : null,
    titles,
    toast: toast ? R(toast) : null,
  }
})
check('speech-balloon tail is drawn', geo.tail, JSON.stringify(geo.tailBox))
check('helper dog is fully visible in an open chat', geo.dogHit && geo.vp && geo.dog.x >= geo.vp.r - 2, JSON.stringify({ dog: geo.dog, vpRight: geo.vp && geo.vp.r, hit: geo.dogHit }))
check('desk is shown', geo.deskOpacity === '1', String(geo.deskOpacity))
check('desk props are shown', geo.props.length === 3 && geo.props.every(d => d !== 'none'), JSON.stringify(geo.props))
check('clock and mailbox are visible', geo.clockOpacity === '1' && geo.mailOpacity === '1', geo.clockOpacity + '/' + geo.mailOpacity)
check('recent chat titles are not cut off', geo.titles.length > 0 && geo.titles.every(t => !t.clipped), JSON.stringify(geo.titles))
if (geo.toast && geo.dog) check('notices do not cover the helper dog', geo.toast.r <= geo.dog.x + 4 || geo.toast.b <= geo.dog.y + 4, JSON.stringify({ toast: geo.toast, dog: geo.dog }))
else check('notices do not cover the helper dog', true, 'no toast')

await page.locator('.bob-object-clock').click(); await page.waitForTimeout(2500)
check('clock opens Routines', await page.evaluate(() => /routine/i.test(document.querySelector('[data-overlay-surface]')?.innerText || '') || !!document.querySelector('[data-slot=cron], [data-page=cron]')), await page.evaluate(() => (document.querySelector('[data-overlay-surface]')?.innerText || '').slice(0, 80)))
await page.locator('.portal-global-nav [data-nav-spot=chat]').click(); await page.waitForTimeout(1500)
await page.locator('.bob-object-mail').click(); await page.waitForTimeout(2500)
check('mailbox opens Inbox', await page.evaluate(() => document.querySelector('.portal-global-nav [data-nav-spot=inbox]')?.getAttribute('aria-current') === 'page' || /This Inbox shows/.test(document.body.innerText)), await page.evaluate(() => document.querySelector('.portal-global-nav [aria-current=page]')?.getAttribute('aria-label') || ''))
await page.locator('.portal-global-nav [data-nav-spot=chat]').click(); await page.waitForTimeout(1500)

await page.getByRole('button', { name: 'Decorate room' }).click(); await page.waitForTimeout(800)
check('decorate panel opens', await page.evaluate(() => document.querySelector('.bob-dialog')?.open && /Configure buttons/.test(document.querySelector('.bob-dialog')?.innerText || '')))
await page.locator('.bob-dialog select').first().selectOption('waving')
await page.locator('.bob-dialog button', { hasText: 'OK' }).click(); await page.waitForTimeout(800)
check('assistant choice is saved', await page.evaluate(() => document.documentElement.dataset.bobGuide === 'waving'))
await page.reload(); await page.waitForTimeout(3000)
let u3 = new URL(page.url()); if (u3.searchParams.get('shell') !== 'redesign') { u3.searchParams.set('shell', 'redesign'); await page.goto(u3.href) }
await page.waitForTimeout(7000)
if (await page.evaluate(t => document.documentElement.dataset.hermesTheme !== t, theme)) await pick(label)
check('assistant choice survives reload', await page.evaluate(() => document.documentElement.dataset.bobGuide === 'waving'), await page.evaluate(() => document.documentElement.dataset.bobGuide))

const dead = await page.evaluate(() => {
  const bad = []
  for (const e of document.querySelectorAll('body *')) {
    const cls = String(e.className || '')
    if (!cls.split(/\s+/).some(c => c.startsWith('bob-'))) continue
    const c = getComputedStyle(e)
    if (c.display === 'none' || c.visibility === 'hidden' || e.getBoundingClientRect().width === 0) continue
    const looks = e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || c.cursor === 'pointer'
    if (!looks) continue
    if (e.closest('[data-theme-btn]') || e.dataset.themeBtn) continue
    if (e.classList.contains('bob-balloon-btn') || e.classList.contains('bob-dialog-close') || e.classList.contains('bob-btn') || e.classList.contains('bob-room-choice')) continue
    bad.push(cls.slice(0, 60))
  }
  return bad
})
check('every clickable-looking decoration has an action', dead.length === 0, dead.join(', '))

// Switching to a built-in theme removes every decoration.
await pick('Nous')
const after = await counts()
check('switching away removes decorations', after.every(n => n === 0) && await page.evaluate(t => document.documentElement.dataset.hermesTheme !== t, theme), JSON.stringify(after))
check('no page errors', errors.length === 0, errors.join(' | '))
await browser.close()
const failed = results.filter(r => !r.ok).length
console.log(failed ? failed + ' FAILED' : 'ALL ' + results.length + ' PASSED')
process.exit(failed ? 1 : 0)
