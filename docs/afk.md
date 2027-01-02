# AFK loop: terminaldan ishga tushirish

Rejaning barcha fazalarini odamsiz bajaradigan buyruqlar. Hammasi **loyiha papkasining ichida**, oddiy terminalda beriladi (Claude ichida emas). Loop nima qilishi va parametrlar jadvali: [qo'llanma, 3.8-bo'lim](qollanma.md#38-afk-rejim-barcha-fazalar-birdaniga).

## 1. Boshlashdan oldin

- [ ] PRD, reja va research fayllari `main` ga merge qilingan. Loop ularni GitHub'dagi `main` dan o'qiydi, lokal o'zgarishni ko'rmaydi.
- [ ] `/issues` ishlatilgan: har faza uchun milestone va issue'lar bor.
- [ ] Rejada odam qiladigan ish yo'q: qo'lda tekshirish, maxfiy kalit olish, hal qilinmagan savol. Bo'lsa, uni fazadan chiqaring.
- [ ] Testlar hozir `main` da o'tadi. Aks holda birinchi topshiriqning o'zi yiqiladi.
- [ ] `gh auth status` ishlaydi, `ANTHROPIC_API_KEY` o'rnatilmagan (bo'lsa, `unset ANTHROPIC_API_KEY`).

## 2. Ishga tushirish

```bash
cd ~/Projects/<loyiha>

# Skriptning eng yangi o'rnatilgan versiyasi
AFK=$(ls -d ~/.claude/plugins/cache/ziynatilloh-plugins/common/*/skills/afk/scripts/afk.sh | sort -V | tail -1)

# 1) Tekshirish: hech narsa yaratmaydi
bash "$AFK" docs/plan-phase-<nom>.md --dry-run

# 2) Hammasi joyida bo'lsa, xuddi shu buyruq --dry-run siz
bash "$AFK" docs/plan-phase-<nom>.md
```

Dry-run oxirida `Dry-run: hammasi joyida` chiqishi kerak. Undan oldingi ro'yxatda fazalar, qolgan topshiriqlar soni va tekshiruv buyruqlari to'g'riligini ko'ring.

`--dry-run` buyruqlarni **ko'rsatadi, lekin bajarmaydi**. Ularni bajarib ko'rish uchun `--try` bering: `--setup` va hamma `--check` `main` dagi kodda ishlaydi, barcha xatolar birdaniga chiqadi. Keyin ikkita narsa qo'shiladi:

- **Repetitsiya.** Haqiqiy Claude sessiyasi vaqtinchalik `feat/<nom>-sinov` branch'ida butun yo'lni bosib o'tadi: fayl, tekshiruv, commit, push va draft PR. Natija GitHub'dan tekshiriladi, so'ng PR yopilib, branch o'chiriladi. Repo'da yopilgan PR qoladi.
- **Reja tekshiruvi.** Claude hamma fazani o'qib, loop'ni keyinroq to'xtatadigan joylarni ro'yxat qiladi: yo'q API shartnomasi, maxfiy kalit, tekshiruv muhitida yo'q baza, odam qiladigan ish.

Birinchi ishga tushirishda ikkalasi `--try` siz ham o'tkaziladi, natija eslab qolinadi va buyruq, reja yoki ruxsatlar o'zgarsagina takrorlanadi. Rejadagi kamchiliklarni bilib turib boshlash uchun `--accept-plan` qo'shing. Claude ichidagi `/common:afk` buni o'zi qiladi va xato chiqsa, tuzatishni taklif qiladi.

Haqiqiy ishga tushirishda ular birinchi Claude sessiyasidan oldin `main` dagi kodda sinab ko'riladi: biror buyruq yiqilsa, loop token sarflamay to'xtaydi. Reja aynan yiqilgan testlarni tuzatish haqida bo'lsa, `--no-baseline` qo'shing.

## 3. Loyiha turiga qarab

### JS/TS loyiha, `package.json` ildizda

Qo'shimcha parametr kerak emas: paket menejeri, lint, typecheck, test va build o'zi topiladi. Testlarga `.env` kerak bo'lsa:

```bash
bash "$AFK" docs/plan-phase-<nom>.md --setup 'cp "$AFK_SOURCE/.env" . && npm ci' --dry-run
```

### Laravel, Docker ichida

```bash
export DR='docker run --rm -u "$(id -u):$(id -g)" --network <tarmoq> -e HOME=/tmp -e DB_HOST=<baza konteyneri> -e DB_DATABASE=<test bazasi> -v "$PWD":/var/www/html <image>'

bash "$AFK" docs/plan-phase-<nom>.md \
  --setup "cp .env.example .env && $DR sh -c 'composer install --no-interaction --quiet && php artisan key:generate'" \
  --check "$DR php artisan test" \
  --dry-run
```

`/setup-permissions` yoqilgan bo'lsa, sessiyalar sandbox'da ishlaydi. Har `--check` skriptga (`.claude/afk/<nom>/checks/`) yoziladi va faqat shu skriptlar sandbox'dan tashqarida, ruxsat so'ramasdan ishlaydi, shuning uchun buyruq istalgan ko'rinishda bo'lishi mumkin. Boshqa `docker run` yopiq. Ketishdan oldin `--try` bilan sinang.

Testlarga alohida yoqilgan server yoki ro'yxatda yo'q sayt kerak bo'lsa, `--no-sandbox` bering: faqat loop sessiyalarida sandbox o'chadi, fayl cheklovlari va xavfli buyruqlar taqiqi qoladi. Bu himoyani kamaytiradi, shuning uchun faqat kerak bo'lganda ishlating.

### Monorepo: Laravel API, web va mobil

`DR` yuqoridagidek, faqat `-v "$PWD/apps/api":/var/www/html` bilan.

```bash
bash "$AFK" docs/plan-phase-<nom>.md \
  --setup "cp apps/api/.env.example apps/api/.env && $DR sh -c 'composer install --no-interaction --quiet && php artisan key:generate' && pnpm -C apps/web install --frozen-lockfile && npm --prefix apps/mobile ci" \
  --check "$DR php artisan test" \
  --check "pnpm -C apps/web build" \
  --check "pnpm -C apps/web lint" \
  --check "cd apps/mobile && npx tsc --noEmit" \
  --check "npm --prefix apps/mobile run lint" \
  --pr-check "pnpm -C apps/web exec playwright test --reporter=line" \
  --pr-check "cd apps/mobile && npx playwright test --reporter=line" \
  --dry-run
```

### Loop sekin ishlasa

- **To'liq e2e'ni `--pr-check` ga bering**, `--check` ga emas. Har issue'da sessiya faqat o'zgargan qismning spec'larini ishlatadi, to'liq e2e esa faza oxirida, PR review'idan oldin bir marta ishlaydi. Uni skript bajaradi, token sarflanmaydi. Kamchiligi: boshqa joyda buzilgan narsa faza oxirida bilinadi.
- **Testlarni parallel qiling:** Playwright'da `fullyParallel: true` va `workers`, Laravel'da `php artisan test --parallel` (`brianium/paratest` va baza foydalanuvchisiga `CREATEDB` kerak).
- **E2e'ni o'z porti bilan, tayyor build'da ishlating.** Dev server sahifalarni testlar paytida yig'adi, ochiq turgan boshqa server esa boshqa kodni tekshirtirib qo'yishi mumkin.
- **Qoidani loyihaning `CLAUDE.md` fayliga ham yozing:** `code-review` alohida agentda ishlaydi va skill qoidalarini ko'rmaydi, `CLAUDE.md` ni ko'radi. Tekshiruv skriptlarini unga loop o'zi aytadi.
- **Kompyuterni zaryadga ulang**, `performance` rejimini yoqing. Batareyada testlar ikki baravargacha sekinlashishi mumkin.

### Ruxsatlar qayerdan olinadi

Loop ruxsatlarini o'zi beradi, loyihadagi `.claude/settings.json` ga `git commit` yoki `git push` ni qo'shish shart emas. Bu fayl loop papkasida yashiriladi (git'da o'zgarmaydi), mazmuni esa sessiyaga loop orqali beriladi. Undan faqat commit va push'ni to'sadigan `ask` va `deny` qoidalari olib tashlanadi, qaysilari ekani log'da yoziladi. Boshqa qoidalar, hook va plugin'lar qoladi.

Sessiya faqat `feat/<nom>-*` branch'lariga push qila oladi: asosiy branch'ga push, force push va PR merge yopiq. Foydalanuvchi sozlamangiz (`~/.claude/settings.json`) to'liq kuchda qoladi: u commit yoki push'ni to'ssa, loop boshlanmaydi.

## 4. Buyruq yozishdagi tuzoqlar

- **`DR` bitta tirnoqda (`'...'`) yoziladi.** Shunda `$PWD` loop'ning ish papkasida ochiladi. Qo'sh tirnoqda u asosiy papkangizga aylanib qoladi va testlar boshqa kodni tekshiradi.
- **`$DR` ishlatilgan `--setup` va `--check` qo'sh tirnoqda (`"..."`) yoziladi**, aks holda `DR` ochilmaydi (yoki `export` qilingan bo'lishi kerak).
- **`docker compose exec` ishlatmang.** U asosiy papkaga ulangan konteynerda ishlaydi, loop'ning kodini ko'rmaydi.
- **Alohida test bazasi bering.** Testlar bazani tozalashi mumkin, dev yoki production bazani ko'rsatmang.
- `--check` ni bir necha marta berish mumkin. Bittasi berilsa ham, avtomatik topish o'chadi: kerakli tekshiruvlarning hammasini yozing.
- Buyruqni bir qatorga yozsangiz, `\` belgilarini olib tashlang.
- **Uzun buyruqni terminaldan (masalan, Claude javobidan) nusxalamang.** Qator ekranga sig'magan joyda satr uzilishi qo'shilib, buyruq buziladi. Uni faylga yozib, `bash <fayl>` bilan ishga tushiring. `/common:afk` buyruqni o'zi `.claude/afk/<nom>.sh` ga yozadi.

## 5. Loop nimani bajaradi

Topshiriqlar **rejadagi `- [ ]` qatorlardan** olinadi, milestone'dan emas. GitHub'da milestone'ga keyin qo'shilgan issue o'zi bajarilmaydi. Uni loop'ga berish uchun:

1. Reja faylida kerakli fazaga issue sarlavhasi bilan bir xil matnda `- [ ] ...` qatorini qo'shing.
2. Issue'ni shu fazaning milestone'iga qo'ying.
3. Rejani `main` ga merge qiling. Loop allaqachon boshlangan bo'lsa, `afk/<nom>` branch'iga ham: u rejani o'sha yerdan o'qiydi.

## 6. Ishlayotgan paytda

| Kerak | Buyruq |
|---|---|
| Jurnalni kuzatish | `tail -f .claude/afk/<nom>/afk.log` |
| Token sarfi | `column -t -s $'\t' .claude/afk/<nom>/usage.tsv` |
| To'xtatish | Loop terminalida `Ctrl+C` |
| Davom ettirish | O'sha buyruqni qayta bering, bajarilganlari qaytarilmaydi |

`<nom>` reja faylining nomi, `plan-phase-` siz. Loop yonma-yon `<loyiha>-afk-<nom>` papkasida ishlaydi, shuning uchun asosiy papkada ishlayverishingiz mumkin. Terminalni yopmang.

### Jarayonni tekshirish

Buyruqlar faqat o'qiydi, loop'ga xalaqit bermaydi. Loyiha papkasida, boshqa terminalda bering. Avval reja nomini yozib qo'ying:

```bash
N=<nom>
```

**1. Qaysi topshiriqda va tekshiruvlar o'tdimi?** `✓` o'tgan, `O'tmadi` qayta urinilyapti, `✗` faza chetga qo'yilgan, `TO'XTADI` loop to'xtagan.

```bash
tail -n 15 .claude/afk/$N/afk.log
```

**2. Claude hozir nima qilyapti?** Oxirgi sessiyaning so'nggi qadamlari:

```bash
F=$(ls -t .claude/afk/$N/*.jsonl | head -1)
grep -oE '"description":"[^"]+' "$F" | uniq | tail -n 10
```

**3. Qotib qolmaganmi?** Fayl oxirgi marta qachon yozilgani va hozirgi vaqt. Uzun test paytida farq 10 daqiqagacha bo'lishi mumkin, bu normal.

```bash
ls -l "$F"; date
```

**4. Qanday kod yozildi?** Commit'lar va hali commit qilinmagan fayllar:

```bash
W=../$(basename "$PWD")-afk-$N
git -C "$W" log --oneline -5
git -C "$W" status --short
```

**5. Oxirgi tekshiruv nega yiqildi?** Oxirgi `--setup` yoki `--check` ning to'liq chiqishi:

```bash
tail -n 40 .claude/afk/$N/check.log
```

### Xabarlar

Log'ni kuzatib turish shart emas. Loop faza tugaganda, yiqilganda, limit tugaganda va to'xtaganda o'zi xabar beradi. Sessiya uzoq davom etsa, log'ga har 10 daqiqada `... ishlayapti` qatori yoziladi. Faza yiqilsa, loop tekshiruvlarni `afk/<nom>` ning o'zida ham sinaydi: u yerda ham o'tmasa, sabab umumiy, shuning uchun keyingi fazaga token sarflamay to'xtaydi. Claude'ga tekshiruv, `git commit` yoki `git push` ga ruxsat berilmasa ham darhol to'xtaydi, yarim qolgan ish saqlanadi va keyingi ishga tushirishda qaytariladi.

### Xabarlarni Telegram'da olish

Server kerak emas, loop xabarni kompyuteringizdan yuboradi. Bir marta sozlanadi va hamma loyihada ishlaydi:

1. Telegram'da `@BotFather` ga `/newbot` yozib, bot oching va tokenini oling.
2. Oddiy terminalda (Claude ichida emas) `bash "$AFK" --telegram-setup` ni ishga tushiring, tokenni qo'ying, chiqqan havolani ochib, **Start** bosing.

Tokenni chatga yozmang va repo'ga qo'shmang. U `~/.config/afk/telegram` da, faqat siz o'qiy oladigan faylda saqlanadi. O'chirish uchun shu faylni o'chiring. Xabarda reja va faza nomi, yiqilish sababi va PR havolasi bo'ladi. Kompyuter o'chsa yoki internet uzilsa, xabar kelmaydi.

## 7. Tugagandan keyin

1. `main` ga ochilgan yakuniy PR'ni ko'rib chiqing va o'zingiz merge qiling. Issue'lar shunda yopiladi.
2. Vaqtinchalik `<loyiha>-afk-<nom>` papkasini o'chiring. Loop uni o'zi o'chirmaydi, hamma faza tugagach, tayyor buyruqni jurnal oxirida chiqaradi:
   ```bash
   git worktree remove ../<loyiha>-afk-<nom>
   ```
   Papkada commit qilinmagan o'zgarish bo'lsa, git o'chirmaydi va xabar beradi.

Ba'zi fazalar yiqilsa, yakuniy PR ochilmaydi. Jurnal oxiridagi `✗` sababini hal qilib, buyruqni qayta bering.

## 8. Boshlanishdagi xatolar

| Xabar | Yechim |
|---|---|
| `... fayli origin/main da yo'q` | Reja, PRD va research'ni `main` ga merge qiling |
| `milestone'i yo'q` | Claude ichida `/common:issues docs/plan-phase-<nom>.md` |
| `package.json yo'q` yoki `test buyrug'i yo'q` | Tekshiruvlarni `--check` bilan bering |
| `ANTHROPIC_API_KEY ... o'rnatilgan` | `unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN` |
| `ichida satr uzilishi bor` | Buyruqni bir qatorga keltiring yoki faylga yozib ishga tushiring |
| `tekshiruv ... ning o'zida o'tmadi` | `--try` da yoki ishga tushirishda chiqadi. Xabar ostidagi xatoni tuzating: buyruqda yoki ko'rsatilgan branch'dagi kodda |
| `ruxsat berilmadi` yoki `ishga tushira olmadi` | Xabardagi sabab yoki log'ga qarab ruxsat sozlamalarini (`deny`, `ask`, `autoMode`) tuzating va `--try` bilan sinang |
| `git commit yoki push'ga yo'l qo'ymaydi` | Xabarda ko'rsatilgan `ask` yoki `deny` qoidasini `~/.claude/settings.json` dan oling |
| `repetitsiya o'tmadi` | Qavs ichida qaysi qadam o'tmagani yozilgan. Sababini tuzatib, `--try` bilan sinang |
| `Rejada loop'ni to'xtatadigan joylar bor` | Ro'yxatdagilarni hal qilib, `main` ga (yoki bor bo'lsa, `afk/<nom>` ga) merge qiling, yoki `--accept-plan` bilan boshlang |
| `ga PR ochiq` | Shu fazaning eski PR'ini merge qiling yoki yoping |
| `gh repo'ni o'qiy olmadi` | `gh auth login` |

Buyruqni o'zingiz yozgingiz kelmasa, Claude ichida `/common:afk docs/plan-phase-<nom>.md` ni bering: u loyihani tekshiradi, buyruqni `.claude/afk/<nom>.sh` ga yozadi va sinab ko'radi. Soddaroq zaxira variant: [Ralph](ralph.md).
