/* the page itself is English; every other language is one small file, fetched only when asked for */
const UI={"desc": "I build brands, make them move and write the code behind them. Founder of Wamory, maker of the Yabqa app, marketing lead at KUN Academy. Open to work anywhere.", "cur": "View", "drag": "Drag", "copied": "Email copied", "sumN": "You picked {n}", "sumE": "Nothing picked yet", "sumH": "Or message me and we will work it out together", "msgL": "Hi Wisam, I need", "msgP": "Hi Wisam, I have a project", "pw": "BRAND|IDENTITY;MOTION|GRAPHICS;MOBILE|APPS;CLEAN|CODE;AD|CAMPAIGNS;WEB|SITES"};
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

async function getLang(l){ if(!(l in DICT)) DICT[l]=await (l===LG&&window.LP||fetch('i18n/'+l+'.json?w1228a1').then(r=>r.json())); if(!DICT[l]&&l!=='en'){delete DICT[l]; throw 0;} return DICT[l]; }
function arFont(){ if($('#arF'))return; const f=document.createElement('link'); f.id='arF'; f.rel='stylesheet'; f.href='https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;800&family=Almarai:wght@400;700;800&display=swap'; document.head.append(f); }
function setLang(lang,dict){
  const ar=lang==='ar'; T=dict; if(ar) arFont();
  root.lang=lang; root.dir=ar?'rtl':'ltr';
  EN.forEach((html,el)=>{const k=el.dataset.i18n; el.innerHTML=T&&T[k]!==undefined?T[k]:html;});
  ENALT.forEach((alt,el)=>{const k=el.dataset.i18nAlt; el.alt=T&&T[k]?T[k].replace(/<[^>]+>/g,''):alt;});
  $('meta[name=description]').content=t('desc'); $('#langC').textContent=lang.toUpperCase(); $('#curT').textContent=t('cur');
  ENARIA.forEach((a,el)=>el.setAttribute('aria-label',el.dataset.i18nAria?(T&&T[el.dataset.i18nAria]||a):ar?el.dataset.ariaAr:a));
  $$('#langs a').forEach(a=>a.dataset.l===lang?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  splitWords(); splitHeads(); splitName(); sum(); setupApps(); hangSize(); pendSize(true); onScroll();
}

/* products: filter, then pin and move sideways on desktop */
const apps=$('#products'), track=$('#track');
const wide=matchMedia('(min-width:1001px)'), canPin=()=>!reduce && wide.matches;
function setupApps(){
  if(!canPin()&&!apps.classList.contains('pinned'))return;
  apps.classList.toggle('pinned',canPin()); track.style.transform='';
  apps.style.height=canPin()? (track.scrollWidth-innerWidth+innerHeight+160)+'px' : '';
}
function moveApps(){
  if(!apps.classList.contains('pinned'))return;
  const r=apps.getBoundingClientRect(), total=apps.offsetHeight-innerHeight;
  const pad=parseFloat(getComputedStyle(track).paddingInlineStart)||0;
  const p=Math.min(1,Math.max(0,-r.top/total)), dist=Math.max(0,track.scrollWidth+pad-innerWidth);
  track.style.transform=`translateX(${(root.dir==='rtl'?1:-1)*p*dist}px)`;
}
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{
  $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('#track .card').forEach(c=>c.hidden=b.dataset.f!=='all'&&c.dataset.type!==b.dataset.f);
  setupApps(); if(apps.classList.contains('pinned')) scrollTo({top:apps.offsetTop,behavior:reduce?'auto':'smooth'}); else track.scrollTo({left:0});
}));

/* scroll: progress bar, word highlight, products, marquee speed, floating WhatsApp */
let lastY=scrollY, mqAnim=null;
function onScroll(){
  const h=root.scrollHeight-innerHeight; $('#bar').style.transform=`scaleX(${h>0?scrollY/h:0})`;
  const s=$('#stmt'), r=s.getBoundingClientRect(), w=s.querySelectorAll('.w');
  const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));
  w.forEach((x,i)=>x.classList.toggle('lit',reduce||i<p*w.length));
  moveApps(); scene(); if(near($('#path')))history_(); craft();
  const c=$('#pend').getBoundingClientRect();
  const v=$('#services').getBoundingClientRect();
  $('#fab').classList.toggle('show',scrollY>innerHeight*.8 && c.top>innerHeight*.6 && !(v.top<innerHeight*.6&&v.bottom>innerHeight*.6));
  if(!reduce){ if(!mqAnim) mqAnim=$('#mq').getAnimations()[0]; if(mqAnim){ const v=Math.abs(scrollY-lastY); mqAnim.playbackRate=Math.min(6,1+v*.08); } }
  lastY=scrollY;
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{setupApps();onScroll();});
setInterval(()=>{if(mqAnim&&mqAnim.playbackRate>1)mqAnim.playbackRate=Math.max(1,mqAnim.playbackRate*.85)},120);

/* brand scene: scroll picks the step */
const build=$('#build'), bLi=$$('#build li'), bDots=$$('#build .dots i');
if(!reduce){build.classList.add('play','fresh'); build.dataset.step=0;}
function scene(){
  if(reduce)return;
  const r=build.getBoundingClientRect(), p=-r.top/(build.offsetHeight-innerHeight), n=Math.min(4,Math.max(0,Math.floor(p*5)));
  if(r.top<innerHeight*.45) build.classList.remove('fresh');
  build.dataset.step=n;
  bLi.forEach((l,i)=>{l.classList.toggle('on',i===n);l.classList.toggle('was',i<n);});
  bDots.forEach((d,i)=>d.classList.toggle('on',i===n));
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
  if(!e.target.closest('.btn,.pick,.fab,.filters button')||!e.clientX)return;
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

/* the film made of dots: one cloud of points that becomes six things. Every shape is a list of [x,y,z,size,colour] */
{ const sec=$('#reel'), cv=$('#dots'), g=cv.getContext('2d'), P=$$('#reelW p'), D=$$('#reelD i'), COL=['#d4ff3f','#f3f0e8','#7a5cff','#ff6a3d'], M=innerWidth<700?1500:2800, A=1.15;
  let W=0,H=0,R=0,S=null,cur=0,since=0,rot=0,drag=0,px=-1e4,py=-1e4,tm=0; const q=new Float32Array(M*5), vel=new Float32Array(M*3);
  const rnd=n=>Math.random()*n;
  // draw a flat picture, then keep the pixels that were painted
  const flat=(draw,depth=.12)=>{ const c=document.createElement('canvas'); c.width=c.height=200; const x=c.getContext('2d',{willReadFrequently:true}); x.translate(100,100); x.lineCap=x.lineJoin='round'; draw(x,k=>{x.fillStyle=x.strokeStyle='rgb('+(k*60+10)+',0,0)';}); const d=x.getImageData(0,0,200,200).data, o=[]; for(let i=0;i<40000;i++) if(d[i*4+3]>200) o.push([(i%200-100)/88,((i/200|0)-100)/88,d[i*4]]); return Array.from({length:M},()=>{const p=o[rnd(o.length)|0]; return [p[0]+rnd(.012),p[1]+rnd(.012),(rnd(2)-1)*depth,1,Math.round((p[2]-10)/60)];}); };
  const face=()=>{ // half-tone portrait: brighter skin, bigger dot
    const im=$('#me'), n=Math.floor(Math.sqrt(M/.62)), c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d',{willReadFrequently:true}), w=im.naturalWidth; x.drawImage(im,w*.17,0,w*.66,w*.66,0,0,n,n); const d=x.getImageData(0,0,n,n).data, o=[];
    for(let i=0;i<n*n;i++){ if(d[i*4+3]<128)continue; const l=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255, warm=d[i*4]-d[i*4+2]>22; o.push([(i%n)/n*2-1,(i/n|0)/n*2-1,(l-.4)*.35,.35+l*2.1,warm?0:l>.6?1:2]); }
    return Array.from({length:M},(_,i)=>o[i]||[rnd(5)-2.5,rnd(3)-1.5,rnd(2)-1,.4,2]); };
  const build=()=>[
    flat((x,k)=>{k(0);x.lineWidth=13;x.beginPath();x.arc(0,-22,46,Math.PI*.8,Math.PI*2.2);x.lineTo(20,42);x.lineTo(-20,42);x.closePath();x.stroke();k(1);x.fillRect(-20,52,40,8);x.fillRect(-14,66,28,8);k(3);x.lineWidth=7;x.beginPath();x.moveTo(-15,-16);x.lineTo(-6,-4);x.lineTo(6,-20);x.lineTo(15,-8);x.stroke();k(1);x.lineWidth=6;for(let a=-4;a<=4;a++){x.beginPath();const t=a*.36-Math.PI/2;x.moveTo(Math.cos(t)*62,Math.sin(t)*62-22);x.lineTo(Math.cos(t)*74,Math.sin(t)*74-22);x.stroke();}}),
    flat((x,k)=>{k(2);x.beginPath();x.roundRect(-78,-78,156,156,40);x.lineWidth=8;x.stroke();k(0);x.lineWidth=20;x.beginPath();x.moveTo(-52,-34);x.lineTo(-28,38);x.lineTo(0,-28);x.lineTo(28,38);x.lineTo(52,-34);x.stroke();},.2),
    flat((x,k)=>{k(1);x.lineWidth=7;x.beginPath();x.roundRect(-44,-86,88,172,18);x.stroke();k(2);x.fillRect(-32,-66,64,44);k(0);[0,1,2].forEach(i=>x.fillRect(-32+i*23,-12,17,17));k(3);[0,1,2].forEach(i=>x.fillRect(-32+i*23,12,17,17));k(1);x.fillRect(-32,40,64,8);k(0);x.fillRect(-32,54,64,16);},.1),
    flat((x,k)=>{[34,58,50,92,136].forEach((h,i)=>{k([2,2,3,3,0][i]);x.fillRect(-82+i*34,76-h,26,h);});k(1);x.lineWidth=6;x.beginPath();x.moveTo(-70,18);x.lineTo(-36,-2);x.lineTo(-2,6);x.lineTo(32,-36);x.lineTo(74,-82);x.moveTo(48,-82);x.lineTo(74,-82);x.lineTo(74,-56);x.stroke();},.16),
    Array.from({length:M},(_,i)=>{ const k=i%10; let u,v; if(k<4){u=(rnd(12)|0)*Math.PI/6;v=rnd(Math.PI);} else if(k<7){u=rnd(Math.PI*2);v=(1+(rnd(6)|0))*Math.PI/7;} else if(k<8){const a=rnd(Math.PI*2);return [Math.cos(a)*1.32,Math.sin(a)*.34,Math.sin(a)*1.28,.9,3];} else {u=rnd(Math.PI*2);v=Math.acos(rnd(2)-1);} return [Math.sin(v)*Math.cos(u)*.95,Math.cos(v)*.95,Math.sin(v)*Math.sin(u)*.95,k<7?1:.6,k<7?(k<4?0:1):2]; }),
    face()];
  const size=()=>{ const d=Math.min(devicePixelRatio||1,1.5); W=sec.clientWidth; H=sec.clientHeight; R=Math.min(W*.4,H*.29); cv.width=W*d; cv.height=H*d; g.setTransform(d,0,0,d,0,0); };
  const show=n=>{ cur=n%6; since=0; rot=Math.atan2(Math.sin(rot),Math.cos(rot)); P.forEach((p,i)=>p.classList.toggle('on',i===cur)); D.forEach((p,i)=>p.classList.toggle('on',i===cur)); for(let i=0;i<M;i++){ const a=rnd(6.28), f=2+rnd(5); vel[i*3]+=Math.cos(a)*f; vel[i*3+1]+=Math.sin(a)*f; vel[i*3+2]+=(rnd(2)-1)*f; } };
  const step=h=>{ tm+=h; since+=h; const T=S[cur]; if(since>(cur===5?6:3.9)) show(cur+1);
    // flat things only sway, the globe keeps turning, and the portrait looks straight at you
    if(cur===4) rot+=(.8+drag)*h; else rot+=((cur===5?Math.sin(tm*.7)*.16:Math.sin(tm*.9)*.5)+drag-rot)*h*4; drag*=.985;
    for(let i=0;i<M;i++){ const t=T[i], a=i*5, b=i*3, w=Math.min(1,Math.max(0,(since-(i%97)/97*.55)*2.2)); for(let k=0;k<3;k++){ vel[b+k]+=((t[k]-q[a+k])*26*w-vel[b+k]*(3+w*4.5))*h; q[a+k]+=vel[b+k]*h; } q[a+3]+=(t[3]-q[a+3])*h*4; if(w>.35) q[a+4]=t[4]; } };
  const draw=()=>{ g.clearRect(0,0,W,H); const cx=W/2, cy=H*.43, co=Math.cos(rot), si=Math.sin(rot), base=R/(M<2000?52:66); for(let c=0;c<4;c++){ g.fillStyle=COL[c]; g.beginPath(); for(let i=0;i<M;i++){ const a=i*5; if(q[a+4]!==c)continue; const x=q[a]*co+q[a+2]*si, z=q[a+2]*co-q[a]*si, f=3/(3+z); let X=cx+x*R*f, Y=cy+q[a+1]*R*f; const dx=X-px, dy=Y-py, dd=dx*dx+dy*dy; if(dd<8100){const l=Math.sqrt(dd)||1, k=(90-l)*.55; X+=dx/l*k; Y+=dy/l*k;} const r=base*q[a+3]*f; g.rect(X-r/2,Y-r/2,r,r); } g.fill(); } };
  const go=()=>{ if(S)return; size(); S=build(); for(let i=0;i<M;i++){ q[i*5]=rnd(6)-3; q[i*5+1]=rnd(4)-2; q[i*5+2]=rnd(3)-1.5; q[i*5+3]=.6; q[i*5+4]=i%4; }
    if(reduce){ const put=()=>{S[cur].forEach((t,i)=>q.set(t,i*5)); rot=0; draw();}; show(5); put(); sec.addEventListener('click',()=>{show(cur+1);put();}); addEventListener('resize',()=>{size();draw();}); return; }
    show(0); whileSeen(sec,step,draw); addEventListener('resize',size);
    let x0=0, moved=0, down=false; const at=e=>{const r=sec.getBoundingClientRect(); px=e.clientX-r.left; py=e.clientY-r.top;}, off=()=>{px=py=-1e4;down=false;};
    sec.addEventListener('pointerdown',e=>{x0=e.clientX;moved=0;down=true;at(e);}); sec.addEventListener('pointermove',e=>{at(e); if(down){const d=e.clientX-x0; x0=e.clientX; moved+=Math.abs(d); drag+=d*(cur===4?.05:.006);}}); sec.addEventListener('pointerup',e=>{down=false; if(e.pointerType!=='mouse')off();}); ['pointerleave','pointercancel'].forEach(n=>sec.addEventListener(n,off)); sec.addEventListener('click',()=>{if(moved<8)show(cur+1);});
  };
  const im=$('#me'); new IntersectionObserver((e,o)=>{ if(!e.some(v=>v.isIntersecting))return; o.disconnect(); im.complete&&im.naturalWidth?idle(go):im.addEventListener('load',()=>idle(go),{once:true}); },{rootMargin:'60% 0px'}).observe(sec);
}
/* the handwriting font is only fetched on the way to the notes */
new IntersectionObserver((e,o)=>{ if(!e.some(v=>v.isIntersecting))return; o.disconnect(); const f=document.createElement('link'), x=[...new Set($('#quotes').textContent)].sort().join(''); f.rel='stylesheet'; f.href='https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap&text='+encodeURIComponent(x); document.head.append(f); },{rootMargin:'1500px 0px'}).observe($('#quotes'));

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
  const old=new Image(), ready=new Promise(ok=>new IntersectionObserver((e,o)=>{if(e.some(v=>v.isIntersecting)){o.disconnect(); old.src='img/me-old-cut.webp'; old.decode().then(ok,()=>{});}},{rootMargin:'80% 0px'}).observe(fig)).then(()=>{ pg.fillStyle='#d4ff3f';pg.fillRect(0,0,W,H); pg.fillStyle='#4d2cf0';pg.beginPath();pg.arc(W/2,H*.44,H*.37,0,7);pg.fill(); pg.drawImage(old,0,0,W,H); if(reduce)g.drawImage(pic,0,0); });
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
function startScenes(){ hangSize(); pendSize(true); if(reduce)return; setTimeout(()=>whileSeen(heroEl,hangStep,hangDraw),60); whileSeen(pend,pendStep,pendDraw); }
addEventListener('resize',()=>{hangSize();pendSize();});
if(document.fonts) document.fonts.ready.then(()=>pendSize());

/* counters + reveal */
function count(el){
  const end=+el.dataset.count, suf=el.dataset.suf||'', t0=performance.now(), d=1600;
  const step=t=>{const k=Math.min(1,(t-t0)/d), v=Math.round(end*(1-Math.pow(1-k,4))); el.textContent=v.toLocaleString('en-US')+suf; if(k<1)requestAnimationFrame(step);};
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

/* mouse only: cursor, magnetic buttons, hero parallax, card tilt */
if(fine && !reduce){
  const c=$('#cur'); let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
  addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;});
  (function loop(){
    cx+=(x-cx)*.2; cy+=(y-cy)*.2; c.style.transform=`translate(${cx}px,${cy}px)`;
    if(scrollY<innerHeight){const dx=(x/innerWidth-.5), dy=(y/innerHeight-.5);
      $('#name').style.transform=`translate(${dx*26}px,${dy*10}px)`;}
    requestAnimationFrame(loop);
  })();
  $$('.gal figure,.case figure,.letter > img,.edu img').forEach(el=>{el.addEventListener('mouseenter',()=>c.classList.add('big'));el.addEventListener('mouseleave',()=>c.classList.remove('big'));});
  $$('.mag').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`;});
    b.addEventListener('mouseleave',()=>{b.style.transform='';});
  });
  $$('.tilt').forEach(t=>{
    t.addEventListener('mousemove',e=>{const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.style.transform=`perspective(900px) rotateY(${px*8}deg) rotateX(${py*-8}deg)`;});
    t.addEventListener('mouseleave',()=>{t.style.transform='';});
  });
}

/* copy email */
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800);};
$('#copyMail').addEventListener('click',()=>{ navigator.clipboard?.writeText('wesamasim09@gmail.com').then(()=>toast(t('copied')),()=>{});
});

/* lightbox */
const lb=$('#lb'), lbi=lb.querySelector('img');
const openLb=i=>{lbi.src=i.dataset.full||i.src;lbi.alt=i.alt;lb.classList.add('open');};
$$('.gal figure,.case figure,.letter > img,.edu .deg img').forEach(f=>{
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
  let d; try{d=await getLang(l)}catch(e){location.search='?lang='+l;return;}
  try{localStorage.setItem('lang',l)}catch(e){} history.replaceState(null,'',l==='en'?location.pathname:'?lang='+l);
  const cu=$('#curtain'), n=$('#curtainT');
  if(reduce||!cu.animate){setLang(l,d);return;}
  if(l==='ar') arFont(); n.textContent=langs.querySelector(`[data-l=${l}]`).textContent; n.style.fontFamily=l==='ar'?'var(--ar-head)':'var(--latin)';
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
    const src=new URL('world.js?w1228a1',document.baseURI).href;
    import(src).then(async m=>{ const x=await m.world(cv,{phone}); fly=m.flight; w=x; fit(); w.draw({...fly(0),p:0,t:0,scale,fade:0}); /* the slow first frame, before anyone looks */ if(flat)still(); start(); const s=await fetch(src).then(r=>r.text()); $('#worldKB').textContent=Math.round(new Blob([s]).size/1024)+' KB'; idle(()=>{code.innerHTML=paint(s.slice(0,15000));}); }).catch(fail);
  },{rootMargin:'250% 0px'}).observe(sec);
}

startScenes();
if(LG==='en'){splitWords(); splitName(); sum(); setupApps(); onScroll(); $('#langs [data-l=en]').setAttribute('aria-current','true');}
else getLang(LG).then(d=>setLang(LG,d)).catch(()=>{splitWords(); sum(); setupApps(); onScroll();}).finally(()=>root.classList.remove('hold'));
const fresh=()=>{setupApps();hangSize();pendSize();onScroll();};  addEventListener('load',()=>{const next=()=>{const e=$('.cv'); if(!e){fresh();return;} e.classList.remove('cv'); idle(next);}; (document.fonts?.ready||Promise.resolve()).then(()=>idle(next));});
const lay=()=>$$('.cv').forEach(e=>e.classList.remove('cv')); if(location.hash)lay(); document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))lay();},true);
/* second visit opens from this device, even without a connection */
if('serviceWorker' in navigator&&location.protocol==='https:') addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{})); document.fonts?.addEventListener('loadingdone',fresh);
