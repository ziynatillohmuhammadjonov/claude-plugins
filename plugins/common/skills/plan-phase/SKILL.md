---
name: plan-phase
description: PRD ni realizatsiya fazalariga bo'l. Tayyor PRD bo'lganda va mustaqil bosqichlardan iborat reja tuzish kerak bo'lganda ishlat.
---

# Plan generator

PRD ni fayldan o'qi: $ARGUMENTS

Bosqichma-bosqich bajarish rejasini yarat va `docs/plan-phase-<nom>.md` ichiga saqla. `<nom>` — PRD faylining nomi, `prd-` prefiksi va kengaytmasiz (masalan, `docs/prd-user-login.md` uchun `docs/plan-phase-user-login.md`).

Reja tuzilishi uchun [templates/plan-phase.md](templates/plan-phase.md) shablonini o'qi va to'ldir.

## Fazalarni bo'lish qoidalari
- Har bir faza foydalanuvchi ko'ra oladigan, ishlaydigan natija berishi kerak.
- Fazani qatlam bo'yicha emas, imkoniyat bo'yicha bo'l: bitta faza o'ziga kerakli database, backend va frontend ishini o'z ichiga oladi. "Backend fazasi" va "frontend fazasi" qilma, ular bir-biriga bog'lanib qoladi.
- Bitta fazada 5 tadan ortiq topshiriq bo'lmasligi kerak.

### Mustaqillik

Har bir fazani boshqa fazalar bajarilmagan holatda, joriy asosiy branch'dan boshlab, tekshirib va merge qilib bo'lishi kerak. Fazalarni istalgan tartibda bajarish yoki istalganini tashlab ketish mumkin bo'lsin.

Har faza uchun so'ra: "Boshqa fazalarning birortasi qilinmasa ham, bu ishlaydimi?" Javob "yo'q" bo'lsa, tartib bilan:

1. Kerakli minimal qismni shu fazaning o'ziga kirit.
2. Bo'lmasa, ikki fazani birlashtir (5 ta topshiriq chegarasida).
3. Shunda ham bog'liqlik qolsa, uni yashirma: `**Bog'liqlik:**` maydoniga faza raqami va sababini yoz va foydalanuvchiga ayt. Aks holda `yo'q` deb yoz.

Ikki faza bitta narsani yaratmasin: umumiy qismni ikkalasi ham talab qilsa, bu 2- yoki 3-holat.

### Tracer bullet

Har bir fazaning birinchi topshirig'i tracer bullet: shu faza imkoniyatining boshidan oxirigacha ishlaydigan eng ingichka yo'li.

- Fazaga kerakli hamma qatlamdan o'tadi (masalan, UI → API → database) va haqiqiy ishlaydi, soxta javob bilan emas.
- Bitta asosiy senariyni qamraydi. Validatsiya, xato holatlari va bezak keyingi topshiriqlarda.
- Uni tekshiradigan bitta end-to-end yoki integratsion test bor.
- Matni `Tracer bullet:` bilan boshlanadi. "Jadval yaratish" yoki "loyihani sozlash" tracer bullet emas.

## Qoidalar
- PRD ni diqqat bilan o'qi, plan hamma mezonlarni qamrab olishi kerak.
- PRD da yo'q topshiriqlarni qo'shma.
- Agar PRD to'liq bo'lmasa, plan qilishdan oldin so'ra.
