---
name: check-agents
description: "Joriy branch'ni security, change va database reviewer agentlari bilan parallel tekshirib, bitta umumiy xulosa beradi."
argument-hint: "[papka yoki fayl] [security|change|database]"
disable-model-invocation: true
---

# Agentlar bilan tekshirish

Qamrov: $ARGUMENTS

1. **Qamrovni aniqla.** Berilmasa: asosiy branch'dan farq, commit qilinmagan va yangi fayllar. Farq bo'lmasa, nimani tekshirishni so'ra.
2. **Agentlarni tanla.** Nomi aytilgan bo'lsa, faqat o'sha. Bo'lmasa:
   - `common:security-reviewer` va `common:change-reviewer` har doim
   - `common:database-reviewer` faqat migration, model, sxema yoki so'rov o'zgargan bo'lsa
3. **Hammasini bitta xabarda, parallel ishga tushir.** Har biriga asosiy branch nomi, qamrov va o'zgarish maqsadini 1-2 gapda ber. O'z taxminingni aytma: mustaqil tekshirsin.
4. **Tasdiqla.** Critical va High topilmaning kodini o'zing och. Tasdiqlanmaganini olib tashla va nechta olib tashlaganingni ayt. Bir sababli topilmalarni birlashtir.
5. **Xulosa ber:** jiddiylik, joyi, muammo, yechim va qaysi agent topgani jadvalda. Agent xato bilan tugagan bo'lsa, shuni ham ayt.

Kodni o'zgartirma. Oxirida qaysi bandlarni tuzatishni so'ra.
