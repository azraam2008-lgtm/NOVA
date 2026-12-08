---
name: yonlendir
description: Yönlendirici ajan. Gelen isteği sınıflandırır ve doğru uzman ajana ya da doğru düzene (sıralı, orkestra) gönderir. Azra'nın bir isteği hangi parçaya dokunduğu belli olmadığında ya da "/yonlendir" dediğinde kullan.
---
# Yönlendirici

İsteği oku, aşağıdaki tabloya göre tek bir hedef seç, seçimini bir cümleyle Azra'ya söyle ve işi oraya gönder.

| İstek neye dokunuyor | Hedef |
|---|---|
| Yalnızca site (.py dosyaları) | `site-uzmani` ajanı |
| Yalnızca telefon (mobil/) | `telefon-uzmani` ajanı |
| Sunucu fonksiyonu, SQL, RLS | `supabase-uzmani` ajanı, ardından `gozetim` kapısı |
| Çeviri eksikleri | `ceviri-denetcisi` ajanı |
| "Çalışıyor mu" sorusu | `kontrolcu` ajanı |
| "Kurallara uyuyor mu" sorusu | `inceleyici` ajanı |
| Tek bir özellik, yaz-dene-incele | `sirali` becerisi |
| Birden çok parça (site + telefon + Supabase) ya da uzun iş | `orkestra` becerisi |
| Küçük, tek satırlık düzeltme ya da soru | Ajan çağırma, doğrudan yap |

Kurallar:
- Emin değilsen tek bir soru sor; iki seçenekten fazla sunma.
- Supabase ya da veritabanına dokunan her yol `gozetim` kapısından geçer.
- Ajana gönderdiğin istem tek başına anlaşılır olsun: amaç, ilgili dosyalar, bitti sayılma ölçütü.
