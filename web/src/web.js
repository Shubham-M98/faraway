// Browser-only parts: offline copy, Home Screen help, status bar colour. The Android and iOS apps skip all of this.
const $=s=>document.querySelector(s);
const on=!window.Native&&location.protocol.startsWith('http')&&!!$('#install');
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let ask=null,offered=false;
export function startWeb(closeIcon){if(!on)return;
 if(navigator.standalone===true)document.documentElement.classList.add('ios-app');
 navigator.serviceWorker?.register('sw.js').catch(()=>{});
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
 $('#how-close').innerHTML=closeIcon;$('#how-close').onclick=()=>$('#how').hidden=true;
 $('#install').onclick=()=>{$('#install').classList.remove('on');if(ask){ask.prompt();ask=null;return}
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),steps=ios?['Open this page in Safari.','Tap the Share button. If you don’t see it, tap the three dots first.','Scroll down and tap Add to Home Screen, then Add.']:['Open your browser’s menu.','Tap Add to Home screen or Install app.'];
  $('#steps').replaceChildren(...steps.map(t=>{const l=document.createElement('li');l.textContent=t;return l}));$('#how').hidden=false}}
export function webCard(i,pal){if(!on)return;$('meta[name=theme-color]').content=pal.bg;
 const phone=matchMedia('(pointer: coarse)').matches;
 if(i>=3&&!offered&&phone&&!installed()&&!localStorage.getItem('offered')){offered=true;try{localStorage.setItem('offered','1')}catch{}$('#install').classList.add('on');setTimeout(()=>$('#install').classList.remove('on'),12000)}}
export async function copy(t){try{await navigator.clipboard.writeText(t);const h=$('#hint');h.textContent='Copied';h.classList.add('on');setTimeout(()=>h.classList.remove('on'),1600)}catch{}}
