# NV amblemi: Azra'nin ciziminden, koordinatlar orijinal gorselin piksel duzleminde (viewBox 42 93 298 298)
def svg(bg1, bg2, harf, kenar, susleme, yaprak, dekor, id="a", kose=0):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="42 93 298 298">
<defs>
 <linearGradient id="z{id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient>
 <filter id="g{id}" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0.8" dy="1.6" stdDeviation="1.4" flood-color="{kenar}" flood-opacity=".45"/></filter>
 <clipPath id="k{id}"><rect x="42" y="93" width="298" height="298" rx="{kose}"/></clipPath>
</defs>
<g clip-path="url(#k{id})">
 <rect x="42" y="93" width="298" height="298" fill="url(#z{id})"/>
 <g class="dekor">
 <path d="M150 391 C185 360 235 348 300 352 C320 354 335 360 341 365 L341 391 Z" fill="{dekor}" opacity=".22"/>
 <path d="M246 391 C262 340 300 300 341 276 L341 391 Z" fill="{dekor}" opacity=".3"/>
 <path d="M262 391 C280 350 310 318 341 300" fill="none" stroke="{dekor}" stroke-opacity=".25" stroke-width="1.2"/>
 </g>
 <path class="kose" d="M80 190 V166 Q80 155 91 155 H114 M80 312 V332 Q80 343 91 343 H114" fill="none" stroke="{susleme}" stroke-width="5" stroke-linecap="round"/>
 <g class="yaprak">
 <path d="M231 252 C229 240 231 232 234 228 C226 196 246 166 304 151 C304 186 294 212 268 225 C254 230 244 232 239 235 C236 240 234 246 233.5 252 Z" fill="{yaprak}" opacity=".9"/>
 <path d="M236 236 C246 212 264 186 292 163" fill="none" stroke="{bg2}" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
 </g>
 <path class="yildiz" d="M208 158 C209.5 173 212 178.5 229 181 C212 183.5 209.5 189 208 205 C206.5 189 204 183.5 187 181 C204 178.5 206.5 173 208 158 Z" fill="{susleme}"/>
 <g class="harf" fill="{harf}" filter="url(#g{id})">
  <g class="harfN"><path d="M112.5 203 L118.5 209 L118.5 306 C119 309 123 310.5 134 311.5 L134 314 L99 314 L99 311.5 C109 310.5 112 309 112.5 306 Z"/>
  <path d="M99 195 C106 193.5 118 193.5 127 196 L236 318 L211 318 C210 315 208 312 204 308 L116 213 C111 204 105 199 99 197.5 Z"/>
  </g><g class="harfV"><path d="M193 222.5 L231 222.5 L231 225 C226 225.5 224.5 227 226 231 L263 316 L256 336 L252 336 L203.5 232 C201.5 227 198 225.5 193 225 Z"/>
  <path d="M256 336 L252.5 328 L296 238 C298 233 294 231.5 284 231 L284 228.5 L309 228.5 L309 231 C304 231.5 302 233 300 237 Z"/></g>
 </g>
 <rect class="tarama" x="84" y="160" width="230" height="2.4" rx="1.2" fill="{susleme}" opacity="0"/>
</g>
</svg>'''

VARYANTLAR = [
 ("Orijinal (zeytin)", "#94927a", "#45442f", "#efe7d6", "#3d3c2c", "#efe7d6", "#c9c7ae", "#d8d5bd", None),
 ("Koyu Cam + şampanya", "#34343a", "#0e0e10", "#ede3cf", "#000000", "#d8c49a", "#c9a95f", "#8a8a92", "Koyu Cam"),
 ("Altın Zarafet", "#4a2f27", "#1a0f0b", "#f1e2c0", "#1a0f0b", "#d9b95b", "#c9a227", "#c9a227", "Altın Zarafet"),
 ("Derin Mavi", "#15396f", "#000c22", "#eaf3ff", "#000c22", "#a9c7ea", "#6f9fd6", "#2f6da8", "Derin Mavi"),
 ("Bordo Kadife", "#611829", "#22000a", "#f6e6e4", "#22000a", "#e0bfa6", "#c98b8f", "#a04456", "Bordo Kadife"),
 ("Yakut Kızılı", "#9a2636", "#2a0808", "#fff1ef", "#2a0808", "#f2c4a8", "#e58a8f", "#e05263", "Yakut Kızılı"),
 ("Turkuaz Ferahlığı", "#3bb3a4", "#0d5a52", "#ffffff", "#0d5a52", "#e7fbf7", "#bdf0e7", "#ffffff", "Turkuaz Ferahlığı"),
]
KOYU = [
 ("Tek ton şampanya", "#34343a", "#0e0e10", "#efe6d4", "#000000", "#e3d5b6", "#e3d5b6", "#9a9aa2", "Her şey aynı şampanya tonunda; yaprak biraz saydam. Sarımsı ton tamamen kalktı."),
 ("İnci ve gümüş", "#34343a", "#0e0e10", "#f5f5f7", "#000000", "#c7cbd3", "#b9bec8", "#8d919a", "Soğuk ve temiz. Koyu Cam'in cam yansımalarına en yakın."),
 ("Gül altını", "#34343a", "#0e0e10", "#f6e8e1", "#000000", "#dcae96", "#d29e86", "#a07c6c", "Sıcak ve yumuşak; altından daha az parlak."),
 ("Beyaz ve adaçayı yaprağı", "#34343a", "#0e0e10", "#f4f1ea", "#000000", "#f4f1ea", "#9fb89a", "#7d8a7a", "Harfler beyaz, yalnızca yaprak yeşil. Orijinal çizimdeki yeşilden küçük bir iz."),
]
if __name__=="__main__":
    import sys
    v=VARYANTLAR[int(sys.argv[1])]
    print(svg(*v[1:8], id="x", kose=int(sys.argv[2]) if len(sys.argv)>2 else 0))
