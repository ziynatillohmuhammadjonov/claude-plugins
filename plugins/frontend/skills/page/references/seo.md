# Ochiq sahifa uchun SEO

## Avval ma'lumotni yig'

Hamma matnni sahifaning haqiqiy mazmunidan ol. Narx, reyting, sharh, manzil, telefon, muallif va sanani **o'ylab topma**: soxta structured data qidiruv tizimi jazosiga olib keladi. Yetishmasa, maydonni qo'yma va natijada "kerak" deb yoz. Sayt nomi, domen va standart OG rasm odatda root layout yoki sozlamada bo'ladi.

## Har sahifada

| Narsa | Qoida |
|---|---|
| **Title** | Noyob, sahifa mavzusi boshida, sayt nomi oxirida. Taxminan 50–60 belgi: qat'iy chegara emas, uzuni qirqilishi mumkin |
| **Description** | Noyob, sahifada nima borligi va foydasi. Taxminan 120–160 belgi |
| **H1** | Bitta, title bilan bir mavzuda, lekin so'zma-so'z nusxa bo'lishi shart emas |
| **Canonical** | Sahifaning o'z to'liq manzili. Filtr va `utm` parametrlarisiz |
| **Open Graph** | `title`, `description`, `url`, `type`, `siteName`, `locale`, `image` (1200×630, `alt` bilan) |
| **Twitter** | `card: 'summary_large_image'`, qolgani OG'dan olinadi |
| **JSON-LD** | Sahifada ko'rinadigan ma'lumotga mos turlar (pastda) |
| **URL va havolalar** | Qisqa, tushunarli slug. Ichki havola `<a href>`, matni qayerga olib borishini aytadi |

`keywords` meta tegini qo'shma, Google uni ishlatmaydi. Kalit so'zni matnga sun'iy takrorlama.

## Next.js App Router namunasi

Root layout'da bir marta:

```tsx
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), // muhit sozlamasidan, localhost emas
  title: { default: 'Sayt nomi', template: '%s | Sayt nomi' },
}
```

Sahifada:

```tsx
import { cache } from 'react'

// Metadata va sahifa bitta so'rovni bo'lishadi
const getProduct = cache((slug: string) => fetchProduct(slug))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug)
  if (!product) return {}

  const url = `/products/${product.slug}`
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description: product.summary,
      url,
      type: 'website',
      siteName: 'Sayt nomi',
      locale: 'uz_UZ',
      images: [{ url: product.image, width: 1200, height: 630, alt: product.imageAlt }],
    },
    twitter: { card: 'summary_large_image' },
  }
}
```

- `metadata` faqat server komponentda ishlaydi. Sahifa `"use client"` bo'lsa, interaktiv qismini alohida komponentga chiqar.
- Sahifadagi `openGraph` layout'dagisini to'liq almashtiradi, qo'shib yubormaydi: `siteName` va `images` ni qayta yoz.
- Topilmagan ma'lumotda `notFound()` chaqir: "topilmadi" matni 200 status bilan qaytmasin.
- Yopiq sahifa: `robots: { index: false, follow: false }`, yaxshisi bo'limning layout'ida bir marta.
- Boshqa freymvorkda shu teglarni server HTML'iga chiqar. Faqat brauzerda render bo'ladigan SPA'da ko'p botlar ularni ko'rmaydi: prerender taklif qil.

## JSON-LD

Google JSON-LD'ni tavsiya qiladi, HTML ichidagi microdata kerak emas.

| Sahifa | Turlar |
|---|---|
| Bosh sahifa | `Organization` yoki mos `LocalBusiness` turi, `WebSite` |
| Ichki sahifa | `BreadcrumbList` |
| Mahsulot | `Product` va `Offer` (haqiqiy narx, valyuta, mavjudlik), `BreadcrumbList` |
| Maqola | `BlogPosting` yoki `Article` (muallif, sana, rasm), `BreadcrumbList` |
| Xizmat | `Service`, `BreadcrumbList` |

`FAQPage` va `HowTo` Google'da endi alohida natija bermaydi (FAQ 2026-yil maydan), faqat shuning uchun qo'shma. Boshqa turni qo'shishdan oldin Google'ning hozirgi ro'yxatidan tekshir: developers.google.com/search/docs/appearance/structured-data/search-gallery

```tsx
const breadcrumbs = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Bosh sahifa', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Mahsulotlar', item: `${SITE_URL}/products` },
    { '@type': 'ListItem', position: 3, name: product.name }, // oxirgisi: joriy sahifa
  ],
}

// "<" almashtirilmasa, bazadagi matn orqali skript kiritish mumkin
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c') }}
/>
```

Breadcrumb sahifada ham ko'rinsin: `<nav aria-label="Breadcrumb"><ol>…</ol></nav>`, oxirgi bandda `aria-current="page"`.

## Sayt bo'yicha

- `app/sitemap.ts`: faqat 200 qaytaradigan, `noindex` bo'lmagan canonical manzillar.
- `app/robots.ts`: sitemap manzili bor, CSS va JS yopilmagan. Test muhiti `noindex` bilan yopilgan, bu sozlama production'ga o'tmagan.
- Bir nechta til alohida URL'da bo'lsa, `alternates.languages` (hreflang) o'zaro va `x-default` bilan.
- Sahifaga kamida bitta ichki havola olib boradi.

## Indekslashga to'sqinliklar

`noindex` (meta yoki `X-Robots-Tag`), `robots.txt` da yopilgan yo'l, boshqa sahifaga qaragan canonical, bosh sahifaga tashlaydigan redirect, matnning faqat brauzerda chiqishi, 200 status bilan "topilmadi", `href` siz havola.
