---
name: nestjs-review
description: "NestJS kodini tekshirib, natijani docs/review-<nom>.md ga yozadi: to'lib ketgan controller, noto'g'ri yoki ortiqcha qatlam, modul chegaralari, DTO va validatsiya, guard, queue, tranzaksiya, N+1, async xatolar, tenant va testlar. Foydalanuvchi NestJS kodini review qilishni, tekshirishni yoki clean code bo'yicha baholashni so'raganda ishlat. Kodni tuzatmaydi, tuzatishni nestjs-architecture skill'i qiladi."
argument-hint: "[papka, modul yoki bo'sh: joriy branch] [--init]"
---

# NestJS review

Tekshir: $ARGUMENTS

Bu skill faqat hisobot yozadi. Kodni o'zgartirma, linter'ni tuzatish rejimida ishga tushirma (NestJS'ning standart `lint` skriptida `--fix` bor).

## `--init`

Hisobot yozma. [templates/REVIEW.md](templates/REVIEW.md) ni loyiha ildizidagi `REVIEW.md` ga ko'chir: `/code-review` uni har review'da o'qiydi. Loyihaga mos kelmaydigan qoidani olib tashla. `REVIEW.md` bor bo'lsa, ustidan yozma, faqat yetishmagan bo'limni qo'sh. Kodni tekshirma.

## Qamrov

- Papka, fayl yoki modul berilgan bo'lsa, o'sha.
- Berilmagan bo'lsa, asosiy branch'dan farq (`git diff "origin/<main>...HEAD"`) va commit qilinmagan hamda yangi fayllar. Farq bo'lmasa, nimani tekshirishni so'ra.
- Diff bo'yicha tekshirganda faqat shu o'zgarish kiritgan yoki yomonlashtirgan muammoni yoz.

## Ish tartibi

1. `CLAUDE.md`, `REVIEW.md` (bo'lsa), `package.json`, `main.ts` va `${CLAUDE_SKILL_DIR}/../nestjs-architecture/SKILL.md` ni o'qi. Qoidalar manbai `nestjs-architecture` skill'i, bu yerda faqat nimaga qarash yozilgan. Loyihadagi mavjud uslub undan ustun.
2. Har endpoint yoki processor'ni boshidan oxirigacha kuzat: guard, pipe, controller, mantiq, baza, javob. Global pipe, guard va filter'ni `main.ts` va `APP_*` provider'lardan bil: ular bor bo'lsa, "yo'q" deb yozma.
3. Type check, lint (`--fix` siz) va tegishli testlarni ishga tushir. Testlar dev yoki production bazaga ulanmaganini avval tekshir, bilib bo'lmasa testlarni ishga tushirma va hisobotda yoz.
4. Hisobotni yoz.

## Nimaga qaraladi

- **Controller:** ORM so'rovi, biznes shart yoki tashqi so'rov bor. Mantiq qayerga ko'chishini ayt.
- **Yetishmagan qatlam:** bir xil mantiq yoki so'rov ikki joyda, `Request` obyekti service ichida, entity to'g'ridan-to'g'ri javobda.
- **Ortiqcha qatlam:** faqat keyingisini chaqiradigan use case, bitta implementatsiyali interfeys (tashqi xizmat bundan mustasno), `BaseRepository`. Loyiha ataylab shunday yozgan bo'lsa, muammo emas.
- **Modul:** `forwardRef`, bitta provider bir nechta modulda qayta e'lon qilingan (alohida nusxalar yaratiladi), ortiqcha `exports` va `@Global()`, keraksiz `Scope.REQUEST`.
- **Validatsiya:** DTO o'rniga `interface` yoki `any`, `whitelist` yo'q, ichma-ich obyektda `@Type()` yo'q.
- **Xavfsizlik:** guard'siz endpoint, boshqa tenant yozuvi ID orqali ochiladi, xom SQL'ga kirgan qiymat, javobda parol yoki ichki maydon, kodga yozilgan kalit.
- **Ma'lumot:** tranzaksiya yo'q yoki ichida `tx` o'rniga umumiy client ishlatilgan, o'qib keyin yozishdagi poyga, pul kasrli `number` da.
- **Queue:** commit'dan oldin qo'shilgan ish, takror ishlaganda ikki marta bajariladi, `attempts`/`backoff` yo'q, yutilgan xato, og'ir ish so'rov ichida.
- **Async va xatolar:** `await` qilinmagan promise, bo'sh `catch`, hamma xatoga 500, event loop'ni to'sadigan sinxron ish.
- **Tezlik:** N+1, sahifasiz ro'yxat, indekssiz filtr, xotirada qilingan filtr.
- **Test:** o'zgargan xatti-harakatga test yo'q, hamma narsa mock qilingani uchun hech narsani tekshirmaydigan test.

## Hisobot

[templates/report.md](templates/report.md) shablonini o'qi va `docs/review-<nom>.md` ga yoz (`docs/` bo'lmasa, yarat). `<nom>`: modul yoki branch nomi, qisqa, kebab-case'da. Shu nomli hisobot bor bo'lsa, qayta tekshir: `[x]` bandlar haqiqatan tuzatilganini koddan ko'r, tuzatilmaganini `[ ]` ga qaytar, "Rad etildi" sababini hisobga ol, yangi topilganini qo'sh.

- Har bandda aniq joy, nima buzilishi va qaysi o'zgarish kerakligi bo'lsin. Buzilish senariysi yoki aniq qoida ko'rsatilmasa, yozma. Did va mayda uslubni yozma.
- **Critical:** ma'lumot yo'qolishi, xavfsizlik, pul xatosi. **High:** real holatda noto'g'ri ishlaydi. **Medium:** o'zgartirishni qiyinlashtiradigan tuzilish yoki sekinlik. **Low:** kichik, lekin aniq qoida buzilishi.
- Bir sababli muammolarni bitta bandga yig'. Ko'pi bilan 20 band, jiddiyidan boshla, sig'maganining sonini ayt.
- Songa yetkazish uchun muammo o'ylab topma. Hech narsa topilmasa, fayl yaratma va shuni ayt.
- Maxfiy kalit topilsa, qiymatini ko'chirma, faqat joyini yoz.

## Xulosa

Hisobot yo'li, jiddiylik bo'yicha sonlar va eng muhim 3 band. Oxirida tuzatish buyrug'ini ber: `/nestjs-architecture docs/review-<nom>.md`. Ildizda `REVIEW.md` bo'lmasa, `/nestjs-review --init` ni bir gapda taklif qil.
