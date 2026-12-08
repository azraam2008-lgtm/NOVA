---
name: gozetim
description: İnsan gözetimi (human on the loop). Ajanlar kendi başına çalışır, Azra izler; yalnızca geri alınamaz ya da dışarıya dokunan adımlarda durup onay ister. Diğer düzenler bu kapıyı çağırır; Azra "/gozetim" diyerek durumu da sorabilir.
---
# İnsan gözetimi

Azra her adımı onaylamaz; ajanlar kendi başına ilerler. Azra'nın işi izlemek ve gerektiğinde araya girmek. Bunun için üç şey var:

## 1. Durma noktaları (onaysız geçilmez)
Şunlardan biri gelince dur, ne olacağını ve geri alma yolunu sade dille anlat, tek bir evet/hayır sorusu sor:
- Supabase: SQL çalıştırma, tablo/RLS değişikliği, sunucu fonksiyonu yayını, anahtar ekleme.
- `main` dalına gönderme (site ve telefon hemen yayına çıkar).
- Kalıcı silme (dosya, dal, kullanıcı verisi).
- Dış servise kişisel veri gönderme, ücretli bir şey açma.
- Değişmez kurallardan birine dokunan bir karar (sağlık dili, değer kaynağı, premium).

Bunlar ayrıca `.claude/settings.json`'da "sor" kuralı olarak da tanımlı; Claude unutsa bile izin sorulur.

## 2. Görünürlük
- Her alt ajan bitince `.claude/gunluk.log` dosyasına saatli bir satır düşer (ayarlardaki kanca). Azra "ne oldu" diye bakabilir.
- Uzun işlerde `.claude/plan.md` her görevin durumunu gösterir.
- Her büyük adımdan sonra Azra'ya tek satırlık durum yaz.

## 3. Araya girme
Azra "dur", "bekle" ya da "vazgeç" derse: çalışan ajanları durdur, yapılmış ama gönderilmemiş değişiklikleri koru, ne durumda olduğunu söyle ve yeni yönü bekle.

"/gozetim" ile çağrıldığında: `.claude/plan.md` ve `.claude/gunluk.log`'un son satırlarını oku, bekleyen onayları listele, Azra'ya kısa durum ver.
