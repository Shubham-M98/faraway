// Lays out every card at several phone sizes and reports overflow or cramped visuals; then exercises the feed.
const {chromium}=require('playwright');const src=require('fs').readFileSync(__dirname+'/src/content.js','utf8');
const ids=[...src.matchAll(/^(?:film|idea|word)\('([^']+)'/gm),...src.matchAll(/^\{kind:'\w+',id:'([^']+)'/gm)].map(m=>m[1]);
const url='file://'+__dirname+'/dist/index.html';
(async()=>{const b=await chromium.launch();let bad=0;const fail=m=>{bad++;console.log('FAIL',m)};
const sizes=[[360,592],[360,640],[390,844],[412,915],[800,1200]].map(async([w,h])=>{const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>fail(w+' '+e.message));
 await p.goto(url+'?cards='+ids.join());await p.waitForSelector('.slide');
 const r=await p.evaluate(()=>[...document.querySelectorAll('.slide')].slice(0,54).flatMap(s=>{const o=[],id=s.getAttribute('aria-label'),b=s.querySelector('.bar').getBoundingClientRect(),S=s.getBoundingClientRect();
  if(b.bottom>S.bottom+1)o.push([id,'bar off screen',b.bottom-S.bottom]);const t=s.querySelector('.txt');if(t&&t.getBoundingClientRect().bottom>b.top-70)o.push([id,'little room for globe',Math.round(b.top-t.getBoundingClientRect().bottom)]);
  const f=s.querySelector('.map,.axis,.vcols');if(f&&f.clientHeight<150)o.push([id,'visual only '+f.clientHeight]);const hb=s.querySelector('.hbars');if(hb&&hb.scrollHeight>hb.clientHeight+1)o.push([id,'bars overflow',hb.scrollHeight-hb.clientHeight]);
  for(const e of s.querySelectorAll('h2'))if(e.scrollWidth>e.clientWidth+1)o.push([id,'title too wide']);return o}));
 console.log(w+'x'+h,ids.length,'cards',r.length,'issues');r.forEach(x=>fail(w+'x'+h+' '+x.join(' | ')))});
const flow=(async()=>{const cx=await b.newContext({viewport:{width:390,height:844}}),p=await cx.newPage();p.on('pageerror',e=>fail('flow '+e.message));await p.goto(url);await p.waitForSelector('.slide');
 for(let i=0;i<40;i++){await p.evaluate(()=>{const f=document.getElementById('feed');f.scrollTop+=f.clientHeight});await p.waitForTimeout(70)}
 const s=await p.evaluate(()=>{const k=[...document.querySelectorAll('.slide')].map(x=>[x.getAttribute('aria-label'),x.style.getPropertyValue('--bg')]);const t=k.slice(0,41).map(x=>x[0]);return{n:k.length,uniq:new Set(t).size,seen:JSON.parse(localStorage.seen).length,adj:k.filter((x,i)=>i&&k[i-1][1]===x[1]).length,live:[...document.querySelectorAll('canvas')].filter(c=>c.width>0&&c.width!==300).length}});console.log('feed',JSON.stringify(s));
 if(s.uniq!==41||s.seen!==41||s.adj)fail('feed ordering');if(s.live>3)fail('canvases not released');
 const save=()=>p.evaluate(()=>{const f=document.getElementById('feed');document.querySelectorAll('.slide')[Math.round(f.scrollTop/f.clientHeight)].querySelector('.save').click()});await save();
 await p.reload();await p.waitForSelector('.slide');const seenFirst=await p.evaluate(()=>document.querySelector('.slide').getAttribute('aria-label'));console.log('after restart first card:',seenFirst);
 await p.locator('.saved-btn').first().click();if(await p.locator('.item').count()!==1)fail('saved not kept after restart');const t=await p.locator('.item b').innerText();await p.locator('.item .open').click();await p.waitForTimeout(300);
 const now=await p.evaluate(()=>{const f=document.getElementById('feed');return document.querySelectorAll('.slide')[Math.round(f.scrollTop/f.clientHeight)].getAttribute('aria-label')});if(now!==t)fail('saved opens wrong card '+now+' / '+t);
 await p.locator('.saved-btn').nth(1).click();const back=await p.evaluate(()=>[onBack(),onBack()]);if(String(back)!=='true,false')fail('back '+back)})();
const story=(async()=>{const p=await(await b.newContext({viewport:{width:390,height:844}})).newPage();await p.goto(url+'?cards=enclaves');await p.waitForSelector('.slide');const cap=()=>p.locator('.caps p.on').first().innerText();const a=await cap();await p.waitForTimeout(6800);const c=await cap();if(a===c)fail('story does not advance');
 await p.locator('.map').first().click({position:{x:20,y:80}});if(await cap()!==a)fail('tap back');const box=await p.locator('.map').first().boundingBox();await p.mouse.move(200,box.y+60);await p.mouse.down();await p.waitForTimeout(7500);if(await cap()!==a)fail('hold does not pause');await p.mouse.up()})();
await Promise.all([...sizes,flow,story]);console.log(bad?bad+' problems':'ALL OK');await b.close()})()
