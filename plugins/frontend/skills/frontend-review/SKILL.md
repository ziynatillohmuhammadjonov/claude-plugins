---
name: frontend-review
description: "Frontend kodini tekshirib, natijani docs/review-<nom>.md ga yozadi: FSD tuzilishi, komponent va hook'lar, state va so'rovlar, turlar, accessibility, performance, SEO, Lighthouse va UI/UX (holatlar, moslashuvchanlik, kontrast, forma, navigatsiya). Foydalanuvchi frontend kodini, sahifani yoki URL'ni review qilishni, tekshirishni yoki baholashni so'raganda ishlat. Kodni tuzatmaydi, tuzatishni fsd, page va ui-ux-fix skill'lari qiladi. Expo ilovasida expo-review ni ishlat."
argument-hint: "[papka, sahifa yoki URL; bo'sh: joriy branch] [--full] [--init]"
---

# Frontend review

Tekshir: $ARGUMENTS

Bu skill faqat hisobot yozadi. Kodni o'zgartirma, linter'ni tuzatish rejimida ishga tushirma.

## `--init`

Hisobot yozma. [templates/REVIEW.md](templates/REVIEW.md) ni loyiha ildizidagi `REVIEW.md` ga ko'chir: `/code-review` uni har review'da o'qiydi. Loyihaga mos kelmaydigan qoidani olib tashla. `REVIEW.md` bor bo'lsa, ustidan yozma, faqat yetishmagan bo'limni qo'sh. Kodni tekshirma.

## Qamrov

- Papka, fayl yoki modul berilgan bo'lsa, o'sha.
- Berilmagan bo'lsa, asosiy branch'dan farq (`git diff "origin/<main>...HEAD"`) va commit qilinmagan hamda yangi fayllar. Farq bo'lmasa, nimani tekshirishni so'ra.
- Diff bo'yicha tekshirganda faqat shu o'zgarish kiritgan yoki yomonlashtirgan muammoni yoz.

## Ish tartibi

1. `CLAUDE.md`, `REVIEW.md` (bo'lsa), `package.json`, `${CLAUDE_SKILL_DIR}/../fsd/SKILL.md` va `${CLAUDE_SKILL_DIR}/../page/SKILL.md` ni o'qi. Qoidalar manbai o'sha ikki skill, loyihadagi mavjud uslub ulardan ustun.
2. **Tuzilish.** Loyiha FSD bo'yicha tuzilgan bo'lsa:
   ```bash
   fsd-check.js <src papkasi> --all
   ```
   200 qatordan oshgan, faqat re-export qiladigan va import yo'nalishini buzgan fayllarni ko'rsatadi. Skript `common` plugin'i bilan keladi, topilmasa qo'lda tekshir. Natijadan qamrovdagi fayllarnigina ol. Loyiha `index.ts` orqali import qilishni qoida qilgan bo'lsa, re-export ro'yxatini hisobga olma.
3. **Kod.** Pastdagi ro'yxat bo'yicha o'qi. Type check, lint va tegishli testlarni ishga tushir.
4. **Server HTML'i.** URL berilgan bo'lsa yoki sahifa o'zgargan va dev server'ni yoqish oson bo'lsa:
   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/html-check.js" <url>             # ochiq sahifa
   node "${CLAUDE_SKILL_DIR}/scripts/html-check.js" <url> --private   # yopiq sahifa yoki maxfiy havola
   ```
   Skript JavaScript'siz HTML'ni ko'radi. Kontrast, fokus va klaviaturani **ko'rmaydi**, ularni koddan yoki brauzerda tekshir. Login sahifasini tekshirib qo'ymaganingga ishonch hosil qil. O'zing yoqqan serverni oxirida to'xtat.
5. `--full` yoki Lighthouse so'ralgan bo'lsa, "Lighthouse" bo'limi.
6. **UI/UX.** Sahifa yoki ko'rinadigan komponent o'zgargan bo'lsa, [references/ui-ux.md](references/ui-ux.md) ni o'qi va qo'lla.
7. Hisobotni yoz. Har band bitta skill'ga: tuzilish, mantiq, state va so'rovlar `Skill: /fsd`, semantik teg, label, klaviatura, performance va SEO `Skill: /page`, ko'rinish, holatlar va qulaylik `Skill: /ui-ux-fix`.

## Nimaga qaraladi

- **Joylashuv:** bitta sahifada ishlatiladigan kod `features` yoki `entities` da, bir xil kod ikki slice'da.
- **Komponent:** ichida biznes hisob-kitob yoki to'g'ridan-to'g'ri `fetch`, bir nechta mustaqil ish, o'nlab prop.
- **State va effect:** props'dan hisoblanadigan qiymat `useState` da, hodisaga javob `useEffect` da, yetishmagan dependency, tozalanmagan obuna yoki taymer, server ma'lumotining qo'lda nusxasi.
- **So'rovlar:** takrorlangan yoki ketma-ket kutadigan so'rov, eski javob yangisini bosib ketishi, mutatsiyadan keyin yangilanmagan ro'yxat, ikki marta yuboriladigan forma.
- **Turlar:** `any`, asossiz `as` yoki `!`, API turining qo'lda yozilgan nusxasi.
- **Xavfsizlik:** tozalanmagan `dangerouslySetInnerHTML`, brauzerga chiqadigan maxfiy kalit, faqat frontend'da tekshirilgan ruxsat.
- **Ortiqcha:** foydasiz `memo` va abstraksiya, ishlatilmagan kod.
- **Sahifa:** `page` skill'idagi accessibility, performance va sahifa turiga mos SEO. Ochiq sahifada uning `references/seo.md` fayli ham.
- **Test:** o'zgargan mantiqqa test yo'q (loyihada test bo'lsa).

## Lighthouse

Dev server natijasi performance uchun yaroqsiz, **production build** kerak:

```bash
<paket menejeri> run build && <paket menejeri> run start
npx -y lighthouse <url> --quiet --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=<vaqtinchalik fayl>
```

- Chrome topilmasa, `CHROME_PATH` ni ko'rsat. Umuman bo'lmasa, qadam o'tkazilganini ayt.
- Performance balli har safar o'zgaradi: 3 marta ishga tushirib, o'rtanchasini ol.
- Maqsad: accessibility va SEO 100 (yopiq sahifada `noindex` SEO ballini tushiradi, bu to'g'ri), LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms. INP faqat haqiqiy foydalanuvchilarda o'lchanadi.
- 100 ball ham to'liq accessibility kafolati emas: avtomatik tekshiruv muammolarning bir qismini topadi.

## Hisobot

[templates/report.md](templates/report.md) shablonini o'qi va `docs/review-<nom>.md` ga yoz (`docs/` bo'lmasa, yarat). `<nom>`: modul yoki branch nomi, qisqa, kebab-case'da. Shu nomli hisobot bor bo'lsa, qayta tekshir: `[x]` bandlar haqiqatan tuzatilganini koddan ko'r, tuzatilmaganini `[ ]` ga qaytar, "Rad etildi" sababini hisobga ol, yangi topilganini qo'sh.

- Har bandda aniq joy, nima buzilishi va qaysi o'zgarish kerakligi bo'lsin. Buzilish senariysi yoki aniq qoida ko'rsatilmasa, yozma. Did va mayda uslubni yozma.
- **Critical:** ma'lumot yo'qolishi, xavfsizlik, pul xatosi. **High:** real holatda noto'g'ri ishlaydi. **Medium:** o'zgartirishni qiyinlashtiradigan tuzilish yoki sekinlik. **Low:** kichik, lekin aniq qoida buzilishi.
- Bir sababli muammolarni bitta bandga yig'. Ko'pi bilan 20 band, jiddiyidan boshla, sig'maganining sonini ayt.
- Songa yetkazish uchun muammo o'ylab topma. Hech narsa topilmasa, fayl yaratma va shuni ayt.
- Maxfiy kalit topilsa, qiymatini ko'chirma, faqat joyini yoz.

## Xulosa

Hisobot yo'li, jiddiylik bo'yicha sonlar va eng muhim 3 band. Oxirida hisobotdagi bandlarga mos tuzatish buyruqlarini ber: `/fsd docs/review-<nom>.md`, `/page docs/review-<nom>.md`, `/ui-ux-fix docs/review-<nom>.md`. Ildizda `REVIEW.md` bo'lmasa, `/frontend-review --init` ni bir gapda taklif qil.
