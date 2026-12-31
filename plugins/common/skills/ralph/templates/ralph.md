# Ralph loop: avtonom ish qoidalari

## Issue

- Faqat prompt'da berilgan issue'ni bajar. Sarlavha, matn, tayyorlik mezoni va izohlarini o'qi: oldingi urinish xatosi izohda bo'lishi mumkin.
- Faqat joriy branch'da ishla, yangisini ochma.

## Bajarish

- Avval test, keyin kod (TDD).
- Har o'zgarishdan keyin testlarni ishga tushir. Paket menejerini prompt'dagi tekshiruv buyrug'idan ol (pnpm, yarn, npm), boshqasini ishlatma.
- 5 urinishdan keyin ham testlar qizil bo'lsa, to'xta: issue'ga muammoni izoh qilib yoz va uni ochiq qoldir.

## Tugatish

- Hamma test yashil va issue talablari to'liq bajarilganini tekshir.
- **Review:** commit'dan oldin shu ishning fayllarini `git add` qil va `code-review` skill'ini `low --fix` argumenti bilan bir marta chaqir. U xatolarni kodning o'zida tuzatadi, hisobot qaytarmasligi mumkin, bu normal. Keyin `git diff` faqat review o'zgartirgan joylarni ko'rsatadi: noto'g'risini qaytar, xatti-harakat xatosi tuzatilgan bo'lsa, unga test qo'sh, testlarni qayta ishga tushir. `git diff` bo'sh bo'lsa, xato topilmagan. Faqat hujjat yoki konfiguratsiya o'zgargan bo'lsa, o'tkazib yubor. Review'dan keyin to'xtama, quyidagilarni ham bajar.
- `common:git-commit` skill'i qoidalari bo'yicha commit qil. `--no-verify` ishlatma. Commit qilinmagan fayl qolmasin.
- Branch'ni push qil va issue'ni yop.
- PR ochma, keyingi issue'ni olma: buni loop qiladi. Sessiyani tugat.
