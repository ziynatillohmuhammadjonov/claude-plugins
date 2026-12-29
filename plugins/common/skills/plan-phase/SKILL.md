---
name: plan-phase
description: PRD ni realizatsiya fazalariga bo'l. Tayyor PRD bo'lganda va mustaqil bosqichlardan iborat reja tuzish kerak bo'lganda ishlat.
---

# Plan generator

PRD ni fayldan o'qi: $ARGUMENTS

Bosqichma-bosqich bajarish rejasini yarat va `docs/plan-phase-<nom>.md` ichiga saqla. `<nom>` — PRD faylining nomi, `prd-` prefiksi va kengaytmasiz (masalan, `docs/prd-user-login.md` uchun `docs/plan-phase-user-login.md`).

Reja tuzilishi uchun [templates/plan-phase.md](templates/plan-phase.md) shablonini o'qi va to'ldir.

## Fazalarni bo'lish qoidalari
- Har bir faza ishlaydigan natija berishi kerak.
- Fazalar mustaqil bo'lishi kerak, keyinroq istalganini to'xtatish mumkin bo'lsin.
- Birinchi faza minimal ishlaydigan yo'l bo'lishi kerak (Tracer Bullet).
- Bitta fazada 5 tadan ortiq topshiriq bo'lmasligi kerak.
- Birinchi fazadan keyin backend va frontend ishlarini alohida fazalarga ajrat.

## Qoidalar
- PRD ni diqqat bilan o'qi, plan hamma mezonlarni qamrab olishi kerak.
- PRD da yo'q topshiriqlarni qo'shma.
- Agar PRD to'liq bo'lmasa, plan qilishdan oldin so'ra.
