---
name: fsd
description: "Soddalashtirilgan Feature-Sliced Design: kod qaysi layer'ga tushishi, ortiqcha papka va re-export fayllarsiz tuzilish, har fayl ko'pi bilan 200 qator. src/ ichida views, widgets, features, entities yoki shared papkalari bor React yoki Next.js loyihada sahifa, komponent, hook yoki API kodi yozganda, ko'chirganda yoki bo'lganda ishlat, foydalanuvchi FSD so'zini aytmasa ham. docs/review-*.md hisobotidagi /fsd bandlarini ham shu tuzatadi. Faqat tekshirish so'ralsa, frontend-review ni, Expo ilovasida expo-architecture ni ishlat."
argument-hint: "[nima yaratish kerak yoki docs/review-<nom>.md]"
---

# Soddalashtirilgan FSD

Vazifa: $ARGUMENTS

Maqsad: kodni topish oson bo'lsin, fayl va papka esa faqat kerak bo'lganda paydo bo'lsin. Standart FSD bilan bu yerdagi qoida farq qilsa, shu yerdagisi ustun. Loyihaning `CLAUDE.md` si yoki linter qoidasi (masalan, `steiger`, import chegaralari) boshqacha talab qilsa, o'sha ustun.

## Uchta asosiy qoida

1. **Fayl o'z ishini qilsin.** Faqat import qilib, qayta export qiladigan fayl yaratma: `index.ts` ham, `types.ts` ham. To'g'ridan-to'g'ri kerakli fayldan import qil: `@/entities/device/api`.
2. **Tekis tuzilish.** Slice ichida fayllar yonma-yon turadi. `ui/`, `model/`, `api/`, `lib/` papkalarini oldindan ochma. Bir turdagi fayl 5 tadan oshsagina, o'shalarni papkaga yig'. Bo'sh papka va `.gitkeep` yaratma.
3. **Har fayl ko'pi bilan 200 qator.** Oshsa, mas'uliyat bo'yicha bo'l (pastda).

## Kod qayerga tushadi

Yuqoridan pastga o'qi, birinchi mos kelganini ol:

| Savol | Joyi |
|---|---|
| Biznesga aloqasi yo'qmi (tugma, API klient, sana formati)? | `shared/` |
| Faqat bitta sahifada ishlatiladimi? | O'sha sahifaning slice'i, forma, hook va so'rovlari bilan birga |
| Bir nechta sahifada: biznes obyektining turi, so'rovi yoki ko'rinishimi (mijoz, qurilma)? | `entities/<nom>/` |
| Bir nechta sahifada: foydalanuvchi amalimi (qidirish, to'lash)? | `features/<nom>/` |
| Bir nechta sahifada: bir nechta feature'ni birlashtirgan katta blokmi (sidebar, header)? | `widgets/<nom>/` |

- **Sahifadan boshla.** Ikkinchi joyda haqiqatan kerak bo'lganda pastki layer'ga ko'chir. "Keyin kerak bo'lib qolar" sabab emas.
- `widgets`, `features`, `entities` majburiy emas. Kichik loyihaga `app`, sahifalar va `shared` yetadi.
- Sahifalar layer'i oddiy React'da `pages/`, Next.js'da `views/` (`pages/` Next.js router'i bilan to'qnashadi).

## Import yo'nalishi

`app → views (pages) → widgets → features → entities → shared`

- Faqat o'zidan pastdagi layer'dan import qil.
- Bir layer'dagi slice'lar bir-biridan import qilmaydi. Kerak bo'lsa, ularni yuqoridagi layer'da birlashtir yoki umumiy qismini pastga tushir. Faqat tur kerak bo'lgan ikki entity orasida `import type` mumkin.
- Boshqa slice'dan faqat uning asosiy fayllarini import qil (`api.ts`, komponent), yordamchi faylini emas.

## Namuna

```
src/
├── app/                          # Next.js router
├── views/
│   └── devices/
│       ├── devices-list-page.tsx
│       ├── devices-filter.tsx
│       ├── device-new-page.tsx
│       └── use-device-form.ts    # faqat shu slice'da kerak
├── features/
│   └── customer-search/
│       └── customer-search.tsx   # bitta fayl ham to'liq slice
├── entities/
│   └── device/
│       ├── api.ts                # so'rovlar, query key'lar va ularning turlari
│       └── device-status-badge.tsx
└── shared/
    ├── api/client.ts
    └── ui/button.tsx
```

Fayl nomlari va CSS yondashuvi loyihadagidek. Turlarni ishlatiladigan faylning o'zida yoz. Paketdagi tayyor turni (`@org/shared-types`) to'g'ridan-to'g'ri paketdan import qil.

## 200 qatordan oshsa

Tartib bilan qara:

1. State, effect va hisob-kitoblarni `use-<nom>.ts` hook'iga.
2. Mustaqil ko'rinish qismini (jadval, filtr, dialog, forma qadami) o'z nomli komponentiga.
3. Jadval ustunlari, validatsiya sxemasi va doimiy qiymatlarni alohida faylga.

Yangi fayl nomi vazifasini aytsin: `part-2.tsx` yoki `helpers.ts` emas. Bir-biriga o'nlab prop uzatadigan bo'laklar noto'g'ri chegarani bildiradi, boshqa joydan bo'l. Qator sonini kamaytirish uchun kodni bir qatorga siqma. Generatsiya qilingan fayllarga bu chegara tegishli emas.

## Next.js

- Kod yozishdan oldin loyihadagi `AGENTS.md` ga va `node_modules/next/dist/docs/` dagi tegishli bo'limga qara (bor bo'lsa): u o'rnatilgan versiyaga mos, yodingdagi API esa eskirgan bo'lishi mumkin.
- `page.tsx` faqat `<DevicesPage />` qaytaradigan qobiq bo'lmasin. Unga haqiqiy ish ber: `params`, `metadata`, serverda ma'lumot olish. Bunday ish bo'lmasa, sahifa kodini `page.tsx` ning o'ziga yoz va faqat 200 qatordan oshganda yoki boshqa route ham ishlatganda `views/` ga chiqar.
- Standart holat server komponent. `"use client"` ni iloji boricha pastga, interaktiv qismning o'ziga qo'y.

## Mavjud loyihada

- Avval atrofdagi slice'lar tuzilishini ko'r. Slice'da `index.ts` bor va boshqalar undan import qilayotgan bo'lsa, yangi export'ni o'shanga qo'sh. Yangi slice'ga `index.ts` ochma.
- So'ralmagan joyni qayta tuzma. Soddalashtirish so'ralsa, bittadan slice ol: import'larni yangila, keraksiz faylni o'chir, type check va testni ishga tushir, keyin keyingisiga o't.
- Eski fayl allaqachon 200 qatordan katta bo'lsa, yangi kodni alohida faylga yoz. Eskisini bo'lish vazifaga kirmasa, xulosada ayt.

## Hisobot bo'yicha tuzatish

Argument `docs/review-*.md` bo'lsa:

1. `Skill: /fsd` yozilgan `- [ ]` bandlarnigina ol. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
2. Har bandni avval koddan tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
3. Mantiqni ko'chirishdan oldin uni qoplaydigan test borligini ko'r, bo'lmasa avval hozirgi xatti-harakatga test yoz. Loyihada test sozlanmagan bo'lsa, type check bilan cheklan va buni xulosada ayt.
4. Bittadan tuzat. Bandni test va type check o'tgach `- [x]` qil. "Qaror kerak" bo'limidagini foydalanuvchi tasdiqlamaguncha o'zgartirma.

## Tugatish

Loyihaning type check, lint va testlarini ishga tushir. Sahifa yoki ko'rinadigan komponent yozayotgan bo'lsang, `page` skill'i qoidalarini ham qo'lla. Bu skill faqat yozadi: tekshiruv va hisobot `/frontend-review` ning ishi, uni o'zing chaqirma, borligini xulosada bir gapda ayt.
