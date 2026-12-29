/* QR encoder, byte mode, error correction H (30%), versions 1 to 20. After ISO/IEC 18004 */
const EC=[0,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28], BL=[0,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25];
const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x=x<<1^(x>>7)*0x11d}
const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=(v/7|0)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};
function rs(data,n){let g=[1];for(let i=0;i<n;i++){const h=Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,EXP[i])});g=h}
  const r=[...data,...Array(n).fill(0)];for(let i=0;i<data.length;i++){const f=r[i];if(f)for(let j=0;j<=n;j++)r[i+j]^=mul(g[j],f)}return r.slice(data.length)}
export function qr(text){
  const b=[...new TextEncoder().encode(text)];let v=1;const cap=v=>raw(v)-EC[v]*BL[v];
  while(v<21&&4+(v<10?8:16)+8*b.length>8*(v<21?cap(v):0))v++; if(v>20)return null;
  const bits=[],put=(x,n)=>{while(n--)bits.push(x>>n&1)};put(4,4);put(b.length,v<10?8:16);b.forEach(x=>put(x,8));
  const C=cap(v)*8;put(0,Math.min(4,C-bits.length));while(bits.length%8)bits.push(0);for(let p=0xec;bits.length<C;p^=0xec^0x11)put(p,8);
  const D=[];for(let i=0;i<C;i+=8)D.push(parseInt(bits.slice(i,i+8).join(''),2));
  const nb=BL[v],ne=EC[v],R=raw(v),short=nb-R%nb,sl=(R/nb|0)-ne,blocks=[];for(let i=0,k=0;i<nb;i++){const l=sl+(i>=short);const d=D.slice(k,k+=l);blocks.push([d,rs(d,ne)])}
  const W=[],own=[];for(let i=0;i<=sl;i++)blocks.forEach(([d],j)=>{if(i<d.length){W.push(d[i]);own.push(j)}});for(let i=0;i<ne;i++)blocks.forEach(([,e],j)=>{W.push(e[i]);own.push(j)});
  const n=v*4+17,M=Array.from({length:n},()=>Array(n).fill(0)),F=Array.from({length:n},()=>Array(n).fill(0)),set=(x,y,d)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=+d;F[y][x]=1}};
  for(let i=0;i<n;i++){set(6,i,i%2<1);set(i,6,i%2<1)}
  for(const[x,y]of[[3,3],[n-4,3],[3,n-4]])for(let j=-4;j<5;j++)for(let i=-4;i<5;i++){const d=Math.max(Math.abs(i),Math.abs(j));set(x+i,y+j,d!==2&&d!==4)}
  const al=[];if(v>1){const k=(v/7|0)+2,s=Math.ceil((v*4+4)/(k*2-2))*2;for(let p=n-7;al.length<k-1;p-=s)al.unshift(p);al.unshift(6)}
  al.forEach((x,i)=>al.forEach((y,j)=>{const e=al.length-1;if(i==0&&j==0||i==0&&j==e||i==e&&j==0)return;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)set(x+a,y+b,Math.max(Math.abs(a),Math.abs(b))!==1)}));
  const fmt=m=>{const d=2<<3|m;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;const f=(d<<10|r)^0x5412,g=i=>f>>i&1;
    for(let i=0;i<6;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,1)};
  fmt(0);if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>11)*0x1f25;const f=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,b=i/3|0;set(a,b,f>>i&1);set(b,a,f>>i&1)}}
  const map=Array.from({length:n},()=>Array(n).fill(-1));let i=0;for(let r=n-1;r>0;r-=2){if(r==6)r=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)==0?n-1-q:q;if(!F[y][x]&&i<W.length*8){M[y][x]=W[i>>3]>>7-(i&7)&1;map[y][x]=i>>3;i++}}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&!MK[m](x,y))M[y][x]^=1};
  const score=()=>{let s=0,dark=0;const line=g=>{let run=0,p=-1,str='';for(let k=0;k<n;k++){const c=g(k);str+=c;if(c===p){run++;if(run==5)s+=3;else if(run>5)s++}else{p=c;run=1}}for(const q of['10111010000','00001011101'])for(let a=str.indexOf(q);a>=0;a=str.indexOf(q,a+1))s+=40};
    for(let a=0;a<n;a++){line(k=>M[a][k]);line(k=>M[k][a])}for(let y=0;y<n;y++)for(let x=0;x<n;x++){dark+=M[y][x];if(x&&y&&M[y][x]==M[y-1][x]&&M[y][x]==M[y][x-1]&&M[y][x]==M[y-1][x-1])s+=3}return s+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10};
  let best=0,low=1e9;for(let m=0;m<8;m++){fmt(m);flip(m);const s=score();if(s<low){low=s;best=m}flip(m)}fmt(best);flip(best);
  return{n,M,map,own,nb,ne,F,v,mask:best};
}
/* share of the repair budget used when these squares are hidden: under 1 the code still reads. The worst block decides */
export function damage(q,hidden){const lost=Array.from({length:q.nb},()=>new Set);let fixed=false;for(let y=0;y<q.n;y++)for(let x=0;x<q.n;x++)if(hidden(x,y)){const w=q.map[y][x];if(w>=0)lost[q.own[w]].add(w);else if(q.F[y][x]&&(x<9&&y<9||x>q.n-9&&y<9||x<9&&y>q.n-9))fixed=true}
  return fixed?9:Math.max(...lost.map(s=>s.size))/(q.ne/2)}
