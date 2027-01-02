/* The show: the elastic name, the Wamory film, the three-eyed lens over the jobs, the clients, and a page dressed for one company (?for=Name&c=1f6fb8&do=marketing) */
const root=document.documentElement, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, rtl=()=>root.dir==='rtl';

/* ---------- the name ---------- */
/* Arabic letters hold hands: pull one and the line between them stretches. Latin letters stand alone: pull one and they fall. */
const Z='\u200d', ALONE=/[اأإآدذرزوةىء]/;
let words=[], running=0, last=0;
const wake=()=>{ if(!running){last=performance.now(); running=requestAnimationFrame(tick);} };
function tick(now){ const dt=Math.min(.033,(now-last)/1000); last=now; let on=false; for(const w of words){ for(let k=0;k<4;k++) w.step(dt/4); on=w.draw()||on; } running=on?requestAnimationFrame(tick):0; }
const spring=(o,k,c,dt)=>{ o.vx+=((o.tx-o.x)*k-o.vx*c)*dt; o.vy+=((o.ty-o.y)*k-o.vy*c)*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; };
const calm=o=>Math.abs(o.x-o.tx)+Math.abs(o.y-o.ty)<.2&&Math.abs(o.vx)+Math.abs(o.vy)<3;

function arabic(el,text){
  const ch=[...text], joint=ch.map((c,i)=>i<ch.length-1&&!ALONE.test(c)); /* joint[i]: letter i holds the next one */
  el.innerHTML='<svg aria-hidden="true">'+joint.map(j=>j?'<path/>':'').join('')+'</svg>'+ch.map((c,i)=>`<span class="ar">${i&&joint[i-1]?Z:''}${c}${joint[i]?Z:''}</span>`).join('');
  const sp=[...el.querySelectorAll('.ar')], ps=[...el.querySelectorAll('path')], L=sp.map(()=>({x:0,y:0,vx:0,vy:0,tx:0,ty:0})), J=joint.flatMap((j,i)=>j?[i]:[]), M=J.map(()=>({x:0,y:0,vx:0,vy:0,tx:0,ty:0}));
  let box=[], th=0, line=0, size=0, held=false;
  const measure=()=>{ const cs=getComputedStyle(el), g=document.createElement('canvas').getContext('2d'), p=document.createElement('i'); size=parseFloat(cs.fontSize); g.font=`800 ${size}px Alexandria`; const m=g.measureText('ـ'); th=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    p.style.cssText='display:inline-block;width:0;height:0'; el.append(p); line=p.offsetTop+p.offsetHeight-(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2; p.remove(); box=sp.map(s=>[s.offsetLeft,s.offsetWidth]); };
  const aim=(dx,dy)=>{ const left=dx<0, n=J.length; L.forEach((o,i)=>{ const a=n?(left?J.filter(j=>j<i).length:J.filter(j=>j>=i).length)/n:1, k=Math.min(1,a); o.tx=dx*k; o.ty=dy*k; }); };
  const W={ el, measure,
    grab(){ held=true; if(!size)measure(); }, pull(dx,dy){ aim(dx,clamp(dy,-size*.7,size*.7)); wake(); }, drop(){ held=false; aim(0,0); wake(); },
    twang(){ measure(); const r=el.getBoundingClientRect(), side=r.left>innerWidth-r.right?-1:1, room=side<0?r.left:innerWidth-r.right, d=Math.min(size*2.4,Math.max(size*.25,room-innerWidth*.05)); W.grab(); W.pull(side*d,size*.12); setTimeout(W.drop,300); },
    step(dt){ L.forEach(o=>spring(o,held?420:210,held?30:12,dt)); M.forEach((m,k)=>{ const a=L[J[k]], b=L[J[k]+1]; m.tx=(a.x+b.x)/2; m.ty=(a.y+b.y)/2+Math.abs(b.x-a.x)*.05; spring(m,held?300:330,held?16:5,dt); }); },
    draw(){ if(!size)return false; sp.forEach((s,i)=>s.style.transform=`translate(${L[i].x.toFixed(2)}px,${L[i].y.toFixed(2)}px)`);
      J.forEach((j,k)=>{ const A=L[j], B=L[j+1], ax=box[j][0]+A.x+1.5, bx=box[j+1][0]+box[j+1][1]+B.x-1.5, ay=line+A.y, by=line+B.y, len=Math.hypot(bx-ax,by-ay), my=line+M[k].y, mx=(ax+bx)/2, d=(bx-ax)/4;
        ps[k].style.strokeWidth=(len<5?0:th*(.34+.66/(1+len/(size*1.5)))).toFixed(2); ps[k].setAttribute('d',`M${ax} ${ay}C${ax+d} ${ay} ${mx-d} ${my} ${mx} ${my}S${bx-d} ${by} ${bx} ${by}`); });
      return held||![...L,...M].every(calm); } };
  hold(el,W); return W;
}

function latin(el,onFall){
  const sp=[...el.querySelectorAll('.ch')], L=sp.map(()=>({x:0,y:0,vx:0,vy:0,tx:0,ty:0,r:0,w:0,free:false})); let held=-1, size=0, broke=false, floor=0;
  const go=i=>{ const o=L[i]; if(o.free)return; o.free=true; o.vx=(Math.random()-.5)*420; o.vy=-160-Math.random()*320; o.w=(Math.random()-.5)*420; wake(); };
  const W={ el,
    grab(e){ size=parseFloat(getComputedStyle(el).fontSize); floor=$('#top').getBoundingClientRect().bottom-el.getBoundingClientRect().top+size; const d=sp.map(s=>{const r=s.getBoundingClientRect(); return Math.abs(e.clientX-r.left-r.width/2);}); held=d.indexOf(Math.min(...d)); },
    pull(dx,dy){ if(held<0)return; const far=Math.hypot(dx,dy)>size*.6; L.forEach((o,i)=>{ if(o.free)return; const k=i===held?1:broke?0:Math.pow(.42,Math.abs(i-held)); o.tx=dx*k; o.ty=dy*k; }); if(far&&!broke){ broke=true; L.forEach((o,i)=>{ if(i!==held) setTimeout(go,70*Math.abs(i-held),i); }); setTimeout(onFall,520); } wake(); },
    drop(){ const h=held; held=-1; if(broke){ if(h>=0) go(h); } else L.forEach(o=>{o.tx=o.ty=0;}); wake(); },
    back(){ broke=false; L.forEach(o=>{ o.free=false; o.tx=o.ty=0; o.vx=o.vy=0; o.r=o.r%360; }); wake(); },
    twang(){ L.forEach(o=>{ o.vx=(Math.random()-.5)*1500; o.vy=(Math.random()-.6)*1500; o.w=(Math.random()-.5)*500; }); wake(); },
    step(dt){ L.forEach(o=>{ if(o.free){ if(o.y<floor){ o.vy+=2600*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.r+=o.w*dt; } } else { spring(o,held<0?170:420,held<0?10:30,dt); o.w+=(-o.r*120-o.w*9)*dt; o.r+=o.w*dt; } }); },
    draw(){ sp.forEach((s,i)=>{const o=L[i]; s.style.transform=calm(o)&&!o.free&&Math.abs(o.r)<.2?'':`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) rotate(${o.r.toFixed(1)}deg)`;}); return held>=0||L.some(o=>o.free?o.y<floor:!calm(o)||Math.abs(o.r)>.2); } };
  hold(el,W); return W;
}
function hold(el,W){ let s=null; el.onpointerdown=e=>{ if(e.button||reduce)return; s=[e.clientX,e.clientY]; el.setPointerCapture(e.pointerId); W.grab(e); root.classList.add('pulling'); e.preventDefault(); };
  el.onpointermove=e=>{ if(s) W.pull(e.clientX-s[0],e.clientY-s[1]); }; el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{ if(!s)return; s=null; root.classList.remove('pulling'); W.drop(); W.used?.(); }; }

function name(){
  words=[]; $$('.name .ln .twin').forEach(x=>x.remove()); if(reduce)return;
  $$('.name .ln').forEach((ln,i)=>{ const el=ln.firstElementChild; el.classList.add('pull');
    if(root.lang==='ar'){ words.push(arabic(el,el.textContent.trim())); return; }
    const tw=document.createElement('span'); tw.className='twin pull'; tw.lang='ar'; tw.dir='rtl'; let A, t; /* when the Latin letters fall, the Arabic name takes their place */
    const away=()=>{ clearTimeout(t); t=setTimeout(()=>{ ln.classList.remove('swap'); B.back(); },4200); };
    const B=latin(el,()=>{ document.fonts.load('800 40px Alexandria','و').then(()=>{ if(!tw.isConnected){ ln.append(tw); A=arabic(tw,['وسام','عاصم'][i]); A.used=away; words.push(A); } ln.classList.add('swap'); A.twang(); away(); }); });
    tw.addEventListener('pointerdown',()=>clearTimeout(t)); words.push(B); });
  document.fonts.load('800 40px Alexandria','و');
}
const ready=()=>{ if(root.classList.contains('boom'))return; $('.hero').classList.add('open'); if(!reduce&&scrollY<innerHeight) document.fonts.ready.then(()=>words.forEach((w,i)=>setTimeout(w.twang,i*130))); };
if(matchMedia('(hover:hover) and (pointer:fine)').matches){ const c=$('#cur'), t=$('#curT'), h=$('#name'); let was; h.addEventListener('mouseenter',()=>{was=t.textContent; t.textContent=window.T0?.('drag')||was; c.classList.add('big');}); h.addEventListener('mouseleave',()=>{t.textContent=was; c.classList.remove('big');}); }

/* ---------- the lens ---------- */
const work=$('#jobs'), cards=$$('.fp').map(el=>({el,v:el.querySelector('.fp-v'),b:el.querySelector('.fp-x'),pre:el.querySelector('pre'),r:0,x:.5,y:.5,tx:.5,ty:.5,touch:-9,open:false})), eyes=$$('.eyes button');
let eye=0, chosen=false, clock=0, turn=0, seen=false, lt=0;
const tint=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/(\/\*[\s\S]*?\*\/)|(#[\da-f]{3,6}\b|\b\d*\.?\d+(?:px|vw|s|deg|%)?)|\b(float|vec[234]|void|return|const|let|for|if|function|class|style|export|uniform)\b/g,(m,c,n)=>c?`<i>${c}</i>`:n?`<b>${n}</b>`:`<u>${m}</u>`);
/* the code eye shows real code: the scene's own file, or the very lines that draw this card */
async function source(c){ if(c.pre.dataset.ok)return; c.pre.dataset.ok=1; const f=c.pre.dataset.f; let s='';
  if(f) s=await fetch(BASE+f).then(r=>r.ok?r.text():'').then(t=>t.slice(Math.max(0,t.indexOf(c.pre.dataset.at))).slice(0,5200)).catch(()=>'');
  if(!s){ const css=[...document.styleSheets].flatMap(x=>{try{return [...x.cssRules]}catch(e){return []}}).map(x=>x.cssText).filter(x=>/^\.fp|^\.eye/.test(x)).join('\n'), k=c.el.cloneNode(true); k.querySelector('pre').remove(); k.querySelectorAll('[style]').forEach(x=>x.removeAttribute('style')); s='/* this card is drawn by these lines */\n'+k.outerHTML.replace(/\n\s*\n/g,'\n')+'\n'+css; }
  c.pre.innerHTML=tint(s); }
const look=(i,mine)=>{ eye=i; if(mine){chosen=true; work.classList.add('knows');} work.dataset.eye=i; eyes.forEach((b,k)=>b.setAttribute('aria-pressed',k===i)); if(i===1) cards.forEach(c=>{const r=c.v.getBoundingClientRect(); if(r.bottom>-innerHeight&&r.top<innerHeight*2) source(c);}); };
eyes.forEach((b,i)=>b.addEventListener('click',()=>{ look(i,true); if(reduce&&near1) open(near1,true); run(); }));
const open=(c,v)=>{ c.open=v; c.b.setAttribute('aria-pressed',v); cards.forEach(o=>{ if(o!==c&&o.open){o.open=false;o.b.setAttribute('aria-pressed',false);} }); if(eye===1)source(c); chosen=true; run(); };
let near1=null;
cards.forEach(c=>{ const at=e=>{ const r=c.v.getBoundingClientRect(); c.tx=clamp((e.clientX-r.left)/r.width,0,1); c.ty=clamp((e.clientY-r.top)/r.height,0,1); c.touch=clock; run(); };
  c.b.addEventListener('pointermove',at); c.b.addEventListener('pointerdown',at); c.b.addEventListener('pointerleave',()=>{c.touch=Math.min(c.touch,clock-1.2);}); c.b.addEventListener('click',()=>open(c,!c.open)); });
function place(){ /* the cards near the middle of the screen wake up */
  const H=innerHeight, r=work.getBoundingClientRect(); if(r.top>H||r.bottom<0)return; let best=9; const soft=innerWidth<760?.5:1;
  for(const c of cards){ const b=c.v.getBoundingClientRect(), p=(b.top+b.height/2-H/2)/H, a=Math.abs(p); c.mid=a<.4; if(a<best){best=a;near1=c;} if(eye===1&&a<1.6)source(c); if(reduce||a>1.4)continue;
    c.v.style.transform=`perspective(1400px) rotateX(${(-p*12*soft).toFixed(2)}deg) scale(${(1-Math.min(a,1)*.08).toFixed(3)})`; } run(); }
let id=0; const run=()=>{ if(!id&&seen){lt=performance.now(); id=requestAnimationFrame(lens);} };
function lens(now){ id=0; const dt=Math.min(.05,(now-lt)/1000); lt=now; clock+=dt; let on=!reduce;
  if(!chosen&&(turn+=dt)>3.4){ turn=0; look(eye?0:1); }
  for(const c of cards){ const mid=c.mid, mine=clock-c.touch<1.6, show=c.open?1.5:mine||mid&&!reduce?(eye===2?.4:.2):0; if(mid&&!mine&&!reduce){ const o=clock+cards.indexOf(c)*2; c.tx=.5+.33*Math.sin(o*.9); c.ty=.5+.27*Math.sin(o*1.43+1); }
    const k=1-Math.exp(-dt*(mine?16:5)); c.x+=(c.tx-c.x)*k; c.y+=(c.ty-c.y)*k; const dip=!chosen&&!c.open?clamp(Math.min(turn,3.4-turn)*5,0,1):1; c.r+=(show*dip-c.r)*(1-Math.exp(-dt*(c.open||c.r>.3?5:9))); if(Math.abs(show-c.r)>.004) on=true;
    if(c.r<.002&&!show){ if(c.was){c.v.style.setProperty('--r','0px');c.was=0;} continue; } c.was=1; const w=c.v.offsetWidth; c.v.style.setProperty('--r',(c.r*w).toFixed(1)+'px'); c.v.style.setProperty('--x',(c.x*100).toFixed(2)+'%'); c.v.style.setProperty('--y',(c.y*100).toFixed(2)+'%'); }
  if(on&&seen) id=requestAnimationFrame(lens); }
new IntersectionObserver(e=>{ seen=e[e.length-1].isIntersecting; if(seen){place(); run();} }).observe(work);
addEventListener('scroll',place,{passive:true}); addEventListener('resize',place); look(0);

/* ---------- the Wamory film ---------- */
{ const f=$('#work'), v=f.querySelector('canvas'), b=f.querySelector('.film-v button'); let on=false, stop=reduce, F=null; const go=()=>{ b.setAttribute('aria-pressed',stop); on&&!stop?F?.play():F?.pause(); };
  b.addEventListener('click',()=>{stop=!stop; go();}); new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting; go();},{threshold:.15}).observe(v);
  new IntersectionObserver(async(e,o)=>{ if(!e[e.length-1].isIntersecting)return; o.disconnect(); const m=await import('./film.js?w0102a'), L=[...f.querySelectorAll('.film-l li')], words=()=>L.map((x,i)=>x.querySelector(i<3?'span':'b').textContent); const w=words(); await document.fonts.load('900 expanded 40px Archivo').catch(()=>{}); F=m.film(v,w,window.BASE||''); await F.ready; F.at(reduce?6.9:0); root.addEventListener('lang',()=>w.splice(0,4,...words())); go(); },{rootMargin:'150%'}).observe(f);
  if(!reduce) addEventListener('scroll',()=>{ const r=f.getBoundingClientRect(); if(r.top>innerHeight||r.bottom<0)return; const p=clamp((r.top+r.height/2-innerHeight/2)/innerHeight,-1,1); f.style.setProperty('--p',p.toFixed(3)); f.style.setProperty('--a',Math.abs(p).toFixed(3)); },{passive:true}); }

/* ---------- the bar, the drifting work, the tools ---------- */
{ const nav=$('#menu'), as=[...nav.querySelectorAll('a')], ind=nav.querySelector('.ind'), at={path:0,work:0,references:0,services:3,build:3,motion:3,about:4,articles:2,faq:5,pend:5,contact:5}; let now=-1;
  const put=i=>{ const a=as[i]; as.forEach((x,k)=>x.classList.toggle('on',k===i&&x.offsetWidth>0)); ind.style.setProperty('--w',(a?.offsetWidth||0)+'px'); if(a?.offsetWidth) ind.style.setProperty('--x',a.offsetLeft+'px'); };
  const set=i=>{ now=i; as.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')); put(i); };
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) set(at[e.target.id]??-1); }),{rootMargin:'-50% 0px -50% 0px'}); $$('section[id]').forEach(s=>io.observe(s));
  if(matchMedia('(hover:hover)').matches){ as.forEach((a,i)=>a.addEventListener('pointerenter',()=>put(i))); nav.addEventListener('pointerleave',()=>put(now)); }
  new ResizeObserver(()=>put(now)).observe(nav); root.addEventListener('lang',()=>put(now));
  const t=$('.reel-t'), twin=()=>{ t.querySelectorAll('[data-twin]').forEach(x=>x.remove()); [...t.children].forEach(x=>{ const c=x.cloneNode(true); c.dataset.twin=''; c.setAttribute('aria-hidden','true'); if(c.href) c.tabIndex=-1; t.append(c); }); }; if(!reduce){ twin(); root.addEventListener('lang',twin); } }

/* ---------- the clients ---------- */
{ const box=$('#quotes'), q=[...box.querySelectorAll('blockquote')], b=[...box.querySelectorAll('.say-n button')], STAY=7000; let now=0, t=0, last=0, mine=reduce, on=false, over=false;
  q.forEach(x=>{ let i=0; const cut=n=>{ for(const k of [...n.childNodes]){ if(k.nodeType===3){ const f=document.createDocumentFragment(); k.data.split(/(\s+)/).forEach(w=>{ if(!w.trim()){f.append(w);return;} const s=document.createElement('span'); s.className='w'; s.style.setProperty('--i',i++); s.textContent=w; f.append(s); }); k.replaceWith(f); } else { if(k.tagName==='EM') k.style.setProperty('--i',i); cut(k); } } }; cut(x.querySelector('p')); x.style.setProperty('--n',i); });
  const say=i=>{ now=i; t=0; q.forEach((x,k)=>x.classList.toggle('on',k===i)); b.forEach((x,k)=>{x.setAttribute('aria-pressed',k===i); x.style.removeProperty('--t');}); };
  b.forEach((x,i)=>x.addEventListener('click',()=>{mine=true; say(i);}));
  box.addEventListener('pointerenter',()=>{over=true;}); box.addEventListener('pointerleave',()=>{over=false;}); box.addEventListener('focusin',()=>{mine=true;});
  const tickQ=n=>{ if(!on||mine)return; const d=Math.min(60,n-last); last=n; if(!over&&(t+=d)>STAY) say((now+1)%q.length); b[now].style.setProperty('--t',(t/STAY).toFixed(3)); requestAnimationFrame(tickQ); };
  reduce?say(0):b[0].setAttribute('aria-pressed',true);
  new IntersectionObserver(e=>{ const v=e[e.length-1].isIntersecting; if(v&&!on){ if(!q[now].classList.contains('on')) say(now); last=performance.now(); requestAnimationFrame(tickQ); } on=v; },{threshold:.3}).observe(box); }
$('#again').addEventListener('click',()=>window.boom());

/* ---------- one company ---------- */
const q=new URLSearchParams(location.search), co=(q.get('for')||'').replace(/[<>]/g,'').trim().slice(0,28);
const lum=c=>{ const f=c.map(v=>{v/=255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
function ink(hex){ let c=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)); while(lum(c)<.3) c=c.map(v=>v+(255-v)*.08); return `rgb(${c.map(Math.round)})`; } /* dark text must stay readable on it */
if(co){ const hex=/^[\da-f]{6}$/i.test(q.get('c')||'')?q.get('c'):'d4ff3f'; root.dataset.lime=ink(hex); root.style.setProperty('--lime',root.dataset.lime);
  const want=q.get('do')||'marketing'; if(want!=='marketing') work.before($('.remote')); /* sites, apps and brands were done online: show those first */ $('#bandT').textContent=`WISAM ASIM   ✦   ${co.toUpperCase()}   ✦   `.repeat(5); }
function dress(){ if(!co)return; const p=$('.live span'); p.textContent=(window.T0?.('coFor')||'Made for {n}').replace('{n}',co); $$('a[href="https://wa.me/971508835020"]').forEach(a=>a.href+='?text='+encodeURIComponent((window.T0?.('msgP')||'')+' ('+co+')')); }

/* ?make: a small form, for Wisam only, that writes the company links */
if(q.has('make')){ const d=document.createElement('dialog'); d.className='maker'; d.dir='rtl'; d.lang='ar';
  d.innerHTML=`<form method="dialog"><h2>رابط لشركة</h2><label>اسم الشركة<input name="n" maxlength="28" placeholder="Exline" required></label><label>لونها<input name="c" type="color" value="#1f6fb8"></label><label>الوظيفة<select name="d"><option value="marketing">تسويق</option><option value="brand">براند وتصميم</option><option value="apps">تطبيقات</option><option value="code">مواقع وكود</option></select></label><label>لغة الصفحة<select name="l"><option value="">English</option><option value="ar/">العربية</option></select></label><output dir="ltr"></output><div><button type="button" class="btn lime">انسخ الرابط</button><a class="btn line" target="_blank" rel="noopener">افتحه</a></div></form>`;
  const f=d.querySelector('form'), o=d.querySelector('output'), a=d.querySelector('a'), b=d.querySelector('button'), make=()=>{ const u=new URL((BASE||'./')+f.l.value,location.href.split(/[?#]/)[0]); u.search=new URLSearchParams({for:f.n.value.trim()||'Exline',c:f.c.value.slice(1),do:f.d.value}); o.textContent=a.href=u.href; };
  f.addEventListener('input',make); b.addEventListener('click',()=>{ navigator.clipboard.writeText(o.textContent).then(()=>{b.textContent='اتنسخ'; setTimeout(()=>b.textContent='انسخ الرابط',1500);}); }); document.body.append(d); d.showModal(); make(); }

const fresh=()=>{ name(); dress(); }; root.addEventListener('lang',()=>{fresh(); $('.hero').classList.contains('open')&&ready();}); fresh(); addEventListener('boom',ready); ready();
