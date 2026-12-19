const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();
for(const [giro,foto] of [['motos','moto-deportiva.webp'],['celulares','celular-1.webp'],['bicis','bici-urbana.webp']]){
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 p.on('pageerror',e=>console.log('E',e.message.slice(0,200)));
 await p.route('**://cdn.example.com/**',r=>r.fulfill({status:200,contentType:'image/webp',body:fs.readFileSync('/home/user/bujia-platform/frontend/e2e/harness/fotos/'+foto)}));
 const r=await p.goto(`http://localhost:4321/tracking/v/visit-${giro}`,{waitUntil:'networkidle'});console.log(giro,r.status());
 await p.waitForTimeout(800);await p.screenshot({path:`${process.env.S}/cap/${giro}-seguimiento.png`,fullPage:true});
 console.log((await p.locator('body').innerText()).slice(0,700));await p.close();}
await b.close()})();
