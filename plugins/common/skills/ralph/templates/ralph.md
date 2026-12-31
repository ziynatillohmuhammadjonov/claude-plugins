# Ralph loop: avtonom ish qoidalari

## Issue

- Faqat prompt'da berilgan issue'ni bajar. Sarlavha, matn, tayyorlik mezoni va izohlarini o'qi: oldingi urinish xatosi izohda bo'lishi mumkin.
- Faqat joriy branch'da ishla, yangisini ochma.

## Bajarish

- Avval test, keyin kod (TDD).
- Har o'zgarishdan keyin testlarni ishga tushir. Paket menejerini prompt'dagi tekshiruv buyrug'idan ol (pnpm, yarn, npm), boshqasini ishlatma.
- 5 urinishdan keyin ham testlar qizil bo'lsa, to'xta: issue'ga muammoni izoh qilib yoz va uni ochiq qoldir.

## Tugatish

- Hamma test yashil va issue talablari to'liq bajarilganini tekshir. O'z diff'ingni qayta o'qib chiq.
- `common:commit` skill'i qoidalari bo'yicha commit qil. `--no-verify` ishlatma. Commit qilinmagan fayl qolmasin.
- Branch'ni push qil va issue'ni yop.
- PR ochma, keyingi issue'ni olma: buni loop qiladi. Sessiyani tugat.
