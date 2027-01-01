const fs=require('fs'),path=require('path'),at=p=>path.join(__dirname,p);
require('esbuild').buildSync({entryPoints:[at('src/app.js')],bundle:true,minify:true,charset:'utf8',target:'chrome89',outfile:at('dist/app.js'),loader:{'.woff2':'dataurl'}});
fs.copyFileSync(at('index.html'),at('dist/index.html'));
if(fs.existsSync(at('../ios')))fs.cpSync(at('dist'),at('../ios/Faraway/www'),{recursive:true});
// The web app goes to docs/, which GitHub Pages serves.
const d=at('../docs/');fs.mkdirSync(d,{recursive:true});
for(const[a,b]of[['dist/app.js','app.js'],['dist/app.css','app.css'],['index.web.html','index.html'],['manifest.webmanifest','manifest.webmanifest'],...[180,192,512].map(n=>[`icons/icon-${n}.png`,`icon-${n}.png`])])fs.copyFileSync(at(a),d+b);
fs.writeFileSync(d+'.nojekyll','');const h=require('crypto').createHash('sha256');for(const f of fs.readdirSync(d).sort())if(f!=='sw.js')h.update(f).update(fs.readFileSync(d+f));
fs.writeFileSync(d+'sw.js',fs.readFileSync(at('sw.js'),'utf8').replace("faraway-VERSION'",`faraway-${h.digest('hex').slice(0,10)}'`));
