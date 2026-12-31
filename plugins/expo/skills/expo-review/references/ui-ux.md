# UI/UX tekshiruvi (mobil)

Bandlar `Skill: /ui-ux-fix` bilan yoziladi, accessibility ham shu yerda.

## Qanday tekshiriladi

1. Loyiha dizaynini bil: theme, tokenlar, `shared/ui`, dizayn hujjati yoki prototip. Ataylab qilingan yechim muammo emas.
2. Ekranni iloji bo'lsa ko'r: ishlab turgan simulyator yoki qurilmada, bo'lmasa Expo web'da 375 px kenglikda. Web native'ni to'liq ko'rsatmaydi: safe area, klaviatura, gesture va ripple'ni koddan tekshir.
3. Ko'ra olmasang, faqat koddan isbotlanadiganini yoz va hisobotda "ekranda ko'rilmadi" deb belgila. Ko'rinishni taxmin qilma.

## Nimaga qaraladi

- **Holatlar:** yuklanish (skeleton), bo'sh (izoh va amal), xato ("Qayta urinish") yoki internet yo'qligi ko'rsatilmaydi. Ro'yxatda tortib yangilash yo'q (ma'lumot o'zgarib tursa).
- **Safe area:** sarlavha, pastki tugma yoki tab bar notch, status bar yoki gesture chizig'i ostida qoladi, ro'yxat oxiri yopishqoq panel ostida.
- **Klaviatura:** maydon yoki yuborish tugmasi klaviatura ostida, `keyboardType`, `autoComplete`, `textContentType` yoki `returnKeyType` mos emas, ro'yxatda birinchi bosish faqat klaviaturani yopadi (`keyboardShouldPersistTaps`).
- **Bosish joyi:** iOS'da 44 pt, Android'da 48 dp dan kichik, `hitSlop` yo'q, tugmalar bir-biriga tegib turibdi, asosiy amal bir qo'l bilan yetib bo'lmaydigan joyda.
- **Javob:** `Pressable` da bosilgan holat yo'q, yuborilayotganda tugma ikki marta bosiladi, natija xabari yo'q.
- **Xavfli amal:** o'chirish, to'lov yoki chiqish tasdiqsiz. Saqlanmagan forma orqaga qaytganda ogohlantirishsiz yo'qoladi.
- **Navigatsiya:** Android'ning orqaga tugmasi kutilmagan ekranga olib boradi yoki modalni yopmaydi, tab 5 tadan ko'p, muhim amal faqat gesture'da, amal tugagach orqaga qaytganda forma qayta ochiladi.
- **Matn:** `allowFontScaling={false}`, katta shriftda kesiladigan qat'iy balandlik, sig'magan uzun o'zbekcha matn yoki katta summa, 12 dan mayda matn.
- **Rang:** kontrast 4.5:1 dan past, holat faqat rangda, qorong'i mavzuda ko'rinmaydigan matn yoki chegara, status bar belgilarining rangi fonga mos emas.
- **Accessibility:** belgili tugmada `accessibilityLabel` yo'q, `accessibilityRole` va `accessibilityState` yo'q, xato va natija ekran o'quvchiga aytilmaydi, faqat surish bilan ishlaydigan amal.
- **Izchillik:** token o'rniga qo'lda yozilgan rang va o'lcham, tayyor komponentning nusxasi, aralash belgi uslublari, belgi o'rnida emoji.
- **Platforma:** bittasiga xos ko'rinish ikkinchisida g'alati (sana tanlash, soya va `elevation`, almashtirgich). Planshet qo'llansa (`supportsTablet`), keng ekranda cho'zilib ketadi.
- **Harakat:** "harakatni kamaytirish" sozlamasi e'tiborsiz, amalni kechiktiradigan animatsiya.
- **Ruxsat:** kamera, geolokatsiya yoki bildirishnoma sababi aytilmasdan ilova ochilishi bilan so'raladi, rad etilganda boshqa yo'l yoki sozlamaga havola yo'q.
- **Formatlar:** pul, sana va telefon loyiha formatida emas, tillar aralash, texnik xato matni foydalanuvchiga chiqqan.

## Jiddiylik

**High:** foydalanuvchi ishini tugata olmaydi yoki noto'g'ri amal qiladi. **Medium:** qiyinlashtiradi yoki chalg'itadi. **Low:** aniq token yoki izchillik buzilishi. Did masalasi yozilmaydi. Dizayn qarori kerak bo'lsa, "Qaror kerak" bo'limiga.
