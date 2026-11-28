// Bugun.tsx - "Bugün" sekmesi: günün özeti, su ve öğünler
// Kalan kalori sitedeki gibi: hedef - yenen + hareketle kazanılan (adım x 0,04 + egzersiz)
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { aktifDil, t } from "../dil";
import { bugunMetni, gunToplami, ogunler, type Kayit, type Veri } from "../hesap";
import { Cubuk, Dugme, HalkaIc, Kart, R, Yazi, temali } from "../bilesenler";
import { MikroKarti, OrucKarti } from "./GunKartlari";
import { DengeKarti } from "./Denge";
import { gunHedefi } from "../denge";
import { type AdimDurumu } from "../adim";

/** Adım kartının altındaki not: sayının nereden geldiği ya da nasıl otomatik alınacağı */
export function adimNotu(d: AdimDurumu | null | undefined): string {
  if (d === "var") return t("iPhone'un hareket sensöründen otomatik alınıyor.");
  if (d === "izin_yok") return t("Adımlarını otomatik almak için iPhone Ayarlar > Gizlilik ve Güvenlik > Hareket ve Fitness'tan izin ver.");
  return t("Adımını Antrenman sekmesinden girebilirsin.");
}

/** Öğün kutusundaki harf. Arapçada "ال" takısı atlanır, yoksa bütün öğünler aynı harfle başlar. */
function basHarf(ad: string): string {
  const a = ad.startsWith("ال") && ad.length > 2 ? ad.slice(2) : ad;
  return a.charAt(0).toLocaleUpperCase(aktifDil());
}

export function hareketKalorisi(v: Veri, tarih: string) {
  const a = v.aktivite_loglari?.[tarih] ?? {};
  return Number(a.adim ?? 0) * 0.04 + Number(a.egzersiz_kalori ?? 0);
}

export function BugunSayfasi(p: { veri: Veri; tarih: string; hedef: number; guncelle: (f: (v: Veri) => Veri) => Promise<void>; dengeTetik?: number; adimDurumu?: AdimDurumu | null; ogunEkle?: (ogun: string) => void }) {
  const pr = p.veri.profil;
  const [acik, setAcik] = useState<string | null>(null);
  const gun = gunToplami(p.veri.gunluk_kayitlar, p.tarih);
  const hareket = hareketKalorisi(p.veri, p.tarih);
  const kalan = Math.round(p.hedef - gun.kalori + hareket);
  const su = Number(p.veri.aktivite_loglari?.[p.tarih]?.su ?? 0);
  const adim = Number(p.veri.aktivite_loglari?.[p.tarih]?.adim ?? 0);
  const dunTarih = (() => { const d = new Date(p.tarih + "T12:00:00"); d.setDate(d.getDate() - 1); return bugunMetni(d); })();
  const dun = p.veri.gunluk_kayitlar.filter((k) => k.Tarih === dunTarih);
  // Dünkü aynı öğünü bugüne kopyalar (sık yenen kahvaltılar için)
  const kopyala = (o: string) => p.guncelle((v) => ({
    ...v, gunluk_kayitlar: [...v.gunluk_kayitlar, ...v.gunluk_kayitlar.filter((k) => k.Tarih === dunTarih && k.Öğün === o).map((k) => ({ ...k, Tarih: p.tarih }))],
  }));
  const tarihYazisi = new Intl.DateTimeFormat(aktifDil(), { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  const sil = (k: Kayit) => p.guncelle((v) => {
    const i = v.gunluk_kayitlar.findIndex((x) => x.Tarih === k.Tarih && x.Öğün === k.Öğün && x.Tarif === k.Tarif && x.Kalori === k.Kalori);
    return i < 0 ? v : { ...v, gunluk_kayitlar: v.gunluk_kayitlar.filter((_, j) => j !== i) };
  });
  const suDegistir = (fark: number) => p.guncelle((v) => {
    const g = { adim: 0, su: 0, egzersiz_kalori: 0, ...(v.aktivite_loglari?.[p.tarih] ?? {}) };
    g.su = Math.max(0, Math.round((Number(g.su) + fark) * 100) / 100);
    return { ...v, aktivite_loglari: { ...v.aktivite_loglari, [p.tarih]: g } };
  });

  // Makro hedefleri sitedekiyle aynı: %30 protein, %40 karbonhidrat, %30 yağ
  const makro = (ad: string, g: number, hedefG: number, renk: string) => (
    <Kart s={s.makro} testID={`makro-${ad}`}>
      <View style={[s.serit, { backgroundColor: renk }]} />
      <Text style={s.kucukEtiket} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{t(ad)}</Text>
      <Text style={s.makroDeger} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {Math.round(g)}<Text style={s.makroHedef}> / {Math.round(hedefG)} g</Text>
      </Text>
      <View style={{ marginTop: 10 }}><Cubuk oran={g / hedefG} renk={renk} yukseklik={6} /></View>
    </Kart>
  );

  // Haftanın günleri (Pazartesi başlar); kayıt girilen günlerde nokta
  const bugunTarih = new Date(p.tarih + "T12:00:00");
  const pazartesi = new Date(bugunTarih); pazartesi.setDate(bugunTarih.getDate() - ((bugunTarih.getDay() + 6) % 7));
  const kayitliGunler = new Set(p.veri.gunluk_kayitlar.map((k) => k.Tarih));
  const hafta = Array.from({ length: 7 }, (_, i) => { const d = new Date(pazartesi); d.setDate(pazartesi.getDate() + i); return d; });
  const gunAdi = new Intl.DateTimeFormat(aktifDil(), { weekday: "short" });
  const dengeleme = gunHedefi(pr, p.tarih).dusus > 0;
  const tamOran = gun.kalori / Math.max(1, p.hedef + hareket);
  const anaRenk = kalan < 0 ? R.hata : R.acik ? R.vurgu : R.murekkep;
  const sadeAd = (k: Kayit) => String(k.Tarif).replace(/\s*\(\d+(?:[.,]\d+)?\s*g\)\s*$/, "");

  return (
    <View testID="sayfa-bugun">
      <View style={s.baslik}>
        <Yazi tur="soluk" s={{ fontSize: 13, fontWeight: "600" }}>{tarihYazisi}</Yazi>
        <Text style={s.selam}>{pr.ad ? `${t("Merhaba")}, ${pr.ad}.` : `${t("Merhaba")}.`}</Text>
        <Text style={s.italik}>{t("Bugün kendine iyi bak.")}</Text>
      </View>

      {!!pr.oruc_modu && <OrucKarti profil={pr} su={su} />}

      <Kart s={s.hafta} testID="hafta">
        {hafta.map((d) => {
          const m = bugunMetni(d), bugun = m === p.tarih, gelecek = m > p.tarih;
          const secRenk = R.acik ? "#ffffff" : "#111111";
          return (
            <View key={m} style={[s.gun, bugun && { backgroundColor: R.acik ? R.vurgu : "#ffffff" }]}>
              <Text style={[s.gunAdi, { color: bugun ? secRenk : R.soluk }]} numberOfLines={1}>{gunAdi.format(d)}</Text>
              <Text style={[s.gunNo, { color: bugun ? secRenk : R.murekkep, opacity: gelecek ? 0.45 : 1 }]}>{d.getDate()}</Text>
              <View style={[s.nokta, { backgroundColor: kayitliGunler.has(m) ? (bugun ? secRenk : R.protein) : "transparent" }]} />
            </View>
          );
        })}
      </Kart>

      <Kart testID="ozet" s={{ paddingHorizontal: 12 }}>
        <View style={s.ozetSatir}>
          <View style={s.yan}>
            <Text style={s.kucukEtiket}>{t("Yenen")}</Text>
            <Text style={s.yanDeger}>{Math.round(gun.kalori)}</Text>
            <Text style={s.birim}>kcal</Text>
          </View>
          <HalkaIc oran={tamOran} renk={anaRenk} boyut={164} kalinlik={14}>
            <Text style={s.kucukEtiket}>{t(kalan >= 0 ? "kalan" : "fazla")}</Text>
            <Text testID="kalan" style={[s.kalan, kalan < 0 && { color: R.hata }]} numberOfLines={1} adjustsFontSizeToFit>{Math.abs(kalan)}</Text>
            <Text style={s.birim}>/ {Math.round(p.hedef)} kcal</Text>
          </HalkaIc>
          <View style={s.yan}>
            <Text style={s.kucukEtiket}>{t("Hareket")}</Text>
            <Text style={[s.yanDeger, { color: R.protein }]}>+{Math.round(hareket)}</Text>
            <Text style={s.birim}>kcal</Text>
          </View>
        </View>
        {dengeleme && <Yazi tur="soluk" s={{ textAlign: "center", marginTop: 8, fontSize: 12 }}>{t("Günlük hedefin (dengeleme)")}</Yazi>}
      </Kart>

      <DengeKarti veri={p.veri} tarih={p.tarih} guncelle={p.guncelle} acTetik={p.dengeTetik} />

      <View style={s.sira}>
        {makro("Protein", gun.protein, (p.hedef * 0.3) / 4, R.protein)}
        {makro("Karbonhidrat", gun.karb, (p.hedef * 0.4) / 4, R.karb)}
        {makro("Yağ", gun.yag, (p.hedef * 0.3) / 9, R.yag)}
      </View>

      {/* Sitedeki aktivite halkalarıyla aynı ölçek: 10.000 adım ve 2,5 litre */}
      <View style={s.sira}>
        <Kart s={s.kucukKutu} testID="adim-kutu">
          <HalkaIc oran={adim / 10000} renk={R.halkaAdim} boyut={54} kalinlik={7}>
            <Ionicons name="footsteps" size={18} color={R.halkaAdim} />
          </HalkaIc>
          <View style={{ flex: 1 }}>
            <Text style={s.kucukEtiket}>{t("Adım")}</Text>
            <Text testID="adim" style={s.kutuDeger} numberOfLines={1} adjustsFontSizeToFit>{adim.toLocaleString(aktifDil())}</Text>
            <Text style={s.birim}>/ {(10000).toLocaleString(aktifDil())}</Text>
          </View>
        </Kart>
        <Kart s={s.kucukKutu} testID="su-kutu">
          <HalkaIc oran={su / 2.5} renk={R.halkaSu} boyut={44} kalinlik={6}>
            <Ionicons name="water" size={16} color={R.halkaSu} />
          </HalkaIc>
          <View style={{ flex: 1 }}>
            <Text style={s.kucukEtiket}>{t("Su")}</Text>
            <Text testID="su" style={[s.kutuDeger, { fontSize: 17 }]} numberOfLines={1} adjustsFontSizeToFit>{su.toLocaleString(aktifDil(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L</Text>
            <Text style={s.birim} numberOfLines={1}>{Math.round(su / 0.25)} {t("bardak")}</Text>
          </View>
          <View style={{ gap: 6 }}>
            <Pressable testID="su-arti" onPress={() => suDegistir(0.25)} accessibilityRole="button" accessibilityLabel={`${t("Su")} +`} hitSlop={6} style={s.minik}>
              <Ionicons name="add" size={18} color={R.murekkep} />
            </Pressable>
            <Pressable testID="su-eksi" onPress={() => suDegistir(-0.25)} disabled={su <= 0} accessibilityRole="button" accessibilityLabel={`${t("Su")} −`} hitSlop={6} style={[s.minik, su <= 0 && { opacity: 0.35 }]}>
              <Ionicons name="remove" size={18} color={R.murekkep} />
            </Pressable>
          </View>
        </Kart>
      </View>
      <Yazi tur="soluk" s={{ marginTop: -4, marginBottom: 14, fontSize: 12, textAlign: "center" }}>{adimNotu(p.adimDurumu)}</Yazi>

      <View style={s.ogunBaslik}>
        <Text style={s.bolumBaslik}>{t("Öğünlerin")}</Text>
        <Yazi tur="soluk" s={{ fontWeight: "600" }}>{Math.round(gun.kalori)} kcal</Yazi>
      </View>
      {ogunler(pr).map((o, sira) => {
        const liste = gun.kayitlar.filter((k) => k.Öğün === o);
        const top = liste.reduce((a, k) => a + Number(k.Kalori || 0), 0);
        const ac = acik === o;
        const adSatiri = liste.length ? liste.map(sadeAd).join(", ") : t("Henüz bir şey eklemedin.");
        return (
          <Kart key={o} testID={`ogun-${o}`} s={s.ogun}>
            <View style={s.ogunSatir}>
              <Pressable style={s.ogunSol} onPress={() => setAcik(ac ? null : o)} disabled={!liste.length}
                accessibilityRole="button" accessibilityState={{ expanded: ac }} accessibilityLabel={`${t(o)}, ${Math.round(top)} kcal`}>
                <View style={[s.harf, { backgroundColor: R.ogunRenkleri[sira % R.ogunRenkleri.length] }]}>
                  <Text style={s.harfYazi}>{basHarf(t(o))}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.ogunAd}>{t(o)}</Text>
                  <Text style={s.ogunDetay} numberOfLines={ac ? undefined : 2}>{adSatiri}</Text>
                </View>
                {liste.length > 0 && <Text style={s.ogunKcal}>{Math.round(top)}</Text>}
              </Pressable>
              <Pressable testID={`ogun-ekle-${o}`} onPress={() => p.ogunEkle?.(o)} accessibilityRole="button"
                accessibilityLabel={`${t("Ekle")}: ${t(o)}`} style={({ pressed }) => [s.arti, pressed && { transform: [{ scale: 0.92 }] }]}>
                <Ionicons name="add" size={22} color={R.acik ? "#ffffff" : "#111111"} />
              </Pressable>
            </View>
            {liste.length === 0 && dun.some((k) => k.Öğün === o) && (
              <Dugme testID={`kopyala-${o}`} tur="ikincil" yazi={`${t("Dünden kopyala")} (${dun.filter((k) => k.Öğün === o).length})`}
                bas={() => kopyala(o)} s={{ marginTop: 10, minHeight: 40 }} />
            )}
            {ac && liste.map((k, i) => (
              <View key={i} style={s.kalem}>
                <Yazi s={{ flex: 1, fontSize: 15 }}>{k.Tarif}</Yazi>
                <Yazi tur="soluk" s={{ marginHorizontal: 8 }}>{Math.round(k.Kalori)} kcal</Yazi>
                <Pressable onPress={() => sil(k)} accessibilityRole="button" accessibilityLabel={`${t("Sil")}: ${k.Tarif}`} hitSlop={10}>
                  <Yazi s={{ color: R.soluk, fontSize: 20 }}>×</Yazi>
                </Pressable>
              </View>
            ))}
          </Kart>
        );
      })}

      <MikroKarti kayitlar={gun.kayitlar} />
    </View>
  );
}

const PLAYFAIR = "PlayfairDisplay_600SemiBold";
const s = temali(() => StyleSheet.create({
  baslik: { marginBottom: 18 },
  selam: { fontFamily: PLAYFAIR, fontSize: 34, lineHeight: 42, color: R.murekkep, marginTop: 4 },
  italik: { fontFamily: "PlayfairDisplay_400Regular_Italic", fontSize: 21, lineHeight: 28, color: R.soluk },
  hafta: { flexDirection: "row", padding: 6, gap: 2, borderRadius: 22 },
  gun: { flex: 1, alignItems: "center", gap: 4, paddingVertical: 9, borderRadius: 16 },
  gunAdi: { fontSize: 11, fontWeight: "600" },
  gunNo: { fontSize: 16, fontWeight: "800" },
  nokta: { width: 5, height: 5, borderRadius: 3 },
  ozetSatir: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  yan: { width: 74, alignItems: "center" },
  yanDeger: { fontSize: 20, fontWeight: "800", color: R.murekkep, marginTop: 4 },
  kalan: { fontSize: 38, fontWeight: "800", color: R.murekkep, letterSpacing: -1 },
  birim: { fontSize: 11.5, color: R.soluk },
  kucukEtiket: { fontSize: 12, fontWeight: "600", color: R.soluk },
  sira: { flexDirection: "row", gap: 10 },
  makro: { flex: 1, padding: 12, paddingLeft: 14, borderRadius: 20 },
  serit: { position: "absolute", left: 0, top: 0, bottom: 0, width: 4 },
  makroDeger: { fontSize: 19, fontWeight: "800", color: R.murekkep, marginTop: 6 },
  makroHedef: { fontSize: 11.5, fontWeight: "600", color: R.soluk },
  kucukKutu: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, padding: 12, paddingRight: 10, borderRadius: 22 },
  kutuDeger: { fontSize: 19, fontWeight: "800", color: R.murekkep, marginTop: 2 },
  minik: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: R.girdi, borderWidth: StyleSheet.hairlineWidth, borderColor: R.cizgi },
  ogunBaslik: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: 12, marginBottom: 12, paddingHorizontal: 4 },
  bolumBaslik: { fontFamily: PLAYFAIR, fontSize: 24, color: R.murekkep },
  ogun: { padding: 13, borderRadius: 20, marginBottom: 10 },
  ogunSatir: { flexDirection: "row", alignItems: "center", gap: 10 },
  ogunSol: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  harf: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  harfYazi: { fontFamily: PLAYFAIR, fontSize: 20, color: "#ffffff" },
  ogunAd: { fontSize: 15.5, fontWeight: "700", color: R.murekkep },
  ogunDetay: { fontSize: 12.5, color: R.soluk, marginTop: 2 },
  ogunKcal: { fontSize: 14, fontWeight: "700", color: R.murekkep },
  arti: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: R.acik ? R.vurgu : "rgba(255,255,255,0.92)" },
  kalem: { flexDirection: "row", alignItems: "center", marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: R.cizgi },
}));
