---
name: slim-claude
description: "CLAUDE.md va .claude papkasidagi rules, skill va agentlarni ixchamlab, token sarfini kamaytiradi: nimani o'chirish, qisqartirish yoki ko'chirishni taklif qiladi, tasdiqdan keyin bajaradi. Foydalanuvchi CLAUDE.md'ni qisqartirish, optimizatsiya qilish yoki kontekst sarfini kamaytirishni so'raganda ishlat."
argument-hint: "[papka] [--report]"
---

# Claude fayllarini ixchamlash

Qamrov: $ARGUMENTS

Papka berilmasa, loyiha ildizi. Monorepo'dagi bitta ilova, plugin papkasi yoki `~/.claude` ham bo'lishi mumkin. `--report`: faqat tahlil va taklif, fayl o'zgarmaydi.

Maqsad qisqa fayl emas, bir xil natijaga kam token: Claude'ning ishini o'zgartiradigan qoida yo'qolmasin.

## Qachon nima yuklanadi

| Joy | Qachon |
|---|---|
| Ildizdagi `CLAUDE.md`, `CLAUDE.local.md`, `paths` siz rules | Har sessiyada to'liq |
| `@fayl` importi | Import qilgan fayl bilan birga. **Token tejamaydi** |
| `paths` li `.claude/rules/*.md` | Claude mos faylni o'qiganda yoki yozganda |
| Ichki papkadagi `CLAUDE.md` va `.claude/rules/` | Claude o'sha papkadagi fayl bilan ishlaganda |
| Skill va agent | Tavsifi har sessiyada, matni chaqirilganda. `disable-model-invocation: true` skill'ning tavsifi ham yuklanmaydi |
| Oddiy havola (`docs/api.md` ni o'qi) | Claude faylni o'zi ochganda |
| `<!-- izoh -->` alohida qatorda | `CLAUDE.md` da hech qachon |

## Ish tartibi

1. **O'lcha.** Natijani saqlab qo'y, oxirida solishtirasan:
   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/context-audit.js" [papka]
   ```
2. **O'qi.** Har sessiyada yuklanadigan fayllarni to'liq, qolganlaridan eng kattalarini o'qi. Monorepo'da ildiz va ilovalar faylini birga ko'r: takror ko'pincha shular orasida.
3. **Har bo'limga qaror ber** (quyidagi jadval). "Kodda bor" yoki "eskirgan" deyishdan oldin kod, `package.json`, `Makefile` yoki linter sozlamasidan tekshir. Skript topgan takror va yo'qolgan yo'llar faqat ishora.
4. **Taklifni ko'rsat.** Eng ko'p tejaydigani birinchi:

   | № | Qatorlar | Nima | Amal | Qayerga | Tejaydi | Xavf |
   |---|---|---|---|---|---|---|
   | 1 | `CLAUDE.md:115-138` | API qatlamlari | Ko'chirish | `.claude/rules/api.md`, `paths: app/Http/**` | ~1050 | Past |

   Ostida: har sessiyadagi token hozir va keyin, tegmasdan qoldirilgan bo'limlar va sababi. O'chirish va ma'noni o'zgartiradigan qisqartirishda eski va yangi matnni ko'rsat. `--report` bo'lsa, shu yerda to'xta.
5. **Tasdiq ol:** hammasimi yoki qaysi raqamlar. Tasdiqsiz hech narsa yozma. Odam javob bera olmaydigan sessiyada faqat taklifni ber.
6. **Bajar.** Avval `git status` ni ko'r. Fayl git'da bo'lmasa yoki commit qilinmagan o'zgarishi bo'lsa, yoniga `<fayl>.bak` nusxa ol. Avval yangi joyga yoz, keyin eskisidan o'chir. Mavjud rule faylining ustidan yozma, unga qo'sh.
7. **Tekshir.** Skriptni qayta ishga tushir. Eski matndagi har bir qoida yangi joyda borligini yoki tasdiqlangan o'chirishlar ichida ekanini birma-bir solishtir (`git diff` yoki `.bak`). Har `paths` naqshiga mos fayl borligini tekshir.
8. **Xulosa ber:** oldin va keyin token, o'zgargan fayllar, `.bak` nusxalar. Commit qilma. Yangi sessiyada `/context` aniq sonni ko'rsatishini ayt.

## Qaror jadvali

Yuqoridan pastga, birinchi mos kelgani:

| Matn | Amal |
|---|---|
| Xavfsizlik, ma'lumot yo'qolishi, "hech qachon" va "har doim" qoidalari, butun loyihaga tegishli | **Ildizda qoldir**, faqat iborani qisqartir |
| Kod yoki sozlamadan bir qarashda ko'rinadi: papka daraxti, paketlar ro'yxati, `package.json` dagi oddiy script | O'chir. Koddan ko'rinmaydigan istisno va sababni qoldir |
| Umumiy gap ("toza kod yoz"), bajarilgan ish holati, o'zgarishlar tarixi | O'chir yoki `docs/` ga |
| Yo'q fayl, eski versiya yoki buyruq haqida | Kodga qarab tuzat yoki o'chir |
| Bir qoida bir necha joyda | Eng tor mos joyda bittasini qoldir. Qarama-qarshi bo'lsa, qaysi biri to'g'riligini so'ra |
| Faqat ma'lum fayl turiga tegishli (test, migration, komponent) | `.claude/rules/<mavzu>.md`, `paths` bilan |
| Faqat bitta ilova yoki paketga tegishli | O'sha papkaning `CLAUDE.md` fayli |
| Qadamli ish tartibi (deploy, reliz) | Skill. Faqat foydalanuvchi boshlaydigan bo'lsa, `disable-model-invocation: true` |
| Uzun ma'lumot: sxema, birinchi o'rnatish, env ro'yxati | `docs/` ga, o'rniga **qachon** o'qish kerakligi aytilgan bir qator |
| Linter, hook yoki permission majburlay oladigan qoida | Sozlama allaqachon majburlasa, o'chir. Bo'lmasa, sozlamani alohida taklif qil |
| Qolgani | Qisqartir: kirish gaplarisiz, bitta qoida bitta qatorda, uch misol o'rniga bitta |

Rule fayli:

```markdown
---
paths:
  - "app/Http/**/*.php"
  - "routes/api.php"
---

- Controller faqat FormRequest, Action va Resource'ni bog'laydi
```

`paths` ildizdagi `.claude` turgan papkaga nisbatan yoziladi. Fayl `sed` kabi shell buyrug'i bilan o'zgartirilsa, rule yuklanmaydi, shuning uchun buzilishi qimmatga tushadigan qoidani bunga ko'chirma.

## Skill va agentlar

- **Tavsif** har sessiyada to'lanadi: nima qiladi va qachon ishlatiladi, shuning o'zi yetadi. Foydalanuvchi aytadigan kalit so'zlarni qoldir, aks holda skill o'zi ishga tushmay qo'yadi.
- **Matn** 500 qatordan oshsa yoki bir qismi kamdan-kam kerak bo'lsa, o'sha qismni `references/` ga chiqar.
- Bir xil ishni qiladigan yoki loyihaga aloqasi yo'q skill'ni ko'rsat. O'chirishni foydalanuvchi hal qiladi.
- Plugin, `skills/synced/` va symlink orqali kelgan fayllarga tegma: yangilanishda qaytadi yoki boshqa loyihani ham o'zgartiradi. Faqat aytib qo'y.

## Qoidalar

- 200 qatordan kam `CLAUDE.md` yaxshi mo'ljal, lekin son uchun kerakli qoidani o'chirma. Fayl allaqachon ixcham bo'lsa, shuni ayt va o'zgartirma.
- Matn tilini o'zgartirma: tarjima kam tejaydi, ma'noni esa buzishi mumkin.
- Katta matnni `@import` ga ko'chirib "tejadim" dema.
- `AGENTS.md` ni boshqa vositalar ham o'qiydi: unga `.claude/rules` ga bog'liq qoida ko'chirma va alohida so'ramay qisqartirma.
- `~/.claude` hamma loyihaga ta'sir qiladi: bitta loyihaga tegishli qoidani o'sha loyihaga ko'chirishni taklif qil.
- Parol yoki kalit topilsa, qiymatini ko'rsatma, faqat joyini ayt va almashtirishni maslahat ber.
