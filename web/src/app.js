import {cards} from './content.js';
import {Globe,ease,mixCam,RAD} from './globe.js';
import {startWeb,webCard,copy} from './web.js';
import './style.css';
const PALS=[
 {bg:'#0F2A3D',sea:'#1A4763',land:'#E9DDBF',hot:'#FF6B3D',ink:'#F6EFDD'},
 {bg:'#F2B134',sea:'#DD9518',land:'#4A2318',hot:'#C4261D',ink:'#2A1510'},
 {bg:'#6E1F26',sea:'#8F3036',land:'#F1C9A5',hot:'#F5B800',ink:'#FFF1E0'},
 {bg:'#1F3D2E',sea:'#2E5C46',land:'#D9D6A3',hot:'#F0723F',ink:'#F1F0DA'},
 {bg:'#CFE3E6',sea:'#A5CAD2',land:'#264653',hot:'#D8402B',ink:'#12303A'},
 {bg:'#3B2447',sea:'#563666',land:'#E8B7A0',hot:'#2FB893',ink:'#F8EAF0'}];
const TOPIC={g:'Geography',h:'History',c:'Cultures'};
const byId=new Map(cards.map(c=>[c.id,c]));
const $=(s,e=document)=>e.querySelector(s);
const h=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let saved=store.get('saved',[]).filter(i=>byId.has(i)),seen=new Set(store.get('seen',[]).filter(i=>byId.has(i)));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={save:icon('M6 3.5h12v17l-6-4.6-6 4.6z'),share:icon('M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12.5v8h14v-8'),close:icon('M5 5l14 14M19 5 5 19')};
const feed=$('#feed'),slides=[];let cur=-1;

/* ---------- ordering: new cards first, never two of a kind or colour in a row ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const group=c=>c.kind==='film'?'film':c.kind==='idea'||c.kind==='word'?'read':'viz';
function batch(){let pool=cards.filter(c=>!seen.has(c.id)&&!slides.slice(-12).some(s=>s.c===c));
 if(pool.length<4){seen.clear();const recent=slides.slice(-12).map(s=>s.c);pool=cards.filter(c=>!recent.includes(c))}
 shuffle(pool);const out=[];let last=slides.length?group(slides.at(-1).c):'read';
 while(pool.length&&out.length<12){const n={};pool.forEach(c=>{const g=group(c);n[g]=(n[g]||0)+1});
  const opts=Object.keys(n).filter(g=>g!==last);let g=last;
  if(opts.length){let r=Math.random()*opts.reduce((s,k)=>s+n[k],0);g=opts.find(k=>(r-=n[k])<=0)||opts[0]}
  const i=pool.findIndex(c=>group(c)===g);out.push(pool.splice(i,1)[0]);last=g}
 return out}
const pickPal=prev=>{let p;do p=PALS[Math.random()*PALS.length|0];while(prev.includes(p));return p};

/* ---------- slides ---------- */
function make(c){const el=h('section','slide '+c.kind),pal=pickPal(slides.slice(-2).map(s=>s.pal));el.setAttribute('aria-label',c.title);
 if(pal.ink[1]<'8')el.classList.add('pale');for(const k in pal)el.style.setProperty('--'+k,pal[k]);
 const top=h('header','top');top.append(h('span','topic',TOPIC[c.t]));const list=h('button','saved-btn','Saved');list.onclick=openSaved;top.append(list);el.append(top);
 const s={c,el,pal};KIND[c.kind](s);
 const bar=h('footer','bar');const more=h('button','more','Read more');more.onclick=()=>open_(link(c));
 const sh=h('button','ic');sh.innerHTML=I.share;sh.setAttribute('aria-label','Share');sh.onclick=()=>share(c);
 const sv=s.sv=h('button','ic save');sv.innerHTML=I.save;sv.onclick=()=>toggle(c.id);bar.append(more,sh,sv);el.append(bar);mark(s);return s}
const mark=s=>{const on=saved.includes(s.c.id);s.sv.classList.toggle('on',on);s.sv.setAttribute('aria-label',on?'Remove from saved':'Save');s.sv.setAttribute('aria-pressed',on)};
const link=c=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(c.wiki.replace(/ /g,'_'));
const open_=u=>window.Native?Native.open(u):window.open(u,'_blank');
function share(c){const t=(c.kind==='word'?c.title+' ('+c.lang+'): '+c.body:c.title+'\n\n'+(c.scenes?c.scenes.map(s=>s.x).join(' '):[].concat(c.body).join(' ')))+'\n\n'+link(c);
 if(window.Native)Native.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else copy(t)}
function toggle(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[id,...saved];store.set('saved',saved);slides.forEach(mark);window.Native?.tick?.()}

const globeSlide=(s,wrap)=>{const cv=h('canvas');wrap.append(cv);s.mount=()=>{if(!s.g){s.g=new Globe(cv,s.pal);s.lay?.();s.paint(0)}};s.unmount=()=>{s.g?.free();s.g=null}};
const KIND={
 film(s){const{c,el}=s;el.append(h('h2','',c.title));const wrap=h('div','map');el.append(wrap);globeSlide(s,wrap);
  const prog=h('div','prog');const ticks=c.scenes.map(()=>{const i=h('i');i.append(h('b'));prog.append(i);return i.firstChild});
  const caps=h('div','caps');const ps=c.scenes.map(x=>{const p=h('p','',x.x);caps.append(p);return p});el.append(prog,caps);
  s.n=0;s.t=0;s.prev=null;
  const dur=i=>Math.max(4600,1700+c.scenes[i].x.length*58);
  const cam0=()=>{const a=c.scenes[0].cam;return[a[0]-35,a[1]*.6,a[2]*.6]};
  const to=(i,k)=>i<0?0:c.scenes[i].to?.[k]||0;
  s.go=i=>{s.prev=s.now&&i?s.now:cam0();s.n=i;s.t=0;s.stop=false;ps.forEach((p,k)=>{p.classList.toggle('on',k===i);p.setAttribute('aria-hidden',k!==i)})};
  s.paint=()=>{const i=s.n,sc=c.scenes[i],e=still?1:ease(s.t/1700),r=still?1:ease((s.t-500)/2700);s.now=mixCam(s.prev||cam0(),sc.cam,e);
   s.g?.draw({cam:s.now,paths:c.paths.map((p,k)=>[p,to(i-1,k)+(to(i,k)-to(i-1,k))*r]),pins:c.pins.filter(p=>p.at<=i).map(p=>({...p,a:p.at<i?1:still?1:(s.t-(i&&c.paths.length?1900:900))/600})),hi:c.hi?.[i]||[]});
   ticks.forEach((b,k)=>b.style.transform=`scaleX(${k<i?1:k>i?0:Math.min(1,s.t/dur(i))})`)};
  s.frame=dt=>{if(s.stop)return;if(!s.hold)s.t+=dt;if(s.t<3400)s.paint();else ticks[s.n].style.transform=`scaleX(${Math.min(1,s.t/dur(s.n))})`;
   if(s.t>=dur(s.n)){if(s.n<c.scenes.length-1)s.go(s.n+1);else{s.stop=true;s.done=true}}};
  s.enter=()=>{s.now=null;s.go(0);s.done=false};s.go(0);
  let at=0;const hot=[wrap,caps,prog];hot.forEach(x=>{x.addEventListener('pointerdown',()=>{s.hold=true;at=performance.now()});
   x.addEventListener('click',ev=>{if(performance.now()-at>350)return;const back=ev.clientX<innerWidth*.33;
    if(back)s.go(Math.max(0,s.n-1));else if(s.n<c.scenes.length-1)s.go(s.n+1);else{s.now=null;s.go(0)}s.paint()})});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>s.hold=false))},
 idea(s){const{c,el}=s;const wrap=h('div','under');globeSlide(s,wrap);const txt=h('div','txt');txt.append(h('h2','',c.title));
  if(c.kind==='word')txt.append(h('p','lang',c.lang));for(const p of[].concat(c.body))txt.append(h('p','',p));el.append(wrap,txt);
  s.lay=()=>{const box=el.getBoundingClientRect(),tb=txt.getBoundingClientRect().bottom-box.top,g=s.g,z=c.zoom||1.7,R=Math.min(g.w,g.h*1.15)*.47*z,bot=g.h-34;
   const topY=Math.min(tb+26,g.h*.86),pinY=Math.min(bot,Math.max(topY+34,topY+(bot-topY)*.45)),cy=topY+R;s.L={cy,tilt:Math.asin(Math.max(-1,Math.min(1,(cy-pinY)/R)))*RAD,z}};
  s.t=0;s.enter=()=>{s.t=0};
  s.paint=()=>{const e=still?1:ease(s.t/2000);s.g?.draw({cam:[c.ll[0]-70*(1-e),c.ll[1],s.L.z],cy:s.L.cy,tilt:s.L.tilt,pins:[{ll:c.ll,n:c.place||'',a:still?1:(s.t-1600)/600}]})};
  s.frame=dt=>{if(s.t<2400){s.t+=dt;s.paint()}}},
 time(s){const{c,el}=s;el.append(h('h2','',c.title));const v=h('div','axis');v.append(h('div','rail'));const a=c.pts[0][0],b=c.pts.at(-1)[0];
  const pts=c.pts.map(([y,n,d],i)=>{const dot=h('i','dot');dot.style.top=(y-a)/(b-a)*100+'%';dot.style.transitionDelay=.2+1.3*(y-a)/(b-a)+'s';const l=h('div','ev');l.append(h('b','',n),h('span','',d));l.style.transitionDelay=dot.style.transitionDelay;v.append(dot,l);return{y,d,l}});
  const gaps=c.pts.slice(1).map(([y,,d],i)=>{const p=c.pts[i];let n=y-p[0]-(p[0]<0&&y>0?1:0);const ap=/about|by/.test(d+p[2]);if(ap)n=Math.round(n/50)*50;const g=h('div','gap',(ap?'about ':'')+n.toLocaleString('en')+' years');v.append(g);return g});
  el.append(v,h('p','body',c.body));
  s.mount=()=>{const H=v.clientHeight,pos=pts.map(p=>(p.y-a)/(b-a)*H),hs=pts.map(p=>p.l.offsetHeight);const y=pos.map((p,i)=>p-hs[i]/2);
   for(let i=y.length-2;i>=0;i--)y[i]=Math.min(y[i],y[i+1]-hs[i]-8);
   pts.forEach((p,i)=>p.l.style.top=y[i]+'px');gaps.forEach((g,i)=>{const lo=y[i]+hs[i],hi=y[i+1];g.style.display=hi-lo<34?'none':'';g.style.top=(lo+hi)/2+'px'})};
  cssAnim(s)},
 bars(s){const{c,el}=s;el.append(h('h2','',c.title));const v=h('div','hbars'),m=Math.max(...c.bars.map(b=>b[1]));
  c.bars.forEach(([n,x],i)=>{const r=h('div','row'),l=h('div','lab');l.append(h('span','',n),h('b','',x.toLocaleString('en')));const t=h('div','track'),f=h('div','fill');f.style.width=x/m*100+'%';f.style.transitionDelay=i*.14+'s';t.append(f);r.append(l,t);v.append(r)});
  v.append(h('p','unit',c.unit));el.append(v,h('p','body',c.body));cssAnim(s)},
 cols(s){const{c,el}=s;el.append(h('h2','',c.title));const v=h('div','vcols'),hi=Math.max(...c.cols.map(x=>x[1])),lo=Math.min(...c.cols.map(x=>x[2])),sp=hi-lo;
  const sea=h('div','sea');sea.style.top=hi/sp*100+'%';sea.append(h('span','','Sea level'));v.append(sea);
  c.cols.forEach(([n,u,d,t],i)=>{const k=h('div','col'),f=h('div','peak'+(u?'':' down'));f.style.top=(hi-u)/sp*100+'%';f.style.height=(u-d)/sp*100+'%';f.style.transitionDelay=i*.3+'s';k.append(f);
   const l=h('div','tag');l.append(h('b','',n),h('span','',t));if(u){l.style.bottom=(1-(hi-u)/sp)*100+'%'}else{l.style.bottom=(1-hi/sp)*100+'%'}k.append(l);v.append(k)});
  el.append(v,h('p','body',c.body));cssAnim(s)}
};
KIND.word=KIND.idea;
function cssAnim(s){s.enter=()=>s.el.classList.add('go')}

/* ---------- feed ---------- */
// tells the iOS shell whether the clock and battery should be dark
const bar=dark=>window.Native?.bar?.(dark);
function add(list,at){for(const c of list){const s=make(c);if(at==null){feed.append(s.el);slides.push(s)}else{feed.insertBefore(s.el,slides[at]?.el||null);slides.splice(at,0,s);at++}}}
function activate(i){if(i===cur||!slides[i])return;cur=i;slides.forEach((s,k)=>{if(Math.abs(k-i)<=1)s.mount?.();else s.unmount?.();if(k!==i)s.el.classList.remove('go')});
 const s=slides[i];s.enter?.();bar(s.pal.ink[1]<'8');webCard(i,s.pal);seen.add(s.c.id);store.set('seen',[...seen]);if(i>=slides.length-4)add(batch());if(i>0){$('#hint').classList.remove('on');store.set('hinted',1)}}
feed.addEventListener('scroll',()=>activate(Math.round(feed.scrollTop/feed.clientHeight)),{passive:true});
let last=0;requestAnimationFrame(function loop(t){const dt=Math.min(60,t-last);last=t;if($('#saved').hidden)slides[cur]?.frame?.(dt);requestAnimationFrame(loop)});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{feed.scrollTop=cur*feed.clientHeight;slides.forEach((s,k)=>{if(s.g){s.g.size();s.lay?.();s.paint()}else if(Math.abs(k-cur)<=1)s.mount?.()})},120)});
addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d&&$('#saved').hidden){e.preventDefault();slides[cur+d]?.el.scrollIntoView({behavior:still?'auto':'smooth'})}});

/* ---------- saved list ---------- */
function openSaved(){const p=$('#saved'),l=$('#list');l.replaceChildren();if(!saved.length)l.append(h('p','empty','Nothing saved yet. Tap the bookmark on any card to keep it here.'));
 saved.forEach(id=>{const c=byId.get(id),r=h('div','item'),b=h('button','open');b.append(h('b','',c.title),h('span','',TOPIC[c.t]));b.onclick=()=>{closeSaved();add([c],cur+1);feed.scrollTo({top:(cur+1)*feed.clientHeight,behavior:'instant'})};
  const x=h('button','ic');x.innerHTML=I.close;x.setAttribute('aria-label','Remove '+c.title);x.onclick=()=>{toggle(id);openSaved()};r.append(b,x);l.append(r)});p.hidden=false;bar(true)}
function closeSaved(){$('#saved').hidden=true;bar(slides[cur].pal.ink[1]<'8')}
startWeb(I.close);$('#close').innerHTML=I.close;$('#close').onclick=closeSaved;
window.onBack=()=>{if($('#saved').hidden)return false;closeSaved();return true};
window.setInsets=(t,b)=>{const r=document.documentElement.style;r.setProperty('--it',t+'px');r.setProperty('--ib',b+'px');dispatchEvent(new Event('resize'))};

(document.fonts?.load?Promise.race([Promise.all([document.fonts.load('30px Young'),document.fonts.load('16px Hanken')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(()=>{
 const only=new URLSearchParams(location.search).get('cards');add(only?only.split(',').map(i=>byId.get(i)):batch());activate(0);
 if(!store.get('hinted'))setTimeout(()=>{if(cur===0)$('#hint').classList.add('on')},3500)});
