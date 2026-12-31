import {$,$$,lang,rtl,reduce,esc,rng,save,copy,slug,svgToPng,FIELDS,PAL,fonts,ready,mark,markSvg,logo,randomLogo,debounce,radios as seg,val,mimes,record} from './kit.js?2';
const PR='xmlns="http://www.w3.org/2000/svg"', XML='<?xml version="1.0" encoding="UTF-8"?>\n', svgBlob=s=>new Blob([XML+s],{type:'image/svg+xml'});

export const TOOLS={
async fix(el,S,U){
  const {join,flip,isAr}=await import('./shape.js'), sample='مرحبا بكم في متجرنا 2027';
  const FT=[['800','Alexandria'],['400','Alexandria'],['700','Almarai'],['400','Almarai']], CO=['#0d0d0d','#ffffff','#4d2cf0','#d4ff3f','#d6452b','#12633f'];let co=CO[0];
  el.innerHTML=`<label class="f"><span>${S.in}</span><textarea id="i" rows="3" dir="rtl" lang="ar">${sample}</textarea></label>
  <div class="pair"><div class="box bad"><small>${S.bad}</small><p id="b" lang="ar" dir="ltr"></p></div><div class="box good"><small>${S.good}</small><p id="g" lang="ar" dir="rtl"></p></div></div>
  <div class="row two"><button class="btn lime" id="c1" type="button">${S.m1}</button><button class="btn line" id="c2" type="button">${S.m2}</button></div><p class="hint">${S.hint}</p>
  <h3>${S.png}</h3><div class="row"><div class="seg" role="radiogroup" aria-label="${S.png}">${FT.map(([w,f],i)=>`<label><input type="radio" name="ft" value="${i}"${i?'':' checked'}><span style="font:${w} 1.1rem ${f}" lang="ar">أبجد</span></label>`).join('')}</div><div class="sw">${CO.map((c,i)=>`<button type="button" style="--c:${c}" aria-label="${c}" aria-pressed="${!i}"></button>`).join('')}</div></div>
  <div class="stage chk"><canvas id="pv" role="img" aria-label="${S.png}"></canvas></div><button class="btn lime" id="dl" type="button">${U.dlf.replace('{f}','PNG')}</button>`;
  const i=$('#i',el),cv=$('#pv',el);
  const paint=(scale=1)=>{const[w,f]=FT[$('input[name=ft]:checked',el).value],L=(i.value.trim()||sample).split('\n'),z=150*scale,x=cv.getContext('2d');x.font=`${w} ${z}px ${f}`;const W=Math.max(...L.map(l=>x.measureText(l).width));cv.width=Math.min(8000,Math.ceil(W+z));cv.height=Math.ceil(z*1.750*L.length+z*.3);x.font=`${w} ${z}px ${f}`;x.direction='rtl';x.textAlign='center';x.fillStyle=co;x.textBaseline='middle';L.forEach((l,k)=>x.fillText(l,cv.width/2,z*(.95+k*1.750)))};
  const upd=()=>{const t=i.value||sample;$('#g',el).textContent=t;$('#b',el).textContent='\u202d'+[...t].join('\u200c')+'\u202c';$('.stage',el).classList.toggle('dark',co==='#ffffff'||co==='#d4ff3f');paint()};
  i.oninput=debounce(upd,60);$$('input[name=ft]',el).forEach(r=>r.onchange=upd);
  $$('.sw button',el).forEach((b,k)=>b.onclick=()=>{co=CO[k];$$('.sw button',el).forEach(o=>o.setAttribute('aria-pressed',o===b));upd()});
  $('#c1',el).onclick=e=>copy(flip(join(i.value)),e.currentTarget,U.copied);$('#c2',el).onclick=e=>copy(join(i.value),e.currentTarget,U.copied);
  $('#dl',el).onclick=()=>{paint(2);cv.toBlob(b=>{save(b,'arabic-text.png');paint()})};
  await Promise.all(FT.map(([w,f])=>document.fonts.load(`${w} 40px ${f}`,sample)));upd();
},

async name(el,S,U){
  const LAT={coffee:'Mok Kav Brew Roast Crem Arom Tost Bark',perfume:'Oud Flor Ambr Vel Nuv Ros Myst Sol',fashion:'Mod Lin Vest Drap Silk Noir Atel Tren',food:'Zest Sav Gust Oliv Past Spic Mang Forn',beauty:'Glow Bell Lum Derm Pur Aur Pet Silk',tech:'Nex Byt Cod Vect Lum Orb Sync Puls',kids:'Bub Toto Pip Lull Mim Bamb Koko Tedd',shop:'Kart Trov Bask Mart Plaz Souk Find Cas'};
  const END=['a','o','ia','ora','elle','ino','ly','ara','en','ette','ova','io'], CO=[n=>n+' & Co',n=>'Casa '+n,n=>n+' Lab',n=>'Maison '+n];
  const AR={coffee:'رشفة دلّة هيل مزاج فنجان ركوة محمصة ريق',perfume:'مسك عبق عنبر شذى ورد نفحة زهر عود',fashion:'خيط قصّة نسيج إبرة طرز قماش زيّ غرزة',food:'لقمة سفرة مذاق رغيف زيتون بهار تنّور صحن',beauty:'رونق ملمس بهاء نقاء حنّة رمش إشراق نعومة',tech:'نبض رقم مدار شبكة وميض شفرة فكرة سحابة',kids:'لولو بطوط نونو غيمة دبدوب فرفور حضن مرجوحة',shop:'سوق دكّان رفّ سلّة هدية ركن بضاعة واجهة'}, PO='سدرة نور مدى ندى سما أثر غيم مسار ربى ضيّ تبلدي نيل'.split(' ');
  el.innerHTML=`<label class="f"><span>${S.field}</span></label>${seg(S.field,FIELDS.map((f,i)=>[f,U.fields[i]]))}<div class="row grow"><label class="f"><span>${S.word}</span><input id="w" maxlength="14" autocomplete="off" dir="auto"></label><button class="btn lime" id="go" type="button">${S.go}</button></div><div class="cards" id="out" aria-live="polite"></div>`;
  const cap=s=>s[0].toUpperCase()+s.slice(1), pick=(r,a)=>a[r()*a.length|0], al=w=>'ال'+w;let turn=0;
  const make=(f,w)=>{const r=rng(f+w+turn+Date.now()),out=new Set;let guard=0;while(out.size<9&&guard++<300){
      if(rtl||/[\u0600-\u06ff]/.test(w)){const A=pick(r,AR[f].split(' ')),P=pick(r,PO),k=r();out.add(w&&k<.6?pick(r,[`${w} ${P}`,`بيت ${w}`,`${w} و${A}`,`${A} ${w}`]):k<.35?A:k<.5?P:pick(r,[`${A} و${P}`,`بيت ${al(A)}`,`${A} ${P}`]))}
      else{const st=w&&r()<.65?cap(w.toLowerCase().replace(/[aeiouy]+$/,'')||w):pick(r,LAT[f].split(' ')),n=st+pick(r,END);out.add(r()<.2?pick(r,CO)(n):n)}}
    return[...out]};
  const run=async()=>{turn++;const f=val(el,'coffee'),w=$('#w',el).value.trim(),N=make(f,w),o=$('#out',el);await ready(N.join(''));
    o.innerHTML=N.map((n,i)=>{const L=randomLogo(n,f,n+turn),g=logo(L,{pad:0,size:110});L.g=g;return`<article class="card" style="--i:${i}"><div class="face" style="background:${g.bg}">${g.svg}</div><h3 dir="auto">${esc(n)}</h3><div><button type="button" data-n="${i}">${U.dl}</button><a href="../free-logo-maker/?${new URLSearchParams({n,f,s:n+turn})}#tool">${S.logo}</a><a href="https://www.google.com/search?${new URLSearchParams({q:'"'+n+'"'})}" target="_blank" rel="noopener">${S.find}</a></div></article>`}).join('');
    $$('button[data-n]',o).forEach(b=>b.onclick=async()=>{const n=N[b.dataset.n],g=logo(randomLogo(n,f,n+turnOf),{pad:0,size:300}),k=Math.min(620/g.w,300/g.h),inner=g.svg.replace('<svg ',`<svg x="${525-g.w*k/2}" y="${300-g.h*k/2}" `).replace(/width="\d+" height="\d+"/,`width="${g.w*k}" height="${g.h*k}"`);save(await svgToPng(`<svg ${PR} viewBox="0 0 1050 600" width="2100" height="1200"><rect width="1050" height="600" fill="${g.bg}"/>${inner}</svg>`,2100,1200),slug(n)+'-card.png')});const turnOf=turn};
  $('#go',el).onclick=run;$$('input[type=radio]',el).forEach(r=>r.onchange=run);$('#w',el).onkeydown=e=>e.key==='Enter'&&run();await run();
},

async logo(el,S,U){
  const q=new URLSearchParams(location.search),dn=q.get('n')?.slice(0,24)||(rtl?'تبلدي':'Tabaldi');let n=0,cur,list=[];
  el.innerHTML=`<div class="row grow"><label class="f"><span>${S.nm}</span><input id="n" maxlength="24" autocomplete="off" dir="auto" value="${esc(dn)}"></label><button class="btn lime" id="more" type="button">${S.more}</button></div>${seg(U.fields[0],FIELDS.map((f,i)=>[f,U.fields[i]]),Math.max(0,FIELDS.indexOf(q.get('f'))))}
  <div class="pick"><div class="big" id="big"></div><div class="tests" id="tests" aria-label="${S.tests}"></div></div>
  <div class="row"><button class="btn lime" id="d1" type="button">SVG</button><button class="btn lime" id="d2" type="button">PNG</button><button class="btn line" id="d3" type="button">${S.anim}</button><button class="btn line" id="re" type="button">${S.again}</button></div><p class="hint">${S.hint}</p>
  <div class="grid" id="g"></div>`;
  const show=()=>{const g=logo(cur,{size:300,anim:!reduce,pad:30}),B=$('#big',el);B.style.background=g.bg;B.innerHTML=g.svg;
    const m=mark(cur.seed,cur.field),mk=(a,b,s=100)=>cur.lay==='word'?logo(cur,{one:a,pad:14,size:90}).svg:`<svg ${PR} viewBox="-8 -8 116 116">${markSvg(m,a,b)}</svg>`,P=PAL[cur.pal];
    $('#tests',el).innerHTML=[[P[0],P[1],P[2],''],['#fff','#0d0d0d','#0d0d0d',''],['#0d0d0d','#fff','#fff','r'],[P[1],P[0],P[0],''],['#fff',P[0]==='#ffffff'||P[1]==='#ffffff'?'#0d0d0d':P[1],P[2],'s']].map(([b,a,c,k])=>`<i class="${k}" style="background:${b}">${mk(a,c)}</i>`).join('');
    $$('#g button',el).forEach((b,i)=>b.setAttribute('aria-pressed',list[i]===cur))};
  const grid=async keep=>{const nm=$('#n',el).value.trim()||dn,f=val(el,'coffee');await ready(nm);list=Array.from({length:12},(_,i)=>randomLogo(nm,f,nm+f+n+'-'+i));if(keep&&q.get('s'))list[0]=randomLogo(nm,f,q.get('s'));
    $('#g',el).innerHTML=list.map((L,i)=>{const g=logo(L,{pad:0,size:110});return`<button type="button" style="background:${g.bg};--i:${i}" aria-label="${esc(nm)} ${i+1}">${g.svg}</button>`}).join('');
    $$('#g button',el).forEach((b,i)=>b.onclick=()=>{cur=list[i];show();$('#big',el).scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})});cur=list[0];show()};
  $('#more',el).onclick=()=>{n++;grid()};$('#n',el).oninput=debounce(()=>grid(),260);$$('input[type=radio]',el).forEach(r=>r.onchange=()=>grid());$('#re',el).onclick=show;
  const base=()=>slug(cur.name)+'-logo';
  $('#d1',el).onclick=()=>save(svgBlob(logo(cur,{size:420}).svg),base()+'.svg');
  $('#d2',el).onclick=async()=>{const g=logo(cur,{size:420}),k=2400/Math.max(g.w,g.h);save(await svgToPng(g.svg,Math.round(g.w*k),Math.round(g.h*k)),base()+'.png')};
  $('#d3',el).onclick=()=>save(svgBlob(logo(cur,{size:300,anim:true,bg:true}).svg),base()+'-animated.svg');
  await grid(true);
},

async qr(el,S,U){
  const {qr,damage}=await import('./qr.js');const COL=['#0d0d0d','#4d2cf0','#12633f','#7a1f3d','#1c3fd6','#b3261e'];let img=null,q,col=COL[0],t0=0,raf=0;
  el.innerHTML=`${seg('type',[['link',S.link],['wa','WhatsApp'],['wifi','Wi-Fi']])}<div id="fl"></div>
  <div class="qrw"><div class="stage"><canvas id="cv" width="1024" height="1024" role="img" aria-label="QR"></canvas></div><div class="ctl">
  <div class="f"><span>${S.shape}</span>${seg('shape',[['dots','●'],['soft','▢'],['square','■'],['dia','◆']])}</div>
  <div class="f"><span>${S.color}</span><div class="sw">${COL.map((c,i)=>`<button type="button" style="--c:${c}" aria-label="${c}" aria-pressed="${!i}"></button>`).join('')}<input type="color" id="cc" value="${col}" aria-label="${S.color}"></div></div>
  <label class="f"><span>${S.logo}</span><input type="file" id="up" accept="image/png,image/jpeg,image/webp,image/svg+xml"></label>
  <label class="f"><span>${S.size}</span><input type="range" id="sz" min="0" max="40" value="22"></label>
  <div class="meter" role="status"><i id="mt"></i><b id="ms"></b></div></div></div>
  <div class="row"><button class="btn lime" id="d1" type="button">PNG</button><button class="btn lime" id="d2" type="button">SVG</button><button class="btn line" id="d3" type="button">${S.video}</button><button class="btn line" id="re" type="button">${S.again}</button></div>`;
  const cv=$('#cv',el),x=cv.getContext('2d'),fl=$('#fl',el),F={link:`<label class="f"><span>${S.link}</span><input id="a" type="url" dir="ltr" value="https://wisam-apps.github.io/portfolio/${lang==='en'?'':lang+'/'}"></label>`,wa:`<div class="row grow"><label class="f"><span>${S.phone}</span><input id="a" type="tel" dir="ltr" placeholder="+971 50 000 0000"></label><label class="f"><span>${S.msg}</span><input id="b" dir="auto"></label></div>`,wifi:`<div class="row grow"><label class="f"><span>${S.ssid}</span><input id="a" dir="ltr" autocomplete="off"></label><label class="f"><span>${S.pass}</span><input id="b" dir="ltr" autocomplete="off"></label></div>`};
  const text=()=>{const a=$('#a',el).value.trim(),b=$('#b',el)?.value.trim()||'',k=val(el,'link'),w=s=>s.replace(/[\\;,:"]/g,'\\$&');if(k==='wa'){const d=a.replace(/\D/g,'').replace(/^00/,'');return'https://wa.me/'+(d||'971508835020')+(b?'?text='+encodeURIComponent(b):'')}if(k==='wifi')return`WIFI:T:${b?'WPA':'nopass'};S:${w(a||'WiFi')};${b?`P:${w(b)};`:''};`;return a?(/^[a-z][\w+.-]*:/i.test(a)?a:'https://'+a):'https://wisam-apps.github.io/portfolio/'};
  const half=()=>{const s=+$('#sz',el).value/100*q.n/2;return s<1?0:s}, hid=(i,j)=>{const c=(q.n-1)/2,h=half();return h&&Math.abs(i-c)<h+.3&&Math.abs(j-c)<h+.3};
  const inEye=(i,j)=>i<7&&j<7||i>q.n-8&&j<7||i<7&&j>q.n-8, sample=mark('seed-3','food');
  const shape=(k,X,Y,s)=>k==='dots'?`M${X+.5-s*.46} ${Y+.5}a${s*.46} ${s*.46} 0 1 0 ${s*.92} 0a${s*.46} ${s*.46} 0 1 0 ${-s*.92} 0Z`:k==='dia'?`M${X+.5} ${Y+.5-s*.56}L${X+.5+s*.56} ${Y+.5}L${X+.5} ${Y+.5+s*.56}L${X+.5-s*.56} ${Y+.5}Z`:(()=>{const h=s*(k==='soft'?.47:.505),r=k==='soft'?s*.2:0,a=X+.5-h,b=Y+.5-h,w=2*h-2*r;return r?`M${a+r} ${b}h${w}a${r} ${r} 0 0 1 ${r} ${r}v${w}a${r} ${r} 0 0 1 ${-r} ${r}h${-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${-w}a${r} ${r} 0 0 1 ${r} ${-r}Z`:`M${a} ${b}h${2*h}v${2*h}h${-2*h}Z`})();
  const R=(X,Y,s,r)=>`M${X+r} ${Y}h${s-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${s-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-s}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-s}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  const eyes=k=>{const r=k==='square'?0:k==='dots'?1.7:1.5;return[[0,0],[q.n-7,0],[0,q.n-7]].map(([a,b])=>R(a,b,7,r)+R(a+1,b+1,5,r*.7)+R(a+2,b+2,3,r*.45)).join('')};
  const svg=()=>{const n=q.n,k=val(el,'dots');let d='';for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(q.M[j][i]&&!inEye(i,j)&&!hid(i,j))d+=shape(k,i,j,1);const h=half();const lg=h?(img?`<image href="${img.src}" x="${n/2-h}" y="${n/2-h}" width="${2*h}" height="${2*h}"/>`:`<g transform="translate(${n/2-h} ${n/2-h}) scale(${h/50})">${markSvg(sample,col,'#ff8f6b')}</g>`):'';return`<svg ${PR} viewBox="-4 -4 ${n+8} ${n+8}" width="1024" height="1024"><path fill="#fff" d="M-4 -4h${n+8}v${n+8}h${-n-8}Z"/><path fill="${col}" fill-rule="evenodd" d="${eyes(k)}"/><path fill="${col}" d="${d}"/>${lg}</svg>`};
  const frame=p=>{ // p 0..1: every square flies in from around the code
    const n=q.n,k=1024/(n+8),kd=val(el,'dots'),r=rng('f'),out=t=>1-(1-Math.min(1,Math.max(0,t)))**3;x.setTransform(1,0,0,1,0,0);x.fillStyle='#fff';x.fillRect(0,0,1024,1024);x.setTransform(k,0,0,k,4*k,4*k);x.fillStyle=col;const c=n/2;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=r()*6.283,dl=r()*.45;if(!q.M[j][i]||inEye(i,j)||hid(i,j))continue;const e=out((p-dl)/.42);if(e<=0)continue;const u=1-e,X=i+Math.cos(a+u*2)*u*n*.8,Y=j+Math.sin(a+u*2)*u*n*.8;x.fill(new Path2D(shape(kd,X,Y,e)))}
    const ee=out((p-.05)/.5);if(ee>0){x.save();x.translate(c,c);x.rotate((1-ee)*1.500);x.scale(ee,ee);x.translate(-c,-c);x.fill(new Path2D(eyes(kd)),'evenodd');x.restore()}
    const h=half(),t=Math.min(1,Math.max(0,(p-.78)/.22)),b=t?1+2.200*(t-1)**3+1.200*(t-1)**2:0;if(h&&b>0){x.save();x.translate(c,c);x.scale(b,b);if(img)x.drawImage(img,-h,-h,2*h,2*h);else{x.scale(h/50,h/50);x.translate(-50,-50);for(const m of sample){x.fillStyle=x.strokeStyle=m.c?'#ff8f6b':col;x.save();if(m.t){x.translate(50,50);x.rotate(m.t*Math.PI/180);x.translate(-50,-50)}if(m.s){x.lineWidth=m.s;x.lineCap='round';x.stroke(new Path2D(m.d))}else x.fill(new Path2D(m.d),'evenodd');x.restore()}}x.restore()}
  };
  const play=()=>{cancelAnimationFrame(raf);if(reduce){frame(1);return}t0=performance.now();const go=now=>{const p=Math.max(0,now-t0)/1900;frame(Math.min(1,p));if(p<1)raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)};
  const lum=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.400);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
  const upd=anim=>{q=qr(text());const ms=$('#ms',el),mt=$('#mt',el),B=['#d1','#d2','#d3'].map(s=>$(s,el));if(!q){ms.textContent=S.long;mt.style.cssText='--v:1;--k:#ff4f2e';B.forEach(b=>b.disabled=true);q=qr('https://wisam-apps.github.io/portfolio/');return}
    const d=damage(q,hid),con=1.05/(lum(col)+.05),bad=d>.7||con<4;mt.style.cssText=`--v:${Math.min(1,Math.max(.04,d))};--k:${bad?'#ff4f2e':'#1f9d55'}`;ms.textContent=con<4?S.pale:d>.7?S.much:S.ok;B.forEach(b=>b.disabled=bad);cancelAnimationFrame(raf);anim?play():frame(1)};
  const later=debounce(()=>upd(false),120),type=()=>{fl.innerHTML=F[val(el,'link')];$$('input',fl).forEach(i=>i.oninput=later);upd(true)};
  $$('input[name$=link]',el).forEach(r=>r.onchange=type);$$('input[name$=dots]',el).forEach(r=>r.onchange=()=>upd(true));$('#sz',el).oninput=()=>upd(false);
  const setC=(c,b)=>{col=c;$('#cc',el).value=c;$$('.sw button',el).forEach(o=>o.setAttribute('aria-pressed',o===b));upd(false)};$$('.sw button',el).forEach((b,i)=>b.onclick=()=>setC(COL[i],b));$('#cc',el).oninput=e=>setC(e.target.value);
  $('#up',el).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader;r.onload=async()=>{const i=new Image;i.src=r.result;try{await i.decode()}catch(_){return}
      const c=document.createElement('canvas');c.width=c.height=512;const w=i.width||512,h=i.height||512,k=Math.min(480/w,480/h);c.getContext('2d').drawImage(i,256-w*k/2,256-h*k/2,w*k,h*k);const o=new Image;o.src=c.toDataURL('image/png');await o.decode();img=o;upd(true)};r.readAsDataURL(f)};
  $('#re',el).onclick=play;$('#d1',el).onclick=async()=>save(await svgToPng(svg(),2048,2048),'qr-code.png');$('#d2',el).onclick=()=>save(svgBlob(svg()),'qr-code.svg');
  if(!mimes(cv).length)$('#d3',el).hidden=true;
  $('#d3',el).onclick=async e=>{const b=e.currentTarget;b.disabled=true;cancelAnimationFrame(raf);await record(cv,frame,1900,1700,'qr-code');b.disabled=false};
  type();
},

async adhan(el,S,U){
  const {times,ics,METHOD_OF,ramadan}=await import('./pray.js?2'),{C,home,mine}=await import('./cities.js');
  const K=['fajr','sunrise','dhuhr','asr','maghrib','isha'], MN=rtl?{mwl:'رابطة العالم الإسلامي',umm:'أم القرى',egypt:'الهيئة المصرية',karachi:'جامعة كراتشي',isna:'أمريكا الشمالية ISNA',diyanet:'ديانت تركيا',dubai:'الإمارات',jakim:'ماليزيا JAKIM'}:{mwl:'Muslim World League',umm:'Umm al-Qura',egypt:'Egypt',karachi:'Karachi',isna:'ISNA',diyanet:'Diyanet',dubai:'UAE',jakim:'JAKIM'};
  let P=home();
  el.innerHTML=`<div class="row grow"><label class="f"><span>${S.city}</span><select id="c">${C.map((c,i)=>`<option value="${i}"${c===P?' selected':''}>${esc(c.n)}</option>`).join('')}</select></label><button class="btn line" id="me" type="button">${S.mine}</button></div>
  <div class="row grow"><label class="f"><span>${S.method}</span><select id="m">${Object.entries(MN).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label class="f"><span>${S.asr}</span><select id="s"><option value="1">${S.asr1}</option><option value="2">${S.asr2}</option></select></label><label class="f"><span>${S.when}</span><select id="b"><option value="0">${S.w0}</option><option value="5">${S.w5}</option><option value="10">${S.w10}</option></select></label></div>
  <div class="sky" id="sky"></div><button class="btn lime" id="d" type="button">${S.ics}</button><p class="hint">${S.hint}</p><details class="month"><summary>${S.month}</summary><div class="tw"><table><thead><tr><th></th>${K.map((k,i)=>`<th scope="col">${S.names[i]}</th>`).join('')}</tr></thead><tbody id="tb"></tbody></table></div></details>`;
  const m=$('#m',el);m.value=METHOD_OF(P.tz);let days=[];
  const loc=lang==='ar'?'ar-u-nu-latn':lang==='no'?'nb':lang, hm=d=>d?new Intl.DateTimeFormat(loc,{hour:'2-digit',minute:'2-digit',timeZone:P.tz}).format(d):'–';
  const upd=()=>{const now=new Date,[y,mo,da]=new Intl.DateTimeFormat('en-CA',{timeZone:P.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now).split('-').map(Number);
    days=Array.from({length:30},(_,i)=>{const d=new Date(Date.UTC(y,mo-1,da+i));return{d,t:times(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),P.la,P.lo,m.value,+$('#s',el).value,ramadan(d))}});
    const t=days[0].t,nx=K.find(k=>k!=='sunrise'&&t[k]>now);$('#sky',el).innerHTML=K.map((k,i)=>`<div class="${k}${k===nx?' next':''}" style="--i:${i}"><i></i><b>${S.names[i]}</b><span dir="ltr">${hm(t[k])}</span></div>`).join('');
    const f=new Intl.DateTimeFormat(loc,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});$('#tb',el).innerHTML=days.map(({d,t})=>`<tr><th scope="row">${f.format(d)}</th>${K.map(k=>`<td dir="ltr">${hm(t[k])}</td>`).join('')}</tr>`).join('')};
  $('#c',el).onchange=e=>{P=C[e.target.value];m.value=METHOD_OF(P.tz);upd()};['#m','#s'].forEach(s=>$(s,el).onchange=upd);
  $('#me',el).onclick=e=>{const b=e.currentTarget;b.disabled=true;navigator.geolocation?.getCurrentPosition(p=>{P={n:S.mine,la:p.coords.latitude,lo:p.coords.longitude,tz:mine};m.value=METHOD_OF(mine);$('#c',el).selectedIndex=-1;b.disabled=false;b.classList.add('lime');upd()},()=>{b.disabled=false;b.textContent=S.no},{timeout:12000})};
  $('#d',el).onclick=()=>{const ev=days.flatMap(({t})=>K.map((k,i)=>({k,n:S.names[i],t:t[k]}))).filter(v=>v.t&&v.k!=='sunrise');save(new Blob([ics(ev,S.cal+' '+P.n,+$('#b',el).value)],{type:'text/calendar'}),'prayer-times.ics')};
  upd();
}};
