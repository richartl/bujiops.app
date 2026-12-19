const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:5700,height:3000}});
await p.goto('file://'+path.join(__dirname,'posts.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForLoadState('networkidle');
for(const el of await p.$$('.post')){const id=await el.getAttribute('id');fs.mkdirSync(path.dirname(path.join(__dirname,'..',id)),{recursive:true});await el.screenshot({path:path.join(__dirname,'..',id+'.png')});}
await b.close()})();
