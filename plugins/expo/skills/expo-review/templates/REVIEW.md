# Review qoidalari

## Expo

Diff kiritgan yoki yomonlashtirgan buzilishni yoz, joyi va oqibati bilan. Did va formatlashni yozma: ularni linter tekshiradi.

Muhim:

- `EXPO_PUBLIC_*` da maxfiy kalit, token AsyncStorage'da yoki log'da.
- Tarmoq uzilganda ikki marta yoziladigan to'lov yoki sotuv.
- Himoyasiz yopiq ekran, tekshirilmagan deep link parametri.
- Tozalanmagan obuna, taymer yoki kamera.
- Uzun ro'yxat `ScrollView` ichida.
- Native o'zgarish bor, lekin yangi build yoki `runtimeVersion` hisobga olinmagan.
- Yuklanish, bo'sh yoki xato holati yo'q ekran.
- Klaviatura yoki safe area yopib qo'ygan maydon yoki tugma.

Kichik:

- `app/` ichida route bo'lmagan fayl, yuqori qatlamdan import.
- 44 pt (Android'da 48 dp) dan kichik bosish joyi, `accessibilityLabel` siz belgili tugma.
- Theme tokeni o'rniga qo'lda yozilgan rang yoki o'lcham.
