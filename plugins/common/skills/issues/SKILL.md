---
name: issues
description: "Reja faylidan GitHub milestone va issue'larini yaratadi. Fazalarga bo'lingan tayyor reja bo'lganda va GitHub'da beklog tuzish kerak bo'lganda ishlat."
---

# Issues generator

Rejani fayldan o'qi: $ARGUMENTS

`gh` CLI yordamida har bir faza uchun milestone, har bir topshiriq uchun issue yarat.

## Ish tartibi

1. **Rejani o'qi.** Fazalar, ularning maqsadi, `Tegadi` maydoni va topshiriqlarini ajratib ol. `**Research:**` qatorida ko'rsatilgan fayl bo'lsa, uni ham o'qi; unda rejaga taklif qilingan, lekin hali kiritilmagan o'zgarishlar bo'lsa, davom etishdan oldin foydalanuvchiga ayt. Bajarilgan (`- [x]`) topshiriqlarni o'tkazib yubor. Fazaning birinchi topshirig'i `Tracer bullet:` bilan boshlanmasa yoki `**Bog'liqlik:**` maydonida boshqa faza ko'rsatilgan bo'lsa, davom etishdan oldin foydalanuvchiga ayt.
2. **Mavjudlarini tekshir.** Nomi bir xil milestone yoki issue bo'lsa, qayta yaratma:
   ```bash
   gh api --paginate "repos/{owner}/{repo}/milestones?state=all" --jq '.[] | [.number, .state, .title] | @tsv'
   gh issue list --state all --limit 1000 --json number,title,milestone
   gh label list --limit 1000
   ```
   `{owner}` va `{repo}` ni o'zgartirma, `gh` ularni joriy repodan o'zi oladi.
3. **Tasdiq ol.** Repo nomi va yaratiladigan milestone, issue va label'lar ro'yxatini ko'rsat. Foydalanuvchi tasdiqlamaguncha hech narsa yaratma.
4. **Yetishmayotgan label'larni yarat:**
   ```bash
   gh label create "<label>"
   ```
5. **Har bir faza uchun milestone yarat:**
   ```bash
   gh api "repos/{owner}/{repo}/milestones" -f title="<faza nomi>" -f description="<faza maqsadi>"
   ```
6. **Fazadagi har bir topshiriq uchun issue yarat**, rejadagi tartibda. Milestone'ning birinchi issue'si tracer bullet bo'lsin:
   ```bash
   gh issue create --title "<topshiriq>" --body "<tavsif>" --label "<label>" --milestone "<faza nomi>"
   ```
7. **Xulosa ber.** Yaratilgan milestone va issue'lar havolasini, o'tkazib yuborilgan yoki xato bergan topshiriqlarni ko'rsat.

## Issue formati

- **Title:** rejadagi topshiriq matni, `- [ ]` belgisisiz.
- **Body:** faza maqsadi, reja fayli, PRD va research fayli yo'li (research bo'lsa).
- **Label:** fazaning `Tegadi` maydonidan (`backend`, `frontend`, `database`). Bir nechta bo'lsa, har biriga alohida `--label` ber. Maydon bo'lmasa, label qo'yma. Tracer bullet issue'siga qo'shimcha `tracer-bullet` label'ini ber.
- **Milestone:** faza nomi, rejadagidek (masalan, `Faza 1: Login`).

## Qoidalar

- Rejada yo'q topshiriqni qo'shma.
- Rejada fazalar yoki topshiriqlar bo'lmasa, hech narsa yaratma va foydalanuvchiga ayt.
