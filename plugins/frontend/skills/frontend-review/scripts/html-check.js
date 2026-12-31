#!/usr/bin/env node
// Checks the HTML a server sends, before any JavaScript runs: accessibility, performance and SEO basics.
// Usage: html-check.js <url> [--private]   (--private: the page must not be indexed). Exits with 1 on errors.
// Not a browser: contrast, focus and keyboard are not covered.

const args = process.argv.slice(2)
const isPrivate = args.includes('--private')
const url = args.find((a) => !a.startsWith('--'))
if (!url || !/^https?:\/\//.test(url)) {
  console.error('Foydalanish: html-check.js <http(s)://manzil> [--private]')
  process.exit(2)
}

const errors = []
const warnings = []
const error = (text) => errors.push(text)
const warn = (text) => warnings.push(text)

const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/gi, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' })[e.toLowerCase()] || "'")
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const short = (s) => (s.length > 90 ? `${s.slice(0, 90)}…` : s)

function attrs(source) {
  const out = {}
  for (const [, name, a, b, c] of source.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    out[name.toLowerCase()] ??= decode(a ?? b ?? c ?? '')
  }
  return out
}
const ATTR = `((?:[^>"']|"[^"]*"|'[^']*')*)`
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}(?=[\\s/>])${ATTR}>`, 'gi'))].map((m) => ({ ...attrs(m[1]), raw: m[0] }))
const blocks = (html, name) => [...html.matchAll(new RegExp(`<${name}(?=[\\s>])${ATTR}>([\\s\\S]*?)</${name}>`, 'gi'))].map((m) => ({ ...attrs(m[1]), raw: m[0], inner: m[2] }))
const named = (el) => el['aria-label']?.trim() || el['aria-labelledby'] || el.title?.trim()

function checkAccessibility(html, body) {
  if (!tags(html, 'html')[0]?.lang) error('<html> da lang yo\'q')
  const viewport = tags(html, 'meta').find((m) => m.name === 'viewport')?.content || ''
  if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?\s*(,|$)/.test(viewport)) error('viewport zoom\'ni taqiqlaydi')
  if (!tags(body, 'main').length && !/role="main"/.test(body)) warn('<main> yo\'q')

  const headings = [...body.matchAll(/<h([1-6])(?=[\s>])[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: +m[1], name: text(m[2]) }))
  const h1 = headings.filter((h) => h.level === 1)
  if (h1.length !== 1) (h1.length ? warn : error)(`h1 soni: ${h1.length}, bitta bo'lsin`)
  headings.forEach((h, i) => {
    if (i && h.level > headings[i - 1].level + 1) warn(`Sarlavha h${headings[i - 1].level} dan h${h.level} ga sakragan: "${short(h.name)}"`)
  })

  for (const img of tags(body, 'img')) {
    if (img.alt === undefined && img.role !== 'presentation' && img['aria-hidden'] !== 'true') error(`Rasmda alt yo'q: ${short(img.src || img.raw)}`)
  }
  for (const name of ['button', 'a']) {
    for (const el of blocks(body, name)) {
      const inner = text(el.inner) || tags(el.inner, 'img').some((i) => i.alt?.trim()) || /aria-label="[^"]+"/.test(el.inner)
      if (!named(el) && !inner && el['aria-hidden'] !== 'true') error(`<${name}> nomsiz: ${short(el.raw)}`)
    }
  }
  const labels = new Set(tags(body, 'label').map((l) => l.for).filter(Boolean))
  const wrapped = blocks(body, 'label').map((l) => l.inner).join('\n')
  for (const field of ['input', 'select', 'textarea'].flatMap((n) => tags(body, n))) {
    if (/^(hidden|submit|button|reset|image)$/.test(field.type || '') || field['aria-hidden'] === 'true') continue
    if (!named(field) && !labels.has(field.id) && !wrapped.includes(field.raw)) error(`Maydonda label yo'q: ${short(field.raw)}`)
  }
  for (const frame of tags(body, 'iframe')) if (!frame.title) error(`iframe da title yo'q: ${short(frame.src || '')}`)
  if (/\stabindex="[1-9]/i.test(body)) error('tabindex 0 dan katta')
  if (/<(div|span)[^>]*\sonclick=/i.test(body)) error('onclick li div yoki span, <button> ishlating')
}

function checkPerformance(html, head, body) {
  const kb = Math.round(Buffer.byteLength(html) / 1024)
  if (kb > 500) warn(`HTML hajmi katta: ${kb} KB`)
  const blocking = tags(head, 'script').filter((s) => s.src && s.async === undefined && s.defer === undefined && s.nomodule === undefined && s.type !== 'module')
  if (blocking.length) warn(`<head> da render'ni to'xtatadigan skriptlar: ${blocking.length} ta`)
  const images = tags(body, 'img')
  for (const img of images) {
    if (!(img.width && img.height) && !/position:\s*absolute|aspect-ratio/.test(img.style || '')) warn(`Rasm o'lchami yo'q, sahifa siljishi mumkin: ${short(img.src || img.raw)}`)
  }
  if (images[0]?.loading === 'lazy') warn(`Birinchi rasm lazy, LCP bo'lsa sekinlashadi: ${short(images[0].src || '')}`)
}

function checkJsonLd(html) {
  const types = []
  for (const script of blocks(html, 'script').filter((s) => s.type === 'application/ld+json')) {
    let data
    try { data = JSON.parse(script.inner) } catch (e) { error(`JSON-LD o'qilmadi: ${e.message}`); continue }
    for (const item of [data].flat().flatMap((d) => d['@graph'] || d)) {
      types.push([item['@type']].flat().join('+') || '?')
      if (!item['@type']) error('JSON-LD da @type yo\'q')
      if (item['@type'] !== 'BreadcrumbList') continue
      const list = [item.itemListElement || []].flat()
      const bad = list.some((el, i) => el.position !== i + 1 || !(el.name || el.item?.name) || (i < list.length - 1 && !/^https?:/.test(el.item?.['@id'] || el.item || '')))
      if (!list.length || bad) error('BreadcrumbList: har bandda position (1, 2, …), name va to\'liq item manzili bo\'lsin')
    }
  }
  return types
}

async function checkSeo(html, body, metas, meta, page) {
  const description = meta('description')
  if (!description) error('meta description yo\'q')
  else if (description.length < 50 || description.length > 170) warn(`description ${description.length} belgi (odatda 120–160)`)

  const canonical = tags(html, 'link').filter((l) => l.rel === 'canonical').map((l) => l.href)
  if (canonical.length !== 1) error(`canonical soni: ${canonical.length}`)
  else if (!/^https?:\/\//.test(canonical[0])) error(`canonical to'liq manzil emas: ${canonical[0]}`)
  else if (new URL(canonical[0]).pathname.replace(/\/$/, '') !== new URL(page.url).pathname.replace(/\/$/, '')) warn(`canonical boshqa sahifaga qaragan: ${canonical[0]}`)

  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!meta(p)) error(`${p} yo'q`)
  if (meta('og:image') && !/^https?:\/\//.test(meta('og:image'))) error('og:image to\'liq manzil emas')
  for (const value of [canonical[0], meta('og:image'), meta('og:url')]) {
    if (/\/\/localhost|\/\/127\./.test(value || '')) { warn('Meta teglarda localhost bor: production\'da haqiqiy domen chiqishini tekshiring'); break }
  }
  if (!meta('twitter:card')) warn('twitter:card yo\'q')

  const words = text(body).split(' ').filter(Boolean).length
  if (words < 10) error(`Server HTML'ida matn yo'q (${words} so'z): kontent faqat brauzerda chiqyapti`)
  else if (words < 100) warn(`Server HTML'ida matn kam (${words} so'z): sahifa qisqami yoki bir qismi faqat brauzerda chiqadimi, tekshiring`)
  const dead = tags(body, 'a').filter((a) => !a.href || /^(#|javascript:)/.test(a.href) && a.href.length < 2).length
  if (dead) warn(`Manzilsiz havolalar: ${dead} ta`)

  const get = (path) => fetch(new URL(path, page.url)).then((r) => (r.ok ? r.text() : null)).catch(() => null)
  const [robots, sitemap] = await Promise.all([get('/robots.txt'), get('/sitemap.xml')])
  if (!robots) warn('robots.txt yo\'q')
  else if (/user-agent:\s*\*\s*\n(?:(?!user-agent:).*\n)*?disallow:\s*\/\s*(\n|$)/i.test(robots)) error('robots.txt butun saytni yopgan')
  if (!sitemap && !/^sitemap:/im.test(robots || '')) warn('sitemap topilmadi')
}

async function main() {
  // Next.js streams metadata into <body> for browsers; bots that do not run JavaScript get it in <head>
  const page = await fetch(url, { headers: { 'user-agent': 'facebookexternalhit/1.1' }, signal: AbortSignal.timeout(60000) })
  const html = (await page.text()).replace(/<!--[\s\S]*?-->/g, '')
  if (!page.ok) error(`HTTP ${page.status}`)
  if (page.redirected) warn(`Boshqa manzilga o'tdi, o'sha tekshirildi: ${page.url}`)

  const clean = html.replace(/<(script|style|template|noscript)(?=[\s>])[\s\S]*?<\/\1>/gi, '')
  const head = html.slice(0, Math.max(html.search(/<\/head>/i), 0))
  const body = clean.slice(Math.max(clean.search(/<body[\s>]/i), 0))
  const metas = tags(clean, 'meta')
  const meta = (name) => metas.find((m) => (m.name || m.property) === name)?.content?.trim()

  checkAccessibility(clean, body)
  checkPerformance(html, head, body)

  const title = text(blocks(clean.replace(/<svg[\s\S]*?<\/svg>/gi, ''), 'title')[0]?.inner || '')
  if (!title) error('<title> yo\'q')
  else if (!isPrivate && (title.length < 15 || title.length > 65)) warn(`title ${title.length} belgi (odatda 50–60)`)

  const noindex = /(^|[\s,:])(noindex|none)(?=[\s,]|$)(?<!max-image-preview:\s?none)/i.test(`${meta('robots') || ''} ${meta('googlebot') || ''} ${page.headers.get('x-robots-tag') || ''}`)
  const types = checkJsonLd(html)
  if (isPrivate && !noindex) error('Yopiq sahifada noindex yo\'q')
  if (!isPrivate && noindex) error('Ochiq sahifa noindex bilan yopilgan')
  if (!isPrivate) {
    await checkSeo(html, body, metas, meta, page)
    if (!types.length) warn('JSON-LD yo\'q')
  }

  console.log(`${page.url}\n  title: ${title || '—'}\n  description: ${meta('description') || '—'}\n  og:image: ${meta('og:image') || '—'}\n  JSON-LD: ${types.join(', ') || '—'}\n`)
  if (errors.length) console.log(`XATO (${errors.length}):\n${[...new Set(errors)].map((e) => `  ✗ ${e}`).join('\n')}\n`)
  if (warnings.length) console.log(`OGOHLANTIRISH (${warnings.length}):\n${[...new Set(warnings)].map((w) => `  ! ${w}`).join('\n')}\n`)
  if (!errors.length && !warnings.length) console.log('Muammo topilmadi')
  process.exitCode = errors.length ? 1 : 0
}

main().catch((e) => {
  console.error(`Sahifa olinmadi: ${e.cause?.code || e.message}`)
  process.exit(2)
})
