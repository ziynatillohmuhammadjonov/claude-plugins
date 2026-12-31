# UI/UX tekshiruvi (web)

Bandlar `Skill: /ui-ux-fix` bilan yoziladi. Semantik teg, label, klaviatura va SEO bu yerda emas: ular `/page` ga tegishli.

## Qanday tekshiriladi

1. Loyiha dizaynini bil: theme, tokenlar, `shared/ui`, dizayn hujjati. Ataylab qilingan yechim muammo emas.
2. Sahifani iloji bo'lsa brauzerda ko'r: 375, 768 va 1280 px, qorong'i mavzu bo'lsa u ham. Yuklanish, bo'sh va xato holatini ham ochib ko'r.
3. Ko'ra olmasang, faqat koddan isbotlanadiganini yoz va hisobotda "ekranda ko'rilmadi" deb belgila. Ko'rinishni taxmin qilma.

## Nimaga qaraladi

- **Holatlar:** yuklanish, bo'sh, xato yoki "topilmadi" yo'q. Xatoda nima qilish aytilmagan. Yangilanishda eski ma'lumot yo'qolib, sahifa sakraydi.
- **Javob:** bosilganda yoki yuborilganda hech narsa o'zgarmaydi, natija xabari yo'q, xabar o'qib ulgurmasdan yo'qoladi.
- **Xavfli amal:** o'chirish yoki to'lov tasdiqsiz, tasdiqda nima bo'lishi aytilmagan, xavfli tugma asosiy tugma bilan bir xil ko'rinadi.
- **Ierarxiya:** bir nechta asosiy tugma, muhim ma'lumot boshqalardan ajralmaydi, bir xil amal turli sahifada turlicha nomlangan yoki joylashgan.
- **Moslashuvchanlik:** 375 px da yon tomonga surilish, qat'iy kenglik, kesilgan jadval yoki dialog, mobil klaviatura yopib qo'yadigan tugma, yopishqoq panel ostida qolgan kontent.
- **Bosish joyi:** 24×24 px dan kichik yoki bir-biriga tegib turgan tugmalar, faqat `hover` da ko'rinadigan amal.
- **Rang va matn:** kontrast 4.5:1 dan past, holat faqat rangda, 12 px dan mayda matn, juda uzun qator, sig'magan uzun matn.
- **Izchillik:** token o'rniga qo'lda yozilgan rang va o'lcham, `shared/ui` dagi tayyor komponentning nusxasi, aralash belgi uslublari, belgi o'rnida emoji.
- **Forma:** faqat placeholder, yozib bo'lmasdan chiqadigan xato, yuborilganda tozalanib ketgan qiymatlar, keraksiz maydon, ko'p maydon bitta uzun ro'yxatda.
- **Navigatsiya:** foydalanuvchi qayerdaligi ko'rinmaydi, "orqaga" filtr va joyni yo'qotadi, filtr va sahifa raqami URL'da emas, yopib bo'lmaydigan oyna.
- **Harakat:** `prefers-reduced-motion` e'tiborsiz, amalni kechiktiradigan animatsiya, `width` yoki `height` ni jonlantirish.
- **Formatlar:** pul, sana va telefon loyiha formatida emas, tillar aralash, texnik xato matni foydalanuvchiga chiqqan.

## Jiddiylik

**High:** foydalanuvchi ishini tugata olmaydi yoki noto'g'ri amal qiladi. **Medium:** qiyinlashtiradi yoki chalg'itadi. **Low:** aniq token yoki izchillik buzilishi. Did masalasi yozilmaydi. Dizayn qarori kerak bo'lsa, "Qaror kerak" bo'limiga.
