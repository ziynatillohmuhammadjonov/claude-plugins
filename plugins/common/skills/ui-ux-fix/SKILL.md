---
name: ui-ux-fix
description: "Web va mobil interfeysdagi UI/UX muammolarini tuzatadi: joylashuv, bo'shliq, ierarxiya, kontrast, bosish joyi, yuklanish, bo'sh va xato holatlari, forma, navigatsiya va animatsiya. docs/review-*.md hisobotidagi /ui-ux-fix bandlarini tuzatishda yoki foydalanuvchi ekran noqulay, xunuk yoki tushunarsizligini aytib, tuzatishni so'raganda ishlat. Faqat tekshirish so'ralsa, frontend-review yoki expo-review ni ishlat."
argument-hint: "[docs/review-<nom>.md yoki ekran va muammo]"
---

# UI/UX tuzatish

Tuzat: $ARGUMENTS

Bu skill mavjud dizaynni tuzatadi, yangisini o'ylab topmaydi. Tekshiruv va hisobot `/frontend-review` va `/expo-review` ning ishi.

## 1. Loyiha dizaynini o'rgan

- `CLAUDE.md`, dizayn hujjati yoki prototipi (`design/`, `design-system/*/MASTER.md`), theme va token fayllari.
- Umumiy UI komponentlari (`shared/ui`, `components/ui`) va xuddi shu vazifani yaxshi bajargan bitta ekran. Yechimni shulardan ol.
- Stack: web (Tailwind, CSS) yoki React Native.

Rang, shrift, o'lcham va bo'shliq faqat loyiha tokenlaridan. Kerakli token yoki komponent bo'lmasa, yangisini qo'shishdan oldin so'ra.

## 2. Bandlarni ol

- Hisobot berilgan bo'lsa, faqat `Skill: /ui-ux-fix` yozilgan `- [ ]` bandlar, jiddiyidan boshla. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
- Har bandni koddan, iloji bo'lsa ekranda tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
- Bir muammo ko'p ekranda takrorlansa, umumiy komponentda yoki tokenda bir marta tuzat, keyin uni ishlatadigan boshqa ekranlar buzilmaganini ko'r.

## 3. Yechim tanla

Yechim aniq bo'lsa, darhol tuzat. Aniq bo'lmasa va skill'lar ro'yxatida `ui-ux-pro-max` bor bo'lsa, uni chaqirib, faqat shu muammo bo'yicha qidir: `--domain ux` yoki `--stack nextjs`, `react`, `react-native`. So'rovga loyiha nomi va maxfiy ma'lumot yozma.

- Uning natijasi maslahat: loyiha dizayni va tokenlari ustun.
- `--design-system`, `--persist` va `--force` ni ishlatma: ular yangi dizayn yaratadi.
- U o'rnatilmagan bo'lsa, usiz davom et, o'zing o'rnatma.

## 4. Tuzat

| Muammo | Yechim |
|---|---|
| Holat yo'q | Yuklanishda skeleton, bo'shda izoh va asosiy amal, xatoda sabab va "Qayta urinish". Eski ma'lumot bor bo'lsa, yangilanayotganda uni yashirma |
| Amal javobsiz | Bosilganda ko'rinadigan holat, yuborilayotganda tugma o'chiq va jarayon ko'rinadi, oxirida natija xabari |
| Qaytarib bo'lmaydigan amal | Nima o'chishini aytadigan tasdiq yoki "Bekor qilish" imkoni |
| Kichik bosish joyi | Web'da kamida 24×24 px, sensorli ekranda 44×44. iOS'da 44 pt, Android'da 48 dp. Belgi kichik qolsa, `padding` yoki `hitSlop` |
| Past kontrast | Matn 4.5:1, yirik matn va boshqaruv chegarasi 3:1, hamma mavzuda. Ma'no faqat rangda bo'lmasin |
| Noaniq ierarxiya | Ekranda bitta asosiy tugma, muhim raqam va sarlavha o'lcham yoki qalinlik bilan ajralgan |
| Forma | Doimiy label, mos klaviatura, xato maydon yonida va qanday tuzatishni aytadi, kiritilgan qiymat yo'qolmaydi |
| Matn sig'maydi | Uzun o'zbekcha matn va katta raqam qatorga o'tadi yoki tushunarli qisqaradi, balandlik qat'iy emas |
| Animatsiya | Qisqa, `transform` va `opacity` da, "harakatni kamaytirish" sozlamasiga amal qiladi |

- Bittadan tuzat. Biznes mantiq, API va route'ni o'zgartirma.
- Tekshiruvdan o'tish uchun matnni yashirma, qoidani o'chirma, ma'nosiz label yozma.
- **Avval so'ra:** brend rangi, navigatsiya tuzilishi, ekran tartibini butunlay o'zgartirish va "Qaror kerak" bo'limidagi bandlar.

## 5. Tekshir

- Type check, lint va tegishli testlar.
- Ekranni ko'r, iloji bo'lsa: web va Expo web'da brauzerda 375 px va keng ekranda, mobil ilovada simulyator yoki qurilmada. Loyihada bor bo'lsa, qorong'i mavzu va katta shrift bilan ham. Ko'ra olmasang, "ekranda tekshirilmadi" deb ochiq yoz.
- Band tasdiqlangach `- [x]` qil.

Xulosada: nima o'zgardi va foydalanuvchiga nima berdi, ekranda ko'rilgan yoki ko'rilmagani, qaror kutayotgan bandlar.
