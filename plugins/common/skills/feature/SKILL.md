---
name: feature
description: "Feature uchun texnik reja yaratadi: arxitektura, o'zgaradigan fayllar, bosqichlar va testlar. Foydalanuvchi feature'ni qanday amalga oshirishni rejalashtirishni, texnik reja yoki implementation plan yozishni so'raganda ishlat. Talablar (nima va nima uchun) kerak bo'lsa, prd skill'ini ishlat."
---

# Feature texnik rejasi

Quyidagi feature uchun texnik reja yarat: $ARGUMENTS

Bu skill faqat reja yozadi. Kodni o'zgartirma.

## Ish tartibi

1. **PRD'ni tekshir.** `docs/prd-*.md` ichida shu feature'ga tegishli hujjat bo'lsa, o'qi va talablarni o'shandan ol.
2. **Kodni o'rgan.** Tegishli modullar, o'xshash yechimlar, loyiha qoidalari (`CLAUDE.md`) va test uslubini top.
3. **Noaniqliklarni aniqlashtir.** Javobi rejani o'zgartiradigan savol bo'lsa, fayl yaratishdan oldin so'ra. Koddan bilib olsa bo'ladigan narsani so'rama.
4. **Rejani yoz.** [templates/feature.md](templates/feature.md) shablonini o'qi va to'ldir.
5. **Saqla.** `docs/feature-<nom>.md` ga yoz. `<nom>` — qisqa inglizcha nom, kebab-case'da; PRD bo'lsa, uning nomini ishlat. `docs/` bo'lmasa, yarat. Fayl allaqachon bo'lsa, ustidan yozishdan oldin so'ra.
6. **Xulosa ber.** Fayl yo'li, asosiy qaror va ochiq savollarni qisqa ayt.

## Qoidalar

- Faqat loyihada haqiqatan mavjud fayl va funksiyalarga ishora qil; yangilarini "yangi" deb belgila.
- Har bir bosqich alohida bajariladigan va tekshiriladigan bo'lsin.
- Mavjud yechimlarni qayta ishlat, keraksiz abstraksiya qo'shma.
- Feature'ga tegishli bo'lmagan bo'limni bo'sh qoldirma, olib tashla.
