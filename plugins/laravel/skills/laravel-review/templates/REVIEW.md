# Review qoidalari

## Laravel

Diff kiritgan yoki yomonlashtirgan buzilishni yoz, joyi va oqibati bilan. Did va formatlashni yozma: ularni linter tekshiradi.

Muhim:

- Ruxsat tekshiruvisiz endpoint yoki boshqa tenant yozuviga yo'l.
- `$request->all()` modelga berilgan yoki xom SQL'ga tekshirilmagan qiymat kirgan.
- Bir-biriga bog'liq yozuvlar tranzaksiyasiz, qoldiq yoki balans `lockForUpdate()` siz o'zgaradi.
- HTTP so'rov yoki xabar tranzaksiya ichida, Job `afterCommit` siz.
- Takror ishlaganda ikki marta bajariladigan yoki xatoni yutadigan Job.
- Pul `float` da.
- N+1 yoki sahifasiz ro'yxat.
- Yangi xatti-harakatga test yo'q.

Kichik:

- Controller'da biznes mantiq yoki baza so'rovi: Service, Action yoki Query'ga chiqsin.
- Faqat keyingisini chaqiradigan qatlam yoki tashqi xizmatga tegishli bo'lmagan bitta implementatsiyali interfeys.
