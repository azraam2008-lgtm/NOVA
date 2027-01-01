// tarama.tsx - Fotoğraf hesaplanırken üstünde oynayan tarama animasyonu ve sonuçtaki yiyecek etiketleri
// Köşelikler amblemdeki tarama köşeliğinin aynısı; ışık çizgisi fotoğrafın üstünde aşağı yukarı gezer.
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { t } from "./dil";

function Koselik(p: { konum: "su" | "sa" | "au" | "aa" }) {
  const ust = p.konum[0] === "s", sol = p.konum[1] === "u";
  const k = 34, d = 4; // kol uzunluğu ve kalınlık
  return (
    <View style={{ position: "absolute", width: k, height: k, [ust ? "top" : "bottom"]: 18, [sol ? "left" : "right"]: 18,
      borderColor: "#fff", borderTopWidth: ust ? d : 0, borderBottomWidth: ust ? 0 : d, borderLeftWidth: sol ? d : 0, borderRightWidth: sol ? 0 : d,
      borderTopLeftRadius: ust && sol ? 14 : 0, borderTopRightRadius: ust && !sol ? 14 : 0,
      borderBottomLeftRadius: !ust && sol ? 14 : 0, borderBottomRightRadius: !ust && !sol ? 14 : 0 }} />
  );
}

export function TaramaPerdesi() {
  const [boy, setBoy] = useState(0);
  const y = useRef(new Animated.Value(0)).current;
  const nefes = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    const b = Animated.loop(Animated.sequence([
      Animated.timing(nefes, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(nefes, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]));
    a.start(); b.start();
    return () => { a.stop(); b.stop(); };
  }, []);
  const bant = 90; // çizginin arkasındaki ışık bandı
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={(e) => setBoy(e.nativeEvent.layout.height)}
      accessible accessibilityLabel={t("Nova hesaplıyor...")} testID="tarama-perdesi">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.18)" }]} />
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale: nefes.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) }] }]}>
        <Koselik konum="su" /><Koselik konum="sa" /><Koselik konum="au" /><Koselik konum="aa" />
      </Animated.View>
      {boy > 0 && (
        <Animated.View style={{ position: "absolute", left: 30, right: 30, top: 0, height: bant,
          transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [24 - bant, boy - 24 - bant] }) }] }}>
          <Svg width="100%" height={bant}>
            <Defs>
              <LinearGradient id="taramaBant" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={0} />
                <Stop offset="1" stopColor="#ffffff" stopOpacity={0.35} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height={bant} fill="url(#taramaBant)" />
          </Svg>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: "#fff", shadowColor: "#fff", shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }} />
        </Animated.View>
      )}
    </View>
  );
}

/** Fotoğrafın üstünde yiyecek etiketi: adı ve kalorisi, buzlu cam */
export function YiyecekEtiketi(p: { ad: string; kcal: number; gecikme: number; testID?: string }) {
  const g = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(g, { toValue: 1, duration: 380, delay: p.gecikme, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View testID={p.testID} style={{ borderRadius: 18, overflow: "hidden", opacity: g,
      transform: [{ scale: g.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
      <BlurView intensity={35} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(60,48,40,0.45)" }]} />
      <View style={{ paddingVertical: 7, paddingHorizontal: 13 }}>
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }} numberOfLines={1}>{p.ad}</Text>
        <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 14 }}>{p.kcal} kcal</Text>
      </View>
    </Animated.View>
  );
}
