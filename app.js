/* the page itself is English; every other language is one small file, fetched only when asked for */
const UI={"bP": "Draw your logo on the paper", "pw": "BRAND|IDENTITY;MOTION|GRAPHICS;MOBILE|APPS;CLEAN|CODE;AD|CAMPAIGNS;WEB|SITES", "bMsg": "Hi Wisam, I designed a brand called {n} on your website and I want it for real", "bO": "Order now", "bW": "Your order is on the way", "bX": "New", "bOk": "Picture saved", "desc": "I build brands, make them move and write the code behind them. Founder of Wamory, maker of the Yabqa app, marketing lead at Focus. Open to work anywhere.", "cur": "View", "drag": "Drag", "copied": "Email copied", "sumN": "You picked {n}", "sumE": "Nothing picked yet", "sumH": "Or message me and we will work it out together", "msgL": "Hi Wisam, I need", "msgP": "Hi Wisam, I have a project"};
let T=null; const DICT={en:null}, t=k=>(T&&T[k])||UI[k];
const root=document.documentElement, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,80), near=e=>{const r=e.getBoundingClientRect(); return r.top<innerHeight*1.5&&r.bottom>-innerHeight*.5;};
const EN=new Map(), ENALT=new Map(), ENARIA=new Map();
$$('[data-i18n]').forEach(el=>EN.set(el,el.innerHTML));
$$('[data-i18n-alt]').forEach(el=>ENALT.set(el,el.alt));
$$('[data-aria-ar]').forEach(el=>ENARIA.set(el,el.getAttribute('aria-label')));
$$('[data-i18n-aria]').forEach(el=>ENARIA.set(el,el.getAttribute('aria-label')));

/* headlines rise word by word; split by words, never letters, so Arabic stays joined */
function splitHeads(){
  $$('h2.big,.contact h2').forEach(h=>{
    h.classList.add('sh'); h.classList.remove('rv'); let d=0;
    const wrap=node=>{const w=document.createElement('span');w.className='wd';const i=document.createElement('span');i.style.setProperty('--d',d++);i.append(node);w.append(i);return w;};
    [...h.childNodes].forEach(n=>{
      if(n.nodeType===3){const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(t=>{if(!t)return; f.append(/^\s+$/.test(t)?document.createTextNode(' '):wrap(document.createTextNode(t)));});n.replaceWith(f);}
      else n.replaceWith(wrap(n.cloneNode(true)));
    });
  });
}
/* statement is split into words, never letters, so Arabic stays joined */
function splitWords(){const s=$('#stmt'); [...s.children].forEach(l=>{l.innerHTML=l.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(' ');});}

async function getLang(l){ if(!(l in DICT)) DICT[l]=await (l===LG&&window.LP||fetch(BASE+'i18n/'+l+'.json?w1230a').then(r=>r.json())); if(!DICT[l]&&l!=='en'){delete DICT[l]; throw 0;} return DICT[l]; }

function setLang(lang,dict){
  const ar=lang==='ar'; T=dict;
  root.lang=lang; root.dir=ar?'rtl':'ltr';
  if(!BASE) /* a baked page already carries its words */ EN.forEach((html,el)=>{const k=el.dataset.i18n; el.innerHTML=T&&T[k]!==undefined?T[k]:html;});
  ENALT.forEach((alt,el)=>{const k=el.dataset.i18nAlt; el.alt=T&&T[k]?T[k].replace(/<[^>]+>/g,''):alt;});
  if(!BASE) $$('#articles a').forEach(a=>a.setAttribute('href',(lang==='en'?'':lang+'/')+a.getAttribute('href').replace(/^\w\w\//,'')));
  root.classList.remove('hold'); $('meta[name=description]').content=t('desc'); $('#langC').textContent=lang.toUpperCase(); $('#curT').textContent=t('cur');
  ENARIA.forEach((a,el)=>el.setAttribute('aria-label',el.dataset.i18nAria?(T&&T[el.dataset.i18nAria]||a):ar?el.dataset.ariaAr:a));
  $$('#langs a').forEach(a=>a.dataset.l===lang?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  splitWords(); splitHeads(); splitName(); sum(); studio(); hangSize(); if(PW)pendSize(true); onScroll();
}

/* scroll: progress bar, word highlight, marquee speed, floating WhatsApp */
let lastY=scrollY, mqAnim=null;
function onScroll(){
  const h=root.scrollHeight-innerHeight; $('#bar').style.transform=`scaleX(${h>0?scrollY/h:0})`;
  if(near($('#about'))){ const s=$('#stmt'), r=s.getBoundingClientRect(), w=s.querySelectorAll('.w');
  const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));
  w.forEach((x,i)=>x.classList.toggle('lit',reduce||i<p*w.length)); }
  scene(); if(near($('#path')))history_(); craft();
  const c=$('#pend').getBoundingClientRect();
  const v=$('#services').getBoundingClientRect();
  $('#fab').classList.toggle('show',scrollY>innerHeight*.8 && c.top>innerHeight*.6 && ![$('#sum').classList.contains('has')?v:{},build.getBoundingClientRect(),$('#map').getBoundingClientRect()].some(r=>r.top<innerHeight*.6&&r.bottom>innerHeight*.6));
  if(!reduce){ if(!mqAnim) mqAnim=$('#mq').getAnimations()[0]; if(mqAnim){ const v=Math.abs(scrollY-lastY); mqAnim.playbackRate=Math.min(6,1+v*.08); } }
  lastY=scrollY;
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
setInterval(()=>{if(mqAnim&&mqAnim.playbackRate>1)mqAnim.playbackRate=Math.max(1,mqAnim.playbackRate*.85)},120);

/* brand studio: scroll builds the brand, the visitor names and colours it */
const build=$('#build'), bLi=$$('#build li'), bDots=$$('#build .dots i'), bActs=$$('.b-act button');
if(!reduce) build.classList.add('play');
function scene(){
  if(!build.classList.contains('play'))return;
  const r=build.getBoundingClientRect(), n=Math.min(4,Math.max(0,Math.floor(-r.top/(r.height-innerHeight)*5)));
  bLi.forEach((l,i)=>{l.classList.toggle('on',i===n);l.classList.toggle('was',i<n);});
  bDots.forEach((d,i)=>d.classList.toggle('on',i===n)); bActs.forEach((b,i)=>b.classList.toggle('on',i===n));
}
let studio;
{ const pin=$('.bpin'), cv=$('#brandC'), view=$('.b-view'), inp=$('#bName'), hue=$('#bHue'), chips=$$('.bmk-f button'), phone=innerWidth<700||!fine&&innerWidth<1000, pick={field:'can',hue:45,turn:42,kind:null,seed:1}, TURN=[42,-60,150,185,95];
  let w=null, m=null, on=false, id=0, last=0, tm=0, a=0, yaw=0, spin=0, tilt=0, mx=0, my=0, drag=null, box, shift, todo=0, area=phone?.8e6:2.3e6, scale=1, avg=17, n=0, mine=false;
  const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), flat=()=>!build.classList.contains('play'), home=()=>root.lang==='ar'?'تبلدي':'Tabaldi', name=()=>inp.value.trim()||home();
  const fit=()=>{ const r=pin.getBoundingClientRect(), v=view.getBoundingClientRect(), k=Math.min(devicePixelRatio||1,phone?2:1.5,Math.sqrt(area/(r.width*r.height))); cv.width=Math.round(r.width*k); cv.height=Math.round(r.height*k); box=[v.width/r.width,v.height/r.height]; shift=[(v.left+v.width/2-r.left)/r.width*2-1,1-(v.top+v.height/2-r.top)/r.height*2]; todo=2; };
  const fail=e=>{ console.warn('brand',e.message||e.type); w=null; build.classList.remove('play','ready','pad'); build.classList.add('nogl'); if(on)build.scrollIntoView({behavior:'instant'}); };
  /* a first letter always gets the same mark and colour, so the brand holds still while the rest is typed */
  studio=()=>{ inp.placeholder=home(); const s=inp.value.trim(), c=(s||'T').toUpperCase().codePointAt(0); if(s&&!mine){ const h=c*47%360; pick.hue=h>58&&h<128?h+90:h; }
    $('#bGo').href='https://wa.me/971508835020?text='+encodeURIComponent(s?t('bMsg').replace('{n}',s):t('msgP')); build.classList.toggle('mine',!!s); hue.value=pick.hue; if(!m)return;
    const p=m.palette(pick.hue,pick.turn); [['--b1',1],['--sun',2],['--bg',0]].forEach(([k,i])=>build.style.setProperty(k,m.css(p[i]))); if(s||mine) root.style.setProperty('--lime',m.css(p[2])); else root.style.removeProperty('--lime');
    if(w) w.set({name:name(),face:document.fonts.check('800 40px Alexandria','ب'),kind:pick.kind??(s?c%4*2:m.TREE_MARK),seed:pick.seed,own:pick.own,field:pick.field,hue:pick.hue,turn:pick.turn,words:{order:t('bO'),way:t('bW'),fresh:t('bX')}}); todo=2; };
  const go=p=>scrollTo({top:build.offsetTop+(build.offsetHeight-innerHeight)*p,behavior:'smooth'});
  const again=async()=>{ const s=name(); if(/[\u0600-\u06ff]/.test(s+t('bO'))){ await document.fonts.load('800 40px Alexandria','ب').catch(()=>{}); } if(s===name()) studio(); };
  let wait; inp.addEventListener('input',()=>{ clearTimeout(wait); wait=setTimeout(()=>{again(); spin+=3;},160); });
  $('#bmk').addEventListener('submit',e=>{ e.preventDefault(); inp.blur(); if(!flat()) go(.97); });
  chips.forEach(b=>b.addEventListener('click',()=>{ pick.field=b.dataset.f; chips.forEach(x=>x.setAttribute('aria-pressed',x===b)); spin+=3; studio(); }));
  hue.addEventListener('input',()=>{ pick.hue=+hue.value; mine=true; studio(); });
  $('#bNew').addEventListener('click',()=>{ const r=k=>Math.random()*k|0; pick.kind=((pick.kind??r(m?.MARK_COUNT||9))+1+r((m?.MARK_COUNT||9)-2))%(m?.MARK_COUNT||9); pick.seed=r(9); pick.hue=(pick.hue+60+r(240))%360; pick.turn=TURN[r(5)]; mine=true; spin+=7; studio(); });
  $('#bSave').addEventListener('click',()=>{ if(!w)return; const W=1080, H=1350, c=document.createElement('canvas'), g=c.getContext('2d'); c.width=cv.width=W; c.height=cv.height=H; w.draw({a:4.97,t:6,now:1,box:[1,.88],shift:[0,.07]}); g.drawImage(cv,0,0); g.font='600 26px Archivo,sans-serif'; g.textAlign='center'; g.fillStyle='rgba(255,255,255,.8)'; g.fillText('wisam-apps.github.io/portfolio',W/2,H-38); fit(); paint();
    c.toBlob(b=>{ const l=document.createElement('a'); l.href=URL.createObjectURL(b); l.download=name().replace(/[\\/:*?"<>|]+/g,' ')+'.jpg'; l.click(); setTimeout(()=>URL.revokeObjectURL(l.href),9e3); toast(t('bOk')); },'image/jpeg',.93); });
  /* every chapter has one thing to touch, and the first one is a sheet of paper */
  const pad=v=>{ w.pad(v); build.classList.toggle('pad',v); fit(); }, padded=()=>build.classList.contains('pad'), spot=e=>{ const r=pin.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2]; };
  $$('.b-view button').forEach(b=>b.addEventListener('pointerdown',e=>e.stopPropagation()));
  bActs.forEach((b,i)=>b.addEventListener('click',()=>{ if(w) i?w.act(i):pad(true); }));
  $('#bClr').addEventListener('click',()=>w.pad(true));
  $('#bUse').addEventListener('click',()=>{ const own=w.finish(); if(!own) return toast(t('bP')); pick.own=own; pick.kind=-1; pad(false); studio(); go(.36); });
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&padded()) pad(false); });
  let from;
  view.addEventListener('pointerdown',e=>{ if(e.button)return; drag=from=[e.clientX,e.clientY]; view.setPointerCapture(e.pointerId); if(w&&padded()) w.pen(...spot(e),true); else view.classList.add('met'); });
  view.addEventListener('pointerup',e=>{ if(w&&drag&&a>4.3&&Math.hypot(e.clientX-from[0],e.clientY-from[1])<8) w.act(4,...spot(e)); });
  view.addEventListener('pointermove',e=>{ if(!drag)return; if(w&&padded()){ (e.getCoalescedEvents?.()||[e]).forEach(x=>w.pen(...spot(x))); return; } spin-=(e.clientX-drag[0])*.022; if(e.pointerType==='mouse') tilt=cl(tilt+(e.clientY-drag[1])*.006,-.6,1.2); drag=[e.clientX,e.clientY]; todo=2; });
  ['pointerup','pointercancel','lostpointercapture'].forEach(k=>view.addEventListener(k,()=>{drag=null; if(w&&padded()) w.pen(null);})); if(fine) pin.addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5;});
  const paint=()=>w.draw({a,t:tm,yaw:yaw-mx*.22,tilt:tilt-my*.25,box,shift,scale,now:flat()});
  const frame=now=>{ if(!on||!w)return; id=requestAnimationFrame(frame); const ms=now-last, dt=Math.min(.05,ms/1000); last=now;
    if(flat()){ a=4.95; tm=6; yaw+=spin*dt*3; spin=0; if(todo-->0) paint(); return; }
    const r=build.getBoundingClientRect(), goal=cl(-r.top/(r.height-innerHeight))*5; document.body.classList.toggle('in-world',r.top<60&&r.bottom>60); a=Math.abs(goal-a)>2.5?goal:a+(goal-a)*(1-Math.exp(-dt*7)); tm+=dt; if(!drag){ spin-=yaw*9*dt; tilt-=tilt*2*dt; } spin*=Math.exp(-dt*3.2); yaw+=spin*dt; paint(); if(goal>1.04&&padded()) pad(false);
    view.classList.toggle('on',a>1.1&&a<2.95&&!view.classList.contains('met'));
    /* a slow card gets fewer pixels */
    if(ms<250){ avg+=(ms-avg)*.07; if(++n>45){ n=0; if(avg>22&&scale>.5) scale-=.12; else if(avg>30&&area>4e5){area*=.6; fit();} } } };
  const start=()=>{ if(on&&w){cancelAnimationFrame(id); last=performance.now(); todo=2; id=requestAnimationFrame(frame);} };
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting; if(!on)document.body.classList.remove('in-world'); start();}).observe(pin); addEventListener('resize',()=>{if(w)fit();}); cv.addEventListener('webglcontextlost',fail);
  /* its code waits in the background once the page is open, and the studio is built two screens before it is reached */
  let went; const lib=()=>import(new URL(BASE+'brand.js?w1230a',document.baseURI).href), begin=()=>{ if(went)return; went=1; near2.disconnect();
    lib().then(async x=>{ m=x; await document.fonts.load('900 expanded 40px Archivo').catch(()=>{}); const b=await x.brand(cv,{phone,latin:'Archivo,sans-serif',arabic:'Alexandria,"Segoe UI",Tahoma,sans-serif'}); w=b; await again(); fit(); build.classList.add('ready'); start(); }).catch(fail); }, near2=new IntersectionObserver(e=>{ if(e.some(x=>x.isIntersecting)) begin(); },{rootMargin:'200% 0px'});
  near2.observe(build); if(!navigator.connection?.saveData) addEventListener('load',()=>setTimeout(()=>lib().catch(()=>{}),3500));
}

/* work history: roll the year of the row nearest the middle, fill the rail */
const rowsEl=$('#steps .rows'), steps=$$('.step'), rail=$('.rail i');
$('#odo').innerHTML='<div style="display:flex;overflow:hidden">'+'2014'.split('').map(()=>'<span>'+[0,1,2,3,4,5,6,7,8,9].map(d=>`<b>${d}</b>`).join('')+'</span>').join('')+'</div>';
const digits=$$('#odo span'); let shown='';
function history_(){
  const mid=innerHeight*.5, r=rowsEl.getBoundingClientRect();
  if(!reduce) rail.style.setProperty('--p',Math.min(1,Math.max(0,(mid-r.top)/r.height)));
  let cur=steps[0]; steps.forEach(x=>{if(x.getBoundingClientRect().top<mid)cur=x;});
  if(cur.dataset.y!==shown){shown=cur.dataset.y; [...shown].forEach((d,i)=>digits[i].style.setProperty('--n',d)); steps.forEach(x=>x.classList.toggle('now',x===cur));}
}

/* service picker: the list becomes a WhatsApp message */
function sum(){
  const L=$$('.pick[aria-pressed=true]').map(b=>b.textContent.trim()), n=L.length;
  $('#sum').classList.toggle('has',n>0);
  $('#sumN').textContent=n?t('sumN').replace('{n}',n):t('sumE');
  $('#sumL').textContent=n?L.join(root.lang==='ar'?'، ':', '):t('sumH');
  const msg=n?t('msgL')+'\n'+L.map(x=>'- '+x).join('\n'):t('msgP');
  $('#sumGo').href='https://wa.me/971508835020?text='+encodeURIComponent(msg);
}
$$('.pick').forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'); sum();}));

/* a small burst of shapes wherever you press a button */
const BURST=['#d4ff3f','#4d2cf0','#ff6a3d','#f6e9e4'];
if(!reduce) document.addEventListener('click',e=>{
  if(!e.target.closest('.btn,.pick,.fab,.bmk button')||!e.clientX)return;
  for(let i=0;i<12;i++){
    const d=document.createElement('i'), a=Math.PI*2*i/12, k=50+Math.random()*60; d.className='spark';
    d.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;background:${BURST[i%4]};border-radius:${i%3?'50%':'2px'}`; document.body.append(d);
    d.animate([{transform:'scale(1)'},{transform:`translate(${Math.cos(a)*k}px,${Math.sin(a)*k+20}px) rotate(220deg) scale(0)`}],{duration:700+Math.random()*250,easing:'cubic-bezier(.16,1,.3,1)'}).onfinish=()=>d.remove();
  }
});

/* Latin name only: letters widen near the mouse. Arabic is never split. */
function splitName(){ if(reduce||!fine||root.lang==='ar')return; $$('.name .ln > span').forEach(x=>{x.innerHTML=[...x.textContent].map(c=>`<span class="ch">${c}</span>`).join('');}); }
if(fine&&!reduce) $('.hero').addEventListener('mousemove',e=>$$('.name .ch').forEach(c=>{
  const r=c.getBoundingClientRect(), k=Math.max(0,1-Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/320);
  c.style.fontStretch=108-k*38+'%'; c.style.fontWeight=Math.round(900-k*500);
}));

/* hero drifts away, stacked cases sink back, gallery photos float */
const cases=$$('.case'), heroWrap=$('.hero .wrap');
function craft(){
  if(reduce)return;
  const y=scrollY, H=innerHeight;
  if(y<H*1.2){heroWrap.style.transform=`translateY(${y*.22}px)`; heroWrap.style.opacity=Math.max(0,1-y/(H*.85));}
  const desk=innerWidth>1000&&near($("#work"));
  cases.forEach((c,i)=>{const n=cases[i+1]; if(!desk||!n){c.style.transform='';c.style.filter='';return;}
    const top=n.getBoundingClientRect().top, end=96+(i+1)*18, k=Math.min(1,Math.max(0,(H-top)/(H-end)));
    c.style.transform=`scale(${1-k*.06})`; c.style.filter=`brightness(${1-k*.25})`;});
}

/* run a scene only while it is on screen; physics steps are fixed so every phone behaves the same */
function whileSeen(el,step,draw){
  let on=false, last=0, acc=0, id=0;
  const loop=t=>{ if(!on)return; acc+=Math.min(.05,(t-last)/1000); last=t; while(acc>=1/120){step(1/120);acc-=1/120;} draw(); id=requestAnimationFrame(loop); };
  new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting; if(v&&!on){on=true;last=performance.now();cancelAnimationFrame(id);id=requestAnimationFrame(loop);} on=v;}).observe(el);
}
const T0=t;
$$('[data-me]').forEach(i=>i.src=$('#me').src);

/* id badge: a rope of points with a card on the end */
const heroEl=$('#top'), badge=$('#badge'), flip=$('#flip'), N=9;
let R=[], seg=20, CW=0, CH=0, CL=0, AX=0, HW=0, held=null, yaw=0, yawV=0, yawT=0, clockT=0;
$('#bandT').textContent='WISAM ASIM   ✦   '.repeat(8);
function hangSize(){
  const w=heroEl.clientWidth, h=heroEl.clientHeight, small=innerWidth<=1000; CW=badge.offsetWidth; CH=badge.offsetHeight; CL=CH*.62;
  const ax=w*(small?.5:root.dir==='rtl'?.24:.76), top=small?Math.max(88,innerHeight*.13):Math.max(96,(Math.min(h,innerHeight)-CH)*.52);
  seg=top/N;
  if(!R.length||HW!==w||ax!==AX){ AX=ax; HW=w;
    R=[...Array(N+2)].map((_,i)=>{const y=reduce?(i>N?top+CL:i*seg):-i*seg*.35-(i>N?CL:0), x=AX+(reduce?0:i*9); return {x,y,px:x,py:y,m:i>N?.12:i===N?.3:1};}); }
  badge.classList.add('on'); hangDraw();
}
function hangStep(dt){
  clockT+=dt; const c=R[N], b=R[N+1];
  for(let i=1;i<R.length;i++){ const p=R[i], vx=(p.x-p.px)*.9965, vy=(p.y-p.py)*.9965; p.px=p.x;p.py=p.y; p.x+=vx+Math.sin(clockT*1.1)*26*dt*dt; p.y+=vy+2600*dt*dt; }
  for(let k=0;k<14;k++){
    if(held){ const ux=(b.x-c.x)/CL, uy=(b.y-c.y)/CL, gx=c.x+ux*held.u-uy*held.v, gy=c.y+uy*held.u+ux*held.v, t=Math.min(1,Math.max(0,held.u/CL));
      let tx=held.x, ty=held.y; const d=Math.hypot(tx-AX,ty), max=seg*N+Math.hypot(held.u,held.v)+40; if(d>max){tx=AX+(tx-AX)*max/d;ty*=max/d;}
      const dx=(tx-gx)*.5, dy=(ty-gy)*.5; c.x+=dx*(1.2-t);c.y+=dy*(1.2-t);b.x+=dx*(t+.2);b.y+=dy*(t+.2); }
    R[0].x=AX;R[0].y=-6;
    for(let i=0;i<=N;i++){ const p=R[i],q=R[i+1],L=i===N?CL:seg,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1; if(i<N&&d<L)continue;
      const mp=i?p.m:0, f=(d-L)/d/(mp+q.m); p.x+=dx*f*mp;p.y+=dy*f*mp;q.x-=dx*f*q.m;q.y-=dy*f*q.m; }
  }
  const spin=(b.x-b.px)/dt; yawV+=((yawT-yaw)*46+(held?0:spin*.12)-yawV*5.5)*dt; yaw+=yawV*dt;
}
function hangDraw(){
  if(!R.length)return; const c=R[N], b=R[N+1], a=Math.atan2(c.x-b.x,b.y-c.y);
  let d=`M${R[0].x.toFixed(1)} -40`; for(let i=1;i<N;i++) d+=`Q${R[i].x.toFixed(1)} ${R[i].y.toFixed(1)} ${((R[i].x+R[i+1].x)/2).toFixed(1)} ${((R[i].y+R[i+1].y)/2).toFixed(1)}`;
  const cx=c.x+Math.sin(a)*22, cy=c.y-Math.cos(a)*22; d+=`L${cx.toFixed(1)} ${cy.toFixed(1)}`;
  $('#band').setAttribute('d',d); $('#bandE').setAttribute('d',d);
  badge.style.transform=`translate(${(c.x-CW/2).toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${a.toFixed(4)}rad)`;
  flip.style.transform=`rotateY(${yaw.toFixed(2)}deg)`; flip.style.setProperty('--gl',(a*170+yaw*1.6).toFixed(1)+'%');
}
{ let moved=0, sx=0, sy=0;
  const at=e=>{const r=heroEl.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top];};
  badge.addEventListener('pointerdown',e=>{ moved=0; if(reduce||e.button)return; const [x,y]=at(e), c=R[N], b=R[N+1], ux=(b.x-c.x)/CL, uy=(b.y-c.y)/CL, dx=x-c.x, dy=y-c.y;
    held={x,y,u:dx*ux+dy*uy,v:dy*ux-dx*uy}; sx=x;sy=y; badge.setPointerCapture(e.pointerId); badge.classList.add('held'); });
  badge.addEventListener('pointermove',e=>{ if(!held)return; const ox=held.x, dt=Math.max(4,e.timeStamp-(held.ts||e.timeStamp-16)); [held.x,held.y]=at(e); held.ts=e.timeStamp; held.vx=(held.vx||0)*.5+(held.x-ox)/dt*500; moved=Math.max(moved,Math.hypot(held.x-sx,held.y-sy)); });
  const drop=()=>{ if(!held)return; const v=held.vx||0; held=null; badge.classList.remove('held'); if(Math.abs(v)>650){ yawT+=Math.sign(v)*360; } };
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>badge.addEventListener(n,drop));
  badge.addEventListener('click',()=>{ if(moved>8)return; yawT+=180; $('#cur').classList.toggle('big',yawT%360===0); if(reduce){yaw=yawT;hangDraw();} else R[N+1].px-=CW*.012; });
  if(fine&&!reduce){ const c=$('#cur'), t=$('#curT'); badge.addEventListener('mouseenter',()=>{t.textContent=T0('drag');c.classList.add('big');}); badge.addEventListener('mouseleave',()=>{c.classList.remove('big');t.textContent=T0('cur');}); }
}
/* scrolling gives the badge a push, so it feels alive on a phone too */
let pushY=scrollY; if(!reduce) addEventListener('scroll',()=>{const d=scrollY-pushY; pushY=scrollY; if(R.length&&!held&&scrollY<innerHeight) R[N+1].px+=Math.max(-1.6,Math.min(1.6,d*.03));},{passive:true});

/* pencil sketch: the pointer paints the real picture, then it fades back to pencil */
{ const fig=$('#sketch'), cv=fig.querySelector('canvas'), g=cv.getContext('2d'), mk=document.createElement('canvas'), k=mk.getContext('2d'), W=720, H=725; mk.width=W/4; mk.height=H/4;
  const pic=document.createElement('canvas'), pg=pic.getContext('2d'); pic.width=W; pic.height=H;
  const old=new Image(), ready=new Promise(ok=>new IntersectionObserver((e,o)=>{if(e.some(v=>v.isIntersecting)){o.disconnect(); old.src=BASE+'img/me-old-cut.webp'; old.decode().then(ok,()=>{});}},{rootMargin:'80% 0px'}).observe(fig)).then(()=>{ pg.fillStyle='#d4ff3f';pg.fillRect(0,0,W,H); pg.fillStyle='#4d2cf0';pg.beginPath();pg.arc(W/2,H*.44,H*.37,0,7);pg.fill(); pg.drawImage(old,0,0,W,H); if(reduce)g.drawImage(pic,0,0); });
  let x=W/2,y=H*.35,tx=x,ty=y,t=0,idle=9;
  const go=e=>{const r=cv.getBoundingClientRect(); tx=(e.clientX-r.left)/r.width*W; ty=(e.clientY-r.top)/r.height*H; idle=0;};
  fig.addEventListener('pointermove',go); fig.addEventListener('pointerdown',go);
  if(!reduce) ready.then(()=>whileSeen(fig,dt=>{ t+=dt; idle+=dt; if(idle>1.6){tx=W*(.5+.3*Math.sin(t*.9)); ty=H*(.42+.3*Math.sin(t*1.37));} x+=(tx-x)*.045; y+=(ty-y)*.045; },()=>{
    k.globalCompositeOperation='destination-out'; k.fillStyle='rgba(0,0,0,.014)'; k.fillRect(0,0,mk.width,mk.height); k.globalCompositeOperation='source-over';
    const r=46+6*Math.sin(t*3), a=k.createRadialGradient(x/4,y/4,r*.45,x/4,y/4,r); a.addColorStop(0,'#000'); a.addColorStop(1,'rgba(0,0,0,0)'); k.fillStyle=a; k.fillRect(x/4-r,y/4-r,r*2,r*2);
    g.globalCompositeOperation='copy'; g.drawImage(mk,0,0,W,H); g.globalCompositeOperation='source-in'; g.drawImage(pic,0,0);
  }));
}

/* pendulum: left of the rope says let's talk, right of it says what I do */
const pend=$('#pend'), pA=$('#pA'), pB=$('#pB'), bob=$('#bob'), rope=$('#rope');
const words=()=>t('pw').split(';');
function fit(el){ el.style.fontSize=''; const w=Math.max(...[...el.children].map(x=>x.offsetWidth)), max=PW*(PW<700?.84:.8); if(w>max) el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*max/w+'px'; }
let PW=0,PH=0,py=0,PL=0,amp=.4,th=0,om=0,word=0,grab=null;
function setWord(){ pB.innerHTML=words()[word].split('|').map(w=>`<span>${w}</span>`).join(''); if(PW) fit(pB); }
/* swing just wide enough to clear the two words on show */
function pendAmp(){ let half=0, topY=PH; [...pA.children,...pB.children].forEach(x=>{half=Math.max(half,x.offsetWidth/2); topY=Math.min(topY,x.offsetTop);}); amp=Math.atan((half+18)/(topY-py)); }
function pendSize(fresh){
  PW=pend.clientWidth; PH=pend.clientHeight; if(!PW)return; fit(pA); setWord(); py=-PH*1.2; PL=PH*.79-py;
  pendAmp(); if(!om) th=amp; pendDraw();
}
function pendStep(dt){
  if(!PW) pendSize(true);
  if(grab){ const w=(grab.t-th)*14; om=w; th+=w*dt; return; }
  const was=om; om-=3.4*Math.sin(th)*dt; const a=Math.sqrt(th*th+om*om/3.4); if(a>.01) om*=1+(amp-a)*9*dt; else om=.2; th+=om*dt;
  if(was>0&&om<=0&&th>amp*.94){ word=(word+1)%words().length; setWord(); pendAmp(); }
}
function pendDraw(){
  const t=Math.tan(th), a=PW/2-t*py, b=PW/2+t*(PH-py), f=v=>v.toFixed(1)+'px', x=PW/2+Math.sin(th)*PL, y=py+Math.cos(th)*PL;
  pA.style.clipPath=`polygon(-100vw 0,${f(a)} 0,${f(b)} 100%,-100vw 100%)`; pB.style.clipPath=`polygon(${f(a)} 0,200vw 0,200vw 100%,${f(b)} 100%)`;
  rope.style.top=py+'px'; rope.style.height=PL+'px'; rope.style.transform=`rotate(${-th}rad)`; bob.style.transform=`translate(${f(x)},${f(y)}) rotate(${(-th*.8).toFixed(4)}rad)`;
}
{ let moved=0; const ang=e=>{const r=pend.getBoundingClientRect(); return Math.max(-1,Math.min(1,Math.atan2(e.clientX-r.left-PW/2,e.clientY-r.top-py)));};
  bob.addEventListener('pointerdown',e=>{moved=0; if(reduce||e.button)return; grab={t:ang(e),x:e.clientX}; bob.setPointerCapture(e.pointerId);});
  bob.addEventListener('pointermove',e=>{if(!grab)return; grab.t=ang(e); moved=Math.max(moved,Math.abs(e.clientX-grab.x));});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>bob.addEventListener(n,()=>{grab=null;}));
  bob.addEventListener('click',e=>{if(moved>8)e.preventDefault();});
}
function startScenes(){ hangSize(); if(reduce)return; setTimeout(()=>whileSeen(heroEl,hangStep,hangDraw),60); whileSeen(pend,pendStep,pendDraw); }
addEventListener('resize',()=>{hangSize(); if(PW)pendSize();});

/* counters + reveal */
function count(el){
  const s=el.textContent, m=s.match(/\d[\d.]*/)[0], end=+m, d=(m.split('.')[1]||'').length, t0=performance.now();
  const step=now=>{const k=Math.min(1,(now-t0)/1600); el.textContent=k<1?s.replace(m,(end*(1-Math.pow(1-k,4))).toFixed(d)):s; if(k<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return; e.target.classList.add('in'); if(!reduce) e.target.querySelectorAll('[data-count]').forEach(count); io.unobserve(e.target);}),{threshold:.15});
  splitHeads(); $$('.rv,.clip,.sh').forEach(el=>io.observe(el));
}else{ splitHeads(); $$('.rv,.clip,.sh').forEach(el=>el.classList.add('in')); }

/* paragraphs arrive line by line */
if('IntersectionObserver' in window && !reduce){
  const lo=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return; e.target.classList.replace('wait','seen'); lo.unobserve(e.target);}),{threshold:.2});
  new Set($$('.l').map(x=>x.parentNode)).forEach(p=>{if(p.id==='stmt')return; p.classList.add('wait'); lo.observe(p);});
}

/* mouse only: cursor, magnetic buttons, hero parallax */
if(fine && !reduce){
  const c=$('#cur'); let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y,id=0;
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;c.style.opacity=1; if(!id)id=requestAnimationFrame(loop);}); /* sleeps when the mouse rests */
  function loop(){
    cx+=(x-cx)*.2; cy+=(y-cy)*.2; c.style.transform=`translate(${cx}px,${cy}px)`;
    id=Math.hypot(x-cx,y-cy)>.1?requestAnimationFrame(loop):0;
    if(lastY<innerHeight){const dx=(x/innerWidth-.5), dy=(y/innerHeight-.5);
      $('#name').style.transform=`translate(${dx*26}px,${dy*10}px)`;}
  }
  $$('.case figure:not(.viz),.edu img').forEach(el=>{el.addEventListener('mouseenter',()=>c.classList.add('big'));el.addEventListener('mouseleave',()=>c.classList.remove('big'));});
  $$('.mag').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`;});
    b.addEventListener('mouseleave',()=>{b.style.transform='';});
  });
}

/* copy email */
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800);};
$('#copyMail').addEventListener('click',()=>{ navigator.clipboard?.writeText('wesamasim09@gmail.com').then(()=>toast(t('copied')),()=>{});
});

/* lightbox */
const lb=$('#lb'), lbi=lb.querySelector('img');
const openLb=i=>{lbi.src=i.dataset.full||i.src;lbi.alt=i.alt;lb.classList.add('open');};
$$('.case figure:not(.viz),.edu .deg img').forEach(f=>{
  const img=f.tagName==='IMG'?f:f.querySelector('img');
  f.addEventListener('click',()=>openLb(img));
  f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();openLb(img);}});
});
lb.addEventListener('click',()=>lb.classList.remove('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('open');});

/* language menu, with a curtain between two languages */
const langs=$('#langs'), langB=$('#lang'), openLangs=v=>{langs.classList.toggle('open',v); langB.setAttribute('aria-expanded',v); $('.sugg')?.remove();};
langB.addEventListener('click',e=>{e.stopPropagation(); openLangs(!langs.classList.contains('open')); if(langs.classList.contains('open')) langs.querySelector('[aria-current],a').focus({preventScroll:true});});
document.addEventListener('click',e=>{if(!langs.contains(e.target)) openLangs(false);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&langs.classList.contains('open')){openLangs(false);langB.focus();}});
async function goLang(l){
  openLangs(false); if(l===root.lang)return;
  if(BASE){ try{localStorage.setItem('lang',l)}catch(e){} location.href=BASE+(l==='en'?'':l+'/'); return; } /* a baked language page has no English to switch back to */
  let d; try{d=await getLang(l)}catch(e){location.search='?lang='+l;return;}
  try{localStorage.setItem('lang',l)}catch(e){} history.replaceState(null,'',l==='en'?location.pathname:'?lang='+l);
  const cu=$('#curtain'), n=$('#curtainT');
  if(reduce||!cu.animate){setLang(l,d);return;}
  n.textContent=langs.querySelector(`[data-l=${l}]`).textContent; n.style.fontFamily=l==='ar'?'var(--ar-head)':'var(--latin)';
  cu.animate([{transform:'scaleY(0)',transformOrigin:'bottom'},{transform:'scaleY(1)',transformOrigin:'bottom'}],{duration:420,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}).onfinish=()=>{
    setLang(l,d);
    setTimeout(()=>cu.animate([{transform:'scaleY(1)',transformOrigin:'top'},{transform:'scaleY(0)',transformOrigin:'top'}],{duration:520,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'}),140);
  };
}
langs.addEventListener('click',e=>{const a=e.target.closest('a'); if(a){e.preventDefault(); goLang(a.dataset.l);}});
/* first visit: offer the visitor's own language, never force it */
{ const mine=(navigator.language||'').slice(0,2).toLowerCase().replace('id','ms').replace(/^n[bn]$/,'no'), a=langs.querySelector(`[data-l="${mine}"]`); let saved; try{saved=localStorage.getItem('lang')}catch(e){}
  if(!saved&&LG==='en'&&a&&mine!=='en') setTimeout(()=>{ if(scrollY>200||langs.classList.contains('open'))return; const b=document.createElement('button'); b.className='sugg'; b.type='button'; b.lang=mine; b.textContent=a.textContent+' ?'; b.onclick=()=>goLang(mine); $('main').before(b); setTimeout(()=>b.remove(),9000); },1800); }

/* my story in 30 seconds: five cards of six seconds, tap a side to move */
{ const d=$('#story'), S=$$('#story .sl'), B=$$('#story .sbar i'); let n=0;
  const show=i=>{ if(i>=S.length){d.close();return;} n=Math.max(0,i); S.forEach((x,k)=>x.classList.toggle('on',k===n)); B.forEach((x,k)=>{x.classList.toggle('done',k<n||(reduce&&k===n)); x.classList.remove('on'); if(k===n&&!reduce){void x.offsetWidth; x.classList.add('on');}}); d.style.color=n===2||n===3?'#0d0d0d':'#fff'; };
  $('#stGo').addEventListener('click',()=>{d.showModal(); show(0);}); $('#stX').addEventListener('click',()=>d.close());
  B.forEach((x,k)=>x.addEventListener('animationend',()=>{ if(k===n&&k<S.length-1) show(n+1); }));
  let t0=0; d.addEventListener('pointerdown',()=>{t0=performance.now(); d.classList.add('hold-on');}); ['pointerup','pointercancel','pointerleave'].forEach(e=>d.addEventListener(e,()=>d.classList.remove('hold-on')));
  d.addEventListener('click',e=>{ if(e.target===d&&!S.some(x=>x.contains(e.target))){const r=d.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){d.close();return;}} if(e.target.closest('a,button')||performance.now()-t0>350)return; const r=d.getBoundingClientRect(), left=e.clientX-r.left<r.width*.35; show(n+((root.dir==='rtl'?!left&&e.clientX-r.left>r.width*.65:left)?-1:1)); });
  d.addEventListener('keydown',e=>{ const f=root.dir==='rtl'?-1:1; if(e.key==='ArrowRight')show(n+f); if(e.key==='ArrowLeft')show(n-f); });
}

/* the world: scroll flies the camera, a finger holds the sun, then the picture peels away from the code that draws it */
{ const sec=$('#motion'), pin=sec.querySelector('.wpin'), cv=$('#worldC'), code=sec.querySelector('.wcode'), knob=$('#sunK'), txt=['head','cap','made','end'].map(k=>sec.querySelector('.w-'+k));
  const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);}, phone=innerWidth<700||!fine&&innerWidth<1000;
  let w=null, fly=null, flat=reduce, q=-.15, on=false, id=0, last=0, t=0, born=0, user=null, sun=null, held=false, calm=0, froze=0, todo=0, area=phone?.75e6:1.7e6, scale=phone?.55:.6, ceil=.8, avg=17, n=0;
  const shrink=(...c)=>{flat=true; sec.classList.add('flat',...c); if(on)sec.scrollIntoView({behavior:'instant'});};
  const mark=r=>document.body.classList.toggle('in-world',r.top<60&&r.bottom>60);
  const fail=e=>{console.warn('world',e.message||e.type); w=null; shrink('nogl'); txt[0].classList.add('on'); pin.style.backgroundImage='url(img/world.webp)'; addEventListener('scroll',()=>mark(sec.getBoundingClientRect()),{passive:true});};
  const fit=()=>{ const r=pin.getBoundingClientRect(), k=Math.min(devicePixelRatio||1,1.5,Math.sqrt(area/(r.width*r.height))), a=Math.round(r.width*k), b=Math.round(r.height*k); if(a!==cv.width||b!==cv.height){cv.width=a;cv.height=b;calm=froze=0;todo=40;} };
  const still=()=>{shrink(); txt[0].classList.add('on'); fit(); todo=40; onScroll();}; if(flat) sec.classList.add('flat');
  const paint=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(/(\/\*[\s\S]*?\*\/)|\b(vec[234]|mat[234]|float|int|const|for|if|return|void|uniform|out|in)\b|\b(\d*\.?\d+)\b/g,(m,c,k)=>c?`<i>${c}</i>`:k?`<b>${k}</b>`:`<u>${m}</u>`);
  /* keep it smooth: a slow card gets fewer pixels, a very slow one gets a still picture */
  const tune=ms=>{ if(ms>250||calm<8)return; avg+=(ms-avg)*.07; if(++n<45)return; n=0;
    if(avg>22&&scale>.4){scale-=.08; ceil=scale;} else if(avg>40&&area>4e5){area*=.6; fit();} else if(avg>75) still(); else if(avg<17.6&&scale+.08<=ceil) scale+=.08; };
  const frame=now=>{ if(!on||!w)return; id=requestAnimationFrame(frame); const dt=Math.min(.05,(now-last)/1000); tune(now-last); last=now;
    const r=sec.getBoundingClientRect(); mark(r); const goal=flat?.64:cl(-r.top/(r.height-innerHeight),-.15,1); if(flat){ if(todo<=0&&!held)return; todo--; }
    q=flat||Math.abs(goal-q)>.45?goal:q+(goal-q)*(1-Math.exp(-dt*6)); born=Math.min(1,born+dt/1.2);
    const p=q<.6?q/.6*.68:.68+(Math.min(q,.8)-.6)*.6, peel=flat?0:cl((q-.8)/.12), f=fly(cl(p)), k=user?ease(.55,.62,q):0, az=user?f.az+(user.az-f.az)*k:f.az, el=user?f.el+(user.el-f.el)*k:f.el, m=1-Math.exp(-dt*10);
    sun=sun&&user?{az:sun.az+(az-sun.az)*m,el:sun.el+(el-sun.el)*m}:{az,el}; if(!flat) t+=dt*(1-ease(.77,.8,q));
    froze=peel>0?froze+1:0; /* a few full frames at the last pose, then that picture is what peels */
    w.draw({p:cl(p),az:sun.az,el:sun.el,t:t+8,scale:+scale.toFixed(2),peel,dir:root.dir==='rtl'?-1:1,hold:froze>20,fade:born*(flat?1:cl((q+.13)/.15))}); calm++;
    const hero=flat||q>.575&&q<.79, at=w.place(sun.az,sun.el); if(at){ const W=pin.clientWidth, x=cl(at[0],.05,.95)*W, m=Math.min(200,W/2); knob.style.setProperty('--s',cl(x,m,W-m)-x+'px'); knob.style.transform=`translate(${x}px,${cl(at[1],.1,.84)*pin.clientHeight}px)`; }
    knob.classList.toggle('on',hero&&born>.6); knob.tabIndex=hero?0:-1; knob.setAttribute('aria-valuenow',Math.round(sun.el)); if(user&&sun.el<-9) knob.classList.add('done');
    [q<.13,q>.24&&q<.42,q>.865&&q<.925,q>.955].forEach((v,i)=>txt[i].classList.toggle('on',flat?i===0:v));
    if(!flat){ const z=ease(.925,.955,q); code.style.visibility=peel>0&&z<1?'visible':'hidden'; if(peel>0) code.style.transform=`translateY(${(.86-q)*900*(1-z)}px) scale(${1-z*.25},${1-z*.998})`; code.style.filter=z>0?`brightness(${1+z*5})`:''; cv.style.visibility=peel>=1?'hidden':'visible'; } };
  const point=e=>{ const r=pin.getBoundingClientRect(), a=w.aim(cl((e.clientX-r.left)/r.width,.03,.97),cl((e.clientY-r.top)/r.height,.04,.9)); user={az:a.az,el:cl(a.el,-16,34)}; todo=40; };
  const grab=e=>{ if(!w||!knob.classList.contains('on')||e.button)return; if(e.currentTarget===pin&&(e.pointerType!=='mouse'||e.target.closest('a,button')))return; held=true; knob.classList.add('held','met'); e.currentTarget.setPointerCapture(e.pointerId); point(e); e.preventDefault(); };
  [knob,pin].forEach(x=>{ x.addEventListener('pointerdown',grab); x.addEventListener('pointermove',e=>{if(held)point(e);}); ['pointerup','pointercancel','lostpointercapture'].forEach(k=>x.addEventListener(k,()=>{held=false;knob.classList.remove('held');})); });
  knob.addEventListener('keydown',e=>{ const d={ArrowUp:[0,2],ArrowDown:[0,-2],ArrowLeft:[-3,0],ArrowRight:[3,0]}[e.key]; if(!d||!w)return; e.preventDefault(); const c=user||sun; user={az:c.az+d[0],el:cl(c.el+d[1],-16,34)}; knob.classList.add('met'); todo=40; });
  const start=()=>{ if(on&&w){cancelAnimationFrame(id); last=performance.now(); id=requestAnimationFrame(frame);} };
  new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting; if(!on)document.body.classList.remove('in-world'); start();}).observe(pin); addEventListener('resize',()=>{if(w)fit();}); cv.addEventListener('webglcontextlost',fail);
  new IntersectionObserver((e,o)=>{ if(!e.some(x=>x.isIntersecting))return; o.disconnect();
    const src=new URL(BASE+'world.js?w1230a',document.baseURI).href;
    import(src).then(async m=>{ const x=await m.world(cv,{phone}); fly=m.flight; w=x; fit(); w.draw({...fly(0),p:0,t:0,scale,fade:0}); /* the slow first frame, before anyone looks */ if(flat)still(); start(); const s=await fetch(src).then(r=>r.text()); $('#worldKB').textContent=Math.round(new Blob([s]).size/1024)+' KB'; idle(()=>{code.innerHTML=paint(s.slice(0,15000));}); }).catch(fail);
  },{rootMargin:'250% 0px'}).observe(sec);
}

startScenes();
if(LG==='en'){splitWords(); splitName(); sum(); onScroll(); $('#langs [data-l=en]').setAttribute('aria-current','true');}
else getLang(LG).then(d=>setLang(LG,d)).catch(()=>{splitWords(); sum(); onScroll();}).finally(()=>root.classList.remove('hold'));
const fresh=()=>{hangSize();pendSize();onScroll();};  addEventListener('load',()=>{const next=()=>{const e=$('.cv'); if(!e){fresh();return;} e.classList.remove('cv'); idle(next);}; (document.fonts?.ready||Promise.resolve()).then(()=>setTimeout(next,4000));}); /* the far sections are laid out after the page has settled */
const lay=()=>$$('.cv').forEach(e=>e.classList.remove('cv')); /* the word Articles in the menu opens the list too */ const openArts=()=>{$('#arts').open=true}; if(location.hash==='#articles')openArts(); document.addEventListener('click',e=>{if(e.target.closest('a[href="#articles"]'))openArts();}); if(location.hash)lay(); document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))lay();},true);
/* campaign machine: every chosen channel drops its colour through the pegs, into the funnel, out as a customer */
{ const box=$('.mk-m'), cv=$('#mkC'), g=cv.getContext('2d'), out=$('#mkN'), ads=$$('.mk-ads .pick'), col=ads.map(b=>b.style.getPropertyValue('--b').trim()); let W=0,H=0,pegs=[],balls=[],wait=0,k=1;
  const size=()=>{ const w=box.clientWidth, h=box.clientHeight; if(!w||w===W&&h===H)return; W=w; H=h; k=Math.min(2,devicePixelRatio||1); cv.width=W*k; cv.height=H*k; pegs=[]; const gap=Math.max(46,W/9); for(let r=0;r<4;r++) for(let x=(r%2?gap:gap/2);x<W;x+=gap) pegs.push({x,y:H*(.2+r*.095),hit:0}); draw(); };
  const drop=(i,n=1)=>{ for(;n--&&balls.length<90;) balls.push({x:W*(((root.dir==='rtl'?ads.length-1-i:i)+.5)/ads.length)+(Math.random()-.5)*26,y:-10-Math.random()*n*9,vx:(Math.random()-.5)*60,vy:40,r:W<420?6:7.5,c:col[i]}); };
  const walls=()=>[[0,H*.52,W/2-17,H*.72,1],[W,H*.52,W/2+17,H*.72,-1]];
  const step=dt=>{ if(!W)return; wait-=dt; if(wait<0){ const on=ads.flatMap((b,i)=>b.getAttribute('aria-pressed')==='true'?[i]:[]), L=on.length?on:ads.map((_,i)=>i); drop(L[Math.random()*L.length|0]); wait=on.length?.16:.42; }
    for(const p of pegs) p.hit=Math.max(0,p.hit-dt*3);
    for(const b of balls){ b.vy+=900*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.6;} if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.6;}
      for(const p of pegs){ const dx=b.x-p.x, dy=b.y-p.y, m=b.r+4, d=Math.hypot(dx,dy); if(d<m&&d>0){ const nx=dx/d, ny=dy/d, v=b.vx*nx+b.vy*ny; b.x=p.x+nx*m; b.y=p.y+ny*m; if(v<0){ b.vx-=1.5*v*nx; b.vy-=1.5*v*ny; b.vx+=(Math.random()-.5)*40; p.hit=1; p.c=b.c; } } }
      if(b.y<H*.72+b.r) for(const [x1,y1,x2,y2,s] of walls()){ const L=Math.hypot(x2-x1,y2-y1), nx=(y2-y1)/L*s, ny=-Math.abs(x2-x1)/L, d=(b.x-x1)*nx+(b.y-y1)*ny; if((b.x-x2)*s<0&&d<b.r&&d>-40){ b.x+=nx*(b.r-d); b.y+=ny*(b.r-d); const v=b.vx*nx+b.vy*ny; if(v<0){ b.vx-=1.25*v*nx; b.vy-=1.25*v*ny; } } }
      else { b.x=Math.max(W/2-17+b.r,Math.min(W/2+17-b.r,b.x)); b.vx*=.9; b.vy=Math.min(b.vy,360); }
      if(b.y>H-34&&!b.done){ b.done=true; if(out.animate&&out.getAnimations().length<2)out.animate([{transform:'scale(1.13)'},{transform:'none'}],{duration:320,easing:'ease-out'}); } }
    balls=balls.filter(b=>!b.done); };
  const draw=()=>{ g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,W,H); g.lineCap='round'; for(const p of pegs){ g.fillStyle=p.hit?p.c:'#4a4a4a'; g.beginPath(); g.arc(p.x,p.y,4+p.hit*3,0,7); g.fill(); }
    g.strokeStyle='#d4ff3f'; g.lineWidth=5; for(const [x1,y1,x2,y2] of walls()){ g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.lineTo(x2,H-40); g.stroke(); }
    for(const b of balls){ g.strokeStyle=g.fillStyle=b.c; g.globalAlpha=.3; g.lineWidth=b.r*1.5; g.beginPath(); g.moveTo(b.x,b.y); g.lineTo(b.x-b.vx*.035,b.y-b.vy*.035); g.stroke(); g.globalAlpha=1; g.beginPath(); g.arc(b.x,b.y,b.r,0,7); g.fill(); } };
  ads.forEach((b,i)=>b.addEventListener('click',()=>{ if(!reduce&&b.getAttribute('aria-pressed')==='true')drop(i,16); }));
  new ResizeObserver(size).observe(box); if(!reduce) whileSeen(box,step,draw);
}
/* six doors: the lime shape follows the scroll, the pointer or a finger, and opens the section it stands on */
{ const map=$('#map'), blob=$('#blob'), svg=blob.firstElementChild, line=$('#blobP'), rows=$$('.map-l a'), gate=$('#gate'), crumb=$('#crumb'), head=$('header.nav'), spots=rows.map(a=>$(a.hash)), n=240;
  const D=['M100 38H170Q184 38 184 52V148Q184 162 170 162H30Q16 162 16 148V52Q16 38 30 38Z','M100 14H116Q124 14 124 22V140L100 186L76 140V22Q76 14 84 14Z','M100 22H134Q140 22 140 28V100H174Q180 100 180 106V172Q180 178 174 178H26Q20 178 20 172V106Q20 100 26 100H60V28Q60 22 66 22Z','M100 16A84 84 0 0 1 100 184A84 84 0 0 1 100 16Z','M100 14H136L172 50V172Q172 186 158 186H42Q28 186 28 172V28Q28 14 42 14Z','M100 66A62 62 0 0 1 100 190A62 62 0 0 1 100 66Z'];
  const bg=['#0b5a52','#a8330f','#4d2cf0','#7a1546','#0a4a9e','#14352b'], flood=map.querySelector('.flood'), ex=[...svg.querySelectorAll('use')], made=[];
  /* outline to n even points, worked out once per shape when it is first needed */
  const P=k=>made[k]??=(()=>{ const q=[], c=k===1?Math.cos(.6109):1, z=k===1?Math.sin(.6109):0; let x=0,y=0,m;
    if(m=/^M100 (\d+)A(\d+)/.exec(D[k])) for(let i=0;i<=n;i++) q.push([100+m[2]*Math.sin(i/n*6.2832),+m[1]+ +m[2]-m[2]*Math.cos(i/n*6.2832)]);
    else { for(const [,t,v] of D[k].matchAll(/([MHVLQ])([^MHVLQZ]*)/g)){ const p=v.trim().split(/[ ,]+/).map(Number); if(t==='Q'){ for(let i=1;i<=6;i++){const u=i/6, w=1-u; q.push([w*w*x+2*w*u*p[0]+u*u*p[2],w*w*y+2*w*u*p[1]+u*u*p[3]]);} [,,x,y]=p; } else { if(t==='H')x=p[0]; else if(t==='V')y=p[0]; else [x,y]=p; q.push([x,y]); } } q.push(q[0]); }
    const S=[0]; for(let i=1;i<q.length;i++) S[i]=S[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);
    return Array.from({length:n},(_,i)=>{ const s=S.at(-1)*i/n; let e=1; while(S[e]<s)e++; const u=(s-S[e-1])/(S[e]-S[e-1]||1), X=q[e-1][0]+(q[e][0]-q[e-1][0])*u-100, Y=q[e-1][1]+(q[e][1]-q[e-1][1])*u-100; return [100+X*c-Y*z,100+X*z+Y*c]; }); })();
  let now=null, cur=0, raf=0, held=null, still=-99, busy=false;
  const wire=q=>'M'+q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z', draw=()=>line.setAttribute('d',wire(now));
  /* depth: nine darker copies behind the shape, leaning away from the pointer, the finger or the scroll */
  let lean=[1.1,1.5], aim=[1.1,1.5], tid=0; const tilt=()=>{ tid=0; lean=lean.map((v,i)=>v+(aim[i]-v)*.14); ex.forEach((u,i)=>u.setAttribute('transform',`translate(${(lean[0]*(9-i)).toFixed(2)} ${(lean[1]*(9-i)).toFixed(2)})`)); if(Math.hypot(aim[0]-lean[0],aim[1]-lean[1])>.02)tid=requestAnimationFrame(tilt); };
  const leanTo=(x,y)=>{ if(reduce)return; aim=[Math.max(-2.4,Math.min(2.4,x)),Math.max(-2.4,Math.min(2.4,y))]; if(!tid)tid=requestAnimationFrame(tilt); };
  const wash=i=>{ if(reduce||!flood.animate){map.style.background=bg[i];return;} flood.getAnimations().forEach(a=>{a.onfinish=null;a.cancel();}); if(flood.dataset.c)map.style.background=flood.dataset.c; flood.dataset.c=flood.style.background=bg[i]; flood.style.visibility='visible';
    const m=map.getBoundingClientRect(), b=blob.getBoundingClientRect(), x=b.left+b.width/2-m.left, y=mid(i)+blob.parentElement.getBoundingClientRect().top-m.top, R=Math.hypot(Math.max(x,m.width-x),Math.max(y,m.height-y));
    flood.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:620,easing:'cubic-bezier(.3,0,.2,1)'}).onfinish=()=>{map.style.background=bg[i]; flood.style.visibility='';}; };
  const burst=()=>{ if(reduce||!blob.animate||blob.classList.contains('rest'))return; for(let k=0;k<12;k++){ const e=document.createElement('i'), a=k/12*6.283+Math.random()*.5, r=blob.offsetWidth*(.62+Math.random()*.4); e.className='bit'; blob.append(e); e.animate([{transform:'scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) rotate(${200*Math.random()}deg) scale(0)`,opacity:1}],{duration:650+Math.random()*250,easing:'cubic-bezier(.1,.7,.3,1)',fill:'both'}).onfinish=()=>e.remove(); } };
  const mid=i=>{const r=rows[i].getBoundingClientRect(); return r.top+r.height/2-blob.parentElement.getBoundingClientRect().top;};
  const sit=()=>{ if(!held){ blob.style.setProperty('--x','0px'); blob.style.setProperty('--y',mid(cur)+'px'); } };
  const pick=i=>{ if(i===cur)return; cur=i; rows.forEach((a,k)=>a.classList.toggle('on',k===i)); svg.setAttribute('class','s'+i); sit(); wash(i); burst(); cancelAnimationFrame(raf);
    if(reduce){now=P(i);draw();return;} const from=now||P(0), to=P(i), t0=performance.now();
    const step=t=>{const q=Math.min(1,Math.max(0,(t-t0)/480)), e=1+2.2*(q-1)**3+1.2*(q-1)**2; now=q<1?to.map((p,k)=>[from[k][0]+(p[0]-from[k][0])*e,from[k][1]+(p[1]-from[k][1])*e]):to; draw(); if(q<1)raf=requestAnimationFrame(step);}; raf=requestAnimationFrame(step); };
  const under=y=>{let b=0,m=1e9; rows.forEach((a,i)=>{const r=a.getBoundingClientRect(), d=Math.abs(r.top+r.height/2-y); if(d<m){m=d;b=i;}}); return b;};
  const land=el=>{ lay(); if(el.id==='articles')openArts(); el.scrollIntoView({behavior:'instant'}); };
  const go=async(el,x,y,name,k=cur)=>{ if(busy)return; const end=()=>{el.tabIndex=-1; el.style.outline='none'; el.focus({preventScroll:true});};
    if(reduce||!gate.animate){land(el);end();return;} busy=true; const b=gate.querySelector('b'), g=gate.querySelector('svg'), R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)), o={fill:'both',easing:'cubic-bezier(.6,0,.2,1)'}; b.textContent=name; g.firstChild.setAttribute('d',wire(P(k))); gate.style.visibility='visible';
    try{ b.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:240,delay:120,fill:'both',easing:'ease-out'}); g.animate([{transform:'scale(.2) rotate(-35deg)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:60,fill:'both',easing:'cubic-bezier(.2,1.5,.4,1)'});
      await gate.animate([{clipPath:`circle(30px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{...o,duration:380}).finished;
      land(el); await new Promise(r=>setTimeout(r,120)); el.scrollIntoView({behavior:'instant'}); const y1=scrollY;
      await gate.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{...o,duration:380}).finished;
      if(scrollY===y1) el.scrollIntoView({behavior:'instant'}); /* a section above may still have settled */
    } finally { gate.style.visibility=''; gate.getAnimations({subtree:true}).forEach(a=>a.cancel()); busy=false; end(); follow(); } };
  const open=(i,x,y)=>go(spots[i],x,y,rows[i].firstChild.textContent);
  const plain=e=>e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey;
  rows.forEach((a,i)=>{ a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!held)pick(i);}); a.addEventListener('focus',()=>pick(i));
    a.addEventListener('click',e=>{ if(plain(e))return; e.preventDefault(); pick(i); const r=blob.getBoundingClientRect(), k=e.detail>0; open(i,k?e.clientX:r.left+r.width/2,k?e.clientY:r.top+r.height/2); }); });
  $('.map-all').addEventListener('click',e=>{ if(plain(e))return; e.preventDefault(); spots[0].scrollIntoView({behavior:reduce?'instant':'smooth'}); });
  crumb.addEventListener('click',e=>{ if(plain(e))return; e.preventDefault(); const i=+crumb.dataset.i; go(map,e.clientX||60,e.clientY||40,$('#mapH').textContent).then(()=>{pick(i);still=scrollY;}); });
  blob.addEventListener('pointerdown',e=>{ if(e.button||busy)return; e.preventDefault(); blob.setPointerCapture(e.pointerId); held={x:e.clientX,y:e.clientY,y0:mid(cur),far:0}; blob.classList.add('drag'); });
  blob.addEventListener('pointermove',e=>{ if(!held)return; const x=e.clientX-held.x, y=e.clientY-held.y; held.far=Math.max(held.far,Math.hypot(x,y)); blob.style.setProperty('--x',x+'px'); blob.style.setProperty('--y',held.y0+y+'px'); leanTo((held.lx??e.clientX)*.3-e.clientX*.3,(held.ly??e.clientY)*.3-e.clientY*.3); held.lx=e.clientX; held.ly=e.clientY; pick(under(e.clientY)); });
  const drop=e=>{ if(!held)return; const far=held.far; held=null; leanTo(1.1,1.5); blob.classList.remove('drag'); still=scrollY; const a=rows[0].getBoundingClientRect().top-30, z=rows[5].getBoundingClientRect().bottom+30;
    if(e.type==='pointerup'&&(far<8||e.clientY>a&&e.clientY<z)) open(cur,e.clientX,e.clientY).then(sit); else sit(); };
  blob.addEventListener('pointerup',drop); blob.addEventListener('pointercancel',drop);
  let py=scrollY; const follow=()=>{ const v=scrollY-py; py=scrollY; const r=map.getBoundingClientRect(), h=innerHeight;
    if(!held&&!busy&&r.top<h&&r.bottom>0&&Math.abs(scrollY-still)>40&&!(fine&&map.matches(':hover'))) pick(Math.min(5,Math.max(0,Math.floor((h*.42-r.top)/(h*.84)*6))));
    let k=-1; if(!fine&&!held&&r.top<h&&r.bottom>0)leanTo(1.1-r.top/h*2,1.5-v*.05); spots.forEach((s,i)=>{if(s.getBoundingClientRect().top<h*.35)k=i;}); head.classList.toggle('solid',r.top<40&&r.bottom>40); const on=k>-1&&r.bottom<h*.4; crumb.classList.toggle('show',on); crumb.tabIndex=on?0:-1; if(on&&+crumb.dataset.i!==k||on&&!crumb.dataset.i){ crumb.dataset.i=k; } if(on) { const w=rows[k].firstChild.textContent; if(crumb.lastChild.textContent!==w)crumb.lastChild.textContent=w; } };
  addEventListener('scroll',follow,{passive:true}); new ResizeObserver(sit).observe(map);
  new IntersectionObserver(e=>blob.classList.toggle('rest',!e[e.length-1].isIntersecting)).observe(map);
  if(fine) map.addEventListener('pointermove',e=>{const r=blob.getBoundingClientRect(); leanTo((r.left+r.width/2-e.clientX)/innerWidth*4,(r.top+r.height/2-e.clientY)/innerHeight*4+.4);});

}
/* second visit opens from this device, even without a connection */
if('serviceWorker' in navigator&&location.protocol==='https:') addEventListener('load',()=>navigator.serviceWorker.register(BASE+'sw.js').catch(()=>{})); document.fonts?.addEventListener('loadingdone',fresh);
