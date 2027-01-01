// CSS animasyonunu durdurup kare kare ilerletir, her kareyi PNG olarak kaydeder
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const [,,html,dir,sure,fps]=process.argv;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:540,height:1170},deviceScaleFactor:2});
await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.evaluate(()=>document.getAnimations().forEach(a=>a.pause()));
const n=Math.round(+sure*+fps);
for(let i=0;i<=n;i++){const t=i*1000/+fps;await p.evaluate(t=>document.getAnimations().forEach(a=>a.currentTime=t),t);
await p.screenshot({path:`${dir}/k${String(i).padStart(4,'0')}.png`});}
await b.close();})();
