---
name: expo-review
description: "Expo va React Native ilovasini tekshirib, natijani docs/review-<nom>.md ga yozadi: Expo qoidalari (paket versiyalari, expo-doctor, Router, native sozlama, EAS Update), tuzilish, tezlik, xavfsizlik hamda UI/UX (safe area, klaviatura, bosish joyi, holatlar, accessibility). Foydalanuvchi mobil ilovani yoki ekranni review qilishni, tekshirishni yoki baholashni so'raganda ishlat. Kodni tuzatmaydi, tuzatishni expo-architecture va ui-ux-fix skill'lari qiladi."
argument-hint: "[papka yoki ekran; bo'sh: joriy branch] [--init]"
---

# Expo review

Tekshir: $ARGUMENTS

Bu skill faqat hisobot yozadi. Kodni, `package.json` va `app.json` ni o'zgartirma, linter va `expo install` ni `--fix` bilan ishga tushirma.

## `--init`

Hisobot yozma. [templates/REVIEW.md](templates/REVIEW.md) ni loyiha ildizidagi `REVIEW.md` ga ko'chir: `/code-review` uni har review'da o'qiydi. Loyihaga mos kelmaydigan qoidani olib tashla. `REVIEW.md` bor bo'lsa, ustidan yozma, faqat yetishmagan bo'limni qo'sh. Kodni tekshirma.

## Qamrov

- Papka, fayl yoki modul berilgan bo'lsa, o'sha.
- Berilmagan bo'lsa, asosiy branch'dan farq (`git diff "origin/<main>...HEAD"`) va commit qilinmagan hamda yangi fayllar. Farq bo'lmasa, nimani tekshirishni so'ra.
- Diff bo'yicha tekshirganda faqat shu o'zgarish kiritgan yoki yomonlashtirgan muammoni yoz.

## Ish tartibi

1. `CLAUDE.md`, `AGENTS.md`, `REVIEW.md` (bo'lsa), `package.json`, `app.json` yoki `app.config.*`, `eas.json` va `${CLAUDE_SKILL_DIR}/../expo-architecture/SKILL.md` ni o'qi. Qoidalar manbai `expo-architecture` skill'i, loyihadagi mavjud uslub undan ustun.
2. **Expo tekshiruvlari**, loyiha papkasida:
   ```bash
   CI=1 npx expo install --check   # SDK'ga mos bo'lmagan versiyalar
   npx expo-doctor                 # sozlama va paket muammolari
   npx tsc --noEmit
   npx expo lint                   # faqat ESLint sozlamasi bor bo'lsa, aks holda uni o'rnatib yuboradi
   ```
   Keyin tegishli testlar. Tugagach `git status --short` bilan hech narsa o'zgarmaganini tekshir. Butun loyihaga tegishli eski ogohlantirishlarni bitta bandga yig'.
3. **Tuzilish.** Loyiha FSD bo'yicha bo'lsa: `fsd-check.js <src papkasi> --all` (`common` plugin'i bilan keladi, topilmasa qo'lda tekshir). Natijadan qamrovdagi fayllarnigina ol. Loyiha `index.ts` orqali import qilishni qoida qilgan bo'lsa, "Faqat re-export qiladi" ro'yxatini hisobga olma.
4. **Kod.** Pastdagi ro'yxat bo'yicha o'qi. API eskirgan deb yozishdan oldin loyihadagi SDK versiyasi hujjatidan (`https://docs.expo.dev/versions/v<versiya>.0.0/`) tasdiqla.
5. **UI/UX.** Ekran o'zgargan bo'lsa, [references/ui-ux.md](references/ui-ux.md) ni o'qi va qo'lla.
6. Hisobotni yoz. UI/UX va accessibility `Skill: /ui-ux-fix`, qolgani `Skill: /expo-architecture`.

## Nimaga qaraladi

- **Router:** `app/` ichida route bo'lmagan fayl, har ekranda takrorlangan kirish tekshiruvi, tekshirilmagan parametr, bir manzilga tushadigan ikki route, oqim tugagach `push`.
- **Paket va native:** SDK'ga mos emas versiya, qo'lda o'zgartirilgan generatsiya papkalari, plugin yoki ruxsat matni yo'q, keraksiz ruxsat, loyihadagi SDK'da eskirgan yoki olib tashlangan paket.
- **Yangilash:** native o'zgarish bor, lekin `runtimeVersion` siyosati uni ushlamaydi.
- **Xavfsizlik:** `EXPO_PUBLIC_*` da maxfiy kalit, token AsyncStorage'da yoki log'da, tekshirilmagan deep link parametri, `WebView` da ishonchsiz manzil, faqat ilovada tekshirilgan ruxsat.
- **Ma'lumot:** offline yoki sekin tarmoqda ikki marta yuboriladigan amal, timeout yo'q, 401 da sessiya osilib qoladi, chiqqanda oldingi foydalanuvchi keshi qoladi.
- **Tezlik:** uzun ro'yxat `ScrollView` da, barqarorsiz `key`, katta rasm, butun store'ga obuna, animatsiyada React state, ilova ochilishida og'ir ish.
- **Hayot sikli:** tozalanmagan obuna, taymer yoki kamera, orqa fondan qaytganda eskirgan ma'lumot, ko'rinmayotgan ekranda davom etadigan so'rov.
- **Kod:** `any`, asossiz `as` yoki `!`, ekran ichida biznes hisob-kitob yoki to'g'ridan-to'g'ri `fetch`, bir nechta ishni qiladigan katta ekran, takrorlangan kod.
- **Platforma:** faqat iOS yoki Android'da ishlaydigan kod tekshiruvsiz, web qo'llansa web'da yo'q modul.
- **Test:** o'zgargan mantiqqa test yo'q (loyihada test bo'lsa).

## Hisobot

[templates/report.md](templates/report.md) shablonini o'qi va `docs/review-<nom>.md` ga yoz (`docs/` bo'lmasa, yarat). `<nom>`: modul yoki branch nomi, qisqa, kebab-case'da. Shu nomli hisobot bor bo'lsa, qayta tekshir: `[x]` bandlar haqiqatan tuzatilganini koddan ko'r, tuzatilmaganini `[ ]` ga qaytar, "Rad etildi" sababini hisobga ol, yangi topilganini qo'sh.

- Har bandda aniq joy, nima buzilishi va qaysi o'zgarish kerakligi bo'lsin. Buzilish senariysi yoki aniq qoida ko'rsatilmasa, yozma. Did va mayda uslubni yozma.
- **Critical:** ma'lumot yo'qolishi, xavfsizlik, pul xatosi. **High:** real holatda noto'g'ri ishlaydi. **Medium:** o'zgartirishni qiyinlashtiradigan tuzilish yoki sekinlik. **Low:** kichik, lekin aniq qoida buzilishi.
- Bir sababli muammolarni bitta bandga yig'. Ko'pi bilan 20 band, jiddiyidan boshla, sig'maganining sonini ayt.
- Songa yetkazish uchun muammo o'ylab topma. Hech narsa topilmasa, fayl yaratma va shuni ayt.
- Maxfiy kalit topilsa, qiymatini ko'chirma, faqat joyini yoz.

## Xulosa

Hisobot yo'li, jiddiylik bo'yicha sonlar va eng muhim 3 band. Oxirida hisobotdagi bandlarga mos tuzatish buyruqlarini ber: `/expo-architecture docs/review-<nom>.md`, `/ui-ux-fix docs/review-<nom>.md`. Ildizda `REVIEW.md` bo'lmasa, `/expo-review --init` ni bir gapda taklif qil.
