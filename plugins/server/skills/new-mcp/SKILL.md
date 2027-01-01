---
name: new-mcp
description: "Shablondan yangi MCP server yaratadi, ulaydi va tekshiradi. Foydalanuvchi o'z API'si, xizmati yoki vositasi uchun MCP yozishni so'raganda ishlat."
argument-hint: "<nom> <nima qilishi kerak>"
---

# Yangi MCP server

Yarat: $ARGUMENTS

## Avval o'yla

- Tayyor MCP yoki CLI (`gh`, `docker`) shu ishni qilsa, shuni ayt va davom etishdan oldin so'ra.
- Log, konteyner yoki PostgreSQL o'qish kerak bo'lsa, `/server:setup-server` yetadi.
- Vositalar kam va aniq bo'lsin: API'ning har endpoint'iga emas, foydalanuvchining savoliga bitta vosita. Odatda 2-5 ta.

## Ish tartibi

1. **Aniqla:** qaysi ma'lumot kerak, u qayerda (HTTP API, buyruq, fayl) va kirish kaliti qaysi environment o'zgaruvchisida. Bilib bo'lmaganini so'ra.
2. **Ko'chir.** Standart joy: loyihadagi `mcp/<nom>/`.
   ```bash
   mkdir -p mcp/<nom>
   cp "${CLAUDE_SKILL_DIR}/../../lib/mcp.js" "${CLAUDE_SKILL_DIR}/templates/server.js" mcp/<nom>/
   ```
   `package.json` da `"type": "module"` bo'lsa, ikkala faylni `.cjs` qilib nomla va `require` ni mosla. Mavjud papkaning ustidan yozma.
3. **Yoz.** `mcp.js` ga tegma, faqat `server.js` ni o'zgartir. HTTP, Docker buyrug'i va fayl uchun namuna shablon ichida, keraksizini o'chir.
4. **Tekshir:**
   ```bash
   printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"<vosita>","arguments":{}}}' | node mcp/<nom>/server.js
   ```
   Noto'g'ri argument va ishlamayotgan xizmat holatini ham sina: `isError: true` va tushunarli matn qaytsin.
5. **Ula.** Loyiha ildizidagi `.mcp.json` ga qo'sh, boshqa serverlarga tegma:
   ```json
   {
     "mcpServers": {
       "<nom>": {
         "command": "node",
         "args": ["${CLAUDE_PROJECT_DIR:-.}/mcp/<nom>/server.js"],
         "env": { "SHOP_API_TOKEN": "${SHOP_API_TOKEN}" }
       }
     }
   }
   ```
   Kalitning o'zini yozma, faqat o'zgaruvchi nomini. Faqat o'zi uchun kerak bo'lsa: `claude mcp add <nom> -- node <to'liq yo'l>`.
6. **Ayt:** Claude Code'ni qayta ochib, serverni tasdiqlash va `/mcp` da holatini ko'rish kerak.

## Qoidalar

- **Standart holatda faqat o'qish.** Yozadigan vosita foydalanuvchi so'raganda qo'shiladi, `readOnly: true` siz, alohida nom bilan. `readOnly` faqat belgi, himoyani kod va kalit huquqi beradi.
- **"Istalgan buyruq", "istalgan SQL" yoki "istalgan URL" vositasini yozma.** MCP sandbox'dan tashqarida ishlaydi.
- Argumentni shell matniga qo'shma: `execFile` va so'zlar ro'yxati. Nomni regex yoki `enum` bilan tekshir, `-` bilan boshlanmasin.
- `stdout` faqat protokol uchun: `console.log` serverni buzadi, log uchun `console.error`.
- Har tashqi so'rovga vaqt chegarasi qo'y, javobdan faqat kerakli maydonlarni qaytar. Kalit xato matniga ham chiqmasin.
- Tavsif Claude'ga vositani qachon tanlashni aytadi: nima qaytarishini aniq yoz.
