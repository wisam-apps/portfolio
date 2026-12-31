/* shared by the article tools: small helpers, text to vector outlines, logo marks */
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const lang=document.documentElement.lang, rtl=lang==='ar', reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const rng=s=>{let h=1779033703;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),3432918353),h=h<<13|h>>>19;return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
export function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);window.gtag?.('event','tool_download',{file:name.replace(/^.*\./,'')});}
export async function copy(text,btn,done){let ok=true;try{await navigator.clipboard.writeText(text)}catch(e){const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()} if(ok){const o=btn.textContent;btn.textContent=done;setTimeout(()=>btn.textContent=o,1600)}}
export const slug=s=>(s.trim().replace(/[\\/:*?"<>|\s]+/g,'-')||'wisam').slice(0,40);
export async function svgToPng(svg,w,h){const i=new Image;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode();const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);return new Promise(r=>c.toBlob(r,'image/png'));}

/* a canvas animation -> video file. Some browsers promise a format and then write nothing, so an empty file means the next format gets its turn */
export const mimes=cv=>window.MediaRecorder&&cv.captureStream?['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'].filter(m=>MediaRecorder.isTypeSupported(m)):[];
export async function record(cv,frame,ms,hold,name){
  const film=mime=>new Promise(ok=>{let rec;try{rec=new MediaRecorder(cv.captureStream(30),{mimeType:mime,videoBitsPerSecond:9e6})}catch(e){return ok(null)}const ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);rec.onerror=()=>ok(null);rec.onstop=()=>ok(ch.length?new Blob(ch,{type:mime.split(';')[0]}):null);frame(0);rec.start();const s=performance.now(),go=now=>{frame(Math.min(1,Math.max(0,(now-s)/ms)));if(now-s<ms+hold)requestAnimationFrame(go);else if(rec.state!=='inactive')rec.stop()};requestAnimationFrame(go)});
  for(const m of mimes(cv)){const f=await film(m);if(f&&f.size>1500){save(f,name+(m.includes('mp4')?'.mp4':'.webm'));return true}} return false;
}
export const digits=s=>String(s).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/٫/g,'.');
export const debounce=(f,ms=180)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(f,ms,...a)}};
export const radios=(name,list,on=0,k=name.replace(/\W/g,'')||'g')=>`<div class="seg" role="radiogroup" aria-label="${esc(name)}">${list.map(([v,l],i)=>`<label><input type="radio" name="${k}${list[0][0]}" value="${v}"${i===on?' checked':''}><span>${esc(l)}</span></label>`).join('')}</div>`;
export const val=(r,first)=>$(`input[type=radio][name$="${first}"]:checked`,r)?.value;

/* any text in any script -> outlines: the browser shapes the letters, marching squares follow their edge */
const SEG={8:['L','T'],4:['T','R'],2:['R','B'],1:['B','L'],12:['L','R'],6:['T','B'],3:['R','L'],9:['B','T'],14:['L','B'],13:['B','R'],11:['R','T'],7:['T','L'],10:['L','T','R','B'],5:['T','R','B','L']};
export function trace(text,font,size=260){
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),f=font.replace('$',size+'px');
  x.font=f; const m=x.measureText(text), l=Math.ceil(m.actualBoundingBoxLeft)+6, W=c.width=Math.max(8,l+Math.ceil(m.actualBoundingBoxRight)+6), up=Math.ceil(m.actualBoundingBoxAscent)+6, H=c.height=Math.max(8,up+Math.ceil(m.actualBoundingBoxDescent)+6);
  x.font=f; x.fillText(text,l,up);
  return contours(x.getImageData(0,0,W,H).data,W,H);
}
export function contours(A,W,H,raw){
  const a=(i,j)=>A[(j*W+i)*4+3], N=W*H, next=new Map, pt=k=>{const v=k>=N,q=v?k-N:k,i=q%W,j=q/W|0,p=a(i,j),r=v?a(i,j+1):a(i+1,j),t=(127.5-p)/(r-p);return v?[i,j+t]:[i+t,j]};
  for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){
    const s=(a(i,j)>127?8:0)|(a(i+1,j)>127?4:0)|(a(i+1,j+1)>127?2:0)|(a(i,j+1)>127?1:0),g=SEG[s]; if(!g)continue;
    const e={T:j*W+i,B:(j+1)*W+i,L:N+j*W+i,R:N+j*W+i+1};
    for(let n=0;n<g.length;n+=2) next.set(e[g[n]],e[g[n+1]]);
  }
  const loops=[]; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  while(next.size){let k=next.keys().next().value;const p=[];while(next.has(k)){p.push(pt(k));const n=next.get(k);next.delete(k);k=n} if(p.length>6)loops.push(p)}
  const out=loops.map(p=>{const h=p.length>>1,q=[...rdp(p.slice(0,h+1),.16),...rdp([...p.slice(h),p[0]],.16).slice(1,-1)];
    for(const[x,y]of q){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)} return q});
  if(!out.length)return{list:[],pts:[],d:'',w:1,h:1}; if(raw)x0=y0=0;
  const list=out.map(q=>'M'+q.map(([x,y])=>(x-x0).toFixed(1)+' '+(y-y0).toFixed(1)).join('L')+'Z');
  return{list,pts:out,d:list.join(''),w:x1-x0,h:y1-y0};
}
function rdp(p,e){ // iterative, long outlines would overflow the stack
  const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
  while(st.length){const[s,t]=st.pop(),[ax,ay]=p[s],[bx,by]=p[t],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;let m=0,k=0;
    for(let i=s+1;i<t;i++){const d=Math.abs((p[i][0]-ax)*dy-(p[i][1]-ay)*dx)/L;if(d>m){m=d;k=i}}
    if(m>e){keep[k]=1;st.push([s,k],[k,t])}}
  return p.filter((_,i)=>keep[i]);
}

/* logo marks, drawn in a 100 x 100 box. c: 0 main colour, 1 second colour */
const P=(r,a)=>[50+r*Math.cos(a),50+r*Math.sin(a)].map(n=>+n.toFixed(2)).join(' '), T=Math.PI*2;
const dot=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const FAM={
  petals(r){const n=[5,6,8,10,12][r()*5|0],w=(.5+r()*.45)*T/n,b=r()<.5?0:10,tw=r()<.4?.5:0;return Array.from({length:n},(_,i)=>{const a=i*T/n-T/4;return{d:`M${P(b,a)}Q${P(32,a-w+tw)} ${P(47,a+tw)}Q${P(32,a+w+tw)} ${P(b,a)}Z`,c:r.two&&i%2}})},
  tiles(r){const n=r()<.5?2:3,s=88/n,o=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=6+x*s,Y=6+y*s,k=r()*6|0,q=[[X,Y,1,0,0,1],[X+s,Y,0,1,-1,0],[X+s,Y+s,-1,0,0,-1],[X,Y+s,0,-1,1,0]][k%4];
    o.push({c:r()<.35,d:k<4?`M${q[0]} ${q[1]}L${q[0]+q[2]*s} ${q[1]+q[3]*s}A${s} ${s} 0 0 1 ${q[0]+q[4]*s} ${q[1]+q[5]*s}Z`:k<5?dot(X+s/2,Y+s/2,s/2):`M${X} ${Y}h${s}v${s}h${-s}Z`})}return o},
  burst(r){const n=[8,12,16][r()*3|0],o=[{d:dot(50,50,12+r()*6),c:1}];for(let i=0;i<n;i++){const a=i*T/n,w=T/n*.28,l=i%2?47:38+r.k*6;o.push({c:0,d:`M${P(25,a-w)}L${P(l,a-w*.55)}A4 4 0 0 1 ${P(l,a+w*.55)}L${P(25,a+w)}Z`})}return o},
  orbit(r){const n=2+(r()*2|0),o=[];for(let i=0;i<n;i++){const g=i*180/n+20,p=rot(-42,0,g).join(' '),q=rot(42,0,g).join(' ');o.push({c:0,s:5.5,d:`M${p}A42 17 ${g} 1 0 ${q}A42 17 ${g} 1 0 ${p}Z`})}o.push({c:1,d:dot(50,50,9)});return o},
  rings(r){const o=[],n=3+(r()*2|0);for(let i=0;i<n;i++){const R=44-i*(38/n),a=r()*T,s=T*(.5+r()*.4);o.push({c:i%2,s:26/n,d:`M${P(R,a)}A${R} ${R} 0 1 1 ${P(R,a+Math.max(s,Math.PI*1.05))}`})}return o},
  drop(r){const k=r()*8;return[{c:0,d:'M50 4C68 28 84 44 84 62A34 34 0 0 1 16 62C16 44 32 28 50 4Z'+`M50 ${30+k}C40 46 32 54 32 64A18 18 0 0 0 50 82C44 70 44 50 50 ${30+k}Z`},{c:1,d:dot(62,62,7+k/3)}]},
  leaf(r){const n=3+(r()*2|0),o=[];for(let i=0;i<n;i++){const y=88-i*20;o.push({c:0,d:`M50 ${y}C24 ${y} 14 ${y-18} 12 ${y-36}C34 ${y-36} 48 ${y-24} 50 ${y}Z`},{c:r.two?1:0,d:`M50 ${y}C76 ${y} 86 ${y-18} 88 ${y-36}C66 ${y-36} 52 ${y-24} 50 ${y}Z`})}return o},
  bean(r){const a=-35+r()*20;return[{c:0,t:a,d:'M50 6C76 6 90 26 90 50S76 94 50 94C60 78 40 66 50 50S60 22 50 6Z'},{c:1,t:a,d:'M42 7C18 11 10 30 10 50S18 89 42 93C50 78 32 66 41 50S50 22 42 7Z'}]},
  cube(r){const h=r()<.5;return[{c:0,d:'M50 5L89 27.500L50 50L11 27.500Z'},{c:1,d:'M8 33L47 55.500V96L8 73.500Z'+(h?'M20 53L35 62V77L20 68Z':'')},{c:0,d:'M92 33L53 55.500V96L92 73.500Z'+(h?'M80 53L65 62V77L80 68Z':'')}]},
  wave(r){const o=[],n=4;for(let i=0;i<n;i++){const y=20+i*20,k=10+r.k*6;o.push({c:i%2,s:9,d:`M8 ${y}C22 ${y-k} 36 ${y-k} 50 ${y}S78 ${y+k} 92 ${y}`})}return o},
  heart(r){const g=r.k*10;return[{c:0,d:`M50 90C20 68 6 50 6 32A22 22 0 0 1 50 26V90Z`},{c:1,d:`M54 88C82 66 94 50 94 ${32}A20 20 0 0 0 54 ${26}V${60-g}A${8+g/3} ${8+g/3} 0 0 1 54 ${76-g/2}Z`}]},
  star(r){const n=[4,5,8][r()*3|0],k=.32+r()*.25;let d='';for(let i=0;i<n*2;i++){const a=i*T/n/2-T/4;d+=(i?'Q'+P(47*k*.9,a-T/n/4)+' ':'M')+P(i%2?47*k:47,a)}return[{c:0,d:d+'Z'},{c:1,d:dot(50,50,7)}]},
};
const rot=(x,y,g)=>{const a=g*Math.PI/180;return[+(50+x*Math.cos(a)-y*Math.sin(a)).toFixed(2),+(50+x*Math.sin(a)+y*Math.cos(a)).toFixed(2)]};
const PREF={coffee:['bean','rings','drop','wave','burst'],perfume:['drop','petals','star','leaf','orbit'],fashion:['tiles','star','petals','rings','wave'],food:['burst','leaf','petals','tiles','heart'],beauty:['petals','drop','heart','leaf','star'],tech:['cube','orbit','tiles','rings','wave'],kids:['heart','burst','tiles','star','bean'],shop:['tiles','cube','petals','burst','star']};
export const FIELDS=Object.keys(PREF);
export const PAL=[['#0d0d0d','#d4ff3f','#f3f0e8'],['#f3f0e8','#0f2a22','#e0b877'],['#4d2cf0','#ffffff','#d4ff3f'],['#f6e9e4','#7a1f3d','#e78a5c'],['#0f2a22','#e0b877','#f3f0e8'],['#fff4d6','#d6452b','#1d3b8b'],['#e8f1ff','#1c3fd6','#ff7a3d'],['#2a1230','#ffb3c7','#ffd27a'],['#dff5e6','#12633f','#0d0d0d'],['#ffffff','#0d0d0d','#ff4f2e']];
export function mark(seed,field){const r=rng(seed);r();r.k=r();r.two=r()<.55;const f=PREF[field]||FIELDS.flatMap(k=>PREF[k]);const k=r()<.82?f[r()*f.length|0]:Object.keys(FAM)[r()*12|0];return FAM[k](r)}
export const markSvg=(m,A,B)=>m.map(p=>{const c=p.c?B:A;return`<path d="${p.d}" ${p.s?`fill="none" stroke="${c}" stroke-width="${p.s}" stroke-linecap="round"`:`fill="${c}" fill-rule="evenodd"`}${p.t?` transform="rotate(${p.t} 50 50)"`:''}/>`}).join('');

/* fonts we may turn into outlines: the site's own open licensed ones, the system one for scripts they do not cover */
const AR=/[\u0600-\u06ff]/, WIDE=/[^\u0000-\u017f\u2010-\u2026]/;
export function fonts(t){return AR.test(t)?['800 $ Alexandria','600 $ Alexandria','700 $ Almarai','400 $ Almarai']:WIDE.test(t)?['800 $ system-ui,sans-serif','400 $ system-ui,sans-serif','700 $ serif']:['900 expanded $ Archivo','800 condensed $ Archivo','500 expanded $ Archivo','700 $ Archivo','700 $ Caveat','900 extra-condensed $ Archivo']}
export const ready=t=>Promise.all(fonts(t).map(f=>document.fonts.load(f.replace('$','40px'),t).catch(()=>{})));

/* one logo: {name, seed, field, pal, font, lay} -> svg. o.bg paints the background, o.anim makes it draw itself, o.one forces one colour */
export const LAY=['side','stack','badge','word'];
export function logo(L,o={}){
  const[bg,a0,b0]=PAL[L.pal],A=o.one||a0,B=o.one||b0,w=trace(L.name||' ',L.font,o.size||150),h=L.lay==='stack'?40:L.lay==='badge'?26:46,wide=L.lay==='badge'?92:L.lay==='stack'?230:260;
  const k=Math.min(h/w.h,wide/w.w),ww=w.w*k,wh=w.h*k,m=L.lay==='word'?null:mark(L.seed,L.field);
  let W,H,mx,my,mk,wx,wy,extra='';
  if(L.lay==='side'){mk=.78;W=78+18+ww;H=Math.max(78,wh);mx=rtl&&AR.test(L.name)?ww+18:0;my=(H-78)/2;wx=mx?0:96;wy=(H-wh)/2}
  else if(L.lay==='stack'){mk=1;W=Math.max(100,ww);H=100+20+wh;mx=(W-100)/2;my=0;wx=(W-ww)/2;wy=120}
  else if(L.lay==='badge'){mk=.66;W=H=170;mx=52;my=26;wx=(W-ww)/2;wy=104+(26-wh)/2;extra=`<circle cx="85" cy="85" r="82" fill="none" stroke="${A}" stroke-width="4"/>`}
  else{mk=0;W=ww;H=wh;wx=wy=0}
  const p=o.pad??24, box=`${-p} ${-p} ${+(W+2*p).toFixed(1)} ${+(H+2*p).toFixed(1)}`;
  const word=`<g transform="translate(${wx.toFixed(1)} ${wy.toFixed(1)}) scale(${k.toFixed(4)})">`, ms=m?`<g transform="translate(${mx} ${my}) scale(${mk})">`:'';
  let css='',body;
  if(o.anim){
    let n=0;const line=(d,c,sw,t)=>`<path class="wsl" pathLength="1" d="${d}" stroke="${c}" stroke-width="${sw}"${t?` transform="rotate(${t} 50 50)"`:''} style="animation-delay:${(n++*.09).toFixed(2)}s"/>`;
    const ml=m?m.map(q=>line(q.d,q.c?B:A,q.s||1.4,q.t)).join(''):'', wl=w.list.map(d=>line(d,A,1.4/k)).join(''), at=(n*.09+.9).toFixed(2);
    css=`<style>.wsl{fill:none;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1;animation:wsd 1.3s cubic-bezier(.6,0,.2,1) forwards}.wsf{opacity:0;animation:wsf .7s ${at}s forwards}@keyframes wsd{to{stroke-dashoffset:0}}@keyframes wsf{to{opacity:1}}</style>`;
    body=(m?ms+ml+`<g class="wsf">${markSvg(m,A,B)}</g></g>`:'')+word+wl+`<path class="wsf" d="${w.d}" fill="${A}" fill-rule="evenodd"/></g>`+(extra&&`<g class="wsf">${extra}</g>`);
  } else body=(m?ms+markSvg(m,A,B)+'</g>':'')+word+`<path d="${w.d}" fill="${A}" fill-rule="evenodd"/></g>`+extra;
  return{w:W+2*p,h:H+2*p,bg,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${Math.round(W+2*p)}" height="${Math.round(H+2*p)}">${css}${o.bg?`<rect x="${-p}" y="${-p}" width="100%" height="100%" fill="${bg}"/>`:''}${body}</svg>`};
}
export function randomLogo(name,field,seed){const r=rng(seed+'|'+field),F=fonts(name);r();return{name,field,seed,pal:r()*PAL.length|0,font:F[r()*F.length|0],lay:LAY[[0,0,1,1,1,2,3][r()*7|0]]}}
