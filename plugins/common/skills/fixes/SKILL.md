---
name: fixes
description: "Koddagi bir nechta xatoni topib, har biri uchun alohida docs/fix-<nom>.md hujjatini yaratadi. Foydalanuvchi loyihadan yoki uning bir qismidan bug va muammolarni topib hujjatlashtirishni so'raganda ishlat. Kodni tuzatmaydi."
---

# Fixes

Xatolarni top va hujjatlashtir. Qamrov: $ARGUMENTS

Qamrov papka, fayl, modul yoki muammo tavsifi bo'lishi mumkin. Berilmagan bo'lsa, butun loyihani ko'r va asosiy modullardan boshla.

Bu skill faqat hujjat yozadi. Kodni o'zgartirma.

## Ish tartibi

1. **Mavjud hujjatlarni ko'r.** `docs/fix-*.md` ni o'qi, yozilgan muammoni takrorlama.
2. **Nomzodlarni top.** Mantiqiy xatolar, ishlov berilmagan xato va chekka holatlar, xavfsizlik, race condition, ma'lumot yo'qolishi, jiddiy unumdorlik muammolarini qidir. Loyihada test, linter yoki type checker bo'lsa, natijasidan foydalan; ularni avtomatik tuzatish rejimida ishga tushirma.
3. **Har birini tasdiqla.** Kodni oxirigacha kuzatib, qaysi kirish yoki holatda nima buzilishini aniqla. Aniq senariy topilmasa, hujjat yozma.
4. **Tanla.** Jiddiyligi bo'yicha tartibla. Foydalanuvchi son aytmagan bo'lsa, ko'pi bilan 5 ta muammoni hujjatlashtir.
5. **Yoz.** [templates/fix.md](templates/fix.md) shablonini o'qi va har bir muammo uchun alohida `docs/fix-<nom>.md` yarat. `<nom>` — muammoning qisqa inglizcha nomi, kebab-case'da (masalan, `docs/fix-token-refresh-race.md`). `docs/` bo'lmasa, yarat. Mavjud fayl ustidan yozma.
6. **Xulosa ber.** Jadval: fayl, muammo, jiddiylik. Hujjatga kirmay qolgan tasdiqlangan muammolarni ham qisqa sanab o't.

## Qoidalar

- Bitta fayl — bitta asosiy sabab. Sababi bir xil bo'lgan belgilarni birlashtir.
- Uslub va didga oid takliflarni xato deb yozma.
- Songa yetkazish uchun muammo o'ylab topma. Hech narsa topilmasa, shuni ayt va fayl yaratma.
- Maxfiy kalit yoki parol topilsa, qiymatini hujjatga ko'chirma, faqat joyini ko'rsat.
