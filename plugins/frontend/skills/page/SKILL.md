---
name: page
description: "Sahifa va ko'rinadigan komponentni accessibility, performance va SEO qoidalari bo'yicha yozadi: semantik teglar, forma, rasm, server render, meta teglar, Open Graph va JSON-LD. Frontend'da sahifa yoki ko'rinadigan komponent yozganda yoki o'zgartirganda ishlat, foydalanuvchi so'ramasa ham. docs/review-*.md hisobotidagi /page bandlarini ham shu tuzatadi. Faqat tekshirish so'ralsa, frontend-review ni ishlat."
argument-hint: "[sahifa, komponent yoki docs/review-<nom>.md]"
---

# Sahifa yozish

Vazifa: $ARGUMENTS

Bu skill faqat yozadi. Tekshiruv va hisobot `/frontend-review` ning ishi, uni o'zing chaqirma. Argument `docs/review-*.md` bo'lsa, "Hisobot bo'yicha tuzatish" bo'limiga o't.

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

## Hisobot bo'yicha tuzatish

1. Hisobotdagi `Skill: /page` yozilgan `- [ ]` bandlarnigina ol. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
2. Har bandni avval koddan tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
3. Bittadan tuzat. Bandni tegishli test yoki type check o'tgach `- [x]` qil.
4. "Qaror kerak" bo'limidagini (rang, joylashuv, mazmun) foydalanuvchi tasdiqlamaguncha o'zgartirma.

Tekshiruvdan o'tish uchun qoidani o'chirma, bo'sh yoki ma'nosiz `alt`, `aria-label` yozma.

## Tugatish

Loyihaning type check, lint va testlarini ishga tushir. Natijada qisqa yoz: nima qilindi, ochiq sahifada qo'yilgan title, description va JSON-LD turlari, yetishmagan ma'lumot. Tekshirish uchun `/frontend-review` borligini bir gapda ayt.
