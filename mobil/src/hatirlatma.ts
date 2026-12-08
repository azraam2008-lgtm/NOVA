// hatirlatma.ts - Telefonun kendi (yerel) hatırlatmaları: akşam kaydı, su, sahur ve iftar
//
// Sitedeki hatirlatma.py ile aynı kurallar: öğün girildiyse akşam hatırlatması, su hedefin
// yüzde 60'ına ulaştıysa su hatırlatması gelmez ("her şey yolundaysa rahatsız etme").
// Oruç modunda "öğün girmedin" yerine sahur ve iftar kaydına bakılır, su iftar ile sahur
// arasına yayılır. Sunucu gerekmez: bildirimler telefonda planlanır.
// Gelecek günü bilemediğimiz için önümüzdeki 7 gün tek tek planlanır; uygulama her açıldığında
// ve her kayıttan sonra plan baştan kurulur, böylece bugünün gereksiz bildirimleri düşer.
import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import * as Bildirim from "expo-notifications";
import { t, tf } from "./dil";
import { bugunMetni, type Profil, type Veri } from "./hesap";
import { SU_HEDEFI, saatleriAl } from "./oruc";

export type HatirlatmaAyari = { aksam?: boolean; aksamSaat?: string; su?: boolean; suSaatleri?: string[]; oruc?: boolean };
export const VARSAYILAN_AKSAM = "21:00";
export const SU_SAATLERI_VARSAYILAN = ["11:00", "14:30", "18:00"]; // oruç dışında; kişi değiştirebilir
const SU_ESIK = SU_HEDEFI * 0.6; // hatirlatma.py: su < hedef x 0,6 ise hatırlat
const GUN = 7;
const SAHUR_ONCE_DK = 45;

export const destekleniyor = Platform.OS === "ios" || Platform.OS === "android";
export const ayarOku = (p: Profil): HatirlatmaAyari => (p.telefon_hatirlatma as HatirlatmaAyari) ?? {};
export const acikMi = (a: HatirlatmaAyari, p: Profil) => !!(a.aksam || a.su || (a.oruc && p.oruc_modu));

if (destekleniyor) {
  // Uygulama açıkken gelen hatırlatma da görünsün
  Bildirim.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Bildirim izni: verilmişse true, sorulup reddedildiyse false */
export async function izinIste(): Promise<boolean> {
  if (!destekleniyor) return false;
  try {
    const simdi = await Bildirim.getPermissionsAsync();
    if (simdi.granted) return true;
    if (!simdi.canAskAgain) return false;
    return (await Bildirim.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

const anı = (gun: Date, saat: string, dkFark = 0) => {
  const [s, d] = saat.split(":").map(Number);
  const x = new Date(gun); x.setHours(s, d + dkFark, 0, 0); return x;
};

type Plan = { zaman: Date; govde: string };

/** Önümüzdeki 7 günün hatırlatmalarını hesaplar (bildirim kurmaz; sınamak kolay olsun diye ayrı) */
export async function planHesapla(v: Veri, simdi = new Date()): Promise<Plan[]> {
  const p = v.profil, a = ayarOku(p), oruc = !!p.oruc_modu;
  const plan: Plan[] = [];
  const ekle = (zaman: Date, govde: string) => { if (zaman > simdi) plan.push({ zaman, govde }); };
  for (let i = 0; i < GUN; i++) {
    const gun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i);
    const tarih = bugunMetni(gun), bugun = i === 0;
    const ogunler = new Set(v.gunluk_kayitlar.filter((k) => k.Tarih === tarih).map((k) => String(k.Öğün)));
    const su = Number(v.aktivite_loglari?.[tarih]?.su ?? 0);
    const saatler = oruc && (a.oruc || a.su) ? await saatleriAl(p, gun) : null;

    if (a.aksam) {
      const saat = anı(gun, a.aksamSaat ?? VARSAYILAN_AKSAM);
      if (!oruc) {
        if (!(bugun && ogunler.size > 0)) ekle(saat, t("Bugün henüz öğün eklemedin. Birkaç saniyede ekleyebilirsin, haftalık tablon eksik kalmaz."));
      } else if (!(bugun && ogunler.has("Sahur") && ogunler.has("İftar"))) {
        ekle(saat, t("Sahur ve iftarını eklemeyi unutma, haftalık tablon eksik kalmaz."));
      }
    }
    if (a.su && !(bugun && su >= SU_ESIK)) {
      if (!oruc) {
        const saatler = [...new Set(a.suSaatleri?.length ? a.suSaatleri : SU_SAATLERI_VARSAYILAN)];
        saatler.forEach((s) => ekle(anı(gun, s), t("Bir bardak su içmeye ne dersin?")));
      }
      else if (saatler) ekle(anı(gun, saatler.iftar, 90), t("İftar ile sahur arasında suyu yayarak içmeyi unutma."));
    }
    if (a.oruc && oruc && saatler) {
      ekle(anı(gun, saatler.imsak, -SAHUR_ONCE_DK), tf("Sahur vakti yaklaşıyor. İmsak: {saat}", { saat: saatler.imsak }));
      ekle(anı(gun, saatler.iftar), t("İftar vakti. Afiyet olsun."));
    }
  }
  return plan.sort((x, y) => +x.zaman - +y.zaman).slice(0, 60); // iOS en fazla 64 bekleyen bildirim tutar
}

/** Eski planı siler, yenisini kurar. Hatırlatma kapalıysa yalnızca siler. */
export async function planla(v: Veri): Promise<number> {
  if (!destekleniyor) return 0;
  try {
    await Bildirim.cancelAllScheduledNotificationsAsync();
    if (!acikMi(ayarOku(v.profil), v.profil)) return 0;
    if (!(await Bildirim.getPermissionsAsync()).granted) return 0;
    const plan = await planHesapla(v);
    for (const x of plan) {
      await Bildirim.scheduleNotificationAsync({
        content: { title: "Nova", body: x.govde },
        trigger: { type: Bildirim.SchedulableTriggerInputTypes.DATE, date: x.zaman },
      });
    }
    return plan.length;
  } catch {
    return 0;
  }
}

/** Veri değişince (kayıt, su, ayar) ve uygulama öne gelince planı yeniler */
export function useHatirlatmalar(veri: Veri) {
  const son = useRef(veri);
  son.current = veri;
  const tarih = bugunMetni();
  const imza = JSON.stringify([
    veri.profil.telefon_hatirlatma ?? null, !!veri.profil.oruc_modu, veri.profil.sehir ?? "", veri.profil.ulke ?? "",
    veri.profil.elle_imsak ?? "", veri.profil.elle_iftar ?? "", veri.profil.dil ?? "", tarih,
    veri.gunluk_kayitlar.filter((k) => k.Tarih === tarih).map((k) => k.Öğün).sort(),
    veri.aktivite_loglari?.[tarih]?.su ?? 0,
  ]);
  useEffect(() => {
    if (!destekleniyor) return;
    const zaman = setTimeout(() => { planla(son.current); }, 1500); // art arda değişikliklerde bir kez kur
    return () => clearTimeout(zaman);
  }, [imza]);
  useEffect(() => {
    if (!destekleniyor) return;
    const dinle = AppState.addEventListener("change", (h) => { if (h === "active") planla(son.current); });
    return () => dinle.remove();
  }, []);
}
