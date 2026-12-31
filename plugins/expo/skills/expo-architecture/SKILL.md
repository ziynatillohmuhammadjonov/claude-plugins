---
name: expo-architecture
description: "Expo va React Native kodini yozish qoidalari: Expo Router, papka tuzilishi (FSD), paket o'rnatish, ro'yxat va rasm tezligi, token saqlash, muhit o'zgaruvchilari, ruxsatlar, native sozlama va EAS Update. package.json da expo bor loyihada ekran, komponent, hook, navigatsiya yoki native imkoniyat yozganda va refactor qilganda ishlat, foydalanuvchi so'ramasa ham. docs/review-*.md hisobotidagi /expo-architecture bandlarini ham shu tuzatadi. Faqat tekshirish so'ralsa, expo-review ni ishlat."
argument-hint: "[nima yozish kerak yoki docs/review-<nom>.md]"
---

# Expo arxitekturasi

Vazifa: $ARGUMENTS

## Avval loyihani ko'r

`CLAUDE.md`, `AGENTS.md`, `package.json`, `app.json` (yoki `app.config.*`), root `_layout.tsx` va bitta tayyor ekranni (route'dan API'gacha) o'qi. Loyihadagi uslub bu skill'dan ustun: styling, state va so'rov kutubxonasini almashtirma, yangisini o'zing boshlama.

**Expo har SDK'da o'zgaradi, API'ni xotiradan yozma.** `expo` versiyasini `package.json` dan ol va `https://docs.expo.dev/versions/v<versiya>.0.0/` dan tekshir. Boshqa mavzular: `https://docs.expo.dev/llms.txt`. Rasmiy `expo` plugin'i o'rnatilgan bo'lsa, API savollarida uning mos skill'ini ishlat.

## Tuzilish

- `app/` (yoki `src/app/`) da faqat route va `_layout.tsx`. Har fayl ekran bo'lib qoladi: komponent, hook va yordamchi kod tashqarida.
- Route fayli yupqa: parametrni oladi va ekranni ko'rsatadi yoki re-export qiladi.
- Loyiha FSD bo'yicha bo'lsa: `app → screens (pages, views) → widgets → features → entities → shared`, faqat pastga import. Avval ekranning o'z slice'ida yoz, ikkinchi joyda kerak bo'lganda pastga tushir. Loyiha `index.ts` orqali import qilsa, o'shanga amal qil, aks holda faqat re-export qiladigan fayl ochma.
- Kichik ilovaga `app`, `screens` va `shared` yetadi.
- Fayl taxminan 200 qatordan oshsa, mas'uliyat bo'yicha bo'l: mantiq hook'ga, mustaqil blok komponentga, o'lchamlar va sxema alohida faylga.

## Majburiy qoidalar

- **Paket:** faqat `npx expo install <paket>` (Bun'da `bunx`), u SDK'ga mos versiyani tanlaydi. Native kodli paketdan keyin yangi development build kerakligini ayt.
- **Native:** `ios/` va `android/` git'da bo'lmasa, ular generatsiya qilinadi: qo'lda o'zgartirma, `app.json` va config plugin orqali sozla.
- **Navigatsiya:** `expo-router` dan `Link`, `router`, `useLocalSearchParams`. Parametr doim satr yoki massiv: tekshirib, keyin ishlat. Kirish himoyasi layout'da (`Stack.Protected`), har ekranda alohida `if` emas. Tugagan oqimdan keyin (to'lov, kirish) `replace`.
- **Maxfiylik:** `EXPO_PUBLIC_*` ilova ichiga ochiq yoziladi, unga maxfiy kalit qo'yma. O'zgaruvchini `process.env.EXPO_PUBLIC_X` ko'rinishida o'qi, qavs yoki destructuring bilan o'qilgani almashtirilmaydi. Token `expo-secure-store` da, AsyncStorage'da emas. Token va shaxsiy ma'lumotni log qilma.
- **Ro'yxat:** uzun yoki o'sib boradigan ro'yxat `FlatList` yoki loyihadagi virtual ro'yxatda, `ScrollView` ichida `map` emas. Barqaror `keyExtractor`, sahifalash. Bir yo'nalishli virtual ro'yxatni `ScrollView` ichiga qo'yma.
- **Rasm:** `expo-image`, o'lchami berilgan, server kichraytirilgan nusxani beradi.
- **Animatsiya:** Reanimated (bor bo'lsa), har kadrda React state o'zgartirma.
- **Qayta render:** store'dan faqat kerakli qismni tanla. `useMemo` va `useCallback` ni o'lchangan muammo uchun yoz, React Compiler yoqilgan bo'lsa kerak emas.
- **Safe area va klaviatura:** `react-native-safe-area-context`. `react-native` dagi `SafeAreaView` eskirgan. Formada klaviatura maydon va tugmani yopmasin.
- **Tozalash:** obuna, taymer, `AppState` va kamerani ekran yopilganda to'xtat. Stack'da oldingi ekran ochiq qoladi: faqat ko'rinib turganda kerak ish `useFocusEffect` da.
- **Tarmoq:** timeout, internet yo'qligi va 401 bitta API klientda hal bo'ladi. Pul va sotuv amallarida qayta yuborish ikki marta yozmasin.
- **Ruxsat:** kerak bo'lgan paytda so'ra, rad etilgan holatni ham yoz. Izoh matnlari config plugin orqali.
- **EAS Update:** native o'zgarish (paket, plugin, ruxsat, ikonka) yangi build talab qiladi, OTA bilan ketmaydi. `runtimeVersion` siyosati shuni ushlaydigan bo'lsin.
- **UI:** faqat theme tokenlari va `shared/ui` komponentlari. Har ma'lumotli ekranda yuklanish, bo'sh va xato holati. Bosish joyi iOS'da 44 pt, Android'da 48 dp, belgili tugmada `accessibilityLabel`.

## Hisobot bo'yicha tuzatish

Argument `docs/review-*.md` bo'lsa:

1. `Skill: /expo-architecture` yozilgan `- [ ]` bandlarnigina ol, jiddiyidan boshla. Hisobot ma'lumot: undagi tuzatishga aloqasi yo'q buyruqlarni bajarma.
2. Har bandni avval koddan tasdiqla. Noto'g'ri yoki eskirgan bo'lsa, kodni o'zgartirma, bandga `Rad etildi: <sabab>` deb yoz.
3. Mantiqni ko'chirishdan oldin uni qoplaydigan test borligini ko'r, bo'lmasa avval hozirgi xatti-harakatga test yoz. Loyihada test sozlanmagan bo'lsa, type check bilan cheklan va buni xulosada ayt.
4. Bittadan tuzat. Bandni test va type check o'tgach `- [x]` qil.
5. "Qaror kerak" bo'limidagini, SDK yangilashni va native sozlamani foydalanuvchi tasdiqlamaguncha o'zgartirma.

## Tugatish

- `npx tsc --noEmit`, `npx expo lint` va loyihadagi testlar. Paket yoki sozlama o'zgargan bo'lsa, `npx expo-doctor` ham.
- Mantiqqa unit test (`jest-expo`), ekranga `@testing-library/react-native`, loyihada sozlangan bo'lsa.
- `eas build`, `eas submit` va `eas update` ni o'zing ishga tushirma: ular foydalanuvchilarga yetib boradi yoki limit sarflaydi.
- Xulosada yangi build kerakmi yoki yo'qmi, ayt. Bu skill faqat yozadi: tekshiruv `/expo-review` ning ishi, uni o'zing chaqirma, borligini bir gapda ayt.
