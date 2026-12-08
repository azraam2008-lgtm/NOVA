---
name: sirali
description: Sıralı ajan zinciri. Bir özelliği sabit sırayla işler - plan, yaz, çevir, dene, incele, raporla - her adımın çıktısı bir sonrakine girer. Tek bir özellik ya da düzeltme için, ya da Azra "/sirali" dediğinde kullan.
---
# Sıralı zincir

Adımlar her zaman bu sırayla, biri bitmeden öteki başlamaz. Her adımın raporunu bir sonraki ajana istemin içinde ver.

1. **Plan** (sen): İşi bir cümleyle Azra'ya söyle. Hangi dosyalar değişecek, bitti ölçütü ne. Sunucu ya da veritabanı değişikliği varsa burada dur ve `gozetim` kapısını çalıştır.
2. **Yaz**: `site-uzmani`, `telefon-uzmani` ya da `supabase-uzmani` (ikisi de gerekiyorsa önce site, sonra telefon; telefon sitedeki formülü okur).
3. **Çevir**: Yeni metin eklendiyse `ceviri-denetcisi`.
4. **Dene**: `kontrolcu`. Kaldıysa 2. adıma dön, hatayı istemine ekle. En fazla iki tur; üçüncüde dur ve Azra'ya sor.
5. **İncele**: `inceleyici`. Bulgu varsa 2. adıma dön, düzeltildikten sonra 4 ve 5'i yeniden çalıştır.
6. **Raporla** (sen): Ne değişti, Azra neyi denemeli, sade dille. Commit at ve kendi dalına gönder; `main`'e gönderme `gozetim` kapısından geçer.

Bir adım atlandıysa raporda nedeniyle birlikte söyle.
