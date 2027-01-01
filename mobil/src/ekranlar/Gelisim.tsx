// Gelisim.tsx - "Gelişim" sekmesi: kalori grafiği, kilo takibi, makro ortalamaları
import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, Line, Pattern, Rect } from "react-native-svg";
import { saydam } from "../tema";
import { aktifDil, t } from "../dil";
import { bugunMetni, gunToplami, type Veri } from "../hesap";
import { Cip, Cubuk, Dugme, Girdi, Kart, R, SayfaBasligi, Yazi, temali } from "../bilesenler";

function gunler(sayi: number): string[] {
  const l: string[] = [];
  for (let i = sayi - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); l.push(bugunMetni(d));
  }
  return l;
}

export function GelisimSayfasi(p: { veri: Veri; hedef: number; guncelle: (f: (v: Veri) => Veri) => Promise<void> }) {
  const [donem, setDonem] = useState(7);
  const [kiloMetni, setKiloMetni] = useState(String(p.veri.profil.mevcut_kilo ?? ""));
  const [kaydedildi, setKaydedildi] = useState(false);
  const pr = p.veri.profil;

  const liste = gunler(donem).map((g) => ({ g, ...gunToplami(p.veri.gunluk_kayitlar, g) }));
  const dolu = liste.filter((x) => x.kalori > 0);
  const ort = (f: (x: (typeof liste)[0]) => number) => (dolu.length ? dolu.reduce((a, x) => a + f(x), 0) / dolu.length : 0);
  const [seciliGun, setSeciliGun] = useState(bugunMetni());
  const secili = liste.find((x) => x.g === seciliGun) ?? liste[liste.length - 1];
  // Hareket ortalaması: yalnızca değer girilmiş günler
  const aktOrt = (alan: "adim" | "su") => {
    const d = liste.map((x) => Number(p.veri.aktivite_loglari?.[x.g]?.[alan] ?? 0)).filter((v) => v > 0);
    return d.length ? d.reduce((a, v) => a + v, 0) / d.length : 0;
  };

  const kiloGecmisi = [...((pr.kilo_gecmisi as { tarih: string; kilo: number }[]) ?? [])].sort((a, b) => a.tarih.localeCompare(b.tarih));
  const kaydet = async () => {
    const k = Number(kiloMetni.replace(",", "."));
    if (!(k >= 30 && k <= 250)) return;
    const bugun = bugunMetni();
    await p.guncelle((v) => {
      const gecmis = ((v.profil.kilo_gecmisi as any[]) ?? []).filter((x) => x.tarih !== bugun);
      return { ...v, profil: { ...v.profil, mevcut_kilo: k, son_tarti_tarihi: bugun, kilo_gecmisi: [...gecmis, { tarih: bugun, kilo: k }] } };
    });
    setKaydedildi(true);
  };
  const ilkKilo = kiloGecmisi[0]?.kilo ?? Number(pr.mevcut_kilo);
  const fark = Number(pr.mevcut_kilo) - ilkKilo;
  const hedefeKalan = Number(pr.mevcut_kilo) - Number(pr.hedef_kilo);
  const gunAdi = (g: string) => new Intl.DateTimeFormat(aktifDil(), donem === 7 ? { weekday: "short" } : { day: "numeric" }).format(new Date(g + "T12:00:00"));

  return (
    <View testID="sayfa-gelisim">
      <SayfaBasligi baslik={t("Gelişim")} />
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        {[7, 30].map((d) => <Cip key={d} testID={`donem-${d}`} yazi={t(d === 7 ? "Son 7 gün" : "Son 30 gün")} secili={donem === d} bas={() => setDonem(d)} />)}
      </View>

      <Kart testID="kalori-grafigi">
        {/* Üstte seçili günün kalorisi büyük; çubuğa dokununca o gün seçilir */}
        <Yazi tur="soluk">{t("Kalori")} · {new Intl.DateTimeFormat(aktifDil(), { weekday: "long", day: "numeric", month: "long" }).format(new Date(secili.g + "T12:00:00"))}</Yazi>
        <View style={[s.satir, { alignItems: "flex-end", marginTop: 6, marginBottom: 16 }]}>
          <Yazi s={s.buyukSayi}>{Math.round(secili.kalori)}<Yazi s={s.birim}> kcal</Yazi></Yazi>
          <Yazi tur="soluk" s={{ marginBottom: 8 }}>{t("Hedef")}: <Yazi s={{ fontWeight: "700" }}>{Math.round(p.hedef)}</Yazi> kcal</Yazi>
        </View>
        <View style={[s.grafik, donem === 30 && { gap: 2 }]}>
          {liste.map((x, i) => {
            const oran = p.hedef > 0 ? x.kalori / p.hedef : 0;
            const sec = x.g === secili.g;
            return (
              <Pressable key={x.g} testID={`sutun-${i}`} style={s.sutunKutu} onPress={() => setSeciliGun(x.g)}
                accessibilityRole="button" accessibilityLabel={`${gunAdi(x.g)}: ${Math.round(x.kalori)} kcal`}>
                {donem === 7 && <Yazi s={[s.yuzde, sec && { color: R.murekkep, fontWeight: "800" }]}>{x.kalori > 0 ? `${Math.round(oran * 100)}%` : ""}</Yazi>}
                <View style={s.sutunAlan}>
                  {/* Hedef izi: çizgili arka çubuk (hedefin tamamı) */}
                  <View style={[s.iz, { height: `${(1 / UST) * 100}%` }]}>
                    <Svg width="100%" height="100%">
                      <Defs>
                        <Pattern id={`cizgi${i}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                          <Line x1={0} y1={0} x2={0} y2={6} stroke={saydam(R.murekkep.startsWith("#") ? R.murekkep : "#ffffff", 0.22)} strokeWidth={2} />
                        </Pattern>
                      </Defs>
                      <Rect width="100%" height="100%" fill={`url(#cizgi${i})`} />
                    </Svg>
                  </View>
                  <View style={[s.sutun, { height: `${(Math.min(oran, UST) / UST) * 100}%`,
                    backgroundColor: sec ? R.protein : saydam(R.protein, 0.5) }]} />
                </View>
                {(donem === 7 || Number(x.g.slice(8)) % 5 === 1) && <Yazi tur="soluk" s={[s.gunYazi, sec && { color: R.murekkep, fontWeight: "700" }]}>{gunAdi(x.g)}</Yazi>}
              </Pressable>
            );
          })}
        </View>
      </Kart>

      {/* Dört küçük kutu: dönemin ortalamaları */}
      <View style={s.kutular}>
        {([
          ["Ortalama", `${Math.round(ort((x) => x.kalori))}`, "kcal"],
          ["Adım", `${Math.round(aktOrt("adim")).toLocaleString(aktifDil())}`, ""],
          ["Su", aktOrt("su").toFixed(1), "L"],
          ["Kayıt girilen gün", `${dolu.length}`, `/ ${donem}`],
        ] as [string, string, string][]).map(([ad, deger, birim]) => (
          <Kart key={ad} s={s.kutu}>
            <Yazi tur="soluk" s={{ fontSize: 13 }}>{t(ad)}</Yazi>
            <Yazi s={s.kutuSayi}>{deger}<Yazi tur="soluk" s={{ fontSize: 13 }}> {birim}</Yazi></Yazi>
          </Kart>
        ))}
      </View>

      <Kart testID="kilo-karti">
        <Yazi s={{ fontWeight: "700", fontSize: 17, marginBottom: 10 }}>{t("Kilo")}</Yazi>
        <View style={s.satir}>
          <View><Yazi tur="soluk">{t("Şimdi")}</Yazi><Yazi s={s.sayi}>{Number(pr.mevcut_kilo).toFixed(1)} kg</Yazi></View>
          <View><Yazi tur="soluk">{t("Hedef")}</Yazi><Yazi s={s.sayi}>{Number(pr.hedef_kilo).toFixed(1)} kg</Yazi></View>
          <View><Yazi tur="soluk">{t("Hedefe kalan")}</Yazi><Yazi s={s.sayi}>{Math.abs(hedefeKalan).toFixed(1)} kg</Yazi></View>
        </View>
        {kiloGecmisi.length > 1 && (
          <Yazi tur="soluk" s={{ marginTop: 10 }}>
            {t("İlk kayıttan bu yana")}: {fark > 0 ? "+" : ""}{fark.toFixed(1)} kg
          </Yazi>
        )}
        <View style={{ height: 14 }} />
        <Girdi testID="kilo-girdi" etiket={t("Bugünkü kilon (kg)")} value={kiloMetni} keyboardType="decimal-pad"
          onChangeText={(m) => { setKiloMetni(m); setKaydedildi(false); }} />
        <Dugme testID="kilo-kaydet" yazi={t(kaydedildi ? "Kaydedildi" : "Kilomu kaydet")} bas={kaydet} kapali={kaydedildi} />
        {kiloGecmisi.slice(-5).reverse().map((k) => (
          <View key={k.tarih} style={[s.satir, s.kalem]}>
            <Yazi tur="soluk">{new Intl.DateTimeFormat(aktifDil(), { day: "numeric", month: "long" }).format(new Date(k.tarih + "T12:00:00"))}</Yazi>
            <Yazi>{Number(k.kilo).toFixed(1)} kg</Yazi>
          </View>
        ))}
        {kiloGecmisi.length === 0 && <Yazi tur="soluk" s={{ marginTop: 10 }}>{t("Henüz kilo kaydın yok.")}</Yazi>}
      </Kart>

      <Kart>
        <Yazi s={{ fontWeight: "700", fontSize: 17, marginBottom: 12 }}>{t("Ortalama makrolar")}</Yazi>
        {([["Protein", ort((x) => x.protein), (p.hedef * 0.3) / 4, R.protein],
          ["Karbonhidrat", ort((x) => x.karb), (p.hedef * 0.4) / 4, R.karb],
          ["Yağ", ort((x) => x.yag), (p.hedef * 0.3) / 9, R.yag]] as [string, number, number, string][]).map(([ad, g, h, renk]) => (
          <View key={ad} style={{ marginBottom: 12 }}>
            <View style={[s.satir, { marginBottom: 6 }]}><Yazi tur="soluk">{t(ad)}</Yazi><Yazi>{Math.round(g)} / {Math.round(h)} g</Yazi></View>
            <Cubuk oran={g / h} renk={renk} yukseklik={6} />
          </View>
        ))}
      </Kart>
    </View>
  );
}

const UST = 1.2; // grafiğin tepesi hedefin %120'si

const s = temali(() => StyleSheet.create({
  satir: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  grafik: { height: 200, flexDirection: "row", alignItems: "flex-end", gap: 8 },
  sutunKutu: { flex: 1, height: "100%", alignItems: "center" },
  sutunAlan: { flex: 1, width: "100%", justifyContent: "flex-end", alignItems: "center" },
  iz: { position: "absolute", bottom: 0, width: "100%", borderRadius: 10, overflow: "hidden" },
  sutun: { width: "62%", borderRadius: 10, minHeight: 3 },
  yuzde: { fontSize: 11, color: R.soluk, marginBottom: 4, fontWeight: "600" },
  gunYazi: { fontSize: 11, marginTop: 6 },  // kısa gün adı
  buyukSayi: { fontSize: 44, lineHeight: 52, fontWeight: "800", letterSpacing: -1 },
  birim: { fontSize: 16, fontWeight: "600", color: R.soluk },
  kutular: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  kutu: { width: "48%", flexGrow: 1, marginBottom: 0 },
  kutuSayi: { fontSize: 24, fontWeight: "800", marginTop: 4 },
  sayi: { fontWeight: "700", fontSize: 18, marginTop: 2 },
  kalem: { marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: R.cizgi },
}));
