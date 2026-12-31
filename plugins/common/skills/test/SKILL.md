---
name: test
description: "Loyiha testlarini ishga tushirib, natijasini aytadi: Vitest, Jest, Playwright, Pest va PHPUnit, kerak bo'lsa Docker ichida. Foydalanuvchi testlarni ishga tushirishni yoki tekshirishni so'raganda ishlat. Yiqilgan testni tuzatmaydi."
argument-hint: "[fayl yoki nom]"
---

# Test

Ishga tushir (bo'sh bo'lsa, hamma test): $ARGUMENTS

## 1. Buyruqni aniqla

`CLAUDE.md`, `Makefile`, `package.json` va `composer.json` da loyiha o'zi yozgan buyruq bo'lsa, o'sha. Aks holda:

| Vosita | Hammasi | Bitta fayl yoki nom |
|---|---|---|
| Vitest | `vitest run` | `vitest run <fayl>`, nom: `-t "<nom>"` |
| Jest (NestJS) | `jest` | `jest <fayl>`, nom: `-t "<nom>"` |
| Playwright | `playwright test` | `playwright test <fayl>`, nom: `-g "<nom>"` |
| Laravel, Pest, PHPUnit | `php artisan test` | `php artisan test <fayl>`, nom: `--filter="<nom>"` |

- JS vositasini lock fayldagi paket menejeri orqali chaqir: `pnpm exec`, `yarn`, `bunx --no-install`, `npx --no-install`.
- Test kuzatish (watch) rejimida qolmasin. `--run` faqat Vitest parametri, Jest uni tanimaydi.
- NestJS'da e2e alohida: `test:e2e` script'i. E2E va Playwright'ni so'ralganda yoki argument unga tegishli bo'lganda ishga tushir.
- Laravel'dagi `package.json` JS testini bildirmaydi: `composer.json` bo'lsa, avval PHP testlari. Ikkalasi ham bor bo'lsa, ikkalasini ishga tushir.
- PHP kompyuterda bo'lmasa, compose xizmati ichida: `docker compose exec -T <xizmat> php artisan test`.

## 2. Bazani tekshir

Test bazaga tegsa, qaysi bazaga ulanishini avval bil: `phpunit.xml`, `.env.testing`, `.env.test` va test sozlamasi. Konteynerdagi haqiqiy `DB_*` o'zgaruvchilari `phpunit.xml` dagi `<env>` dan ustun turadi (`force="true"` bo'lmasa), `RefreshDatabase` esa o'sha bazani o'chiradi. Alohida test bazasi ekaniga ishonch hosil qilmaguncha ishga tushirma, foydalanuvchiga ayt.

## 3. Natija

Jami, o'tgan, yiqilgan va o'tkazib yuborilgan sonlar. Har yiqilgan test uchun: nomi, `fayl:qator`, kutilgan va amaldagi qiymat, ehtimoliy sabab. Foydalanuvchi so'ramasa, testni ham, kodni ham tuzatma.
