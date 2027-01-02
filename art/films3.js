/* the third five explainers, same stage as films.js */
import {rtl,mark,rng} from './kit.js?2';
import {FILMS,INK,LIME,CREAM,VIO,T,cl,io,out,back,seg,mix,FH,rr,glow,thick,tick,mixc} from './films.js?2';
const ROSE='#ff8f6b',DARK='#22222a',RED='#e0341c',SUN='#ffd27a';
const box=(x,a,b,w,h,r,c)=>{rr(x,a,b,Math.max(0,w),Math.max(0,h),Math.min(r,Math.max(0,w)/2,Math.max(0,h)/2));x.fillStyle=c;x.fill()},bar=(x,a,b,w,c,h=2)=>w<h||box(x,a,b-h/2,w,h,h/2,c),dot=(x,a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,Math.max(0,r),0,T);x.fill()};
const at=(x,a,b,k,f,r=0)=>{x.save();x.translate(a,b);x.rotate(r);x.scale(k,k);f();x.restore()};
const cursor=(x,a,b,k=1)=>at(x,a,b,k,()=>{x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=.6;x.beginPath();[[0,0],[0,9],[2.3,7],[4,10.5],[5.6,9.7],[4,6.3],[7,6]].forEach(p=>x.lineTo(...p));x.closePath();x.fill();x.stroke()});
const word=(x,s,a,b,c,z=9,f=`800 ${z}px ${FH}`)=>{x.font=f;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(s,a,b)};
const coin=(x,a,b,r,sp=1)=>at(x,a,b,1,()=>{x.scale(Math.max(.12,Math.abs(sp)),1);dot(x,.7,.9,r,'#7d9a12');dot(x,0,0,r,LIME);x.strokeStyle='#5d7a00';x.lineWidth=r*.12;x.beginPath();x.arc(0,0,r*.72,0,T);x.stroke()});
const gm=(seed,f)=>mark(seed,f).map(m=>({...m,p:new Path2D(m.d)})),art=(x,G,a,b,z,A,B=A)=>at(x,a,b,z/100,()=>{x.translate(-50,-50);for(const m of G){x.save();if(m.t){x.translate(50,50);x.rotate(m.t*Math.PI/180);x.translate(-50,-50)}const c=m.c?B:A;if(m.s){x.strokeStyle=c;x.lineWidth=m.s;x.stroke(m.p)}else{x.fillStyle=c;x.fill(m.p,'evenodd')}x.restore()}});

Object.assign(FILMS,{
/* a proud price, the small bites, the honest count, the coins that stay */
cost(){
  const G=gm('wa-3','kids'),C=[VIO,'#8f7bff','#1c8fd6',ROSE,SUN,RED],w=[.34,.1,.15,.17,.07,.09],r=rng('c'),dust=Array.from({length:26},()=>[r(),r(),r()]);
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==1?'#ff4f2e':s>1?'#8aa81a':VIO,.5);const bw=Math.min(W*.82,132),l=W/2-bw/2,y=H*.6,h=Math.min(H*.24,26);
    for(const d of dust){x.globalAlpha=.2;dot(x,d[0]*W,(d[1]*H-t*3*d[2]+H*9)%H,.5+d[2],CREAM)}x.globalAlpha=1;
    if(s==0){const e=back(seg(p,.02,.3)),z=Math.min(W*.3,H*.46);at(x,W*.34,H*.47+Math.sin(t*1.6)*2,e,()=>{box(x,-z/2+1.4,-z/2+2,z,z,8,'#0008');box(x,-z/2,-z/2,z,z,8,CREAM);art(x,G,0,0,z*.72,VIO,ROSE)},-.06);
      const f=back(seg(p,.25,.5));at(x,W*.34+z*.5,H*.3,f,()=>{x.fillStyle=LIME;x.beginPath();x.moveTo(-3,0);x.lineTo(7,-10);x.lineTo(W*.36,-10);x.lineTo(W*.36,10);x.lineTo(7,10);x.fill();dot(x,7,0,2,INK);bar(x,15,0,W*.15,INK,4)},.1+Math.sin(t*2)*.05);
      for(let i=0;i<7;i++){const q=(p*1.5-.55-i*.05);if(q>0)coin(x,W*(.56+i*.055),H*.84-Math.abs(Math.sin(q*9))*H*.3*Math.exp(-q*4),4.6,Math.cos(q*12))}return}
    if(s==1){let a=l;const gone=C.map((c,i)=>out(seg(p,.1+i*.12,.24+i*.12)));box(x,l,y-h/2,bw,h,6,'#26262e');
      let left=0;C.forEach((c,i)=>{const ww=bw*w[i],e=gone[i];if(e>0){at(x,a+ww/2,y+(e<1?0:0)+e*H*.2+Math.sin(t*2+i)*1.2,1,()=>box(x,-ww/2+.7,-h*.36,ww-1.4,h*.72,3,c),(i%2?1:-1)*.1*e);left+=ww*e}a+=ww});
      box(x,l+left,y-h/2,bw-left,h,6,LIME);const mouth=Math.abs(Math.sin(t*9))*.55;at(x,l+left,y,1,()=>{x.fillStyle=INK;x.beginPath();x.moveTo(0,0);x.arc(0,0,h*.5,mouth+.1,-mouth-.1,true);x.fill()});
      at(x,W/2,H*.24,1,()=>{const k=1-left/bw;box(x,-26,-8,52,16,8,DARK);box(x,-24,-6,48*k,12,6,k<.3?RED:LIME)});return}
    const P=s==2?io(seg(p,.1,.85)):1,prof=mix(-.16,.2,P),sum=w.reduce((a,b)=>a+b);
    if(s==2){let a=l;const k=bw/(sum+Math.max(.02,prof)+Math.max(0,-prof));C.forEach((c,i)=>{const e=out(seg(p,i*.03,.12+i*.03));box(x,a,y-h/2*e,w[i]*k-.8,h*e,3,c);a+=w[i]*k});if(prof>0){box(x,a,y-h*.68,prof*k,h*1.36,4,LIME);if(prof>.1)tick(x,a+prof*k/2,y,7,seg(p,.72,.9),INK)}else{x.strokeStyle=RED;x.lineWidth=1.3;x.setLineDash([2.5,2.5]);rr(x,l,y-h*.68,bw*(1+prof*.9),h*1.36,5);x.stroke();x.setLineDash([])}
      const ky=H*.28;bar(x,l,ky,bw,DARK,4);bar(x,l,ky,bw*mix(.3,.78,P),prof>0?LIME:RED,4);const kx=l+bw*mix(.3,.78,P);dot(x,kx,ky,6,'#fff');cursor(x,kx,ky+1);return}
    for(let c=0;c<5;c++){const n=2+c*2,X=W/2+(c-2)*Math.min(W*.17,25);for(let i=0;i<n;i++){const e=seg(p,.04+c*.07+i*.03,.2+c*.07+i*.03);if(!e)continue;const Y=H*.86-i*H*.063;at(x,X,mix(-10,Y,out(e)),1,()=>{x.fillStyle='#7d9a12';x.beginPath();x.ellipse(0,2.2,10,3.4,0,0,T);x.fill();x.fillStyle=i==n-1?'#e7ff8a':LIME;x.beginPath();x.ellipse(0,0,10,3.4,0,0,T);x.fill();x.strokeStyle='#5d7a00';x.lineWidth=.6;x.beginPath();x.ellipse(0,0,7,2.2,0,0,T);x.stroke()})}}
    const f=out(seg(p,.55,.85));if(f){x.strokeStyle='#fff';x.lineWidth=2;x.lineCap=x.lineJoin='round';const A=[0,1,2,3,4].map(c=>[W/2+(c-2)*Math.min(W*.17,25),H*.8-(2+c*2)*H*.063-5]);x.beginPath();x.moveTo(...A[0]);let d=f*4;for(let i=1;i<5&&d>0;i++,d--){const u=Math.min(1,d);x.lineTo(mix(A[i-1][0],A[i][0],u),mix(A[i-1][1],A[i][1],u))}x.stroke()}
  }},
/* many clicks, a leaking pipe, the doctor listens, the leak is closed */
ads(){
  const r=rng('a'),N=Array.from({length:70},()=>({t:r(),y:r()*2-1,z:r(),v:.7+r()*.6})),K=Array.from({length:12},()=>[r(),r(),r()]),G=gm('wa-2','food');
  const bag=(x,a,b,z,n,ok)=>at(x,a,b,z/20,()=>{box(x,-9,-6,18,17,3,ok?LIME:CREAM);x.strokeStyle=ok?LIME:CREAM;x.lineWidth=2;x.beginPath();x.arc(0,-6,5,Math.PI,0);x.stroke();word(x,n,0,3,INK,9)});
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==3?'#8aa81a':s?'#ff4f2e':VIO,.5);
    if(s==0){const z=Math.min(W*.42,H*.62),cx=W*.36,cy=H*.5,hit=K.reduce((m,k)=>Math.max(m,1-Math.abs(((t*.8*(.6+k[2]*.6)+k[0])%1)-.72)*14),0);at(x,cx,cy,1+cl(hit)*.03,()=>{box(x,-z/2,-z/2,z,z,7,CREAM);box(x,-z/2+4,-z/2+4,z-8,z*.58,5,ROSE);art(x,G,0,-z*.13,z*.44,INK,'#fff');bar(x,-z/2+5,z*.25,z*.5,INK,2.6);box(x,z*.1,z*.33,z*.33,z*.12,3,VIO)});
      for(const k of K){const u=(t*.8*(.6+k[2]*.6)+k[0])%1,e=io(seg(u,0,.7)),X=mix(k[0]*W*1.3-W*.15,cx+(k[1]-.5)*z*.7,e),Y=mix(H*1.15,cy+(k[2]-.5)*z*.6,e);x.globalAlpha=1-seg(u,.86,1);if(u>.7){x.strokeStyle=LIME;x.lineWidth=1;x.beginPath();x.arc(X,Y,(u-.7)*34,0,T);x.stroke()}cursor(x,X,Y,.9);x.globalAlpha=1}
      bag(x,W*.83,H*.5+Math.sin(t*2),Math.min(W*.17,26),'0');return}
    const y=H*.44,X=u=>mix(W*.06,W*.8,u),h0=H*.25,hh=u=>h0*(1-.62*(u*u*(3-2*u))),L=[.3,.62],closed=s==3?io(seg(p,.02,.25)):0,bad=.62;
    x.beginPath();for(let i=0;i<=30;i++)x.lineTo(X(i/30),y-hh(i/30));for(let i=30;i>=0;i--)x.lineTo(X(i/30),y+hh(i/30));x.fillStyle='#2b2170';x.fill();x.strokeStyle='#8f7bff';x.lineWidth=1.2;x.stroke();
    for(const q of N){const u=(q.t+t*.16*q.v)%1;let lost=0;if(s<3||closed<1)for(const k of L)if(!lost&&u>k&&q.z>(k===bad?.3:.78)&&(s<3||k!==bad||closed<.5))lost=u-k;let Y=y+q.y*hh(u)*.78;if(lost){Y=y+hh(u)+lost*lost*H*5-2;if(Y>H+4||lost>.34)continue;x.globalAlpha=cl(1-lost*2.6)}dot(x,X(u),Y,1.7,lost?ROSE:LIME);x.globalAlpha=1}
    for(const k of L){const big=k===bad,c=s==3?1-closed:1;if(c>.05){x.fillStyle=INK;x.beginPath();x.ellipse(X(k),y+hh(k),(big?6:3)*c,2.2,0,0,T);x.fill()}}
    bag(x,W*.9,y,Math.min(W*.15,22),s==3?String(Math.min(99,3+Math.floor(seg(p,.25,.95)*39))):'3',s==3);
    if(s==2){const u=p<.35?mix(0,.3,io(p/.35)):mix(.3,bad,io(seg(p,.38,.62))),a=X(u),b=y+hh(u)*.2,R=Math.min(W*.12,17)*(1+(p>.62?Math.sin(t*7)*.04:0));x.save();x.beginPath();x.arc(a,b,R,0,T);x.clip();x.fillStyle=p>.62?'#ff4f2e66':'#ffffff2e';x.fillRect(a-R,b-R,2*R,2*R);x.restore();x.strokeStyle=p>.62?RED:'#fff';x.lineWidth=2.6;x.beginPath();x.arc(a,b,R,0,T);x.stroke();x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(a+R*.74,b+R*.74);x.lineTo(a+R*1.35,b+R*1.35);x.stroke();
      if(p>.66){const e=back(seg(p,.66,.82));at(x,a,y-h0-2,e,()=>{dot(x,0,0,7,RED);word(x,'!',0,.6,'#fff',10)})}
      x.strokeStyle=LIME;x.lineWidth=1.3;x.beginPath();for(let i=0;i<=60;i++){const q=i/60,m=(q*3+t*.9)%1,v=m>.42&&m<.58?Math.sin((m-.42)/.16*T)*7:0;x.lineTo(W*.06+q*W*.88,H*.9-v)}x.stroke()}
    if(s==3&&closed){const k=X(bad),b=y+hh(bad);at(x,k,mix(H*1.1,b,back(closed)),1,()=>{box(x,-9,-3.4,18,6.8,3,LIME);for(const i of[-5,5])dot(x,i,0,1,INK);tick(x,0,0,5,seg(p,.25,.4),INK)},-.14)}
  }},
/* a site in a browser, three files fold into an icon, it opens alone, it opens with no signal */
app(){
  const G=gm('app-4','kids');
  const phone=(x,cx,cy,h,f)=>{const w=h*.5;box(x,cx-w/2-1.6,cy-h/2-1.6,w+3.2,h+3.2,8,'#3a3a46');x.save();rr(x,cx-w/2,cy-h/2,w,h,7);x.clip();f(cx-w/2,cy-h/2,w,h);x.restore()},
    page=(x,a,b,w,h)=>{x.fillStyle=CREAM;x.fillRect(a,b,w,h);x.fillStyle=VIO;x.fillRect(a,b,w,h*.3);art(x,G,a+w/2,b+h*.15,h*.2,'#fff',LIME);for(let i=0;i<4;i++)box(x,a+w*.07+(i%2)*w*.45,b+h*.36+(i>>1)*h*.3,w*.41,h*.26,3,['#d9d3c4',SUN,ROSE,'#d9d3c4'][i])},
    home=(x,a,b,w,h,k)=>{const g=x.createLinearGradient(a,b,a+w,b+h);g.addColorStop(0,'#2a1e73');g.addColorStop(1,'#d0507a');x.fillStyle=g;x.fillRect(a,b,w,h);for(let i=0;i<7;i++)box(x,a+w*(.08+.22*(i%4)),b+h*(.66+.14*(i>>2)),w*.17,w*.17,2,'#ffffff44');if(k>0)at(x,a+w*.825,b+h*.8+w*.085,k,()=>{box(x,-w*.085,-w*.085,w*.17,w*.17,2,VIO);art(x,G,0,0,w*.12,'#fff',LIME)})};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.42,s==3?'#8aa81a':VIO,.5);const h=Math.min(H*.9,W*1.1),cx=W/2,cy=H/2;
    if(s==0){const w=Math.min(W*.84,128),hh=w*.56,e=back(seg(p,0,.25)),b=cy-hh/2;at(x,cx,cy,e,()=>{x.translate(-cx,-cy);box(x,cx-w/2,b,w,hh,5,CREAM);x.save();rr(x,cx-w/2,b,w,hh,5);x.clip();page(x,cx-w/2,b+10,w,hh);x.fillStyle=DARK;x.fillRect(cx-w/2,b,w,10);x.restore();[ROSE,SUN,LIME].forEach((c,i)=>dot(x,cx-w/2+5+i*4,b+5,1.3,c));box(x,cx-w*.3,b+2,w*.6,6,3,'#fff');x.font='600 4px monospace';x.textAlign='left';x.textBaseline='middle';x.fillStyle=INK;const u='https://example.com';x.fillText(u.slice(0,Math.floor(seg(p,.25,.7)*u.length)),cx-w*.27,b+5.2)});cursor(x,mix(W*.9,cx,io(seg(p,.1,.4))),mix(H*.95,b+6,io(seg(p,.1,.4))));return}
    if(s==1){phone(x,cx,cy,h,(a,b,w,hh)=>home(x,a,b,w,hh,back(seg(p,.62,.8))));const tx=cx-h*.25+h*.5*.825,ty=cy-h/2+h*.8+h*.0425;[['{ }',-1,LIME],['sw.js',1,SUN],['512',-1,ROSE]].forEach(([n,d,c],i)=>{const e=back(seg(p,.02+i*.1,.2+i*.1)),g=io(seg(p,.38+i*.06,.64+i*.06));if(e<=0||g>=1)return;at(x,mix(W/2+d*W*(W<H?.3:.36),tx,g),mix(H*(.24+i*.26),ty,g)-Math.sin(g*Math.PI)*12,e*(1-g*.85),()=>{x.fillStyle=c;x.beginPath();x.moveTo(-10,-13);x.lineTo(5,-13);x.lineTo(10,-8);x.lineTo(10,13);x.lineTo(-10,13);x.fill();word(x,n,0,1,INK,6)},d*g*2)});return}
    const op=s==2?out(seg(p,.22,.5)):1,web=s==2?io(seg(p,.58,.75)):1;
    phone(x,cx,cy,h,(a,b,w,hh)=>{home(x,a,b,w,hh,1);const ix=a+w*.825,iy=b+hh*.8+w*.085;if(op>0){x.save();x.beginPath();x.arc(ix,iy,op*hh*1.2,0,T);x.clip();x.fillStyle=VIO;x.fillRect(a,b,w,hh);art(x,G,cx,cy,hh*.24*back(seg(op,.2,.9)),'#fff',LIME);x.restore()}if(web>0){x.save();x.globalAlpha=web;page(x,a,b+(1-web)*hh*.15,w,hh);x.restore()}
      if(s==3&&p>.14){const e=seg(p,.14,.22);x.globalAlpha=e*(1-seg(p,.5,.62));x.fillStyle='#0d0d0dd0';x.fillRect(a,b,w,hh);x.globalAlpha=1}});
    if(s==2&&p<.3)cursor(x,cx+h*.25*.66,cy+h*.36-seg(p,.15,.2)*1.5);
    if(s==3){const X=cx+(W<H?0:W*.3),Y=W<H?H*.1:H*.3,off=p>.14&&p<.56;for(let i=0;i<3;i++){x.strokeStyle=off?'#77747f':LIME;x.lineWidth=2.4;x.lineCap='round';x.globalAlpha=off?1:.5+.5*Math.sin(t*4-i);x.beginPath();x.arc(X,Y+8,4+i*5,-Math.PI*.75,-Math.PI*.25);x.stroke()}x.globalAlpha=1;dot(x,X,Y+8,1.8,off?'#77747f':LIME);if(off){x.strokeStyle=RED;x.lineWidth=2.4;x.beginPath();x.moveTo(X-11,Y-8);x.lineTo(X+11,Y+12);x.stroke()}
      if(p>.3){const e=back(seg(p,.3,.45));at(x,cx,cy,e,()=>{dot(x,0,0,h*.13,LIME);tick(x,0,0,h*.13,seg(p,.4,.58),INK)})}}
  }},
/* a wall of keyframes, one line of code, everything moves, one number changes it all */
ae(){
  const r=rng('k'),D=Array.from({length:64},()=>[r(),r()*7|0,r()]),nz=(t,s)=>Math.sin(t*2.1+s)*.6+Math.sin(t*3.7+s*2)*.4;
  const dia=(x,a,b,z,c)=>at(x,a,b,1,()=>{x.fillStyle=c;x.fillRect(-z/2,-z/2,z,z)},Math.PI/4),line='wiggle(2, 30)';
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==0?'#ff4f2e':s==3?'#8aa81a':VIO,.45);const w=Math.min(W*.88,140),l=W/2-w/2;
    if(s==0||s==1){const fall=s==1?seg(p,0,.35):0,h=H*.8,b=H*.1;x.globalAlpha=1-fall*.75;for(let i=0;i<7;i++){const y=b+h*(i+.5)/7;box(x,l,y-h*.055,w,h*.11,2,i%2?'#1c1c23':DARK);bar(x,l+3,y,w*.1,'#77747f',1.6)}x.globalAlpha=1;
      D.forEach(([a,k,z],i)=>{const e=s?1:seg(p,i*.011,i*.011+.06);if(!e)return;const y=b+h*(k+.5)/7+fall*fall*H*(1+z*2);if(y<H+5)dia(x,l+w*(.17+.8*a),y,3.1*back(e),[LIME,ROSE,SUN,'#8f7bff'][k%4])});
      if(!s){const i=Math.min(63,p/.011|0),[a,k]=D[i];cursor(x,l+w*(.17+.8*a),b+h*(k+.5)/7);x.fillStyle=RED;x.fillRect(l+w*(.17+.8*((t*.2)%1)),b-3,.9,h+6)}
      else{const e=back(seg(p,.25,.45)),n=Math.floor(seg(p,.42,.85)*line.length);if(e>0)at(x,W/2,H/2,e,()=>{const z=Math.min(w*.092,12);box(x,-w*.46,-z*1.5,w*.92,z*3,6,INK);x.strokeStyle=LIME;x.lineWidth=1;rr(x,-w*.46,-z*1.5,w*.92,z*3,6);x.stroke();x.font=`700 ${z}px Consolas,monospace`;x.textAlign='left';x.textBaseline='middle';x.fillStyle=LIME;const q=line.slice(0,n);x.fillText(q,-w*.4,0);if(t%.7<.42)x.fillRect(-w*.4+x.measureText(q).width+1,-z*.6,1.2,z*1.2)})}return}
    if(s==2){const g=W<H?[2,3]:[3,2],cw=W/g[0],ch=H/g[1],z=Math.min(cw,ch)*.26;for(let i=0;i<6;i++){const e=back(seg(p,i*.05,.2+i*.05)),a=cw*(i%g[0]+.5),b=ch*((i/g[0]|0)+.5);at(x,a,b,Math.max(0,e),()=>{box(x,-cw*.44,-ch*.42,cw*.88,ch*.84,5,'#1b1b22');if(i==0)box(x,nz(t*2,1)*z*.7-z/2,nz(t*2,4)*z*.5-z/2,z,z,3,LIME);
      if(i==1){const q=t%2,hh=Math.exp(-1.3*q)*Math.abs(Math.cos(q*4))*ch*.5;dot(x,0,ch*.28-hh,z*.42,ROSE)}if(i==2){x.rotate(t*1.6);for(let k=0;k<6;k++){x.rotate(T/6);x.fillStyle=k%2?VIO:LIME;x.beginPath();x.ellipse(0,-z*.55,z*.17,z*.42,0,0,T);x.fill()}}
      if(i==3)word(x,String(Math.round(1500*cl(t%2.4/1.8))),0,1,SUN,z*.8);if(i==4)for(let k=0;k<4;k++){const q=(Math.sin(t*3-k*.55)+1)/2;box(x,(k-1.5)*z*.58-z*.2,z*.3-q*z*.9,z*.4,z*.4,2,k%2?'#8f7bff':LIME)}
      if(i==5){dot(x,0,0,z*.2,VIO);for(let k=8;k>=0;k--){x.globalAlpha=k?.12:1;dot(x,Math.cos(t*2.6-k*.09)*z*.8,Math.sin(t*2.6-k*.09)*z*.8,z*.17,ROSE)}x.globalAlpha=1}})}return}
    const u=io(seg(p,.15,.45))*(1-.55*io(seg(p,.65,.88))),A=mix(.12,1,u),ky=H*.84,kx=l+w*mix(.12,.9,u),z=Math.min(W*.2,H*.28);for(let i=10;i>=0;i--){const q=t*2.2-i*.07;x.globalAlpha=i?.07:1;at(x,W/2+nz(q,1)*W*.27*A,H*.38+nz(q,4)*H*.2*A,1,()=>{box(x,-z/2,-z/2,z,z,z*.24,LIME)},nz(q,7)*.5*A)}x.globalAlpha=1;
    bar(x,l,ky,w,DARK,4);bar(x,l,ky,kx-l,LIME,4);dot(x,kx,ky,5.6,'#fff');word(x,String(Math.round(mix(5,80,u))),kx,ky-12,CREAM,9);cursor(x,kx,ky+1)
  }},
/* a visitor lands on a foreign page, the page is born again in every language, the versions shake hands, everyone is home */
lang(){
  const L=[['Hello',LIME],['مرحباً',ROSE],['Hola','#8f7bff'],['你好',SUN],['Bonjour','#7fd0ff'],['Привет','#ffb3cb']],F='Alexandria,Archivo,system-ui,sans-serif';
  const card=(x,a,b,w,k,i,o=1)=>{const[g,c]=L[i],h=w*.72,R=i==1;at(x,a,b,k,()=>{x.globalAlpha=o;box(x,-w/2+1,-h/2+1.6,w,h,w*.1,'#0008');box(x,-w/2,-h/2,w,h,w*.1,CREAM);box(x,-w/2,-h/2,w,h*.2,w*.08,c);word(x,g,0,h*.03,INK,w*.19,`800 ${w*.19}px ${F}`);const q=(y,l,cc)=>bar(x,R?w*.4-l:-w*.4,y,l,cc,w*.05);q(h*.27,w*.5,'#8d8778');q(h*.38,w*.32,'#c9c3b4');x.globalAlpha=1})};
  const face=(x,a,b,z,c,sad,t)=>{dot(x,a,b,z,c);x.strokeStyle=x.fillStyle=INK;for(const e of[-.35,.35]){x.beginPath();x.ellipse(a+e*z,b-z*.15,z*.1,z*.15*(t%2.3<.1?.2:1),0,0,T);x.fill()}x.lineWidth=z*.13;x.lineCap='round';x.beginPath();sad?x.arc(a,b+z*.68,z*.34,Math.PI*1.2,Math.PI*1.8):x.arc(a,b+z*.12,z*.42,.15*Math.PI,.85*Math.PI);x.stroke()};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==0?'#ff4f2e':s==3?'#8aa81a':VIO,.5);const M=Math.min(W,H),tall=W<H,cx=W/2,cy=H/2,cw=Math.min(W*.25,H*.34),P=L.map((_,i)=>tall?[W*(i%2?.74:.26),H*(.19+.31*(i>>1))]:[W*(.19+.31*(i%3)),H*(i<3?.28:.73)]);
    if(s==0){const w=Math.min(W*.46,H*.7),e=back(seg(p,0,.2)),px=tall?cx:W*.66,py=tall?H*.66:cy;card(x,px,py,w,e,3);const q=io(seg(p,.15,.5)),fx=mix(-12,tall?W*.3:W*.24,q),fy=tall?H*.24:cy;face(x,fx,fy+Math.sin(t*3)*1.2,M*.11,ROSE,p>.5,t);if(p>.5){const g=back(seg(p,.5,.66));at(x,fx+M*.19,fy-M*.17,g,()=>{box(x,-9,-8,18,16,7,'#fff');word(x,rtl?'؟':'?',0,.8,RED,11)},Math.sin(t*3)*.1)}return}
    if(s==1){L.forEach((_,i)=>{const e=out(seg(p,.08+i*.09,.5+i*.09)),a=P[i];card(x,mix(cx,a[0],e),mix(cy,a[1],e),cw,mix(.5,1,e),i,cl(e*4+(i==5?1:0)))});return}
    if(s==2){for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const n=(i*5+j)%15/15,e=io(seg(p,.03+n*.45,.25+n*.45));if(!e)continue;x.strokeStyle=LIME;x.globalAlpha=.55;x.lineWidth=.8;x.beginPath();x.moveTo(...P[i]);x.lineTo(mix(P[i][0],P[j][0],e),mix(P[i][1],P[j][1],e));x.stroke();x.globalAlpha=1;if(e==1){const u=(t*.6+n*3)%1;dot(x,mix(P[i][0],P[j][0],u),mix(P[i][1],P[j][1],u),1.2,'#fff')}}L.forEach((_,i)=>card(x,...P[i],cw*(1+.04*Math.sin(t*3+i)),1,i));return}
    L.forEach((l,i)=>{card(x,...P[i],cw,1,i);const e=io(seg(p,.04+i*.06,.42+i*.06)),a=P[i][0]+cw*.44,b=P[i][1]+cw*.3,k=(i*3+2)%6;face(x,mix(i%2?W+10:-10,a,e),mix(P[k][1],b,e)-Math.abs(Math.sin(e*12))*5*(1-e),cw*.17,l[1],false,t+i);const g=back(seg(p,.5+i*.06,.62+i*.06));if(g>0)at(x,P[i][0]-cw*.44,P[i][1]-cw*.3,g,()=>{dot(x,0,0,cw*.13,LIME);tick(x,0,0,cw*.14,1,INK)})})
  }}
});
