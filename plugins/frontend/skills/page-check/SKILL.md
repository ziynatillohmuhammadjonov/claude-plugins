---
name: page-check
description: "Sahifa yoki komponentni accessibility, performance va SEO bo'yicha tekshirib, topilgan xatolarni tuzatadi, ochiq sahifalarga title, description, Open Graph, canonical va JSON-LD (breadcrumbs va boshqalar) qo'yadi. Frontend'da sahifa yoki ko'rinadigan komponent yozib yoki o'zgartirib bo'lgach, ishni tugatishdan oldin ishlat, foydalanuvchi so'ramasa ham. Accessibility, Lighthouse, Core Web Vitals, meta teglar yoki SEO so'ralganda ham ishlat."
argument-hint: "[sahifa, komponent yoki URL] [--full]"
---

# Sahifa tekshiruvi

Tekshir: $ARGUMENTS

## Rejim

- **Oddiy** (kod yozib bo'lgach, standart): faqat shu vazifada o'zgargan sahifa va komponentlar. 1–4-qadamlar.
- **To'liq** (`--full`, URL berilganda yoki Lighthouse so'ralganda): 5-qadam ham.

Faqat mantiq, test yoki backend o'zgargan bo'lsa, tekshirma.

## 1. Sahifa turini aniqla

| Tur | Misol | SEO |
|---|---|---|
| **Ochiq** | Bosh sahifa, mahsulot, maqola, xizmat | To'liq: [references/seo.md](references/seo.md) ni o'qi va qo'lla |
| **Yopiq** | Dashboard, login, savat, admin | Faqat tushunarli `title` va `noindex` |
| **Maxfiy havola** | Token'li chek, kafolat, taklif | `noindex`, OG teglarda va JSON-LD'da shaxsiy ma'lumot yo'q |
| **Komponent** | Tugma, forma, jadval | SEO yo'q, faqat semantik teglar |

`robots.txt` dagi `Disallow` sahifani yashirmaydi va qidiruv tizimi `noindex` ni o'qiy olmaydi: yopish uchun `noindex`, himoya uchun login kerak.

## 2. Accessibility (WCAG 2.2 AA)

- **Semantika:** bosiladigan narsa `<button>`, o'tadigan narsa `<a href>`, `onClick` li `<div>` emas. `header`, `nav`, `main`, `footer` joyida. Sahifada bitta `h1`, sarlavha darajalari sakramaydi. Ro'yxat `ul/ol`, jadval `th` bilan.
- **Nom:** har rasmda `alt` (bezak bo'lsa `alt=""`), belgili tugmada `aria-label`, har maydonda `<label>`. Placeholder label o'rnini bosmaydi.
- **Forma:** xato matni `aria-describedby` bilan bog'langan, `aria-invalid` qo'yilgan, faqat rang bilan bildirilmagan. `autoComplete` va to'g'ri `type` bor.
- **Klaviatura:** hammasi Tab, Enter va Esc bilan ishlaydi, fokus ko'rinadi. Dialog fokusni ichida ushlaydi va yopilganda qaytaradi. `tabIndex` 0 dan katta emas.
- **Ko'rinish:** matn kontrasti 4.5:1 (yirik matn va boshqaruv chegarasi 3:1), bosish joyi kamida 24×24 px, zoom taqiqlanmagan, `prefers-reduced-motion` hisobga olingan.
- **O'zgarishlar:** yuklanish, xato va muvaffaqiyat xabari `role="status"` yoki `role="alert"` bilan e'lon qilinadi.
- ARIA faqat oddiy HTML yetmaganda. Loyihada tayyor dialog, select yoki menu bo'lsa, o'shani ishlat.

## 3. Performance

- **Server render:** asosiy matn, sarlavha va havolalar server HTML'ida bo'lsin, `useEffect` dan keyin emas. `"use client"` faqat interaktiv qismda.
- **Rasm:** o'lchami berilgan (`width`/`height` yoki o'lchamli konteynerda `fill`), `sizes` bor. Eng katta birinchi ekran rasmi lazy emas (Next.js 16+: `preload`, eskisida `priority`), qolganlari lazy.
- **JavaScript:** og'ir kutubxona (grafik, editor, xarita) kerak bo'lganda yuklanadi. Butun kutubxona o'rniga kerakli funksiya import qilinadi.
- **So'rovlar:** bir-biriga bog'liq bo'lmaganlari parallel. Uzun ro'yxat sahifalanadi yoki virtual.
- **Siljish:** keyin keladigan blokka joy ajratilgan. Shrift `next/font` yoki `font-display: swap` bilan.
- `useMemo`, `useCallback` va `memo` ni faqat o'lchangan muammo uchun qo'sh. React Compiler yoqilgan bo'lsa, kerak emas.

## 4. Server HTML'ini tekshir

Dev server ishlab turgan bo'lsa yoki uni ishga tushirish oson bo'lsa:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/html-check.js" http://localhost:3000/<yo'l>             # ochiq sahifa
node "${CLAUDE_SKILL_DIR}/scripts/html-check.js" http://localhost:3000/<yo'l> --private   # yopiq sahifa yoki maxfiy havola
```

Skript JavaScript'siz HTML'ni ko'radi: semantik teglar, `alt`, label, meta teglar, JSON-LD, `noindex` va server render. Kontrast, fokus va klaviaturani **ko'rmaydi**, ularni koddan va brauzerda tekshir. Login talab qiladigan sahifada login sahifasini tekshirib qo'ymaganingga ishonch hosil qil. O'zing ishga tushirgan serverni oxirida to'xtat.

## 5. To'liq tekshiruv (Lighthouse)

Dev server natijasi performance uchun yaroqsiz, **production build** kerak:

```bash
<paket menejeri> run build && <paket menejeri> run start
npx -y lighthouse <url> --quiet --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=<vaqtinchalik fayl>
```

- Chrome topilmasa, `CHROME_PATH` ni ko'rsat. Umuman bo'lmasa, qadam o'tkazilganini ayt.
- Performance balli har safar o'zgaradi: 3 marta ishga tushirib, o'rtanchasini ol.
- Maqsad: accessibility va SEO 100 (yopiq sahifada `noindex` SEO ballini tushiradi, bu to'g'ri), LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms. INP faqat haqiqiy foydalanuvchilarda o'lchanadi.
- 100 ball ham to'liq accessibility kafolati emas: avtomatik tekshiruv muammolarning bir qismini topadi.

## Tuzatish

- Shu vazifada o'zing yozgan koddagi xatoni darhol tuzat va qayta tekshir. Dizaynni o'zgartiradigan tuzatishni (rang, joylashuv) avval taklif qil.
- Eski kodda topilganini tuzatma, natijada ayt. Foydalanuvchi aynan shu sahifani tekshirishni so'ragan bo'lsa, tuzat.
- Tekshiruvdan o'tish uchun qoidani o'chirma, bo'sh yoki ma'nosiz `alt`, `aria-label` yozma.

## Natija

Qisqa yoz, o'tgan bandlarni sanama:

- **Tuzatildi:** `fayl:qator`, nima va foydalanuvchiga ta'siri.
- **Qaror kerak:** dizayn yoki mazmunga tegadigan taklif.
- **SEO** (ochiq sahifa): qo'yilgan title, description, H1, canonical, OG va JSON-LD turlari, to'liq matni bilan. Yetishmagan ma'lumot alohida.
- **Tekshirilmadi:** qaysi qadam va nega.
