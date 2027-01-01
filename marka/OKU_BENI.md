# NV amblemi

Azra'nın çiziminden vektör olarak yeniden çizildi; şekil değiştirilmez, yalnızca renk ve boyut ayarlanır.

- `amblem.py`: SVG üreticisi (`svg()`), tema renkleri `VARYANTLAR` ve Koyu Cam tonları `KOYU`. Koyu Cam için seçilen: `KOYU[1]` (inci ve gümüş).
- `NV_amblem_vektor.svg`: Koyu Cam, inci ve gümüş. `NV_magaza_simgesi_1024.png`: mağaza simgesi (sabit, köşeler düz).
- `temalar/`: her temanın amblemi (1024, köşeler yuvarlak).
- `anim.css`, `anim_uret.py`, `kare.js`: açılış animasyonu; kare kare çizilip ffmpeg ile videoya çevrilir.
- `png.js`: SVG'den PNG.

Uygulamada amblem seçili temanın rengini alır; mağaza simgesi her zaman Koyu Cam, inci ve gümüş.
