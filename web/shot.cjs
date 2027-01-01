// node shot.cjs out.png WxH waitMs id[:taps]...  -> contact sheet, pages loaded in parallel
const {chromium}=require('playwright');(async()=>{const [,,out,size,wait,...ids]=process.argv,[w,hh]=size.split('x').map(Number);
const b=await chromium.launch(),cx=await b.newContext({viewport:{width:w,height:hh}});const sh=[];
for(let n=0;n<ids.length;n+=5)sh.push(...await Promise.all(ids.slice(n,n+5).map(async i=>{const [id,taps=0]=i.split(':'),p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',id,e.message));
await p.goto('file://'+__dirname+'/dist/index.html?cards='+id);await p.waitForSelector('.slide');for(let k=0;k<taps;k++){await p.locator('.slide .map').first().click({position:{x:w*.8,y:60}});await p.waitForTimeout(200)}
await p.waitForTimeout(+wait);const s=(await p.screenshot()).toString('base64');await p.close();return s})));
const p=await b.newPage({viewport:{width:Math.min(sh.length,5)*(w+10),height:Math.ceil(sh.length/5)*(hh+10)}});await p.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;gap:10px">'+sh.map(s=>`<img width=${w} src="data:image/png;base64,${s}">`).join(''));await p.screenshot({path:out});await b.close()})()
