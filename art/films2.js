/* the second five explainers, same stage as films.js. Few font sizes per frame: Google's renderer dies otherwise */
import {rtl,mark,rng} from './kit.js?2';
import {FILMS,INK,LIME,CREAM,VIO,T,cl,io,out,back,seg,mix,FH,rr,glow,thick,tick,mixc} from './films.js?2';
const ROSE='#ff8f6b',DARK='#22222a';
const box=(x,a,b,w,h,r,c)=>{rr(x,a,b,w,h,r);x.fillStyle=c;x.fill()};
const bar=(x,a,b,w,c,h=2)=>w<h||box(x,a,b-h/2,w,h,h/2,c);
const at=(x,a,b,k,f,r=0)=>{x.save();x.translate(a,b);x.rotate(r);x.scale(k,k);f();x.restore()};
const cursor=(x,a,b)=>at(x,a,b,1,()=>{x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=.6;x.beginPath();[[0,0],[0,9],[2.3,7],[4,10.5],[5.6,9.700],[4,6.300],[7,6]].forEach(p=>x.lineTo(...p));x.closePath();x.fill();x.stroke()});
const cross=(x,a,b,s,c)=>{x.strokeStyle=c;x.lineWidth=s*.24;x.lineCap='round';x.beginPath();x.moveTo(a-s*.4,b-s*.4);x.lineTo(a+s*.4,b+s*.4);x.moveTo(a+s*.4,b-s*.4);x.lineTo(a-s*.4,b+s*.4);x.stroke()};

Object.assign(FILMS,{
/* the marks land on a word, hide it from search, fly away */
tash(){
  const r=rng('t'),W0='كتاب',M=[['i',.84,.2],['a',.62,-.82],['u',.16,-.62],['u',.02,-.72]],leaf=Array.from({length:26},()=>({k:'aiuno'[r()*5|0],x:r(),y:r(),v:.4+r(),s:.5+r()*.7}));
  const sign=(x,k,s,c)=>{x.strokeStyle=c;x.lineWidth=s*.2;x.lineCap=x.lineJoin='round';x.beginPath();if(k==='a'||k==='i'){x.moveTo(-s*.55,s*.2);x.lineTo(s*.55,-s*.2)}else if(k==='n'){x.moveTo(-s*.5,s*.36);x.lineTo(s*.5,0);x.moveTo(-s*.5,-.02*s);x.lineTo(s*.5,-s*.38)}else if(k==='o')x.arc(0,0,s*.36,0,T);else{x.arc(s*.12,-s*.2,s*.24,.4,T+.1);x.quadraticCurveTo(s*.3,s*.35,-s*.5,s*.45)}x.stroke()};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.42,s==1?'#ff4f2e':s==3?'#8aa81a':VIO,.5);
    for(const l of leaf){const f=s==2?1.6:.35;at(x,(l.x*W+Math.sin(t*l.v+l.x*9)*5),((l.y*H+t*l.v*7*f)%(H*1.2))-H*.1,1,()=>{x.globalAlpha=.16;sign(x,l.k,5*l.s,CREAM);x.globalAlpha=1},Math.sin(t*l.v)*.6)}
    const S=Math.min(W*.3,H*.42),up=s==1||s==3?io(seg(p,0,.25)):0,cy=mix(H*.62,H*.44,up),k=mix(1,.72,up);x.font=`800 ${S}px Alexandria`;x.textAlign='center';x.textBaseline='alphabetic';const w=x.measureText(W0).width;
    at(x,W/2,cy,k,()=>{thick(x,W0,0,0,s==1?ROSE:s>1&&(s==3||p>.5)?LIME:CREAM,s>1&&(s==3||p>.5)?'#5d7a00':'#1b1b22',9);
      if(s<3)M.forEach(([m,a,b],i)=>{let X=(a-.5)*w,Y=b*S,al=1,ro=0;if(s==0){const e=seg(p,.1+i*.13,.32+i*.13);if(!e)return;Y-=(1-back(e))*H*.6;ro=(1-out(e))*3}
        if(s==2){const e=seg(p,.08+i*.09,.55+i*.09);X+=Math.sin(e*7+i)*S*.3*e;Y+=e*e*H*.9-Math.sin(e*3)*S*.2;ro=e*(i%2?5:-5);al=1-seg(e,.6,1)}
        x.globalAlpha=al;at(x,X,Y,1,()=>sign(x,m,S*.2,s==1?'#fff':LIME),ro);x.globalAlpha=1})});
    if(up){const bw=Math.min(W*.74,110),y=H*.78,ok=s==3,q=seg(p,.35,.6);x.globalAlpha=up;box(x,W/2-bw/2,y-8,bw,16,8,'#fff');x.strokeStyle=INK;x.lineWidth=1.3;x.beginPath();x.arc(W/2-bw/2+9,y-.6,2.8,0,T);x.moveTo(W/2-bw/2+11,y+1.5);x.lineTo(W/2-bw/2+13.4,y+4);x.stroke();
      x.font='700 8px Almarai';x.textAlign='right';x.fillStyle=INK;x.fillText(W0,W/2+bw/2-8,y+2.8);const f=back(q);if(q)at(x,W/2-bw/2+26,y,f,()=>ok?tick(x,0,0,8,seg(p,.5,.7),'#12803f'):cross(x,0,0,6,'#e0341c'));
      if(ok&&p>.5){const e=seg(p,.5,.9);x.strokeStyle=LIME;x.globalAlpha=1-e;x.lineWidth=.8;rr(x,W/2-w*.42-e*12,cy-S*.72-e*12,w*.84+e*24,S*.98+e*24,8);x.stroke()}x.globalAlpha=1}
  }},
/* one question, a robot at the door, facts, then the answer names you */
gpt(){
  const r=rng('w'),N=Array.from({length:22},(_,i)=>({x:.06+r()*.88,y:.08+r()*.84,d:r()*9})),L=N.flatMap((a,i)=>N.map((b,j)=>[i,j,Math.hypot(a.x-b.x,(a.y-b.y)*.6)]).filter(q=>q[1]>i&&q[2]<.2));
  const bot=(x,a,b,z,t,c=LIME)=>at(x,a,b+Math.sin(t*4)*z*.05,z/20,()=>{x.strokeStyle=c;x.lineWidth=1.2;x.beginPath();x.moveTo(0,-9);x.lineTo(0,-14);x.stroke();x.fillStyle=c;x.beginPath();x.arc(0,-15,1.8,0,T);x.fill();box(x,-11,-9,22,17,6,c);box(x,-8,-5.500,16,9,4,INK);const bl=t%2.6<.12?.2:1;x.fillStyle='#fff';for(const e of[-3.6,3.6]){x.beginPath();x.ellipse(e+Math.sin(t*1.3)*.8,-1,1.6,1.8*bl,0,0,T);x.fill()}});
  const wind=(x,a,b,w,h)=>{box(x,a+1.5,b+2.5,w,h,5,'#0008');box(x,a,b,w,h,5,CREAM);box(x,a,b,w,7,3,'#d9d3c4');[ROSE,'#ffd27a','#8aa81a'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(a+5+i*4,b+3.500,1.200,0,T);x.fill()})};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==3?'#8aa81a':VIO,.5);x.strokeStyle='#ffffff';x.lineWidth=.25;x.globalAlpha=.16;x.beginPath();const P=N.map(n=>[n.x*W+Math.sin(t*.5+n.d)*2,n.y*H+Math.cos(t*.4+n.d)*2]);for(const[i,j]of L){x.moveTo(...P[i]);x.lineTo(...P[j])}x.stroke();x.fillStyle=CREAM;for(const q of P){x.beginPath();x.arc(q[0],q[1],.9,0,T);x.fill()}x.globalAlpha=1;
    const cw=Math.min(W*.78,118),cx=W/2,l=cx-cw/2;
    if(s==0||s==3){const e=s?1:back(seg(p,.02,.25)),y=H*(s?.2:.36),q=s?1:seg(p,.2,.6);at(x,l+cw,y,e,()=>{box(x,-cw*.62,-9,cw*.62,18,8,VIO);[.42,.24].forEach((w,i)=>bar(x,-cw*.55,-2.800+i*5.600,cw*w*cl(q*2-i),'#fff',2.400))});
      if(s==0&&p>.6){at(x,l+9,H*.64,back(seg(p,.6,.72)),()=>{box(x,-9,-7,34,14,7,DARK);for(let i=0;i<3;i++){x.fillStyle=CREAM;x.globalAlpha=.3+.7*Math.abs(Math.sin(t*4-i*.6));x.beginPath();x.arc(1.500+i*6.500,0,1.800,0,T);x.fill()}x.globalAlpha=1})}
      if(s==3){const f=back(seg(p,.08,.3)),h=H*.5;at(x,l,H*.36,Math.max(0,f),()=>{box(x,0,0,cw*.9,h,8,DARK);const g=seg(p,.25,.7);[.72,.6].forEach((w,i)=>bar(x,7,9+i*6.500,cw*w*cl(g*3-i),'#ffffff88',2.400));const z=back(seg(p,.45,.65));if(z>0)at(x,7,h-14,z,()=>{box(x,0,-9,cw*.62,18,6,LIME);x.fillStyle=INK;x.beginPath();x.arc(10,0,5.500,0,T);x.fill();x.fillStyle=LIME;x.beginPath();x.arc(10,-1.400,1.900,0,T);x.fill();x.beginPath();x.arc(10,4,3.200,Math.PI,0);x.fill();bar(x,20,-2.600,cw*.3,INK,3);bar(x,20,3,cw*.2,'#0d0d0d88',2);});
          tick(x,cw*.78,h-14,8,seg(p,.65,.8),LIME)})}return}
    const w=Math.min(W*.42,62),h=w*.86,a=W*.66-w/2,b=H*.5-h/2,op=s==1?0:io(seg(p,.05,.3));wind(x,a,b,w,h);
    // the door in the page
    const dw=w*.36,dh=h*.56,dx=a+w/2,dy=b+h-3;box(x,dx-dw/2-1.500,dy-dh-1.500,dw+3,dh+1.500,2,INK);if(op){x.fillStyle=LIME;x.fillRect(dx-dw/2,dy-dh,dw,dh)}x.fillStyle=mixc('#4d2cf0','#2f17b0',op);x.beginPath();x.moveTo(dx+dw/2,dy-dh);x.lineTo(dx+dw/2-dw*(1-op*.82),dy-dh+op*3);x.lineTo(dx+dw/2-dw*(1-op*.82),dy+op*3);x.lineTo(dx+dw/2,dy);x.fill();
    x.font='800 4.500px Archivo';x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.fillText('robots.txt',dx,b+h*.24);
    const bz=Math.min(W*.13,20),hit=s==1?seg(p,.1,.45):1,bx=s==1?mix(-bz,dx-dw/2-bz*.62,io(hit))-(p>.45?Math.abs(Math.sin(p*22))*5*(1-seg(p,.45,.95)):0):mix(dx-dw/2-bz*.62,dx-dw*.1,io(seg(p,.3,.5)));
    if(s==1||p<.55)bot(x,bx,dy-bz*.42,bz,t,s==1&&p>.45?ROSE:LIME);
    if(s==1&&p>.45){const f=back(seg(p,.45,.6));at(x,dx,dy-dh*.5,f,()=>{x.fillStyle='#e0341c';x.beginPath();x.arc(0,0,6.500,0,T);x.fill();bar(x,-3.800,0,7.600,'#fff',2)})}
    if(s==2)[0,1,2,3].forEach(i=>{const e=out(seg(p,.4+i*.1,.62+i*.1));if(!e)return;const X=mix(dx,W*.06,e),Y=mix(dy-dh/2,H*.17+i*H*.19,e)-Math.sin(e*Math.PI)*8,k=mix(.2,1,e);at(x,X,Y,k,()=>{box(x,0,0,W*.3,12,4,i%2?CREAM:LIME);x.fillStyle=INK;x.beginPath();x.arc(6,6,2.600,0,T);x.fill();bar(x,12,6,W*(.1+.03*((i*7)%4)),INK,2.200)})});
  }},
/* a pen of light walks the outline, colour floods in, the finished logo plays everywhere */
draw(){
  const M=mark('draw-8','beauty').slice(0,14),A=M.map(m=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',m.d);return{...m,e,p:new Path2D(m.d),L:e.getTotalLength()}}),r=rng('d'),sp=Array.from({length:22},()=>[r()*T,.4+r(),r()]);
  const put=(x,cx,cy,S,q,fill,A1=LIME,B1='#8f7bff',tip=true)=>{x.save();x.translate(cx,cy);x.scale(S/100,S/100);x.translate(-50,-50);A.forEach((m,i)=>{const e=io(cl(q*(1+A.length*.07)-i*.07));x.save();if(m.t){x.translate(50,50);x.rotate(m.t*Math.PI/180);x.translate(-50,-50)}
      if(fill){x.globalAlpha=cl(fill*(1+A.length*.1)-i*.1);if(m.s){x.strokeStyle=m.c?B1:A1;x.lineWidth=m.s;x.stroke(m.p)}else{x.fillStyle=m.c?B1:A1;x.fill(m.p,'evenodd')}x.globalAlpha=1}
      if(e>0&&fill<1){x.strokeStyle=m.c?B1:A1;x.lineWidth=1.300;x.lineCap='round';x.setLineDash([m.L*e,m.L+9]);x.stroke(m.p);x.setLineDash([]);if(tip&&e<1){const c=m.e.getPointAtLength(m.L*e);glow(x,c.x,c.y,9,'#ffffff',.9);x.fillStyle='#fff';x.beginPath();x.arc(c.x,c.y,1.500,0,T);x.fill()}}x.restore()});x.restore()};
  return(x,s,p,t,W,H)=>{
    const S=Math.min(W,H)*.7,cx=W/2,cy=H/2;glow(x,cx,cy,W*.42,s==2?'#8aa81a':VIO,.5);
    if(s==0){at(x,cx,cy,mix(1.050,1,out(p)),()=>{x.globalAlpha=1-seg(p,.55,.95);box(x,-S*.62,-S*.62,S*1.240,S*1.240,6,CREAM);put(x,0,0,S,1,1,INK,'#5a5a66',false);x.globalAlpha=1});const f=seg(p,.35,.95);if(f>0){const y=cy-S*.62+f*S*1.240,g=x.createLinearGradient(0,y-8,0,y);g.addColorStop(0,LIME+'00');g.addColorStop(1,LIME+'aa');x.fillStyle=g;x.fillRect(cx-S*.62,y-8,S*1.240,8);x.fillStyle=LIME;x.fillRect(cx-S*.66,y,S*1.320,.7)}return}
    if(s==1){put(x,cx,cy,S,seg(p,.02,.95),0);return}
    if(s==2){const f=seg(p,.05,.6);put(x,cx,cy,S*(1+.06*Math.sin(cl(f)*Math.PI)),1,Math.max(.001,f));if(p>.5){const e=out(seg(p,.5,.95));x.fillStyle=LIME;for(const[a,v,c]of sp){x.globalAlpha=1-e;x.beginPath();x.arc(cx+Math.cos(a)*S*(.45+e*.5*v),cy+Math.sin(a)*S*(.45+e*.5*v),.6+c,0,T);x.fill()}x.globalAlpha=1}return}
    const loop=t*.42%1,q=cl(loop*2.200),f=seg(loop,.45,.65),tall=W<H,V=[[.36,.42,.52,16/9,INK,LIME,'#8f7bff'],[.79,.5,.22,9/18,VIO,'#fff',LIME],[.5,.86,.17,2.6,CREAM,INK,VIO]];
    V.forEach(([a,b,w,ra,bg,c1,c2],i)=>{const e=back(seg(p,i*.13,.3+i*.13));if(e<=0)return;const ww=W*w*(tall?1.050:1),hh=ww/ra;at(x,W*a,H*b,e,()=>{box(x,-ww/2-1.500,-hh/2-1.500,ww+3,hh+3,4,'#3a3a46');box(x,-ww/2,-hh/2,ww,hh,3,bg);put(x,0,0,Math.min(ww,hh)*.72,q,f,c1,c2,false);if(!i){bar(x,-ww/2+4,hh/2-4,ww-8,'#ffffff33',1.200);bar(x,-ww/2+4,hh/2-4,(ww-8)*loop,LIME,1.200)}})});
  }},
/* loose messages, a page is built, the cart fills, one clean order lands */
wa(){
  const r=rng('m'),B=Array.from({length:11},(_,i)=>({x:.05+r()*.62,y:.06+r()*.8,w:.16+r()*.18,me:r()<.3,d:i*.07,a:(r()-.5)*.24})),C=['#ff8f6b','#8f7bff','#d4ff3f','#ffd27a'],G=C.map((_,i)=>mark('wa-'+i,['coffee','beauty','food','kids'][i]).map(m=>({...m,p:new Path2D(m.d)})));
  const art=(x,i,a,b,z)=>at(x,a,b,z/100,()=>{x.translate(-50,-50);for(const m of G[i]){x.save();if(m.t){x.translate(50,50);x.rotate(m.t*Math.PI/180);x.translate(-50,-50)}if(m.s){x.strokeStyle=INK;x.lineWidth=m.s;x.stroke(m.p)}else{x.fillStyle=INK;x.fill(m.p,'evenodd')}x.restore()}});
  const bag=(x,a,b,z,c)=>at(x,a,b,z/10,()=>{box(x,-4,-2.500,8,7,1.500,c);x.strokeStyle=c;x.lineWidth=1;x.beginPath();x.arc(0,-2.500,2.200,Math.PI,0);x.stroke()});
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.42,s==0?'#ff4f2e':s==3?'#8aa81a':VIO,.5);
    if(s==0){B.forEach((b,i)=>{const e=back(seg(p,b.d,b.d+.16));if(e<=0)return;const w=b.w*W;at(x,b.x*W+w/2,b.y*H+5,e,()=>{box(x,-w/2,-6,w,12,5,b.me?'#2f6b3c':DARK);bar(x,-w/2+4,-1.800,w*.62,'#ffffffaa',1.800);bar(x,-w/2+4,2.200,w*.36,'#ffffff55',1.800);if(i%3==0){x.font='800 9px Archivo';x.textAlign='center';x.textBaseline='middle';x.fillStyle=ROSE;x.fillText('?',w/2-5,.5)}},b.a+Math.sin(t*2+i)*.02)});return}
    const ph=Math.min(H*.92,W*1.240),pw=ph*.52,X=W/2+(s==3?-io(seg(p,0,.25))*W*.22:0),Y=H/2;box(x,X-pw/2-1.500,Y-ph/2-1.500,pw+3,ph+3,8,'#3a3a46');box(x,X-pw/2,Y-ph/2,pw,ph,7,CREAM);box(x,X-pw/2,Y-ph/2,pw,ph*.15,6,INK);bar(x,X-pw*.38,Y-ph*.42,pw*.4,CREAM,2.400);
    const n=s==1?0:s==2?(p>.2)+(p>.42)+(p>.64):3,pop=s==2?Math.max(0,1-Math.min(...[.2,.42,.64].map(v=>p>v?(p-v)*9:9))):0;bag(x,X+pw*.34,Y-ph*.42,6*(1+pop*.5),LIME);
    if(n){x.fillStyle=ROSE;x.beginPath();x.arc(X+pw*.43,Y-ph*.46,3.200*(1+pop*.4),0,T);x.fill();x.font='800 4.500px Archivo';x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK;x.fillText(n,X+pw*.43,Y-ph*.455)}
    const z=pw*.38;G.forEach((_,i)=>{const gx=X+(i%2?.235:-.235)*pw,gy=Y-ph*.17+(i>>1)*ph*.3,e=s==1?out(seg(p,.05+i*.14,.4+i*.14)):1;if(e<=0)return;const sx=[-.1,1.1,-.1,1.1][i]*W,sy=[.1,.05,.9,.95][i]*H;at(x,mix(sx,gx,e),mix(sy,gy,e),mix(1.700,1,e),()=>{box(x,-z/2,-z/2,z,z,4,C[i]);art(x,i,0,0,z*.66);bar(x,-z/2,z/2+3,z*.6,INK,1.800);bar(x,-z/2,z/2+6.200,z*.34,'#0d0d0d66',1.600)},(1-e)*(i%2?1:-1)*1.500)});
    const bt=s==1?back(seg(p,.72,.9)):1;at(x,X,Y+ph*.42,Math.max(0,bt),()=>box(x,-pw*.42,-ph*.045,pw*.84,ph*.09,ph*.045,'#1f9d55'));if(bt>.6)bar(x,X-pw*.2,Y+ph*.42,pw*.4,'#fff',2.200);
    if(s==2){const T3=[[0,.2],[3,.42],[1,.64]],pos=i=>[X+(i%2?.235:-.235)*pw+2,Y-ph*.17+(i>>1)*ph*.3+2],K=[[X+pw*.7,Y+ph*.3],...T3.map(q=>pos(q[0])),[X+2,Y+ph*.42]],tm=[0,.2,.42,.64,.9];let i=0;while(i<3&&p>tm[i+1])i++;const e=io(seg(p,tm[i]+.04,tm[i+1]));T3.forEach(([g,v],j)=>{const f=seg(p,v,v+.16);if(f>0&&f<1){const a=pos(g);at(x,mix(a[0],X+pw*.34,io(f)),mix(a[1],Y-ph*.42,io(f))-Math.sin(f*Math.PI)*12,1-f*.7,()=>{box(x,-6,-6,12,12,3,C[g]);art(x,g,0,0,8)})}});cursor(x,mix(K[i][0],K[i+1][0],e),mix(K[i][1],K[i+1][1],e))}
    if(s==3){const e=back(seg(p,.22,.42)),w=Math.min(W*.42,60),h=H*.56,bx=W*.72;if(e>0)at(x,bx,H*.5,e,()=>{box(x,-w/2,-h/2,w,h,6,'#1f6b43');x.fillStyle='#1f6b43';x.beginPath();x.moveTo(w/2-7,h/2-1);x.lineTo(w/2+5,h/2+4);x.lineTo(w/2-1,h/2-9);x.fill();[0,3,1].forEach((g,i)=>{const f=out(seg(p,.38+i*.09,.5+i*.09));if(!f)return;x.globalAlpha=f;const y=-h/2+9+i*h*.2;box(x,-w/2+5,y-4,8,8,2,C[g]);art(x,g,-w/2+9,y,5.500);bar(x,-w/2+17,y,w*.32,'#fff',2);bar(x,w/2-14,y,9,LIME,2);x.globalAlpha=1});x.fillStyle='#ffffff44';x.fillRect(-w/2+5,h*.17,w-10,.6);bar(x,w/2-24,h*.28,19*out(seg(p,.62,.75)),LIME,3.600);tick(x,w/2-9,h*.41,4,seg(p,.74,.84),'#8fd3ff');tick(x,w/2-6,h*.41,4,seg(p,.8,.9),'#8fd3ff')})}
  }},
/* the short way over the globe, a confused needle, the sun, then the right direction */
qibla(){
  const r=rng('g'),D=Array.from({length:420},(_,i)=>{const y=1-2*(i+.5)/420,a=i*2.39996,q=Math.sqrt(1-y*y);return[Math.cos(a)*q,y,Math.sin(a)*q]}),ll=(la,lo)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return[Math.cos(a)*Math.sin(b),-Math.sin(a),Math.cos(a)*Math.cos(b)]},M=ll(21.42,39.83),C=[ll(59.9,10.7),ll(3.1,101.7),ll(-26,28),ll(35.7,139.7),ll(40.7,-74)],st=Array.from({length:50},()=>[r(),r(),r()]);
  const slerp=(a,b,u)=>{const o=Math.acos(cl(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),k=Math.sin(o);return a.map((v,i)=>(v*Math.sin((1-u)*o)+b[i]*Math.sin(u*o))/k)};
  const kaaba=(x,a,b,z)=>at(x,a,b,z/10,()=>{box(x,-5,-5,10,10,.8,'#111116');x.strokeStyle='#ffffff55';x.lineWidth=.3;x.strokeRect(-5,-5,10,10);x.fillStyle='#e0b877';x.fillRect(-5,-2.600,10,1.300);x.fillRect(1,.2,2.400,4.800)});
  const dial=(x,cx,cy,R,rot,q,al,lit)=>{at(x,cx,cy,1,()=>{x.fillStyle=lit?'#2a3310':'#1b1b22';x.beginPath();x.arc(0,0,R,0,T);x.fill();x.strokeStyle=lit?LIME:'#4a4a55';x.lineWidth=1.200;x.stroke();x.save();x.rotate(rot);x.strokeStyle=CREAM;x.lineWidth=.5;x.globalAlpha=.6;x.beginPath();for(let i=0;i<36;i++){const a=i*T/36,k=i%9?.92:.84;x.moveTo(Math.sin(a)*R*.97,-Math.cos(a)*R*.97);x.lineTo(Math.sin(a)*R*k,-Math.cos(a)*R*k)}x.stroke();x.globalAlpha=1;x.fillStyle='#ff5a3c';x.beginPath();x.moveTo(0,-R*.8);x.lineTo(R*.07,-R*.62);x.lineTo(-R*.07,-R*.62);x.fill();x.restore();
      x.globalAlpha=al;x.rotate(q);x.fillStyle=lit?LIME:CREAM;x.beginPath();x.moveTo(0,-R*.62);x.lineTo(R*.13,R*.2);x.lineTo(0,R*.08);x.lineTo(-R*.13,R*.2);x.fill();x.globalAlpha=1})};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==1?'#ff4f2e':s==2?'#b5701c':s==3?'#8aa81a':VIO,.5);const cx=W/2,cy=H/2,R=Math.min(W,H)*.4;x.fillStyle='#fff';for(const q of st){x.globalAlpha=.15+.3*Math.abs(Math.sin(t+q[2]*9));x.fillRect(q[0]*W,q[1]*H,.5,.5)}x.globalAlpha=1;
    if(s==0){const ya=-.75+Math.sin(t*.35)*.35,ti=.32,cy1=Math.cos(ya),sy=Math.sin(ya),ct=Math.cos(ti),sn=Math.sin(ti),pr=v=>{const X=v[0]*cy1+v[2]*sy,Z=v[2]*cy1-v[0]*sy,Yy=v[1]*ct+Z*sn;return[cx+X*R,cy+Yy*R,Z*ct-v[1]*sn]};
      x.fillStyle='#17132e';x.beginPath();x.arc(cx,cy,R,0,T);x.fill();x.fillStyle='#8f7bff';for(const d of D){const q=pr(d);if(q[2]<0)continue;x.globalAlpha=.25+.6*q[2];x.fillRect(q[0]-.4,q[1]-.4,.8,.8)}x.globalAlpha=1;
      C.forEach((c,i)=>{const e=io(seg(p,.08+i*.12,.45+i*.12));if(!e)return;x.strokeStyle=LIME;x.lineWidth=.9;x.lineCap='round';let pen=false,last;x.beginPath();for(let k=0;k<=24;k++){const u=k/24*e,v=slerp(c,M,u),h=1+Math.sin(u*Math.PI)*.14,q=pr(v.map(n=>n*h));if(q[2]>-.05){pen?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);pen=true}else pen=false;last=q}x.stroke();const a=pr(c);if(a[2]>0){x.fillStyle=CREAM;x.beginPath();x.arc(a[0],a[1],1.300,0,T);x.fill()}if(e<1&&last[2]>0){glow(x,last[0],last[1],5,'#ffffff',.9)}});
      const m=pr(M),b=1+.25*Math.max(0,Math.sin(t*4));x.strokeStyle=LIME;x.globalAlpha=1-(t%1);x.lineWidth=.6;x.beginPath();x.arc(m[0],m[1],4+t%1*10,0,T);x.stroke();x.globalAlpha=1;kaaba(x,m[0],m[1],6.500*b);return}
    if(s==1){const n=io(seg(p,.1,.45)),mx=mix(W*1.150,cx+R*1.100,n),my=cy+R*.35+Math.sin(t*2)*2,j=n*(Math.sin(t*9)*.5+Math.sin(t*23)*.22);dial(x,cx,cy,R,j*.6,1.900+j,1,false);
      at(x,mx,my,R/40,()=>{x.lineWidth=9;x.lineCap='butt';x.strokeStyle='#e0341c';x.beginPath();x.arc(0,0,11,Math.PI/2,Math.PI*1.500);x.stroke();x.lineTo(12,-11);x.beginPath();x.moveTo(0,-11);x.lineTo(9,-11);x.moveTo(0,11);x.lineTo(9,11);x.stroke();x.strokeStyle='#e8e6e0';x.beginPath();x.moveTo(9,-11);x.lineTo(16,-11);x.moveTo(9,11);x.lineTo(16,11);x.stroke()},Math.PI+Math.sin(t*3)*.06);
      x.strokeStyle=ROSE;x.lineWidth=.6;for(let i=0;i<3;i++){const u=(t*.7+i/3)%1;x.globalAlpha=n*(1-u)*.8;x.beginPath();x.arc(mx-R*.3,my,u*R*1.100,Math.PI*.7,Math.PI*1.300);x.stroke()}x.globalAlpha=1;return}
    if(s==2){const a=-1.150,q=a+io(seg(p,.35,.8))*1.750,sx=cx+Math.sin(a)*R*1.120,sy=cy-Math.cos(a)*R*1.120;dial(x,cx,cy,R,0,0,0,false);glow(x,sx,sy,22,'#ffd27a',.9);x.strokeStyle='#ffd27a';x.lineWidth=.8;x.lineCap='round';x.beginPath();for(let i=0;i<10;i++){const g=i*T/10+t*.5;x.moveTo(sx+Math.cos(g)*8,sy+Math.sin(g)*8);x.lineTo(sx+Math.cos(g)*10.500,sy+Math.sin(g)*10.500)}x.stroke();x.fillStyle='#fff3cf';x.beginPath();x.arc(sx,sy,6,0,T);x.fill();
      x.strokeStyle='#ffd27a';x.setLineDash([1.500,2]);x.beginPath();x.moveTo(cx,cy);x.lineTo(sx,sy);x.stroke();x.setLineDash([]);if(q>a){x.fillStyle=LIME+'44';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R*.6,a-T/4,q-T/4);x.fill();x.strokeStyle=LIME;x.lineWidth=1.200;x.beginPath();x.arc(cx,cy,R*.6,a-T/4,q-T/4);x.stroke()}
      // a person seen from above, turning
      at(x,cx,cy,R/34,()=>{x.fillStyle=VIO;x.beginPath();x.ellipse(0,0,9,5.500,0,0,T);x.fill();x.fillStyle=CREAM;x.beginPath();x.arc(0,-.5,4.200,0,T);x.fill();x.fillStyle=LIME;x.beginPath();x.moveTo(0,-13);x.lineTo(3,-8);x.lineTo(-3,-8);x.fill()},q);return}
    const e=io(seg(p,.05,.5)),w=(1-e)*2.200+Math.sin(p*30)*.12*(1-seg(p,.4,.8)),lit=p>.5;dial(x,cx,cy+R*.1,R*.92,w-1.200,w,1,lit);const k=back(seg(p,.45,.65));kaaba(x,cx,cy-R*.98,R*.3*Math.max(.6,k));if(lit){const f=seg(p,.5,.95);x.strokeStyle=LIME;x.lineWidth=.9;for(let i=0;i<3;i++){x.globalAlpha=(1-f)*.8;x.beginPath();x.arc(cx,cy+R*.1,R*(.95+f*(.25+i*.2)),0,T);x.stroke()}x.globalAlpha=1}
  }}
});
