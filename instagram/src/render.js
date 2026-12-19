const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:5700,height:3000}});
await p.goto('file://'+path.join(__dirname,'posts.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForLoadState('networkidle');
for(const el of await p.$$('.post')){const id=await el.getAttribute('id');await el.screenshot({path:path.join(__dirname,'..',id+'.png')});}
await p.screenshot({path:path.join(__dirname,'hoja.png'),fullPage:true});await b.close()})();
