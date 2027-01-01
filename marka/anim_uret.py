import base64, json
from amblem import svg, VARYANTLAR, KOYU
T={ # tema: (resim, perde, yazi, palet)
 "Koyu Cam":("koyu_cam.jpg","rgba(0,0,0,0.30)","#ffffff",KOYU[1][1:8]),
 "Yakut Kızılı":("yakut.jpg","rgba(0,0,0,0.35)","#ffffff",VARYANTLAR[5][1:8]),
 "Turkuaz Ferahlığı":("turkuaz.jpg","rgba(255,255,255,0.55)","#06403c",VARYANTLAR[6][1:8]),
 "Altın Zarafet":("altin.jpg","rgba(0,0,0,0.55)","#ffffff",VARYANTLAR[2][1:8]),
 "Bordo Kadife":("bordo.jpg","rgba(0,0,0,0.40)","#ffebee",VARYANTLAR[4][1:8]),
 "Derin Mavi":("derin_mavi.jpg","rgba(0,0,0,0.30)","#e3f2fd",VARYANTLAR[3][1:8]),
}
css=open('anim.css').read()
out={}
for ad,(res,perde,yazi,pal) in T.items():
    b64=base64.b64encode(open('/home/user/NOVA/mobil/assets/arkaplan/'+res,'rb').read()).decode()
    html=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600&display=block" rel="stylesheet"><style>{css}
.arka{{background-image:url(data:image/jpeg;base64,{b64})}}.perde{{background:{perde}}}.yazi{{color:{yazi}}}</style></head>
<body><div class="arka"></div><div class="perde"></div><div class="amb oyna">{svg(*pal,id="x",kose=0)}</div><div class="yazi">NV</div></body></html>'''
    dosya=res.replace('.jpg','')
    open(f'anim_{dosya}.html','w').write(html)
    out[dosya]=ad
json.dump(out,open('temalar.json','w'),ensure_ascii=False)
