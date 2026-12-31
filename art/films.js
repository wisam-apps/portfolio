/* the moving explainers: one canvas, a few steps each, drawn live. draw(x, step, p 0..1, time) in a 160 x 90 or 90 x 100 box */
import {$,$$,rtl,reduce,mark,logo,rng} from './kit.js?2';
import {qr} from './qr.js';
const INK='#0d0d0d',LIME='#d4ff3f',CREAM='#f3f0e8',VIO='#4d2cf0',ROSE='#ff8f6b',T=Math.PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, io=t=>(t=cl(t))<.5?4*t*t*t:1-(-2*t+2)**3/2, out=t=>1-(1-cl(t))**4, back=t=>{t=cl(t)-1;return 1+2.700*t*t*t+1.700*t*t}, seg=(p,a,b)=>cl((p-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t;
const FH=rtl?'Alexandria':'Archivo', brand=rtl?'تبلدي':'Tabaldi', Z='\u200d';
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const glow=(x,a,b,r,c,o)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.globalAlpha=o;x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.globalAlpha=1};
const thick=(x,s,a,b,face,side,n=9,k=.28)=>{x.fillStyle=side;for(let i=n;i;i--)x.fillText(s,a+i*k*.55,b+i*k);x.fillStyle=face;x.fillText(s,a,b)};
const tick=(x,a,b,s,p,c)=>{x.strokeStyle=c;x.lineWidth=s*.2;x.lineCap=x.lineJoin='round';x.beginPath();const q=out(p);x.moveTo(a-s*.45,b);x.lineTo(a-s*.45+s*.33*Math.min(1,q*2),b+s*.33*Math.min(1,q*2));if(q>.5)x.lineTo(a-s*.12+s*.6*(q-.5)*2,b+s*.33-s*.72*(q-.5)*2);x.stroke()};

export {INK,LIME,CREAM,VIO,T,cl,io,out,back,seg,mix,FH,rr,glow,thick,tick,mixc};
export const FILMS={
/* 1. broken Arabic becomes a word again */
fix(){
  const L=[...'مرحبا'],form=['م'+Z,Z+'ر','ح'+Z,Z+'ب'+Z,Z+'ا'],r=rng('g'),gh=Array.from({length:46},()=>({c:'ابتجحدرسصطعفقكلمنهوي'[r()*20|0],x:r(),y:r(),s:2+r()*7,v:.3+r(),o:.04+r()*.12}));
  let M;
  return(x,s,p,t,W,H)=>{
    const S=Math.min(W*.27,H*.42),F=`800 ${S}px Alexandria`,cy=H*.6; x.textBaseline='alphabetic';
    for(const g of gh){x.globalAlpha=g.o;x.fillStyle=CREAM;x.font=`700 ${g.s}px Almarai`;x.textAlign='center';x.fillText(g.c,g.x*W+Math.sin(t*g.v*.5+g.x*9)*3,((g.y*H*1.200-t*g.v*1.500)%(H*1.200)+H*1.200)%(H*1.200))}x.globalAlpha=1;
    glow(x,W/2,H/2,W*.42,s<1?'#ff4f2e':s==3&&p<.6?'#ff4f2e':VIO,.5);
    x.font=F;x.textAlign='center';
    const m=c=>x.measureText(c).width, iw=L.map(m), gap=S*.1, tot=iw.reduce((a,b)=>a+b)+gap*4, k=Math.min(1,W*.9/tot), pre=L.map((_,i)=>i?m(L.slice(0,i).join('')+Z):0), fw=m('مرحبا');pre.push(fw);
    // the first stop is before the join of ر, which never connects to its left
    const bad=[],good=[],word=[];let a=W/2-tot*k/2;L.forEach((_,i)=>{bad.push(a+iw[i]*k/2);a+=(iw[i]+gap)*k});a=W/2+tot*k/2;L.forEach((_,i)=>{good.push(a-iw[i]*k/2);a-=(iw[i]+gap)*k});L.forEach((_,i)=>word.push(W/2+fw/2-(pre[i]+pre[i+1])/2));
    const stretch=s==3?Math.sin(seg(p,.05,.6)*Math.PI)*S*.16:0;
    L.forEach((c,i)=>{
      const q=s==0?0:s==1?io(seg(p,.05+i*.07,.55+i*.07)):1, j=s<2?0:s==2?io(seg(p,.1+i*.05,.5+i*.05)):1;
      const X=mix(mix(bad[i],good[i],q),word[i],j)+(2-i)*stretch, Y=cy-Math.sin(q*Math.PI)*S*(i%2?.7:-.45)+(s==0?Math.sin(t*2+i*1.300)*1.500:0), sh=s==0&&p%.34<.04?(r()-.5)*2.500:0, col=j>0?LIME:s==0?'#ff8f6b':CREAM;
      x.save();x.translate(X+sh,Y);x.scale(mix(k,1,j),mix(k,1,j));
      if(j<1){x.globalAlpha=1-j;thick(x,c,0,0,col,'#1b1b22')} if(j>0){x.globalAlpha=j;thick(x,form[i],0,0,s==3&&stretch>1?'#ff8f6b':LIME,'#5d7a00',9)}
      x.restore();
    });
    if(s==2&&p>.55){const f=seg(p,.55,.85);x.strokeStyle=LIME;x.globalAlpha=1-f;x.lineWidth=.6;for(let i=0;i<3;i++){x.beginPath();x.ellipse(W/2,cy-S*.2,(fw*.6+i*6)*(1+f*.5),(S*.6+i*6)*(1+f*.5),0,0,T);x.stroke()}x.globalAlpha=1}
    if(s==3){x.textAlign='center';x.font=`800 ${H*.06}px Archivo`;const v=Math.round(stretch/S*625);x.fillStyle=v>3?'#ff8f6b':LIME;x.fillText('VA '+v,W/2,H*.88)}
  }},
/* 2. a world of letters turns into one name */
name(){
  const r=rng('n'),N=innerWidth<700?620:1050,AB=rtl?'ابتجحدرسشصطعفقكلمنهوي':'ABCDEFGHIJKLMNOPQRSTUVWXYZ',ps=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,a=i*2.39996;return{c:AB[r()*AB.length|0],x:Math.cos(a)*Math.sqrt(1-y*y),y,z:Math.sin(a)*Math.sqrt(1-y*y),d:r(),h:r()}});
  const cache={};const pts=(w,W,H)=>cache[w+W]??=(()=>{const c=document.createElement('canvas');c.width=W*4;c.height=H*4;const x=c.getContext('2d');let z=H*1.700;x.font=`800 ${z}px ${FH}`;z*=Math.min(1,W*3.400/x.measureText(w).width);x.font=`800 ${z}px ${FH}`;x.textAlign='center';x.textBaseline='middle';x.fillText(w,W*2,H*2);const d=x.getImageData(0,0,c.width,c.height).data,o=[];for(let j=0;j<c.height;j+=3)for(let i=0;i<c.width;i+=3)if(d[(j*c.width+i)*4+3]>120)o.push([i/4,j/4]);const q=rng(w);return ps.map(()=>o[q()*o.length|0]||[W/2,H/2])})();
  const tries=rtl?['سدرة','رشفة','تبلدي']:['Solvena','Mokari','Tabaldi'];
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,s==3?'#8aa81a':VIO,.55);const R=Math.min(W,H)*.4,ry=t*.35;x.textAlign='center';x.textBaseline='middle';
    let fz=0;const wi=s==1?Math.min(1,p*2|0):2,words=s==1?pts(tries[wi],W,H):pts(tries[2],W,H),lp=s==1?p*2%1:p;
    ps.forEach((q,i)=>{
      const cx=Math.cos(ry),sn=Math.sin(ry),X=q.x*cx+q.z*sn,Zz=q.z*cx-q.x*sn,k=1/(1.900-Zz*.6),sx=W/2+X*R*k*1.900,sy=H/2+q.y*R*k*1.900;
      let a=sx,b=sy,al=.25+.75*(Zz+1)/2,z=1.600+k*1.300,col=q.h<.1?LIME:CREAM;
      const wave=()=>{const u=i/N;return[W*(.06+.88*u),H/2+Math.sin(u*34+t*5)*Math.sin(u*Math.PI)*H*.3*(.35+.65*Math.abs(Math.sin(t*2.200+u*6)))*(i%2?1:-1)*q.d]};
      if(s==1){const e=io(seg(lp,q.d*.25,.35+q.d*.25)),l=io(seg(lp,.82,1))*(wi?0:1),w=words[i];const f=wi&&lp<.3?pts(tries[0],W,H)[i]:[sx,sy];a=mix(wi?f[0]:sx,w[0],e);b=mix(wi?f[1]:sy,w[1],e)-Math.sin(e*Math.PI)*8*(q.d-.5);al=mix(al,1,e);z=mix(z,1.900,e)}
      if(s==2){const w=pts(tries[1],W,H)[i],v=wave(),e=io(seg(p,q.d*.1,.25+q.d*.1)),l=io(seg(p,.72,.95));a=mix(mix(w[0],v[0],e),words[i][0],l);b=mix(mix(w[1],v[1],e),words[i][1],l);al=1;z=2;col=l>.5||i%5==0?LIME:CREAM}
      if(s==3){a=words[i][0];b=words[i][1]+Math.sin(t*2+a*.12)*.7;al=1-seg(p,.15,.4);z=2;col=LIME}
      if(al<=0)return;z=Math.round(z*2)/2;x.globalAlpha=al;x.fillStyle=col;if(z!==fz)x.font=`700 ${fz=z}px ${FH}`;x.fillText(q.c,a,b); // few sizes: a new one per letter per frame crashed Google's renderer
    });x.globalAlpha=1;
    if(s==3){const e=back(seg(p,.15,.5));let z=H*.42;x.font=`800 ${z}px ${FH}`;z*=Math.min(1,W*.8/x.measureText(brand).width);x.font=`800 ${z}px ${FH}`;x.save();x.translate(W/2,H*.47);x.scale(e,e);if(e>0)thick(x,brand,0,0,LIME,'#5d7a00',12,.24);x.restore();
      ['Aa','www','@'].forEach((c,i)=>{const f=out(seg(p,.5+i*.12,.65+i*.12)),a=W/2+(i-1)*W*.2,b=H*.83;if(!f)return;x.globalAlpha=f;rr(x,a-W*.085,b-5,W*.17,10,5);x.fillStyle='#22222a';x.fill();x.font='700 4.500px Archivo';x.fillStyle=CREAM;x.fillText(c,a-W*.03,b+.3);tick(x,a+W*.04,b,5,seg(p,.6+i*.12,.75+i*.12),LIME);x.globalAlpha=1})}
  }},
/* 3. a mark is drawn on its grid, filled, then put through real life */
logo(){
  const M=mark('petal-3','perfume'),paths=M.map(m=>({...m,p:new Path2D(m.d)}));
  const pm=(x,a,b,s,A,B,rot=0)=>{x.save();x.translate(a,b);x.rotate(rot);x.scale(s/100,s/100);x.translate(-50,-50);for(const m of paths){x.save();if(m.t){x.translate(50,50);x.rotate(m.t*Math.PI/180);x.translate(-50,-50)}const c=m.c?B:A;if(m.s){x.strokeStyle=c;x.lineWidth=m.s;x.lineCap='round';x.stroke(m.p)}else{x.fillStyle=c;x.fill(m.p,'evenodd')}x.restore()}x.restore()};
  return(x,s,p,t,W,H)=>{
    const S=Math.min(W,H)*.66,cx=W/2,cy=H*.5;
    glow(x,cx,cy,W*.42,s==2?'#8aa81a':VIO,.5);
    if(s<2){const g=out(seg(p,0,.4))*(s?1-seg(p,.3,.7):1);x.strokeStyle=CREAM;x.lineWidth=.12;x.globalAlpha=.28*g;const n=10;for(let i=0;i<=n;i++){const d=(i/n-.5)*S*1.250;x.beginPath();x.moveTo(cx+d,cy-S*.7*g);x.lineTo(cx+d,cy+S*.7*g);x.moveTo(cx-S*.7*g,cy+d);x.lineTo(cx+S*.7*g,cy+d);x.stroke()}
      x.globalAlpha=.7*g;x.strokeStyle='#8f7bff';x.lineWidth=.25;[.5,.32,.14].forEach((q,i)=>{x.beginPath();x.arc(cx,cy,S*q,-T/4,-T/4+T*out(seg(p+s,.1+i*.1,.6+i*.1)));x.stroke()});for(let i=0;i<4;i++){const a=i*T/8+t*.05;x.beginPath();x.moveTo(cx-Math.cos(a)*S*.62*g,cy-Math.sin(a)*S*.62*g);x.lineTo(cx+Math.cos(a)*S*.62*g,cy+Math.sin(a)*S*.62*g);x.stroke()}x.globalAlpha=1;
      x.save();x.translate(cx-S/2,cy-S/2);x.scale(S/100,S/100);paths.forEach((m,i)=>{const q=s?1:io(seg(p,.2+i*.05,.6+i*.05));x.strokeStyle=LIME;x.lineWidth=.9;x.lineCap='round';x.setLineDash([190*q,400]);if(q>0)x.stroke(m.p);x.setLineDash([]);
        if(s){const f=back(seg(p,.05+i*.06,.4+i*.06));if(f>0){x.save();x.translate(50,50);x.scale(f,f);x.translate(-50,-50);x.fillStyle=m.c?'#8f7bff':LIME;x.fill(m.p,'evenodd');x.restore()}}});x.restore();return}
    if(s==2){const L=[[INK,LIME,LIME],['#fff',INK,INK],[LIME,INK,INK],['#ff4f2e','#fff','#fff'],[VIO,'#fff',LIME]],n=5,w=Math.min(W/n*.86,H*.5);
      L.forEach((c,i)=>{const e=back(seg(p,i*.08,.3+i*.08)),a=W/2+(i-2)*W/n*.96,b=cy+Math.sin(t*1.500+i)*1.200;if(e<=0)return;const z=w*e,sm=[1,.62,.4,.24,.14][i];x.save();x.translate(a,b);x.rotate((1-e)*.8);rr(x,-z/2,-z/2,z,z,z*.23);x.fillStyle=c[0];x.fill();x.restore();pm(x,a,b,z*.8*sm,c[1],c[2]);tick(x,a,b+w*.72,w*.2,seg(p,.5+i*.08,.65+i*.08),LIME)});return}
    // the street: a hanging sign, a cup and a phone
    const e=out(seg(p,0,.35)),sw=Math.sin(t*1.600)*.07*(1.400-p);x.save();x.translate(W*.24,H*.1-(1-e)*50);x.rotate(sw);x.strokeStyle=CREAM;x.lineWidth=.6;x.beginPath();x.moveTo(-8,0);x.lineTo(-8,14);x.moveTo(8,0);x.lineTo(8,14);x.stroke();const R=Math.min(W*.15,H*.27);x.beginPath();x.arc(1.500,14+R+1.500,R,0,T);x.fillStyle='#8aa81a';x.fill();x.beginPath();x.arc(0,14+R,R,0,T);x.fillStyle=LIME;x.fill();pm(x,0,14+R,R*1.350,INK,INK);x.restore();
    const c=out(seg(p,.12,.47)),cw=Math.min(W*.2,H*.36),ch=cw*1.250;x.save();x.translate(W*.52,H*.56+(1-c)*70);x.fillStyle=CREAM;x.beginPath();x.moveTo(-cw/2,-ch/2);x.lineTo(cw/2,-ch/2);x.lineTo(cw*.38,ch/2);x.lineTo(-cw*.38,ch/2);x.closePath();x.fill();x.fillStyle='#d9d3c4';x.beginPath();x.moveTo(cw*.2,-ch/2);x.lineTo(cw/2,-ch/2);x.lineTo(cw*.38,ch/2);x.lineTo(cw*.16,ch/2);x.closePath();x.fill();rr(x,-cw*.56,-ch*.6,cw*1.120,ch*.12,1.500);x.fillStyle=VIO;x.fill();pm(x,0,ch*.02,cw*.62,VIO,VIO);x.strokeStyle='#ffffff';x.lineCap='round';for(let i=-1;i<2;i++){x.globalAlpha=.35;x.lineWidth=.8;x.beginPath();for(let k=0;k<12;k++)x.lineTo(i*cw*.2+Math.sin(k*.6+t*3+i)*1.600,-ch*.68-k*1.300);x.stroke()}x.globalAlpha=1;x.restore();
    const f=out(seg(p,.24,.6)),pw=Math.min(W*.19,H*.4),ph=pw*2;x.save();x.translate(W*.81,H*.5+(1-f)*80);x.rotate(.06);rr(x,-pw/2,-ph/2,pw,ph,pw*.16);x.fillStyle='#26262e';x.fill();rr(x,-pw/2+1,-ph/2+1,pw-2,ph-2,pw*.13);const g=x.createLinearGradient(0,-ph/2,0,ph/2);g.addColorStop(0,'#5a3cf5');g.addColorStop(1,'#1c1140');x.fillStyle=g;x.fill();const q=pw*.24;for(let i=0;i<12;i++){const a=(i%3-1)*pw*.29,b=-ph*.33+(i/3|0)*pw*.33,me=i==4;const z=me?q*(1+.12*Math.max(0,Math.sin(t*3))):q;rr(x,a-z/2,b-z/2,z,z,z*.25);x.fillStyle=me?INK:'#ffffff2b';x.fill();if(me)pm(x,a,b,z*.74,LIME,CREAM)}x.restore();
  }},
/* 4. cubes fall, turn into a code, the logo lands in the middle, a phone reads it */
qr(){
  const q=qr('https://wisam-apps.github.io/portfolio/'),n=q.n,r=rng('q'),C=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.M[y][x]&&!(Math.abs(x-(n-1)/2)<4&&Math.abs(y-(n-1)/2)<4)){const eye=x<7&&y<7||x>n-8&&y<7||x<7&&y>n-8;C.push({x:x-n/2+.5,y:y-n/2+.5,d:r()*.5+(Math.hypot(x-n/2,y-n/2)/n)*.3,h:1+r()*2.500,eye,a:r()*T})}
  const quad=(x,p,c)=>{x.fillStyle=c;x.beginPath();p.forEach(a=>x.lineTo(a[0],a[1]));x.fill()};
  return(x,s,p,t,W,H)=>{
    glow(x,W/2,H/2,W*.45,VIO,.6);
    const flat=s<2?0:s==2?io(seg(p,.1,.6)):1, U=Math.min(W,H)*mix(.68,.8,flat)/n, yaw=mix(.785+Math.sin(t*.4)*.12,0,flat), pit=mix(.95,0,flat), cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),ph=s==3;
    const pr=(a,b,z)=>{const X=a*cy-b*sy,Y=a*sy+b*cy;return[W/2+X*U,H/2+(Y*cp-z*sp)*U,Y]};
    const m=n/2+2,pl=[[-m,-m],[m,-m],[m,m],[-m,m]].map(c=>pr(c[0],c[1],0));x.globalAlpha=s?1:out(seg(p,0,.2));quad(x,pl.map(c=>[c[0],c[1]+U*1.500*sp]),'#8a8576');quad(x,pl,CREAM);x.globalAlpha=1;
    const L=C.map(c=>({c,k:c.x*sy+c.y*cy})).sort((a,b)=>a.k-b.k);
    for(const{c}of L){const e=s?1:seg(p,c.d*.75,c.d*.75+.32);if(e<=0)continue;const b=e<1?(e<.75?(1-(e/.75)**2)*34:Math.sin((e-.75)*4*Math.PI)*1.200):0, h=c.h*mix(1+.35*Math.sin(t*2+c.x*.5+c.y*.3)*(s?1:.3),0,flat)+.02,z=b;
      const g=.5,P=[[-g,-g],[g,-g],[g,g],[-g,g]].map(o=>[pr(c.x+o[0],c.y+o[1],z+h),pr(c.x+o[0],c.y+o[1],z)]);const top=mixc(c.eye?'#6a4bff':'#34344a',INK,flat);
      if(flat<.98){quad(x,[P[2][0],P[3][0],P[3][1],P[2][1]],c.eye?'#2f17b0':'#0c0c14');quad(x,[P[1][0],P[2][0],P[2][1],P[1][1]],c.eye?'#4426dd':'#1d1d2b')}
      quad(x,P.map(o=>o[0]),flat>.98&&c.eye?VIO:top)}
    const li=s==0?0:s==1?seg(p,.1,.6):1;if(li>0){const z=(1-out(li))*40+mix(1.200,0,flat),R=3.300,c0=pr(0,0,z);x.save();x.translate(c0[0],c0[1]);x.transform(cy,sy*cp,-sy,cy*cp,0,0);x.scale(U,U);if(flat<1){x.fillStyle='#8aa81a';x.beginPath();x.arc(0,.5,R,0,T);x.fill()}x.fillStyle=LIME;x.beginPath();x.arc(0,0,R,0,T);x.fill();x.scale(.1,.1);x.translate(-32,-32);x.fillStyle=INK;x.fill(W_MARK);x.restore();
      if(s==1&&p>.45&&p<.8){const f=seg(p,.45,.8);x.strokeStyle=LIME;x.globalAlpha=1-f;x.lineWidth=.8;const c=pr(0,0,0);x.beginPath();x.ellipse(c[0],c[1],U*(4+f*14),U*(4+f*14)*Math.max(cp,.2),0,0,T);x.stroke();x.globalAlpha=1}}
    if(ph){const e=out(seg(p,0,.25)),w=U*(n+7),h=Math.min(H*.96,w*1.080);x.globalAlpha=e;x.strokeStyle='#26262e';x.lineWidth=3;rr(x,W/2-w/2,H/2-h/2,w,h,6);x.stroke();x.strokeStyle=LIME;x.lineWidth=1;x.lineCap='round';const g=U*(n/2+1.200);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{x.beginPath();x.moveTo(W/2+a*g,H/2+b*(g-7));x.lineTo(W/2+a*g,H/2+b*g);x.lineTo(W/2+a*(g-7),H/2+b*g);x.stroke()});
      if(p<.72){const y=H/2+Math.sin(p*18)*g,gr=x.createLinearGradient(0,y-7,0,y+7);gr.addColorStop(0,LIME+'00');gr.addColorStop(.5,LIME+'cc');gr.addColorStop(1,LIME+'00');x.fillStyle=gr;x.fillRect(W/2-g,y-7,2*g,14)}else{const f=back(seg(p,.72,.86));x.beginPath();x.arc(W/2,H/2,Math.max(0,f)*Math.min(W,H)*.17,0,T);x.fillStyle=LIME;x.fill();tick(x,W/2,H/2,Math.min(W,H)*.17*Math.max(0,f),seg(p,.8,.92),INK)}x.globalAlpha=1}
  }},
/* 5. the sun walks through the day, the phone falls asleep, then wakes up */
adhan(){
  const r=rng('s'),st=Array.from({length:90},()=>[r(),r(),r()]),SK=[[0,'#070716','#1b1440'],[.14,'#1a1a4a','#e8825a'],[.3,'#2f6fd0','#bfe0ff'],[.55,'#3b7de0','#d8ecff'],[.74,'#5a3a8a','#ff8a4a'],[.86,'#141238','#5a2a5a'],[1,'#070716','#1b1440']];
  const sky=k=>{let i=0;while(SK[i+1][0]<k)i++;const a=SK[i],b=SK[i+1],q=(k-a[0])/(b[0]-a[0]);return[mixc(a[1],b[1],q),mixc(a[2],b[2],q)]};
  const PT=[.13,.44,.63,.76,.88], names=rtl?['الفجر','الظهر','العصر','المغرب','العشاء']:null;
  const ic=(x,a,b,z,awake,t)=>{rr(x,a-z/2,b-z/2,z,z,z*.24);x.fillStyle=awake?LIME:'#4a4a55';x.fill();x.fillStyle=awake?INK:'#8a8a94';x.beginPath();x.arc(a,b-z*.02,z*.27,0,T);x.fill();x.fillStyle=awake?LIME:'#4a4a55';x.beginPath();x.arc(a+z*.11,b-z*.08,z*.22,0,T);x.fill()};
  return(x,s,p,t,W,H)=>{
    const day=s==0?mix(.05,.97,p):s==1?.13:s==2?mix(.13,.3,p):.76,c=sky(day),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    const nt=cl(1-Math.min(Math.abs(day),Math.abs(day-1))*5);st.forEach(q=>{x.globalAlpha=nt*(.3+.7*Math.abs(Math.sin(t*1.500+q[2]*9)));x.fillStyle='#fff';x.fillRect(q[0]*W,q[1]*H*.7,.3+q[2]*.4,.3+q[2]*.4)});x.globalAlpha=1;
    const at=k=>[W*(.06+.88*k),H*.8-Math.sin(cl((k-.08)/.76,-.2,1.200)*Math.PI)*H*.62],[sx,sy]=at(day);
    x.setLineDash([1,1.600]);x.strokeStyle='#ffffff88';x.lineWidth=.3;x.beginPath();for(let k=.02;k<=.98;k+=.02)x.lineTo(...at(k));x.stroke();x.setLineDash([]);
    glow(x,sx,sy,26,'#ffd27a',.9);x.fillStyle='#fff3cf';x.beginPath();x.arc(sx,sy,H*.05,0,T);x.fill();
    const G=H*.8,d='#0b0b16';x.fillStyle=d;x.fillRect(0,G,W,H-G);const b=(a,w,h)=>x.fillRect(W*a,G-h,W*w,h+1);b(.02,.07,8);b(.1,.05,13);b(.8,.06,10);b(.87,.1,6);b(.68,.05,6);
    const mx=W*.5;x.fillRect(mx-15,G-11,30,12);x.beginPath();x.moveTo(mx-11,G-10);x.bezierCurveTo(mx-15,G-22,mx-3,G-22,mx,G-30);x.bezierCurveTo(mx+3,G-22,mx+15,G-22,mx+11,G-10);x.fill();for(const k of[-1,1]){const a=mx+k*21;x.fillRect(a-1.500,G-32,3,33);x.fillRect(a-2.500,G-26,5,1.300);x.beginPath();x.moveTo(a-1.700,G-32);x.lineTo(a,G-38);x.lineTo(a+1.700,G-32);x.fill()}
    x.fillStyle='#ffd27a';for(let i=-2;i<3;i++){x.beginPath();x.arc(mx+i*5.500,G-4,1.300,Math.PI,0);x.lineTo(mx+i*5.500+1.300,G);x.lineTo(mx+i*5.500-1.300,G);x.fill()}
    if(s==0||s==3)PT.forEach((k,i)=>{const[a,b2]=at(k),on=s==3||day>=k,f=s==3?1:seg(day,k,k+.05);x.beginPath();x.arc(a,b2,on?2:1,0,T);x.fillStyle=on?LIME:'#fff';x.fill();if(s==0&&f>0&&f<1||s==3&&i==3){const u=s==3?(t*.8)%1:f;x.strokeStyle=LIME;x.globalAlpha=1-u;x.lineWidth=.6;x.beginPath();x.arc(a,b2,2+u*12,0,T);x.stroke();x.globalAlpha=1}if(names&&on){x.font='700 4.200px Almarai';x.textAlign='center';x.fillStyle='#fff';x.fillText(names[i],a,b2-4)}});
    if(!s)return;
    const e=s==1?out(seg(p,0,.25)):1,pw=Math.min(W*.3,H*.5),ph=pw*1.750,px=W/2,py=H*.52+(1-e)*H;x.fillStyle='#00000066';x.fillRect(0,0,W,H);x.save();x.translate(px,py);const buzz=s==3&&(t*1.300%1)<.4?Math.sin(t*70)*.5:0;x.translate(buzz,0);rr(x,-pw/2,-ph/2,pw,ph,pw*.13);x.fillStyle='#2b2b34';x.fill();rr(x,-pw/2+1.200,-ph/2+1.200,pw-2.400,ph-2.400,pw*.1);x.fillStyle=s==1?'#0b0b12':'#16161d';x.fill();
    if(s==1){const sl=seg(p,.35,.55);ic(x,0,-ph*.12,pw*.42,sl<.5,t);x.fillStyle='#fff';if(sl>.3)for(let i=0;i<3;i++){const u=(t*.45+i*.33)%1;x.globalAlpha=(1-u)*sl;x.font=`800 ${4+u*5}px Archivo`;x.textAlign='center';x.fillText('z',pw*.2+u*8,-ph*.3-u*16)}x.globalAlpha=1;const bw=pw*.5;x.strokeStyle='#8a8a94';x.lineWidth=.7;rr(x,-bw/2,ph*.18,bw,8,2);x.stroke();const lv=mix(.9,.3,seg(p,.2,.7));rr(x,-bw/2+1,ph*.18+1,(bw-2)*lv,6,1.200);x.fillStyle=lv<.5?'#ff8f6b':LIME;x.fill()}
    if(s==2){ic(x,0,-ph*.3,pw*.3,p>.75,t);for(let i=0;i<3;i++){const y=-ph*.08+i*ph*.16,on=io(seg(p,.15+i*.2,.27+i*.2)),dir=rtl?-1:1;rr(x,-pw*.4,y-5,pw*.8,10,3);x.fillStyle='#24242e';x.fill();rr(x,dir>0?-pw*.34:pw*.34-pw*.34,y-1.200,pw*.34,2.400,1.200);x.fillStyle='#ffffff66';x.fill();const tx=dir*pw*.24;rr(x,tx-5,y-3,10,6,3);x.fillStyle=mixc('#55555f',LIME,on);x.fill();x.beginPath();x.arc(tx+dir*mix(-2,2,on),y,2.200,0,T);x.fillStyle=on>.5?INK:'#fff';x.fill()}}
    if(s==3){const n=5;for(let i=0;i<30;i++){const f=out(seg(p,i*.012,.2+i*.012)),a=(i%n-2)*pw*.16,y=-ph*.32+(i/n|0)*pw*.17;if(f<=0)continue;x.globalAlpha=f;rr(x,a-pw*.065*f,y-pw*.065*f,pw*.13*f,pw*.13*f,1);x.fillStyle=i==16?LIME:'#ffffff24';x.fill()}x.globalAlpha=1;const f=back(seg(p,.42,.62));if(f>0){x.save();x.translate(0,ph*.31);x.scale(f,f);rr(x,-pw*.42,-6,pw*.84,12,4);x.fillStyle=LIME;x.fill();x.translate(0,.5);x.rotate(Math.sin(t*16)*.25*((t*1.300%1)<.4));x.fillStyle=INK;x.beginPath();x.arc(0,-.5,2.800,Math.PI,0);x.lineTo(3.600,2);x.lineTo(-3.600,2);x.fill();x.beginPath();x.arc(0,2.600,1,0,T);x.fill();x.restore()}}
    x.restore();
  }},
};
const W_MARK=new Path2D('M12 18h8l5 22 6-22h6l6 22 5-22h8l-9 30h-8l-5-19-5 19h-8z');
function mixc(a,b,t){const h=c=>{c=c.slice(1);if(c.length<6)c=[...c].map(q=>q+q).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))},p=h(a),q=h(b);return`rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*t))})`}

const SEC=4.200;
export function film(fig){
  const c=$('canvas',fig),x=c.getContext('2d'),draw=FILMS[fig.dataset.film](),li=$$('li',fig),loop=fig.dataset.loop;let t=1.4,last=0,vis=false,W=160,H=90,k=1,step=-1,hold=false;
  const size=()=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;c.width=r.width*d;c.height=r.height*d;H=r.width>r.height?90:100;k=c.height/H;W=c.width/k;paint()};
  const paint=()=>{const n=4,q=t/SEC,s=Math.min(n-1,q|0);x.setTransform(k,0,0,k,0,0);x.globalAlpha=1;x.fillStyle=INK;x.fillRect(0,0,W,H);x.direction='ltr';draw(x,s,Math.min(1,q-s),t+.001,W,H);if(s!==step){step=s;li.forEach((l,i)=>l.classList.toggle('on',i===s))}li[s]?.style.setProperty('--p',Math.min(1,q-s))};
  const run=now=>{if(!vis)return;const d=Math.min(.05,(now-last)/1000);last=now;t+=d;if(t>=SEC*4)t=0;paint();requestAnimationFrame(run)};
  const seek=v=>{t=v;paint()};
  li.forEach((l,i)=>$('button',l)?.addEventListener('click',()=>seek(i*SEC+(reduce?SEC*.95:0))));
  new ResizeObserver(size).observe(c);
  if(reduce)t=SEC*(loop?3.950:.95);
  else new IntersectionObserver(e=>{const v=e.at(-1).isIntersecting;if(v&&!vis){vis=true;last=performance.now();requestAnimationFrame(run)}vis=v},{rootMargin:'60px'}).observe(c);
  document.fonts?.ready.then(paint);['800 40px Alexandria','700 40px Almarai','800 40px Archivo'].forEach(f=>document.fonts?.load(f,'مA').then(()=>{size()}).catch(()=>{}));
  fig.film={seek:v=>{vis=false;seek(v)},SEC};
}
