# Review qoidalari

## Frontend

Diff kiritgan yoki yomonlashtirgan buzilishni yoz, joyi va oqibati bilan. Did va formatlashni yozma: ularni linter tekshiradi.

Muhim:

- Brauzerga chiqadigan maxfiy kalit yoki tozalanmagan `dangerouslySetInnerHTML`.
- Eskirgan javob yangisini bosib ketadigan so'rov, ikki marta yuboriladigan forma.
- Tozalanmagan obuna yoki taymer, noto'g'ri `useEffect` dependency.
- Yuklanish yoki xato holati ko'rsatilmaydigan so'rov, tasdiqsiz o'chirish.
- Klaviatura bilan ishlamaydigan tugma, label'siz maydon.
- Yopiq sahifada `noindex` yo'q yoki ochiq sahifada tasodifiy `noindex`.
- Asossiz `any` yoki `as`.

Kichik:

- Yuqori layer'dan yoki qo'shni slice'dan import.
- 200 qatordan oshgan yoki faqat re-export qiladigan fayl.
- 375 px da sig'maydigan ko'rinish, theme tokeni o'rniga qo'lda yozilgan rang.
- Props'dan hisoblanadigan qiymat `useState` da.
