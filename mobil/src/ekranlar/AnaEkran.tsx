// AnaEkran.tsx - Sekmeli çerçeve
// Altta yüzen buzlu cam çubuk: dört sekme ve ortada tek "Ekle" (tarama) düğmesi. Sağ altta Nova balonu.
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { aktifDil, t, type Dil } from "../dil";
import { bugunMetni, gunToplami, hedefHesapla, yas, type Kayit, type Veri } from "../hesap";
import { R, temali } from "../bilesenler";
import { EklePaneli } from "./EklePaneli";
import { AsistanBalonu } from "./Asistan";
import { BugunSayfasi } from "./Bugun";
import { GelisimSayfasi } from "./Gelisim";
import { AntrenmanSayfasi } from "./Antrenman";
import { ProfilSayfasi } from "./Profil";
import { gunHedefi } from "../denge";
import type { Sonuc } from "../veri";
import { useAdimSayar } from "../adim";
import { useHatirlatmalar } from "../hatirlatma";

type Sekme = "bugun" | "gelisim" | "antrenman" | "profil";
const SEKMELER: { k: Sekme; ad: string; ikon: keyof typeof Ionicons.glyphMap; ikonDolu: keyof typeof Ionicons.glyphMap }[] = [
  { k: "bugun", ad: "Bugün", ikon: "sunny-outline", ikonDolu: "sunny" },
  { k: "gelisim", ad: "Gelişim", ikon: "stats-chart-outline", ikonDolu: "stats-chart" },
  { k: "antrenman", ad: "Antrenman", ikon: "barbell-outline", ikonDolu: "barbell" },
  { k: "profil", ad: "Profil", ikon: "person-circle-outline", ikonDolu: "person-circle" },
];
const CUBUK = 66;
const CUBUK_ALT = 10; // çubuğun ekranın altından boşluğu

export function AnaEkran(p: {
  kullanici: string; veri: Veri; guncelle: (f: (v: Veri) => Veri) => Promise<void>; cikis: () => void;
  hesabiSil: () => Promise<Sonuc>;
  dilDegistir: (d: Dil) => void; temaDegistir: (ad: string) => void;
}) {
  const ic = useSafeAreaInsets();
  const [sekme, setSekme] = useState<Sekme>("bugun");
  const [ekleAcik, setEkleAcik] = useState(false);
  const [ekleOgun, setEkleOgun] = useState<string | undefined>(undefined);
  const ekleAc = (ogun?: string) => { setEkleOgun(ogun); setEkleAcik(true); };
  const tarih = bugunMetni();
  const pr = p.veri.profil;
  const hedef = Math.round(gunHedefi(pr, tarih).hedef);
  const [dengeTetik, setDengeTetik] = useState(0);
  const gun = gunToplami(p.veri.gunluk_kayitlar, tarih);
  const adimDurumu = useAdimSayar(p.veri, p.guncelle);
  useHatirlatmalar(p.veri);

  // Nova'nın her yerde aynı kişiyi tanıması için tek bağlam
  const baglam = useMemo(() => [
    `Kullanıcı: ${pr.ad ?? ""}, ${yas(pr)} yaş, ${pr.cinsiyet ?? ""}, ${pr.boy ?? ""} cm, ${pr.mevcut_kilo ?? ""} kg, hedef ${pr.hedef_kilo ?? ""} kg.`,
    `Amaçları: ${(pr.amaclar ?? []).join(", ") || "-"}.`,
    `Bugün: ${Math.round(gun.kalori)} / ${hedef} kcal, protein ${Math.round(gun.protein)} g.`,
    `Yanıt dili: ${({ tr: "Türkçe", en: "English", de: "Deutsch", es: "Español", fr: "Français", ar: "العربية" } as any)[aktifDil()]}`,
  ].join("\n"), [pr, gun.kalori, gun.protein, hedef]);

  const ekle = (kayitlar: Kayit[]) => p.guncelle((v) => ({ ...v, gunluk_kayitlar: [...v.gunluk_kayitlar, ...kayitlar] }));
  const altBosluk = CUBUK + CUBUK_ALT + ic.bottom;

  const sekmeDugmesi = (x: (typeof SEKMELER)[0]) => {
    const secili = sekme === x.k;
    return (
      <Pressable key={x.k} testID={`sekme-${x.k}`} onPress={() => setSekme(x.k)} accessibilityRole="tab"
        accessibilityState={{ selected: secili }} accessibilityLabel={t(x.ad)} style={s.sekme}>
        <Ionicons name={secili ? x.ikonDolu : x.ikon} size={23} color={secili ? R.murekkep : R.soluk} />
        <Text style={[s.sekmeYazi, { color: secili ? R.murekkep : R.soluk, fontWeight: secili ? "700" : "500" }]} numberOfLines={1}>{t(x.ad)}</Text>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1 }} testID="ana-ekran">
      <ScrollView key={sekme} contentContainerStyle={{ padding: 20, paddingTop: ic.top + 14, paddingBottom: altBosluk + 90 }} keyboardShouldPersistTaps="handled">
        {sekme === "bugun" && <BugunSayfasi veri={p.veri} tarih={tarih} hedef={hedef} guncelle={p.guncelle} dengeTetik={dengeTetik} adimDurumu={adimDurumu} ogunEkle={ekleAc} />}
        {sekme === "gelisim" && <GelisimSayfasi veri={p.veri} hedef={hedef} guncelle={p.guncelle} />}
        {sekme === "antrenman" && <AntrenmanSayfasi veri={p.veri} tarih={tarih} guncelle={p.guncelle} adimDurumu={adimDurumu} />}
        {sekme === "profil" && <ProfilSayfasi veri={p.veri} kullanici={p.kullanici} temaSec={p.temaDegistir}
          dilSec={p.dilDegistir} cikis={p.cikis} hesabiSil={p.hesabiSil} guncelle={p.guncelle} />}
      </ScrollView>

      <View style={[s.cubuk, { bottom: CUBUK_ALT + ic.bottom }]}>
        <BlurView intensity={40} tint={R.acik ? "light" : "dark"} style={[StyleSheet.absoluteFill, { borderRadius: CUBUK / 2, overflow: "hidden" }]} />
        <View style={[StyleSheet.absoluteFill, s.cubukZemin]} />
        {SEKMELER.slice(0, 2).map(sekmeDugmesi)}
        <View style={s.sekme}>
          <Pressable testID="ekle-dugmesi" onPress={() => ekleAc()} accessibilityRole="button" accessibilityLabel={t("Ekle")}
            style={({ pressed }) => [s.ekle, pressed && { transform: [{ scale: 0.95 }] }]}>
            <Ionicons name="scan-outline" size={28} color="#fff" />
          </Pressable>
        </View>
        {SEKMELER.slice(2).map(sekmeDugmesi)}
      </View>

      <AsistanBalonu baglam={baglam} altBosluk={CUBUK + CUBUK_ALT + 14} dengeAc={() => { setSekme("bugun"); setDengeTetik((x) => x + 1); }} />
      <EklePaneli acik={ekleAcik} kapat={() => setEkleAcik(false)} baslangicOgun={ekleOgun} profil={pr} tarih={tarih} baglam={baglam} kullanici={p.kullanici}
        ekle={async (k) => { await ekle(k); setSekme("bugun"); }} />
    </View>
  );
}

const s = temali(() => StyleSheet.create({
  cubuk: {
    position: "absolute", left: 14, right: 14, height: CUBUK, borderRadius: CUBUK / 2, flexDirection: "row", alignItems: "center",
    paddingHorizontal: 6, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  cubukZemin: { borderRadius: CUBUK / 2, backgroundColor: R.acik ? "rgba(255,255,255,0.78)" : "rgba(15,15,15,0.66)", borderWidth: 1, borderColor: R.camKenar },
  sekme: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2, minHeight: 52 },
  sekmeYazi: { fontSize: 11 },
  ekle: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: R.vurgu, alignItems: "center", justifyContent: "center", marginTop: -26,
    borderWidth: 3, borderColor: R.panel, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
}));
