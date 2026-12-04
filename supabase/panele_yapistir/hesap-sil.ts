// hesap-sil/index.ts - Giriş yapmış kullanıcının hesabını ve bütün verisini kalıcı olarak siler
//
// Apple, hesap açılabilen her uygulamada hesabın uygulamanın içinden silinebilmesini istiyor.
// Sitedeki hesap.py _hesabi_sil ile aynı tablolar silinir; buna ek olarak diyetisyen bağlantıları
// ve giriş denemesi sayacı da. Veritabanının yapısına dokunmaz, yalnızca satır siler.
//
// İstek:  POST, "Authorization: Bearer <kullanıcının giriş belirteci>", gövde { onay: "SIL" }
// Yanıt:  { silindi: true }  ya da  { hata }
// Kimliği giriş belirtecinden çözer; gövdedeki hiçbir kullanıcı adına güvenmez.
// Supabase'te "Verify JWT" KAPALI olmalı (kimliği kendisi doğruluyor), diğer fonksiyonlar gibi.

import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const anahtarSec = (yeniAd: string, eskiAd: string) => {
  try {
    const sozluk = JSON.parse(Deno.env.get(yeniAd) ?? "{}");
    if (sozluk.default) return String(sozluk.default);
  } catch { /* eski düzen */ }
  return Deno.env.get(eskiAd) ?? "";
};
const SERVIS = anahtarSec("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");

const BASLIK = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};
const yanit = (durum: number, govde: unknown) => new Response(JSON.stringify(govde), { status: durum, headers: BASLIK });

// [tablo, kullanıcı adı sütunu]; kullanicilar en sonda, çünkü hesabın kendisi
const TABLOLAR: [string, string][] = [
  ["kullanici_verileri", "username"],
  ["kullanici_yemekleri", "kullanici"],
  ["paylasimlar", "username"],
  ["oturumlar", "username"],
  ["sifre_sifirlama", "username"],
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: BASLIK });
  if (req.method !== "POST") return yanit(405, { hata: "yontem" });

  const db = createClient(URL_, SERVIS, { auth: { persistSession: false } });
  const giris = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: kim } = await db.auth.getUser(giris);
  if (!kim?.user) return yanit(401, { hata: "giris_gerekli" });

  let istek: any;
  try {
    istek = await req.json();
  } catch {
    return yanit(400, { hata: "gecersiz_govde" });
  }
  // Yanlışlıkla gelen bir istek hesabı silmesin
  if (istek?.onay !== "SIL") return yanit(400, { hata: "onay_yok" });

  const { data: satir } = await db.from("kullanicilar").select("username").eq("auth_id", kim.user.id).limit(1);
  const kullanici: string | undefined = satir?.[0]?.username;

  // Sıra: önce kayıtlar, sonra giriş hesabı, en son kullanıcı adı.
  // Giriş hesabı silinemezse kullanıcı hâlâ girip tekrar deneyebilir.
  if (kullanici) {
    for (const [tablo, sutun] of TABLOLAR) {
      await db.from(tablo).delete().eq(sutun, kullanici); // tablo yoksa hata yok sayılır, diğerlerine devam
    }
    await db.from("ai_kullanim").delete().in("kullanici", [`user:${kullanici}`, `giris:${kullanici}`]);
  }
  const { error: authHata } = await db.auth.admin.deleteUser(kim.user.id);
  if (authHata) return yanit(503, { hata: "gecici" });
  if (kullanici) await db.from("kullanicilar").delete().eq("username", kullanici);
  return yanit(200, { silindi: true });
});
