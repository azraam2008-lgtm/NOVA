// Profil.tsx - "Profil" sekmesi: bilgiler (tek sayfa), oruç modu, diyetisyen paylaşımı, tema, dil, çıkış
import React, { useState } from "react";
import { Linking, Pressable, Switch, View } from "react-native";
import { DILLER, aktifDil, t, type Dil } from "../dil";
import { hedefHesapla, type Veri } from "../hesap";
import { VARSAYILAN_TEMA } from "../tema";
import { Cip, Dugme, Hata, Kart, R, SayfaBasligi, Yazi, hataMetni } from "../bilesenler";
import { GIZLILIK_URL, type Sonuc } from "../veri";
import { AKSAM_SAATLERI, ayarOku, destekleniyor, izinIste, type HatirlatmaAyari } from "../hatirlatma";
import { BilgilerKarti, OrucAyarlari, PaylasimKarti } from "./Ayarlar";
import { TemaSecici } from "./TemaSecici";

export function ProfilSayfasi(p: {
  veri: Veri; kullanici: string; temaSec: (ad: string) => void; dilSec: (d: Dil) => void; cikis: () => void;
  guncelle: (f: (v: Veri) => Veri) => Promise<void>; hesabiSil: () => Promise<Sonuc>;
}) {
  const pr = p.veri.profil;
  const h = hedefHesapla(pr);
  return (
    <View testID="sayfa-profil">
      <SayfaBasligi baslik={t("Profil")} alt={`@${p.kullanici}`} />

      <BilgilerKarti profil={pr} guncelle={p.guncelle} />
      <OrucAyarlari profil={pr} guncelle={p.guncelle} />
      <HatirlatmaKarti veri={p.veri} guncelle={p.guncelle} />
      <PaylasimKarti veri={p.veri} kullanici={p.kullanici} hedef={h.hedef} />

      <Kart>
        <Yazi s={{ fontWeight: "700", fontSize: 17, marginBottom: 12 }}>{t("Tema")}</Yazi>
        <TemaSecici secili={String(pr.tema ?? VARSAYILAN_TEMA)} sec={p.temaSec} />
      </Kart>

      <Kart>
        <Yazi s={{ fontWeight: "700", fontSize: 17, marginBottom: 12 }}>{t("Dil")}</Yazi>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {DILLER.map((d) => <Cip key={d.kod} testID={`dil-sec-${d.kod}`} yazi={d.ad} secili={aktifDil() === d.kod} bas={() => p.dilSec(d.kod)} />)}
        </View>
      </Kart>

      <Dugme testID="cikis" tur="yalin" yazi={t("Çıkış yap")} bas={p.cikis} />
      <Pressable testID="gizlilik" onPress={() => Linking.openURL(`${GIZLILIK_URL}#${aktifDil()}`)} accessibilityRole="link" style={{ alignSelf: "center", padding: 10 }}>
        <Yazi tur="soluk" s={{ textDecorationLine: "underline" }}>{t("Gizlilik politikası")}</Yazi>
      </Pressable>
      <HesapSil sil={p.hesabiSil} />
      <Yazi tur="soluk" s={{ textAlign: "center", marginTop: 8 }}>{t("Nova bir sağlık uygulaması değildir ve tıbbi tavsiye vermez. Hesaplamalar genel formüllere dayanan tahminlerdir.")}</Yazi>
    </View>
  );
}

/** Apple'ın istediği uygulama içinden hesap silme: iki adımlı, açık uyarılı */
function HesapSil(p: { sil: () => Promise<Sonuc> }) {
  const [acik, setAcik] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  if (!acik) return (
    <Pressable testID="hesap-sil" onPress={() => setAcik(true)} accessibilityRole="button" style={{ alignSelf: "center", padding: 10, marginBottom: 8 }}>
      <Yazi s={{ color: R.hata, fontSize: 14 }}>{t("Hesabımı sil")}</Yazi>
    </Pressable>
  );
  const onayla = async () => {
    setBekle(true); setHata(null);
    const r = await p.sil();
    setBekle(false);
    if (!r.tamam) setHata(hataMetni(r.hata));
  };
  return (
    <Kart testID="hesap-sil-onay" s={{ marginTop: 8 }}>
      <Yazi s={{ fontWeight: "700", fontSize: 17, marginBottom: 6 }}>{t("Hesabımı sil")}</Yazi>
      <Yazi tur="soluk" s={{ fontSize: 14, lineHeight: 20 }}>{t("Hesabın ve bütün kayıtların kalıcı olarak silinir: öğünler, su, adım, kilo, favoriler, tarifler ve diyetisyen bağlantıları. Site hesabın da aynı hesap olduğu için oradan da silinir. Bu işlem geri alınamaz.")}</Yazi>
      <Hata metin={hata} />
      <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
        <Dugme tur="ikincil" yazi={t("Vazgeç")} bas={() => { setAcik(false); setHata(null); }} s={{ flex: 1 }} kapali={bekle} testID="hesap-sil-vazgec" />
        <Dugme yazi={t("Kalıcı olarak sil")} bas={onayla} yukleniyor={bekle} s={{ flex: 1, backgroundColor: R.hata }} testID="hesap-sil-kesin" />
      </View>
    </Kart>
  );
}

/** Telefonun yerel hatırlatmaları. Açılan ilk seçenekte bildirim izni sorulur. */
function HatirlatmaKarti(p: { veri: Veri; guncelle: (f: (v: Veri) => Veri) => Promise<void> }) {
  const pr = p.veri.profil;
  const a = ayarOku(pr);
  const [hata, setHata] = useState<string | null>(null);
  const degistir = async (yeni: Partial<HatirlatmaAyari>) => {
    setHata(null);
    if (Object.values(yeni).some((x) => x === true) && !(await izinIste())) {
      return setHata(t("Bildirim izni verilmedi. iPhone Ayarlar > Expo Go > Bildirimler bölümünden açabilirsin."));
    }
    await p.guncelle((v) => ({ ...v, profil: { ...v.profil, telefon_hatirlatma: { ...ayarOku(v.profil), ...yeni } } }));
  };
  const satir = (ad: string, aciklama: string, acik: boolean, anahtar: keyof HatirlatmaAyari) => (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 14 }}>
      <View style={{ flex: 1 }}>
        <Yazi s={{ fontWeight: "600" }}>{t(ad)}</Yazi>
        <Yazi tur="soluk" s={{ fontSize: 13 }}>{t(aciklama)}</Yazi>
      </View>
      <Switch testID={`hatirlatma-${anahtar}`} value={acik} onValueChange={(x) => degistir({ [anahtar]: x })} disabled={!destekleniyor}
        trackColor={{ true: R.vurgu, false: R.cizgi }} accessibilityLabel={t(ad)} />
    </View>
  );
  return (
    <Kart testID="hatirlatmalar">
      <Yazi s={{ fontWeight: "700", fontSize: 17 }}>{t("Hatırlatmalar")}</Yazi>
      <Yazi tur="soluk" s={{ marginTop: 4 }}>{t(destekleniyor ? "Telefonun sana nazikçe hatırlatır. Her şey yolundaysa bildirim gelmez." : "Hatırlatmalar yalnızca telefonda çalışır.")}</Yazi>
      {satir("Akşam kaydı", pr.oruc_modu ? "Sahur ve iftarını eklemediysen akşam hatırlatır." : "O gün hiç öğün eklemediysen akşam hatırlatır.", !!a.aksam, "aksam")}
      {!!a.aksam && (
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
          {AKSAM_SAATLERI.map((s) => <Cip key={s} testID={`aksam-${s}`} yazi={s} secili={(a.aksamSaat ?? "21:00") === s} bas={() => degistir({ aksamSaat: s })} />)}
        </View>
      )}
      {satir("Su", pr.oruc_modu ? "İftardan bir buçuk saat sonra, suyunu içtiysen gelmez." : "Gün içinde üç kez, suyunu içtiysen gelmez.", !!a.su, "su")}
      {!!pr.oruc_modu && satir("Sahur ve iftar", "Sahurdan 45 dakika önce ve iftar vaktinde.", !!a.oruc, "oruc")}
      <Hata metin={hata} />
    </Kart>
  );
}
