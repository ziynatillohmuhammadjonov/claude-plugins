---
name: laravel-review
description: "Laravel kodini tekshirib, natijani docs/review-<nom>.md ga yozadi: to'lib ketgan controller, noto'g'ri yoki ortiqcha qatlam (Service, Action, Repository, Query, interfeys), queue va Job'lar, tranzaksiya, N+1, ruxsat, tenant va testlar. Foydalanuvchi backend kodini review qilishni, tekshirishni yoki clean code bo'yicha baholashni so'raganda ishlat. Kodni tuzatmaydi, tuzatishni laravel-architecture skill'i qiladi."
argument-hint: "[papka, modul yoki bo'sh: joriy branch] [--init]"
---

# Laravel review

Tekshir: $ARGUMENTS

Bu skill faqat hisobot yozadi. Kodni o'zgartirma, formatlovchini tuzatish rejimida ishga tushirma.

## `--init`

Hisobot yozma. [templates/REVIEW.md](templates/REVIEW.md) ni loyiha ildizidagi `REVIEW.md` ga ko'chir: `/code-review` uni har review'da o'qiydi. Loyihaga mos kelmaydigan qoidani olib tashla. `REVIEW.md` bor bo'lsa, ustidan yozma, faqat yetishmagan bo'limni qo'sh. Kodni tekshirma.

## Qamrov

- Papka, fayl yoki modul berilgan bo'lsa, o'sha.
- Berilmagan bo'lsa, asosiy branch'dan farq (`git diff "origin/<main>...HEAD"`) va commit qilinmagan hamda yangi fayllar. Farq bo'lmasa, nimani tekshirishni so'ra.
- Diff bo'yicha tekshirganda faqat shu o'zgarish kiritgan yoki yomonlashtirgan muammoni yoz.

## Ish tartibi

1. `CLAUDE.md`, `REVIEW.md` (bo'lsa), `composer.json` va `${CLAUDE_SKILL_DIR}/../laravel-architecture/SKILL.md` ni o'qi. Qoidalar manbai `laravel-architecture` skill'i, bu yerda faqat nimaga qarash yozilgan. Loyihadagi mavjud uslub undan ustun.
2. Har endpoint yoki Job'ni boshidan oxirigacha kuzat: route, middleware, FormRequest, controller, mantiq, baza, javob.
3. Loyihada bor `vendor/bin/pint --test`, `phpstan` va tegishli testlarni loyiha usulida (masalan, Docker orqali) ishga tushir. Testlar dev yoki production bazaga ulanmaganini avval tekshir, bilib bo'lmasa testlarni ishga tushirma va hisobotda yoz.
4. Hisobotni yoz.

## Nimaga qaraladi

- **Controller:** `where`, `DB::`, `validate()`, biznes shart yoki tashqi so'rov bor. Mantiq qayerga ko'chishini ayt: Service, Action, Query yoki FormRequest.
- **Yetishmagan qatlam:** bir xil mantiq yoki so'rov ikki joyda takrorlangan, `$request` Service ichiga uzatilgan, model to'g'ridan-to'g'ri JSON qilingan.
- **Ortiqcha qatlam:** faqat keyingisini chaqiradigan Action, bitta implementatsiyali interfeys (tashqi xizmat bundan mustasno), `BaseRepository`, `Builder` qaytaradigan repository. Loyiha ataylab shunday yozgan bo'lsa, muammo emas.
- **Queue:** `afterCommit` yo'q, takror ishlaganda ikki marta bajariladi, `tries`/`backoff`/`timeout` yo'q yoki `timeout` `retry_after` dan katta, yutilgan xato, tenant uzatilmagan, og'ir ish so'rov ichida qolgan. `config/queue.php` va scheduler'ni ham ko'r.
- **Ma'lumot:** `DB::transaction()` yoki `lockForUpdate()` yetishmaydi, unikallik faqat `exists()` da, pul `float` da.
- **Xavfsizlik:** ruxsat yo'q, boshqa tenant yozuvi ID orqali ochiladi, `$request->all()`, xom SQL'ga kirgan qiymat, javobda ortiqcha maydon.
- **Tezlik:** N+1, sahifasiz ro'yxat, `where` yoki saralash ustunida indeks yo'q, PHP'da qilingan filtr.
- **O'qilishi:** bir nechta ishni qiladigan uzun metod, chuqur `if`, tushunarsiz nom, ishlatilmagan kod.
- **Test:** o'zgargan xatti-harakatga test yo'q, ruxsat va tenant holati tekshirilmagan.

## Hisobot

[templates/report.md](templates/report.md) shablonini o'qi va `docs/review-<nom>.md` ga yoz (`docs/` bo'lmasa, yarat). `<nom>`: modul yoki branch nomi, qisqa, kebab-case'da. Shu nomli hisobot bor bo'lsa, qayta tekshir: `[x]` bandlar haqiqatan tuzatilganini koddan ko'r, tuzatilmaganini `[ ]` ga qaytar, "Rad etildi" sababini hisobga ol, yangi topilganini qo'sh.

- Har bandda aniq joy, nima buzilishi va qaysi o'zgarish kerakligi bo'lsin. Buzilish senariysi yoki aniq qoida ko'rsatilmasa, yozma. Did va mayda uslubni yozma.
- **Critical:** ma'lumot yo'qolishi, xavfsizlik, pul xatosi. **High:** real holatda noto'g'ri ishlaydi. **Medium:** o'zgartirishni qiyinlashtiradigan tuzilish yoki sekinlik. **Low:** kichik, lekin aniq qoida buzilishi.
- Bir sababli muammolarni bitta bandga yig'. Ko'pi bilan 20 band, jiddiyidan boshla, sig'maganining sonini ayt.
- Songa yetkazish uchun muammo o'ylab topma. Hech narsa topilmasa, fayl yaratma va shuni ayt.
- Maxfiy kalit topilsa, qiymatini ko'chirma, faqat joyini yoz.

## Xulosa

Hisobot yo'li, jiddiylik bo'yicha sonlar va eng muhim 3 band. Oxirida tuzatish buyrug'ini ber: `/laravel-architecture docs/review-<nom>.md`. Ildizda `REVIEW.md` bo'lmasa, `/laravel-review --init` ni bir gapda taklif qil.
