const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
for(const [svgf,out,r] of JSON.parse(fs.readFileSync(process.argv[2]))){
 const s=fs.readFileSync(svgf,'utf8');
 await p.setContent(`<body style="margin:0;background:transparent"><div style="width:1024px;height:1024px;border-radius:${r}px;overflow:hidden">${s.replace('<svg ','<svg width="1024" height="1024" ')}</div></body>`);
 await p.screenshot({path:out,omitBackground:true,clip:{x:0,y:0,width:1024,height:1024}});}
await b.close();})();
