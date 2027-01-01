---
name: setup-server
description: "Loyiha uchun .claude/server.json yozadi: server MCP qaysi konteyner, log, health manzil va bazani o'qishini belgilaydi."
argument-hint: "[local | user@host]"
disable-model-invocation: true
---

# Server MCP'ni sozlash

Sozla: $ARGUMENTS

`info` (holat, log, health) va `db` (PostgreSQL, faqat o'qish) MCP serverlari loyihadagi `.claude/server.json` ni o'qiydi:

```json
{
  "targets": {
    "local": {
      "containers": ["shop-app-1", "shared-postgres"],
      "logs": {
        "laravel": "storage/logs/laravel.log",
        "nginx": "shop-nginx-1:/var/log/nginx/error.log"
      },
      "health": { "api": "http://localhost:8080/up" },
      "database": { "container": "shared-postgres", "user": "claude_ro", "name": "shop" }
    },
    "staging": {
      "ssh": "deploy@staging.example.com",
      "units": ["nginx", "php8.4-fpm"],
      "logs": { "laravel": "/var/www/shop/storage/logs/laravel-{date}.log" },
      "database": { "host": "127.0.0.1", "port": 5432, "user": "claude_ro", "name": "shop" }
    }
  }
}
```

| Maydon | Ma'nosi |
|---|---|
| `ssh` | Bo'lmasa, shu kompyuter. Bo'lsa, hamma buyruq o'sha serverda ishlaydi. SSH kalit oldindan sozlangan bo'lsin, parol so'ralmaydi |
| `containers` | Docker konteyner **nomlari** (`docker ps --format '{{.Names}}'`), compose servis nomi emas |
| `units` | Docker'siz server uchun systemd servislari |
| `logs` | Faqat `.log` fayl. `konteyner:/yo'l` konteyner ichida, `{date}` bugungi sana |
| `health` | Shu kompyuterdan so'raladigan manzil |
| `database` | `container` bo'lsa, `psql` o'sha konteynerda ishlaydi, bo'lmasa serverning o'zida |

Birinchi server standart hisoblanadi.

## Ish tartibi

1. **Aniqla.** `compose.yml`, `.env.example`, route'lar va `docker ps` dan nomlarni top. `.env` ni ochma, baza nomini so'rab ol.
2. **Ko'rsat va tasdiq ol**, keyin yoz. Fayl bor bo'lsa, faqat yetishmaganini qo'sh. Parol yozma: faylda parol maydoni yo'q.
3. **Baza roli.** `db` superuser bilan ishlashni rad etadi. Quyidagi SQL'ni foydalanuvchiga ber, o'zing ishga tushirma:
   ```sql
   CREATE ROLE claude_ro LOGIN;
   GRANT CONNECT ON DATABASE shop TO claude_ro;
   GRANT USAGE ON SCHEMA public TO claude_ro;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO claude_ro;
   ALTER DEFAULT PRIVILEGES FOR ROLE <migration roli> IN SCHEMA public GRANT SELECT ON TABLES TO claude_ro;
   ```
   Postgres konteynerida lokal ulanish odatda parolsiz ishlaydi. Parol kerak bo'lsa, `psql` ishlaydigan joydagi `~/.pgpass` ga yoziladi. Shaxsiy ma'lumotli jadvalga `SELECT` bermasa ham bo'ladi.
4. **Tekshir.** `targets`, `status` va `logs` ni bir martadan chaqir. MCP ko'rinmasa, `/mcp` ni ochishni ayt.

## Foydalanuvchiga ayt

- Log va so'rov natijasi Claude'ga yuboriladi. Loglardagi parol va tokenlar yashiriladi, lekin hammasi emas. Mijozlar ma'lumoti bor production bazasini ulashdan oldin o'ylab ko'r.
- MCP serverlar Claude sandbox'idan tashqarida ishlaydi. Shuning uchun ularda yozadigan yoki ixtiyoriy buyruq bajaradigan vosita yo'q.
