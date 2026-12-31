Sandbox yoqilgan bo'lishi mumkin. Shuning uchun:
- `git status`, `git fetch`, `git pull`, `git push`, `gh`, `docker compose` va tekshiruv skriptlarini alohida buyruq qilib ber: `cd`, `&&`, `;` yoki `|` bilan ulansa, ular tarmoq, login yoki Docker'siz qoladi.
- Boshqa buyruqqa ulangan `git status` da `.bashrc`, `.gitconfig`, `.mcp.json`, `.vscode` kabi ortiqcha fayllar ko'rinsa, ular sandbox'niki: e'tibor berma, o'chirma, commit qilma. Papka tozaligini alohida `git status --short` bilan tekshir.
- Server va unga ulanadigan testni bitta buyruqda ishga tushir: boshqa buyruqda yoqilgan server ko'rinmaydi.
- Vaqtinchalik faylni `/tmp` ga emas, `$TMPDIR` ga yoz.
- `.env` ni ochma, kalit nomlarini `.env.example` dan ol.
- Ruxsat berilmagan ishni boshqa yo'l bilan bajarma. Usiz davom etib bo'lmasa, to'xta va aynan nima yopilganini ayt.
