// uso: node render.js entrada.svg saida.png largura altura [escala]
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const [i,o,w,h,s]=process.argv.slice(2);const b=await chromium.launch();
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+(s||1)});
await p.goto('file://'+path.resolve(i));await p.screenshot({path:o,omitBackground:true});await b.close();})();
