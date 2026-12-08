// HatirlatmaAyarlari.tsx - Hatırlatma seçenekleri ve saatleri (kurulumda ve Profil'de aynı parça)
// Saatleri kişi kendisi seçer: akşam kaydı için bir saat, su için en fazla 6 saat.
import React from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { t } from "../dil";
import { R, Yazi, temali } from "../bilesenler";
import { SU_SAATLERI_VARSAYILAN, VARSAYILAN_AKSAM, destekleniyor, type HatirlatmaAyari } from "../hatirlatma";

const EN_FAZLA_SU = 6;
const iki = (n: number) => String(n).padStart(2, "0");
const ayir = (s: string): [number, number] => { const [a, b] = s.split(":").map(Number); return [a || 0, b || 0]; };
const birlestir = (sa: number, dk: number) => `${iki(((sa % 24) + 24) % 24)}:${iki(((dk % 60) + 60) % 60)}`;

/** Saat ve dakikayı ayrı ayrı artırıp azaltarak seçilen saat (dakika 5'er 5'er) */
export function SaatSecici(p: { deger: string; degistir: (s: string) => void; testID?: string }) {
  const [sa, dk] = ayir(p.deger);
  const dugme = (ikon: "remove" | "add", bas: () => void, etiket: string) => (
    <Pressable onPress={bas} accessibilityRole="button" accessibilityLabel={etiket} hitSlop={6} style={s.minik}>
      <Ionicons name={ikon} size={16} color={R.murekkep} />
    </Pressable>
  );
  return (
    <View style={s.saat} testID={p.testID}>
      {dugme("remove", () => p.degistir(birlestir(sa - 1, dk)), `${t("Saat")} −`)}
      <Yazi s={s.rakam}>{iki(sa)}</Yazi>
      {dugme("add", () => p.degistir(birlestir(sa + 1, dk)), `${t("Saat")} +`)}
      <Yazi s={[s.rakam, { marginHorizontal: 2 }]}>:</Yazi>
      {dugme("remove", () => p.degistir(birlestir(sa, dk - 5)), `${t("Dakika")} −`)}
      <Yazi s={s.rakam}>{iki(dk)}</Yazi>
      {dugme("add", () => p.degistir(birlestir(sa, dk + 5)), `${t("Dakika")} +`)}
    </View>
  );
}

export function HatirlatmaAyarlari(p: { ayar: HatirlatmaAyari; oruc: boolean; degistir: (yeni: Partial<HatirlatmaAyari>) => void }) {
  const a = p.ayar;
  const suSaatleri = a.suSaatleri?.length ? a.suSaatleri : SU_SAATLERI_VARSAYILAN;
  const satir = (ad: string, aciklama: string, acik: boolean, anahtar: "aksam" | "su" | "oruc") => (
    <View style={s.satir}>
      <View style={{ flex: 1 }}>
        <Yazi s={{ fontWeight: "600" }}>{t(ad)}</Yazi>
        <Yazi tur="soluk" s={{ fontSize: 13 }}>{t(aciklama)}</Yazi>
      </View>
      <Switch testID={`hatirlatma-${anahtar}`} value={acik} onValueChange={(x) => p.degistir({ [anahtar]: x })} disabled={!destekleniyor}
        trackColor={{ true: R.vurgu, false: R.cizgi }} accessibilityLabel={t(ad)} />
    </View>
  );
  return (
    <View>
      {satir("Akşam kaydı", p.oruc ? "Sahur ve iftarını eklemediysen seçtiğin saatte hatırlatır." : "O gün hiç öğün eklemediysen seçtiğin saatte hatırlatır.", !!a.aksam, "aksam")}
      {!!a.aksam && (
        <View style={s.saatler}>
          <SaatSecici testID="aksam-saat" deger={a.aksamSaat ?? VARSAYILAN_AKSAM} degistir={(x) => p.degistir({ aksamSaat: x })} />
        </View>
      )}
      {satir("Su", p.oruc ? "İftardan bir buçuk saat sonra, suyunu içtiysen gelmez." : "Seçtiğin saatlerde, suyunu içtiysen gelmez.", !!a.su, "su")}
      {!!a.su && !p.oruc && (
        <View style={s.saatler}>
          {suSaatleri.map((saat, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <SaatSecici testID={`su-saat-${i}`} deger={saat} degistir={(x) => p.degistir({ suSaatleri: suSaatleri.map((y, j) => (j === i ? x : y)) })} />
              {suSaatleri.length > 1 && (
                <Pressable testID={`su-sil-${i}`} onPress={() => p.degistir({ suSaatleri: suSaatleri.filter((_, j) => j !== i) })}
                  accessibilityRole="button" accessibilityLabel={`${t("Sil")}: ${saat}`} hitSlop={10}>
                  <Yazi s={{ color: R.soluk, fontSize: 20 }}>×</Yazi>
                </Pressable>
              )}
            </View>
          ))}
          {suSaatleri.length < EN_FAZLA_SU && (
            <Pressable testID="su-ekle" accessibilityRole="button" style={s.ekle}
              onPress={() => { const [sa, dk] = ayir(suSaatleri[suSaatleri.length - 1]); p.degistir({ suSaatleri: [...suSaatleri, birlestir(Math.min(sa + 2, 22), dk)] }); }}>
              <Ionicons name="add" size={16} color={R.murekkep} />
              <Yazi s={{ fontSize: 14, fontWeight: "600" }}>{t("Saat ekle")}</Yazi>
            </Pressable>
          )}
        </View>
      )}
      {p.oruc && satir("Sahur ve iftar", "Sahurdan 45 dakika önce ve iftar vaktinde.", !!a.oruc, "oruc")}
    </View>
  );
}

const s = temali(() => StyleSheet.create({
  satir: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 14 },
  saatler: { marginTop: 10, gap: 8 },
  saat: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 8, borderRadius: 14, backgroundColor: R.girdi, borderWidth: StyleSheet.hairlineWidth, borderColor: R.cizgi },
  rakam: { fontSize: 20, fontWeight: "700", minWidth: 26, textAlign: "center", fontVariant: ["tabular-nums"] },
  minik: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, borderColor: R.cizgi },
  ekle: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 8, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1, borderColor: R.cizgi },
}));
