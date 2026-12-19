const {chromium}=require('playwright');
const G={motos:{nom:'Rubén Cázares',tel:'5551234567',tipo:'Motocicleta',marca:'Italika',modelo:'FT150 G',srv:/Afinación mayor/,ref:/Balatas delanteras/,falla:'Frena poco adelante y le cuesta arrancar en frío.',foto:'moto-deportiva.webp'},
 bicis:{nom:'Héctor Solís',tel:'5557654321',tipo:'Bicicleta',marca:'Trek',modelo:'FX 2 Disc',srv:/Servicio completo/,ref:/Cadena 8 velocidades/,falla:'Los cambios brincan y el freno trasero rechina.',foto:'bici-urbana.webp'},
 celulares:{nom:'Ángel Domínguez',tel:'5559876543',tipo:'Celular',marca:'Samsung',modelo:'Galaxy A54',srv:/Cambio de pantalla/,ref:/Pantalla Galaxy A54/,falla:'Se cayó: pantalla estrellada, el táctil falla abajo.',foto:'celular-1.webp'}};
const giro=process.argv[2],g=G[giro],out=n=>`${process.env.S}/cap/${giro}-${n}.png`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('E',e.message.slice(0,200)));
await p.route('**/harness-upload',r=>r.fulfill({status:200,body:''}));
const btn=(name,o={})=>p.getByRole('button',{name,...o});const w=ms=>p.waitForTimeout(ms);
const sinAviso=async()=>{await p.locator('[role=status],[data-sonner-toast],.toast').first().waitFor({state:'hidden',timeout:8000}).catch(()=>{});await w(4500)};
await p.goto(`http://localhost:5199/e2e/harness/vitrina-recepcion-giros.html?giro=${giro}`,{waitUntil:'networkidle'});
await btn('Cliente nuevo').click();await p.getByPlaceholder('Nombre completo').fill(g.nom);await p.getByPlaceholder('Teléfono',{exact:true}).fill(g.tel);await w(500);
await p.screenshot({path:out('1-cliente')});
await btn('Siguiente').click();await w(500);
await btn('Tipo',{exact:true}).click();await w(400);await btn(g.tipo,{exact:true}).click();await w(400);
await btn('Marca',{exact:true}).click();await w(400);await btn(g.marca,{exact:true}).click();await w(400);
await btn('Modelo',{exact:true}).click();await w(500);await btn(g.modelo).first().click();await w(400);
await btn('Siguiente').click();await w(500);
await btn('Del catálogo').first().click();await w(800);await p.screenshot({path:out('2-hoja-servicios')});
await btn(g.srv).click();await w(600);
await btn('Del catálogo').nth(1).click();await w(800);await p.screenshot({path:out('2b-hoja-refacciones')});
await btn(g.ref).click();await w(600);
await p.getByPlaceholder('Describe lo que reporta el cliente').fill(g.falla);
await sinAviso();await p.getByText('3) Servicios y refacciones').evaluate(e=>e.scrollIntoView({block:'center'}));await p.mouse.wheel(0,-2000);await w(400);
await p.screenshot({path:out('3-orden')});await p.screenshot({path:out('3-orden-completa'),fullPage:true});
await btn('Siguiente').click();await w(800);
const fi=p.locator('input[type=file]');console.log('file inputs',await fi.count());
if(await fi.count()){await fi.first().setInputFiles(`/home/user/bujia-platform/frontend/e2e/harness/fotos/${g.foto}`);await w(2500);}
await sinAviso();await p.getByText('Evidencia de visita').evaluate(e=>e.scrollIntoView({block:'start'}));await p.mouse.move(195,400);await p.mouse.wheel(0,-90);await w(400);
await p.screenshot({path:out('4-fotos')});await p.screenshot({path:out('4-fotos-completa'),fullPage:true});
console.log((await p.locator('main').innerText()).slice(0,600));
await b.close()})();
