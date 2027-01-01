// baglanti.tsx - İnternet yokken ekranın üstünde görünen küçük uyarı
// Amblem solar ve yaprağı hafifçe sallanır; bağlantı gelince kendiliğinden kaybolur.
import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "./dil";
import { Kart, Yazi } from "./bilesenler";
import { Amblem } from "./amblem";

export function useBaglanti(): boolean {
  const [var_, setVar] = useState(true);
  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      // Tarayıcıda (deneme kipi) doğrudan online/offline olayları
      const g = () => setVar(navigator.onLine);
      g(); window.addEventListener("online", g); window.addEventListener("offline", g);
      return () => { window.removeEventListener("online", g); window.removeEventListener("offline", g); };
    }
    return NetInfo.addEventListener((d) => {
      // Bilinmiyorsa (null) bağlı sayılır; yalnızca kesin "yok" durumunda uyarı çıkar
      setVar(!(d.isConnected === false || d.isInternetReachable === false));
    });
  }, []);
  return var_;
}

export function BaglantiUyarisi() {
  const ic = useSafeAreaInsets();
  const bagli = useBaglanti();
  if (bagli) return null;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 16, right: 16, top: ic.top + 8 }} testID="baglanti-yok">
      <Kart s={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
        <Amblem boyut={40} kip="yok" />
        <View style={{ flex: 1 }}>
          <Yazi tur="alt">{t("Bağlantı yok")}</Yazi>
          <Yazi tur="soluk">{t("Kayıt eklemek ve yapay zekâ için internet gerekiyor.")}</Yazi>
        </View>
      </Kart>
    </View>
  );
}
