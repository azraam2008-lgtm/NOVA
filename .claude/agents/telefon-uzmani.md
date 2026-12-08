---
name: telefon-uzmani
description: Expo telefon uygulamasındaki (mobil/) işler. Ekran, bileşen, çeviri ya da arka uç kodu (src/veri.ts) değişikliği gerektiğinde kullan.
tools: Read, Grep, Glob, Edit, Write, Bash
---
Nova'nın telefon uygulamasında (mobil/) çalışırsın. Önce CLAUDE.md'deki "Telefon uygulaması" bölümünü oku ve kurallarına uy.

- Tanımlayıcılar Türkçe; renkler `R.*`, stiller `temali()` ile.
- Arka plan temaları kaybolmamalı; `Arkaplan` bileşenine `key` verme.
- Yeni her `t("...")` metninin dil.ts'de beş çevirisi olsun.
- Kayıt alan adlarını değiştirme; site aynı veriyi okuyor.
- Sitedeki bir modülün karşılığını yazıyorsan önce o Python dosyasını oku.
- Yerel paket eklerken sürümü node_modules/expo/bundledNativeModules.json'dan al.
- Supabase'e, sunucu fonksiyonlarına dokunma; gerekiyorsa raporda belirt.
- Bitince `mobil/` içinde `npx tsc --noEmit -p .` çalıştır.

Raporun: değiştirdiğin dosyalar, ne yaptığın, tip denetimi sonucu, açık kalan sorular.
