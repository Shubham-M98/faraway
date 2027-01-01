// Turns Natural Earth data (public domain) into the small map file the app ships with.
const fs=require('fs');const tc=require('topojson-client'),ts=require('topojson-simplify');
const load=f=>JSON.parse(fs.readFileSync(require.resolve('world-atlas/'+f)));
function feats(topo,w,dec){let t=w?ts.simplify(ts.presimplify(topo),w):topo;
 t=ts.filter(t,ts.filterWeight(t,w||0));
 const r=n=>+n.toFixed(dec);
 return tc.feature(t,t.objects.countries).features.filter(f=>f.geometry).map(f=>{
  const g=f.geometry,polys=(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(p=>p.map(ring=>{const o=[];for(const [x,y] of ring){const q=[r(x),r(y)];const l=o[o.length-1];if(!l||l[0]!==q[0]||l[1]!==q[1])o.push(q)}return o}).filter(r=>r.length>3)).filter(p=>p.length);
  return {id:f.id||f.properties.name,n:f.properties.name,p:polys}}).filter(f=>f.p.length)}
(async()=>{const {geoArea}=await import('d3-geo');
const ok=a=>a.map(f=>({...f,p:f.p.filter(p=>geoArea({type:'Polygon',coordinates:p})<6)})).filter(f=>f.p.length);
const lo=feats(load('countries-110m.json'),0,1),hi=feats(load('countries-50m.json'),0.012,2);
const pts=a=>a.reduce((s,f)=>s+f.p.flat(2).length,0);
console.log('lo',pts(lo),'hi',pts(hi),hi.length);
const riv=JSON.parse(fs.readFileSync(process.argv[2])).features;
const nile=riv.filter(f=>/nile|abay|abbai|bahr/i.test(f.properties.name||''));
console.log(nile.map(f=>[f.properties.name,f.geometry.type,JSON.stringify(f.geometry.coordinates.flat(f.geometry.type==='LineString'?0:1)[0]),JSON.stringify(f.geometry.coordinates.flat(f.geometry.type==='LineString'?0:1).at(-1)),f.geometry.coordinates.flat(f.geometry.type==='LineString'?0:1).length].join(' ')).join('\n'));
const out={lo:ok(lo),hi:ok(hi)};fs.writeFileSync('src/map.json',JSON.stringify(out));
const seg=(n,k)=>{const l=nile.filter(f=>f.properties.name===n).map(f=>f.geometry.coordinates.flat()).sort((a,b)=>b.length-a.length)[k||0];return l.map(([x,y])=>[+x.toFixed(2),+y.toFixed(2)])};
const jeb=nile.filter(f=>f.properties.name==='Bahr el Jebel').map(f=>f.geometry.coordinates.flat()).sort((a,b)=>a[0][1]-b[0][1]).flat();
const white=[[33.19,0.43],[32.89,1.31],[32.24,1.67],[31.37,2.19],[31.47,2.4],...seg('Albert Nile').reverse(),...jeb,...seg('El Bahr el Abyad')];
const blue=[...seg('Abay'),...seg('El Bahr el Azraq')];
const main=[...seg('Nile'),[30.42,31.45]];
fs.writeFileSync('src/rivers.json',JSON.stringify({white,blue,main}));
})();
