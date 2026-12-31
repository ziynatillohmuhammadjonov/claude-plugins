---
name: setup-hooks
description: "Loyihaga git hook'larni bir marta o'rnatadi: JS/TS (React, Next.js, NestJS) uchun Husky va lint-staged, PHP/Laravel uchun .githooks va Pint. Commit'dan oldin lint, push'dan oldin type check va testlar ishlaydi."
argument-hint: "[js|php]"
disable-model-invocation: true
---

# Git hook'larni o'rnatish

Joriy loyihaga git hook o'rnat: $ARGUMENTS

| Hook | JS/TS | PHP/Laravel |
|---|---|---|
| `pre-commit` (faqat staged fayllar) | lint-staged: ESLint, Prettier yoki Biome | Pint |
| `pre-push` | type check, testlar | PHPStan (o'rnatilgan bo'lsa), testlar |

## 1. Holatni aniqla

- `git status --short`: `package.json`, `composer.json` yoki lock fayl o'zgargan bo'lsa, to'xta va ayt.
- `git config core.hooksPath`, `.husky/`, `.githooks/`, `lefthook.yml`, `captainhook.json`, `grumphp.yml`, `.pre-commit-config.yaml` ni ko'r. Boshqa hook vositasi bo'lsa, almashtirishdan oldin so'ra. Husky yoki `.githooks` bor bo'lsa, faqat yetishmayotganini qo'sh.
- Tur: argument berilgan bo'lsa, o'sha. Aks holda `composer.json` bo'lsa `php`, bo'lmasa `package.json` bo'yicha `js`. Laravel'dagi `package.json` (Vite) loyihani `js` qilmaydi. Git bitta hook papkasini ishlatadi, shuning uchun ikkalasini birga o'rnatma: Laravel ichidagi frontend'da linter bo'lsa, uni `.githooks/pre-commit` ga qo'sh.
- Loyihada bor linter, formatter, type checker va test buyrug'ini aniqla. Yo'q linter yoki test vositasini o'zing qo'shma, yetishmasligini xulosada ayt.

## 2a. JS/TS

1. Paket menejerini lock fayldan aniqla. `husky` va `lint-staged` ni dev dependency qilib o'rnat, monorepo'da ildizga (`pnpm add -Dw`). lint-staged 17 ga Node 22.22.1+ kerak: loyiha Node versiyasi past bo'lsa, mos eski versiyani ol (`npm view lint-staged@<versiya> engines`).
2. `package.json` ga `"prepare": "husky || true"` qo'sh. `|| true` production va Docker'da dev paketlarsiz o'rnatish yiqilmasligi uchun. `prepare` bor bo'lsa, oxiriga qo'sh. Yarn 2+ `prepare` ni ishlatmaydi: `postinstall` ga yoz.
3. lint-staged sozlamasi, faqat loyihada bor vositalar bilan:
   ```json
   "lint-staged": {
     "*.{js,jsx,ts,tsx,mjs,cjs}": ["eslint --fix", "prettier --write"],
     "*.{json,css,md}": "prettier --write"
   }
   ```
   Biome bo'lsa: `"*": "biome check --write --no-errors-on-unmatched"`. Monorepo'da sozlamani har paketning o'z `package.json` iga yoz: lint-staged faylga eng yaqinini oladi va buyruqni o'sha papkada bajaradi.
4. `${CLAUDE_SKILL_DIR}/templates/js/` dagi `pre-commit` va `pre-push` ni `.husky/` ga nusxala (papka hali yo'q bo'lsa, yarat). Buyruqlarni paket menejeriga moslab almashtir (`pnpm exec lint-staged`, `pnpm run test`).
   - TypeScript bo'lsa va `typecheck` script'i bo'lmasa, `"typecheck": "tsc --noEmit"` qo'sh. TypeScript bo'lmasa, qatorni olib tashla.
   - Test script'i bo'lmasa yoki u npm'ning standart "no test specified" matni bo'lsa, test qatorini olib tashla. Bittagina qator ham qolmasa, `pre-push` ni yaratma.
   - `test` o'zi tugaydigan bo'lsin (`vitest run`). E2E testlarni hook'ga qo'shma.
5. `prepare` script'ini ishga tushir. `git config core.hooksPath` `.husky/_` ni ko'rsatishi kerak.

`package.json` git ildizida bo'lmasa: `"prepare": "cd <ildiz> && husky <papka>/.husky || true"`, hook boshida esa `cd <papka>`.

## 2b. PHP/Laravel

1. `vendor/bin/pint` bo'lmasa, `laravel/pint` ni dev dependency qilib qo'shishni taklif qil (oddiy PHP loyihada ham ishlaydi).
2. PHP qayerda ishlashini aniqla: kompyuterda, Sail'da yoki `compose` xizmatida. Loyiha papkasi konteynerga ulangan (bind mount) bo'lishi shart.
3. `${CLAUDE_SKILL_DIR}/templates/php/` dagi ikkala faylni `.githooks/` ga nusxala, bajariladigan qil va moslashtir:
   - `RUN`: kompyuterda bo'sh, konteynerda `docker compose exec -T <xizmat>`, Sail'da `./vendor/bin/sail exec -T laravel.test`. Ikkala faylda bir xil bo'lsin.
   - `TEST`: `php artisan test`, `vendor/bin/pest` yoki `vendor/bin/phpunit`.
4. **Test bazasini tekshir.** Test konteynerda ishlasa, konteynerdagi haqiqiy `DB_*` muhit o'zgaruvchilari `phpunit.xml` dagi `<env>` dan ustun turadi (`force="true"` bo'lmasa), `RefreshDatabase` esa asosiy bazani o'chirib yuboradi. `phpunit.xml` ni va konteynerda `DB_CONNECTION`, `DB_DATABASE` o'rnatilganini solishtir. Test alohida bazada ishlashiga ishonch hosil qilmaguncha testni ishga tushirma va `pre-push` ni yoqma, foydalanuvchiga ayt.
5. Yoq: `git config core.hooksPath .githooks`. Bu sozlama klon bilan ko'chmaydi, shuning uchun:
   - PHP kompyuterda ishlasa, `composer.json` dagi `post-autoload-dump` ga qo'sh:
     ```json
     "@php -r \"file_exists('.git') && function_exists('exec') && exec('git config core.hooksPath .githooks 2>&1');\""
     ```
   - Konteynerda ishlasa, uni composer'ga qo'shma (`.git/config` egasi root bo'lib qoladi). Bor bo'lsa `Makefile` dagi o'rnatish buyrug'iga, bo'lmasa README'ga yoz.

## 3. Sina

1. `pre-commit` ni bevosita ishga tushir: staged fayl bo'lmasa, 0 kod bilan tugashi kerak. Foydalanuvchining stage qilgan fayllari bo'lsa, bu qadamni o'tkazib yubor.
2. `pre-push` dagi buyruqlarni ishga tushir. Loyihada oldindan bor xato chiqsa, uni tuzatma va hook'ni yumshatma: xatoni ko'rsat va nima qilishni so'ra.

Sinov uchun commit yoki push qilma.

## 4. Xulosa ber

O'zgargan fayllar, har hook nima ishlatishi va nima yetishmasligini ayt. Fayllarni commit qilish kerakligini eslat: jamoadagilarda hook'lar keyingi `install` dan keyin (konteynerli PHP'da `core.hooksPath` buyrug'idan keyin) ishlaydi.

## Qoidalar

- Hook'ni chetlab o'tish uchun `--no-verify` yoki `HUSKY=0` ishlatma. Ularni foydalanuvchi o'zi hal qiladi.
- Hook CI o'rnini bosmaydi: loyihada CI bo'lmasa, shuni ayt.
