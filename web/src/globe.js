import {geoOrthographic,geoPath,geoGraticule10,geoDistance,geoInterpolate,geoCentroid} from 'd3-geo';
import map from './map.json';
const RAD=180/Math.PI;
// Flatten to polygons with a bounding cap, so off-screen land can be skipped when zoomed in.
const prep=a=>a.flatMap(f=>f.p.map(p=>{const c=geoCentroid({type:'Polygon',coordinates:p});let r=0;for(const q of p[0])r=Math.max(r,geoDistance(c,q));return{id:f.id,p,c,r}}));
let LO,HI;const lo=()=>LO||(LO=prep(map.lo)),hi=()=>HI||(HI=prep(map.hi));
const grat=geoGraticule10();
export const ease=t=>t<0?0:t>1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const mixCam=(a,b,t)=>{const c=geoDistance(a,b)<1e-6?b:geoInterpolate([a[0],a[1]],[b[0],b[1]])(t);
 const dip=Math.min(.45,geoDistance(a,b)*.35)*Math.sin(Math.PI*t);
 return[c[0],c[1],Math.exp(Math.log(a[2])*(1-t)+Math.log(b[2])*t-dip)]};
function partial(pts,t){if(t<=0)return null;if(t>=1)return pts;const d=[];let L=0;for(let i=1;i<pts.length;i++){const s=geoDistance(pts[i-1],pts[i]);d.push(s);L+=s}
 let g=L*t;const o=[pts[0]];for(let i=0;i<d.length;i++){if(g>=d[i]){o.push(pts[i+1]);g-=d[i]}else{if(d[i])o.push(geoInterpolate(pts[i],pts[i+1])(g/d[i]));break}}return o}
export class Globe{
 constructor(cv,pal){this.cv=cv;this.pal=pal;this.base=document.createElement('canvas');this.key='';this.size()}
 size(){const r=this.cv.getBoundingClientRect();this.w=r.width;this.h=r.height;const d=this.d=Math.min(2,devicePixelRatio||1);
  for(const c of[this.cv,this.base]){c.width=Math.round(this.w*d);c.height=Math.round(this.h*d)}this.key=''}
 free(){for(const c of[this.cv,this.base])c.width=c.height=0;this.key=''}
 // s: {cam:[lon,lat,zoom], cx, cy, tilt, paths:[[pts,t]], pins:[{ll,n,a}], hi:[ids]}
 draw(s){const{w,h,d,pal}=this;if(!w||!h||!this.cv.width)return;
  const R=Math.min(w,h*1.15)*.47*s.cam[2],cx=s.cx??w/2,cy=s.cy??h/2,ctr=[s.cam[0],s.cam[1]-(s.tilt||0)];
  const pr=geoOrthographic().rotate([-ctr[0],-ctr[1]]).scale(R).translate([cx,cy]).clipAngle(90).clipExtent([[-20,-20],[w+20,h+20]]).precision(.6);
  const key=[ctr,R,cx,cy,s.hi].join();
  if(key!==this.key){this.key=key;const x=this.base.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const path=geoPath(pr,x);
   x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle=pal.sea;x.fill();
   x.beginPath();path(grat);x.strokeStyle=pal.ink;x.globalAlpha=.13;x.lineWidth=.7;x.stroke();x.globalAlpha=1;
   const far=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy)),vis=far>=R?Math.PI/2:Math.asin(far/R);
   // the view centre may lie past a pole when tilted, so ask the projection rather than trusting ctr
   const mid=pr.invert([cx,cy]);
   const list=(R/Math.min(w,h)>.8?hi():lo()).filter(f=>geoDistance(mid,f.c)<vis+f.r);
   const on=s.hi?.length?list.filter(f=>s.hi.includes(f.id)):[];
   x.lineJoin='round';
   x.beginPath();path({type:'MultiPolygon',coordinates:list.map(f=>f.p)});x.fillStyle=x.strokeStyle=pal.land;x.lineWidth=.8;x.fill();x.stroke();
   if(on.length){x.beginPath();path({type:'MultiPolygon',coordinates:on.map(f=>f.p)});x.fillStyle=pal.hot;x.fill();x.strokeStyle=pal.bg;x.lineWidth=1.2;x.stroke()}
  }
  const c=this.cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.cv.width,this.cv.height);c.drawImage(this.base,0,0);c.setTransform(d,0,0,d,0,0);
  c.lineJoin=c.lineCap='round';const path=geoPath(pr,c);
  for(const[pts,t]of s.paths||[]){const q=partial(pts,t);if(!q)continue;const g={type:'LineString',coordinates:q};
   c.beginPath();path(g);c.strokeStyle=pal.bg;c.lineWidth=6.5;c.stroke();c.strokeStyle=pal.hot;c.lineWidth=3;c.stroke();
   if(t<1){const e=q[q.length-1];if(geoDistance(e,pr.invert([cx,cy]))<1.5){const[X,Y]=pr(e);c.beginPath();c.arc(X,Y,6,0,7);c.fillStyle=pal.hot;c.fill();c.strokeStyle=pal.bg;c.lineWidth=2;c.stroke()}}}
  const mid=pr.invert([cx,cy]),used=[];c.font='650 14px Hanken, sans-serif';c.textBaseline='middle';
  for(const p of s.pins||[]){if(p.a<=0||geoDistance(p.ll,mid)>1.45)continue;const[X,Y]=pr(p.ll);if(X<-5||X>w+5||Y<-5||Y>h+5)continue;const a=Math.min(1,p.a);
   if(p.a<1){c.beginPath();c.arc(X,Y,6+26*a,0,7);c.strokeStyle=pal.hot;c.globalAlpha=1-a;c.lineWidth=2.5;c.stroke();c.globalAlpha=1}
   c.beginPath();c.arc(X,Y,6*ease(a),0,7);c.fillStyle=pal.ink;c.fill();c.strokeStyle=pal.bg;c.lineWidth=2.5;c.stroke();
   if(!p.n)continue;const tw=c.measureText(p.n).width+16,th=25;
   // try right, left, above, below; keep the first tag that is on screen and clear of the others
   const o=[[X+12,Y-th/2],[X-12-tw,Y-th/2],[X-tw/2,Y-th-12],[X-tw/2,Y+12]].map(([x,y])=>[Math.max(8,Math.min(w-tw-8,x)),Math.max(4,Math.min(h-th-4,y))]);
   const hit=b=>(b[0]<X+7&&b[0]+tw>X-7&&b[1]<Y+7&&b[1]+th>Y-7)||used.some(u=>b[0]<u[0]+u[2]+3&&b[0]+tw+3>u[0]&&b[1]<u[1]+th+3&&b[1]+th+3>u[1]);
   const b=o.find(q=>!hit(q));if(!b)continue;used.push([b[0],b[1],tw]);
   c.globalAlpha=a;c.fillStyle=pal.bg;c.beginPath();c.roundRect?c.roundRect(b[0],b[1],tw,th,5):c.rect(b[0],b[1],tw,th);c.fill();c.fillStyle=pal.ink;c.fillText(p.n,b[0]+8,b[1]+th/2+1);c.globalAlpha=1}
 }}
export {RAD};
