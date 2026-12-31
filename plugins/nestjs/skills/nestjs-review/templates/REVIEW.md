# Review qoidalari

## NestJS

Diff kiritgan yoki yomonlashtirgan buzilishni yoz, joyi va oqibati bilan. Did va formatlashni yozma: ularni linter tekshiradi.

Muhim:

- Guard'siz yopiq endpoint yoki boshqa tenant yozuviga yo'l.
- Validatsiyasiz kiruvchi ma'lumot, javobda parol yoki ichki maydon.
- Bir-biriga bog'liq yozuvlar tranzaksiyasiz yoki tranzaksiya ichida umumiy client ishlatilgan.
- Ish navbatga commit'dan oldin qo'shilgan, takror ishlaganda ikki marta bajariladi yoki xatoni yutadi.
- `await` qilinmagan promise, bo'sh `catch`.
- Pul kasrli `number` da.
- N+1 yoki sahifasiz ro'yxat.
- Yangi xatti-harakatga test yo'q.

Kichik:

- Controller'da biznes mantiq yoki baza so'rovi: service yoki use case'ga chiqsin.
- `forwardRef`, faqat keyingisini chaqiradigan qatlam yoki tashqi xizmatga tegishli bo'lmagan bitta implementatsiyali interfeys.
