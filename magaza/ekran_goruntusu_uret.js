// App Store ekran görüntüleri: 6.9 inç iPhone (1320 x 2868), altı dil x beş ekran
// Kullanım: mobil/ içinde "EXPO_PUBLIC_SAHTE=1 npx expo start --web --port 8099" açıkken: node magaza/ekran_goruntusu_uret.js [tr en ...]
// Örnek kullanıcı adları uydurmadır; gerçek kişi verisi kullanılmaz.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const D = process.env.CIKTI || __dirname; // çıktı klasörü (CIKTI=... ile değiştirilebilir)
const ASSET = "/home/user/NOVA/mobil/assets/arkaplan";
const FONT = "/home/user/NOVA/mobil/node_modules/@expo-google-fonts/playfair-display/600SemiBold/PlayfairDisplay_600SemiBold.ttf";
const UYG = "http://localhost:8099";

const AD = { tr: "Deniz", en: "Alex", de: "Lena", es: "Lucía", fr: "Camille", ar: "Sara" };
const YEMEK = {
  tr: ["Haşlanmış yumurta", "Beyaz peynir", "Domates", "Izgara tavuk göğsü", "Pirinç pilavı", "Yeşil salata", "Yulaf", "Mercimek çorbası"],
  en: ["Boiled eggs", "Feta cheese", "Tomatoes", "Grilled chicken breast", "Rice", "Green salad", "Oats", "Lentil soup"],
  de: ["Gekochte Eier", "Feta", "Tomaten", "Gegrillte Hähnchenbrust", "Reis", "Grüner Salat", "Haferflocken", "Linsensuppe"],
  es: ["Huevos cocidos", "Queso feta", "Tomates", "Pechuga de pollo a la plancha", "Arroz", "Ensalada verde", "Avena", "Sopa de lentejas"],
  fr: ["Œufs durs", "Feta", "Tomates", "Blanc de poulet grillé", "Riz", "Salade verte", "Flocons d'avoine", "Soupe de lentilles"],
  ar: ["بيض مسلوق", "جبن فيتا", "طماطم", "صدر دجاج مشوي", "أرز", "سلطة خضراء", "شوفان", "شوربة عدس"],
};
const BASLIK = {
  tr: ["Gününün tamamı tek ekranda", "Öğünlerini saniyeler içinde ekle", "Ne yediğini söyle, Nova hesaplasın", "Gelişimini nazikçe takip et", "Sana yakışan temayı seç"],
  en: ["Your whole day on one screen", "Log meals in seconds", "Say what you ate, Nova does the math", "Follow your progress, gently", "Pick a theme that feels like you"],
  de: ["Dein ganzer Tag auf einen Blick", "Mahlzeiten in Sekunden erfassen", "Sag, was du gegessen hast, Nova rechnet", "Deine Fortschritte, ganz entspannt", "Wähle ein Design, das zu dir passt"],
  es: ["Todo tu día en una pantalla", "Registra tus comidas en segundos", "Di lo que comiste y Nova lo calcula", "Sigue tu progreso con calma", "Elige el tema que va contigo"],
  fr: ["Toute ta journée sur un écran", "Ajoute tes repas en quelques secondes", "Dis ce que tu as mangé, Nova calcule", "Suis tes progrès en douceur", "Choisis le thème qui te ressemble"],
  ar: ["يومك كله في شاشة واحدة", "سجّل وجباتك في ثوانٍ", "قل ما أكلته ويحسب Nova", "تابع تقدمك بلطف", "اختر السمة التي تشبهك"],
};
const EKRANLAR = [
  { tema: "Koyu Cam", resim: "koyu_cam.jpg" },
  { tema: "Altın Zarafet", resim: "altin.jpg" },
  { tema: "Derin Mavi", resim: "derin_mavi.jpg" },
  { tema: "Turkuaz Ferahlığı", resim: "turkuaz.jpg" },
  { tema: "Bordo Kadife", resim: "bordo.jpg" },
];

const iki = (n) => String(n).padStart(2, "0");
const gun = (k) => { const d = new Date(); d.setDate(d.getDate() - k); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };

function veri(dil, tema) {
  const Y = YEMEK[dil];
  const K = (t, o, i, g, kc, p, k, y, ek = {}) => ({ Tarih: t, Öğün: o, Tarif: `${Y[i]} (${g} g)`, Kalori: kc, Protein: p, Karbonhidrat: k, Yağ: y, ...ek });
  const kayit = [
    K(gun(0), "Kahvaltı", 0, 100, 155, 13, 1, 11), K(gun(0), "Kahvaltı", 1, 60, 158, 10, 1, 13, { "Tuz (g)": 1.6, "Kalsiyum (mg)": 300 }), K(gun(0), "Kahvaltı", 2, 120, 22, 1, 5, 0),
    K(gun(0), "Öğle Yemeği", 3, 150, 248, 46, 0, 5), K(gun(0), "Öğle Yemeği", 4, 150, 195, 4, 42, 1), K(gun(0), "Öğle Yemeği", 5, 100, 40, 1, 6, 2),
  ];
  const kilo = [];
  for (let j = 1; j <= 26; j++) {
    const g = [190, 260, 220, 300, 240, 210, 280][j % 7];
    kayit.push(K(gun(j), "Kahvaltı", 6, 50, g, 7, 33, 3), K(gun(j), "Akşam Yemeği", 7, 300, 216 + (j % 3) * 40, 11, 34, 5), K(gun(j), "Öğle Yemeği", 3, 150, 248 + (j % 4) * 60, 46, 0, 5), K(gun(j), "Ara Öğün", 2, 150, 120 + (j % 5) * 30, 1, 5, 0));
  }
  for (let i = 1; i <= 13; i++) {
    const tarih = gun(i * 2);
    kilo.push({ tarih, kilo: Math.round((64 + i * 0.15) * 10) / 10 });
  }
  kilo.reverse();
  const akt = {};
  for (let i = 0; i < 26; i++) akt[gun(i)] = { adim: [6420, 8100, 7350, 9200, 5400, 10400, 7800][i % 7], su: [1.5, 2, 2.25, 1.75][i % 4], egzersiz_kalori: 0 };
  return { gunluk_kayitlar: kayit, aktivite_loglari: akt,
    profil: { ad: AD[dil], cinsiyet: "Kadın", dogum_yili: 1995, boy: 166, mevcut_kilo: 64, hedef_kilo: 60, hedef_sure_ay: 4, kilo_gecmisi: kilo, setup_tamamlandi: true, tema, dil } };
}

function kompozisyon(dil, i, ekranPng, resim) {
  const rtl = dil === "ar";
  return `<!doctype html><html dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>
  @font-face{font-family:P;src:url('file://${FONT}')}
  *{margin:0;box-sizing:border-box}
  body{width:1320px;height:2868px;overflow:hidden;position:relative;font-family:P,serif}
  .zemin{position:absolute;inset:-60px;background:url('file://${ASSET}/${resim}') center/cover;filter:blur(36px) brightness(.55)}
  h1{position:absolute;top:190px;left:110px;right:110px;color:#fff;font-size:${dil === "ar" ? 104 : 112}px;line-height:1.12;text-align:center;font-weight:600;letter-spacing:-1px}
  .tel{position:absolute;left:50%;bottom:-140px;transform:translateX(-50%);width:1040px;border-radius:120px;border:22px solid #0b0b0b;overflow:hidden;box-shadow:0 60px 140px rgba(0,0,0,.55)}
  .tel img{display:block;width:100%}
  </style></head><body><div class="zemin"></div><h1>${BASLIK[dil][i]}</h1><div class="tel"><img src="file://${ekranPng}"></div></body></html>`;
}

(async () => {
  const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const diller = process.argv.slice(2).length ? process.argv.slice(2) : ["tr", "en", "de", "es", "fr", "ar"];
  for (const dil of diller) {
    fs.mkdirSync(path.join(D, "ham", dil), { recursive: true });
    fs.mkdirSync(path.join(D, "cikti", dil), { recursive: true });
    for (let i = 0; i < EKRANLAR.length; i++) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, permissions: ["microphone"] });
      const pg = await ctx.newPage();
      await pg.goto(UYG);
      await pg.evaluate(([v, dil]) => { localStorage.clear(); localStorage.setItem("nova_dil", dil); localStorage.setItem("nova_tema", v.profil.tema);
        localStorage.setItem("nova_sahte", JSON.stringify({ hesaplar: { demo: { sifre: "Demo1234", veri: v } }, oturum: "demo" })); }, [veri(dil, EKRANLAR[i].tema), dil]);
      await pg.reload();
      await pg.getByTestId("ozet").waitFor({ timeout: 60000 });
      await pg.waitForTimeout(900);
      if (i === 1) {
        await pg.getByTestId("ogun-Kahvaltı").getByRole("button").first().click();
        await pg.getByTestId("ogun-Kahvaltı").scrollIntoViewIfNeeded();
        await pg.mouse.wheel(0, 300); await pg.waitForTimeout(600);
      }
      if (i === 2) {
        await pg.getByTestId("ekle-dugmesi").click(); await pg.waitForTimeout(500);
        await pg.getByTestId("ekle-anlat").click(); await pg.waitForTimeout(300);
        await pg.getByTestId("ses-dugmesi").click(); await pg.waitForTimeout(4300);
      }
      if (i === 3) { await pg.getByTestId("sekme-gelisim").click(); await pg.waitForTimeout(900); }
      if (i === 4) {
        await pg.getByTestId("sekme-profil").click(); await pg.waitForTimeout(600);
        const k = pg.getByTestId(`tema-${EKRANLAR[i].tema}`); await k.scrollIntoViewIfNeeded(); await pg.mouse.wheel(0, 140); await pg.waitForTimeout(600);
      }
      const ham = path.join(D, "ham", dil, `${i + 1}.png`);
      await pg.screenshot({ path: ham });
      await ctx.close();
      const kp = await b.newPage({ viewport: { width: 1320, height: 2868 }, deviceScaleFactor: 1 });
      const html = path.join(D, "ham", dil, `${i + 1}.html`);
      fs.writeFileSync(html, kompozisyon(dil, i, ham, EKRANLAR[i].resim));
      await kp.goto("file://" + html); await kp.waitForTimeout(500);
      await kp.screenshot({ path: path.join(D, "cikti", dil, `nova_${dil}_${i + 1}.png`) });
      await kp.close();
      console.log("tamam", dil, i + 1);
    }
  }
  await b.close();
})();
