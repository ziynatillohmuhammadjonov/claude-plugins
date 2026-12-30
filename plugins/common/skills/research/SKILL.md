---
name: research
description: "Reja bo'yicha texnik tanlovlarni o'rganib, eng maqbul yechimlarni docs/research-<nom>.md ga yozadi. Tayyor reja bo'lganda, issue yaratish yoki kod yozishdan oldin kutubxona, arxitektura yoki yondashuvni tanlash kerak bo'lsa ishlat. Kod yozmaydi."
---

# Research

Reja bo'yicha research qil: $ARGUMENTS

Bu skill faqat hujjat yozadi. Kodni o'zgartirma.

## Ish tartibi

1. **Rejani o'qi.** Reja fayli va unda ko'rsatilgan PRD'ni o'qi. Fayl berilmagan bo'lsa, `docs/plan-phase-*.md` ichidan top; bir nechta bo'lsa, qaysi biri kerakligini so'ra.
2. **Savollarni ajrat.** Faqat javobi amalga oshirishni o'zgartiradigan tanlovlarni ol: kutubxona, arxitektura, ma'lumot modeli, tashqi API. Bunday savol bo'lmasa, shuni ayt va fayl yaratma.
3. **Kodni o'rgan.** Mavjud yechimlar, o'rnatilgan kutubxonalar va versiyalari, loyiha qoidalari (`CLAUDE.md`). Loyihada tayyor yechim bo'lsa, avval shuni ko'rib chiq.
4. **Tashqi manbalarni o'rgan.** Rasmiy hujjatlardan loyihadagi versiyaga mosini o'qi. Tekshira olmagan narsani "tekshirilmagan" deb belgila.
5. **Tanla.** Har bir savolga real variantlarni (odatda 2-3 ta) solishtir va bittasini sababi bilan tavsiya qil. Tanlov biznes talabiga yoki pulga bog'liq bo'lsa, foydalanuvchidan so'ra.
6. **Yoz.** [templates/research.md](templates/research.md) shablonini o'qi, to'ldir va `docs/research-<nom>.md` ga saqla. `<nom>` — reja faylining nomi, `plan-phase-` prefiksi va kengaytmasiz (masalan, `docs/plan-phase-user-login.md` uchun `docs/research-user-login.md`). Fayl allaqachon bo'lsa, ustidan yozishdan oldin so'ra.
7. **Rejaga havola qo'sh.** Reja faylidagi `**PRD:**` qatoridan keyin `**Research:** docs/research-<nom>.md` qatorini qo'sh. Bor bo'lsa, takrorlama.
8. **CLAUDE.md'ni tekshir.** Loyiha ildizidagi `CLAUDE.md` da quyidagi qoida bo'lmasa, bir marta qo'sh (fayl bo'lmasa, yarat):
   > Issue yoki faza ustida ish boshlashdan oldin unda ko'rsatilgan reja va `docs/research-*.md` faylini o'qi.
9. **Xulosa ber.** Fayl yo'li, asosiy qarorlar, ochiq savollar va rejaga kerakli o'zgarishlarni qisqa ayt.

## Qoidalar

- Research matnini `CLAUDE.md` ga ko'chirma va `@` bilan import qilma: u har sessiyada to'liq yuklanadi.
- Reja topshiriqlarini o'zing o'zgartirma. O'zgarish kerak bo'lsa, hujjatga yoz va foydalanuvchiga taklif qil.
- Har bir tashqi da'voga manba havolasini ber.
- Tegishli bo'lmagan bo'limni bo'sh qoldirma, olib tashla.
