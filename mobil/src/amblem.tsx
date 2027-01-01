// amblem.tsx - NV amblemi ve hareketleri
// Şekil Azra'nın çiziminden (marka/amblem.py ile aynı yollar); rengi seçili temadan gelir.
// Kipler: "acilis" (bir kez oynar, sonra bitti()), "bekle" (yapay zekâ hesaplarken döngü),
// "yok" (bağlantı yokken soluk), verilmezse durağan.
import React, { useEffect, useRef } from "react";
import { Animated, Easing, View, type ViewStyle } from "react-native";
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { R } from "./bilesenler";

export type AmblemRenk = { z1: string; z2: string; harf: string; golge: string; susleme: string; yaprak: string; dekor: string };

// Tema adları veride Türkçe tutulur (tema.ts). Koyu Cam: inci ve gümüş (mağaza simgesiyle aynı).
export const AMBLEM_RENK: Record<string, AmblemRenk> = {
  "Koyu Cam": { z1: "#34343a", z2: "#0e0e10", harf: "#f5f5f7", golge: "#000000", susleme: "#c7cbd3", yaprak: "#b9bec8", dekor: "#8d919a" },
  "Yakut Kızılı": { z1: "#9a2636", z2: "#2a0808", harf: "#fff1ef", golge: "#2a0808", susleme: "#f2c4a8", yaprak: "#e58a8f", dekor: "#e05263" },
  "Turkuaz Ferahlığı": { z1: "#3bb3a4", z2: "#0d5a52", harf: "#ffffff", golge: "#0d5a52", susleme: "#e7fbf7", yaprak: "#bdf0e7", dekor: "#ffffff" },
  "Altın Zarafet": { z1: "#4a2f27", z2: "#1a0f0b", harf: "#f1e2c0", golge: "#1a0f0b", susleme: "#d9b95b", yaprak: "#c9a227", dekor: "#c9a227" },
  "Bordo Kadife": { z1: "#611829", z2: "#22000a", harf: "#f6e6e4", golge: "#22000a", susleme: "#e0bfa6", yaprak: "#c98b8f", dekor: "#a04456" },
  "Derin Mavi": { z1: "#15396f", z2: "#000c22", harf: "#eaf3ff", golge: "#000c22", susleme: "#a9c7ea", yaprak: "#6f9fd6", dekor: "#2f6da8" },
};
const SOLUK: AmblemRenk = { z1: "#3a3a3d", z2: "#1c1c1e", harf: "#a8a8ad", golge: "#000000", susleme: "#77777c", yaprak: "#6d6d72", dekor: "#55555a" };

const VB = "42 93 298 298"; // çizimin koordinat düzlemi
const N_YOL = [
  "M112.5 203 L118.5 209 L118.5 306 C119 309 123 310.5 134 311.5 L134 314 L99 314 L99 311.5 C109 310.5 112 309 112.5 306 Z",
  "M99 195 C106 193.5 118 193.5 127 196 L236 318 L211 318 C210 315 208 312 204 308 L116 213 C111 204 105 199 99 197.5 Z",
];
const V_YOL = [
  "M193 222.5 L231 222.5 L231 225 C226 225.5 224.5 227 226 231 L263 316 L256 336 L252 336 L203.5 232 C201.5 227 198 225.5 193 225 Z",
  "M256 336 L252.5 328 L296 238 C298 233 294 231.5 284 231 L284 228.5 L309 228.5 L309 231 C304 231.5 302 233 300 237 Z",
];
const KOSE = "M80 190 V166 Q80 155 91 155 H114 M80 312 V332 Q80 343 91 343 H114";
const YAPRAK = "M231 252 C229 240 231 232 234 228 C226 196 246 166 304 151 C304 186 294 212 268 225 C254 230 244 232 239 235 C236 240 234 246 233.5 252 Z";
const DAMAR = "M236 236 C246 212 264 186 292 163";
const YILDIZ = "M208 158 C209.5 173 212 178.5 229 181 C212 183.5 209.5 189 208 205 C206.5 189 204 183.5 187 181 C204 178.5 206.5 173 208 158 Z";

/** Aynı düzlemde üst üste binen bir katman */
function Katman(p: { b: number; children: React.ReactNode }) {
  return (
    <Svg width={p.b} height={p.b} viewBox={VB} style={{ position: "absolute", left: 0, top: 0 }}>
      {p.children}
    </Svg>
  );
}

function Harfler(p: { yollar: string[]; r: AmblemRenk }) {
  // Hafif gölge: aynı harf biraz kaydırılıp koyu renkte altta çizilir
  return (
    <>
      <G fill={p.r.golge} opacity={0.35} transform="translate(0.9 1.6)">{p.yollar.map((d) => <Path key={d} d={d} />)}</G>
      <G fill={p.r.harf}>{p.yollar.map((d) => <Path key={d} d={d} />)}</G>
    </>
  );
}

export function Amblem(p: { boyut: number; kip?: "acilis" | "bekle" | "yok"; tema?: string; bitti?: () => void; s?: ViewStyle }) {
  const b = p.boyut;
  const r = p.kip === "yok" ? SOLUK : AMBLEM_RENK[p.tema ?? R.ad] ?? AMBLEM_RENK["Koyu Cam"];
  const kimlik = useRef("az" + Math.random().toString(36).slice(2, 8)).current; // her amblemin kendi renk geçişi
  const bas = p.kip === "acilis" ? 0 : 1; // açılışta her parça sıfırdan gelir
  const v = useRef({
    zemin: new Animated.Value(bas), kose: new Animated.Value(bas), n: new Animated.Value(bas), vv: new Animated.Value(bas),
    yaprak: new Animated.Value(bas), yildiz: new Animated.Value(bas), tarama: new Animated.Value(0), dongu: new Animated.Value(0),
  }).current;

  useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    const zaman = (x: Animated.Value, sure: number, gecikme: number, e = Easing.out(Easing.cubic)) =>
      Animated.timing(x, { toValue: 1, duration: sure, delay: gecikme, easing: e, useNativeDriver: false });
    if (p.kip === "acilis") {
      anim = Animated.parallel([
        zaman(v.zemin, 700, 0), zaman(v.kose, 500, 100), zaman(v.n, 550, 350), zaman(v.vv, 500, 700),
        zaman(v.yaprak, 600, 950, Easing.out(Easing.back(1.6))), zaman(v.yildiz, 700, 1250, Easing.out(Easing.back(2))),
        zaman(v.tarama, 700, 1500, Easing.inOut(Easing.quad)),
      ]);
      anim.start(({ finished }) => { if (finished) p.bitti?.(); });
    } else if (p.kip === "bekle" || p.kip === "yok") {
      anim = Animated.loop(Animated.timing(v.dongu, { toValue: 1, duration: p.kip === "bekle" ? 1800 : 3500, easing: Easing.linear, useNativeDriver: false }));
      anim.start();
    }
    return () => anim?.stop();
  }, [p.kip]);

  const k = b / 298; // düzlemden ekrana ölçek
  const dongu = p.kip === "bekle" || p.kip === "yok";
  const sinus = v.dongu.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] });
  const yildizOlcek = p.kip === "bekle" ? sinus.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.15] })
    : v.yildiz.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1.35, 1] });
  const yildizDon = p.kip === "bekle" ? sinus.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] })
    : v.yildiz.interpolate({ inputRange: [0, 0.6, 1], outputRange: ["-90deg", "10deg", "0deg"] });
  const yaprakDon = dongu ? sinus.interpolate({ inputRange: [0, 1], outputRange: ["-4deg", "5deg"] })
    : v.yaprak.interpolate({ inputRange: [0, 1], outputRange: ["-25deg", "0deg"] });
  const taramaKaynak = p.kip === "bekle" ? v.dongu : v.tarama;
  const taramaGoster = p.kip === "bekle" || p.kip === "acilis";

  return (
    <View style={[{ width: b, height: b, borderRadius: b * 0.225, overflow: "hidden" }, p.s]} accessibilityRole="image" accessibilityLabel="NV">
      <Animated.View style={{ position: "absolute", width: b, height: b, opacity: v.zemin.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }}>
        <Katman b={b}>
          <Defs>
            <LinearGradient id={kimlik} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={r.z1} /><Stop offset="1" stopColor={r.z2} />
            </LinearGradient>
          </Defs>
          <Rect x={42} y={93} width={298} height={298} fill={`url(#${kimlik})`} />
          <Path d="M150 391 C185 360 235 348 300 352 C320 354 335 360 341 365 L341 391 Z" fill={r.dekor} opacity={0.22} />
          <Path d="M246 391 C262 340 300 300 341 276 L341 391 Z" fill={r.dekor} opacity={0.3} />
          <Path d="M262 391 C280 350 310 318 341 300" fill="none" stroke={r.dekor} strokeOpacity={0.25} strokeWidth={1.2} />
        </Katman>
      </Animated.View>

      <Animated.View style={{ position: "absolute", width: b, height: b, opacity: v.kose,
        transform: [{ translateX: v.kose.interpolate({ inputRange: [0, 1], outputRange: [-14 * k, 0] }) }] }}>
        <Katman b={b}><Path d={KOSE} fill="none" stroke={r.susleme} strokeWidth={5} strokeLinecap="round" /></Katman>
      </Animated.View>

      {/* Yaprak sapından büyür ve döngüde hafifçe sallanır */}
      <Animated.View style={{ position: "absolute", width: b, height: b, transformOrigin: "64% 53%", opacity: v.yaprak,
        transform: [{ scale: v.yaprak }, { rotate: yaprakDon }] }}>
        <Katman b={b}>
          <Path d={YAPRAK} fill={r.yaprak} opacity={0.9} />
          <Path d={DAMAR} fill="none" stroke={r.z2} strokeOpacity={0.55} strokeWidth={2.2} strokeLinecap="round" />
        </Katman>
      </Animated.View>

      <Animated.View style={{ position: "absolute", width: b, height: b, transformOrigin: "55.7% 29.5%",
        opacity: p.kip === "yok" ? 0.25 : p.kip === "bekle" ? sinus.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) : v.yildiz.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
        transform: [{ scale: yildizOlcek }, { rotate: yildizDon }] }}>
        <Katman b={b}><Path d={YILDIZ} fill={r.susleme} /></Katman>
      </Animated.View>

      {/* N ve V soldan sağa yazılır: genişliği büyüyen bir pencere */}
      <Animated.View style={{ position: "absolute", height: b, overflow: "hidden", width: v.n.interpolate({ inputRange: [0, 1], outputRange: [0.18 * b, b] }), opacity: v.n.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 1, 1] }) }}>
        <Katman b={b}><Harfler yollar={N_YOL} r={r} /></Katman>
      </Animated.View>
      <Animated.View style={{ position: "absolute", height: b, overflow: "hidden", width: v.vv.interpolate({ inputRange: [0, 1], outputRange: [0.5 * b, b] }), opacity: v.vv.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 1, 1] }) }}>
        <Katman b={b}><Harfler yollar={V_YOL} r={r} /></Katman>
      </Animated.View>

      {taramaGoster && (
        <Animated.View style={{ position: "absolute", left: (84 - 42) * k, width: 230 * k, height: 2.4 * k, top: (160 - 93) * k, borderRadius: 2,
          backgroundColor: r.susleme,
          opacity: taramaKaynak.interpolate({ inputRange: [0, 0.15, 0.85, 1], outputRange: [0, 0.9, 0.9, 0] }),
          transform: [{ translateY: taramaKaynak.interpolate({ inputRange: [0, 1], outputRange: [0, 180 * k] }) }] }} />
      )}
    </View>
  );
}

/** Uygulama açılırken tam ekran: amblem çizilir, NV belirir, hazır olunca açılarak kaybolur. */
export function AcilisEkrani(p: { hazir: boolean; kapandi: () => void }) {
  const [oynadi, setOynadi] = React.useState(false);
  const yazi = useRef(new Animated.Value(0)).current;
  const cikis = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(yazi, { toValue: 1, duration: 600, delay: 1500, useNativeDriver: true }).start();
  }, []);
  useEffect(() => {
    if (!oynadi || !p.hazir) return;
    Animated.timing(cikis, { toValue: 1, duration: 550, delay: 250, easing: Easing.in(Easing.quad), useNativeDriver: true })
      .start(({ finished }) => { if (finished) p.kapandi(); });
  }, [oynadi, p.hazir]);
  const boy = 150;
  return (
    <Animated.View pointerEvents="none" testID="acilis-ekrani"
      style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "#000", alignItems: "center", justifyContent: "center",
        opacity: cikis.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1, 0] }) }}>
      <Animated.View style={{ marginTop: -60, opacity: cikis.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [{ scale: cikis.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }],
        shadowColor: "#000", shadowOpacity: 0.45, shadowRadius: 24, shadowOffset: { width: 0, height: 16 } }}>
        <Amblem boyut={boy} kip="acilis" bitti={() => setOynadi(true)} />
      </Animated.View>
      <Animated.Text style={{ marginTop: 34, color: "#fff", fontSize: 34, letterSpacing: 1, fontFamily: "PlayfairDisplay_600SemiBold",
        opacity: Animated.multiply(yazi, cikis.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 0] })),
        transform: [{ translateY: yazi.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>NV</Animated.Text>
    </Animated.View>
  );
}
