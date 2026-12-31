---
name: build
description: "Loyihani build qilib, natijasini aytadi: JS/TS (Next.js, Vite, NestJS) va Laravel frontend'i. Foydalanuvchi build qilishni yoki build o'tishini tekshirishni so'raganda ishlat. Xatoni tuzatmaydi."
---

# Build

1. **Paket menejeri** lock fayldan: `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn, `bun.lock` yoki `bun.lockb` → bun, aks holda npm. Monorepo'da kerakli paketni ildizdagi workspace buyrug'i bilan build qil.
2. **Buyruq:** `package.json` dagi `build` script'i. Bo'lmasa, o'rnatilgan freymvorkniki: `next build`, `vite build`, `nest build` (`npx --no-install` bilan). `CLAUDE.md` yoki `Makefile` da boshqa buyruq yozilgan bo'lsa, o'sha.
3. **Laravel:** PHP kodi build qilinmaydi. `package.json` da `build` bo'lsa, assetlarni build qil, bo'lmasa build kerak emasligini ayt. `config:cache` va `optimize` ni lokalda ishga tushirma: `.env` o'zgarishi va test sozlamalari e'tiborga olinmay qoladi.

**O'tsa:** qancha vaqt ketgani va chiqqan bo'lsa bundle hajmi. **Yiqilsa:** har xato uchun `fayl:qator`, sababi va taklif qilingan yechim. Foydalanuvchi so'ramasa, tuzatma.
