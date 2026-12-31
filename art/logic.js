/* the thinking behind the newer tools, no page needed: tested on its own */
import {sun} from './pray.js?2';
const R=Math.PI/180,mod=(a,b)=>((a%b)+b)%b;

/* Arabic marks */
export const MARKS=/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed\u08d3-\u08e1\u08e3-\u08ff]/g;
export function clean(t,o={}){
  let s=t.normalize('NFC').replace(MARKS,''); // NFC first: a hamza typed apart joins its letter and is not lost as a mark
  if(o.tat)s=s.replace(/\u0640/g,''); if(o.alef)s=s.replace(/[أإآٱ]/g,'ا'); if(o.ya)s=s.replace(/ى/g,'ي'); if(o.ta)s=s.replace(/ة/g,'ه'); return s;
}

/* the way to Mecca */
export const KAABA=[21.4225,39.8262];
export function qibla(la,lo){const[a,b]=KAABA,d=(b-lo)*R,p=la*R,q=a*R;return{deg:mod(Math.atan2(Math.sin(d)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(d))/R,360),
  km:12742*Math.asin(Math.sqrt(Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(d/2)**2))}}
export function sunAt(date,la,lo){const jd=date/864e5+2440587.5,s=sun(jd),t=mod(+date/6e4,1440),H=((t+s.eq+4*lo)/4-180)*R,p=la*R,d=s.d*R;
  return{az:mod(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(p)-Math.tan(d)*Math.cos(p))/R+180,360),alt:Math.asin(Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H))/R}}
/* a compass points to magnetic north. IGRF-14 (IAGA, public), degree 10: "g h" for 2025 then yearly change, rows n,m */
const IGRF='-29350 0 12.6,-1410.3 4545.5 10 -21.5,-2556.2 0 -11.2,2950.9 -3133.6 -5.3 -27.3,1648.7 -814.2 -8.3 -11.1,1360.9 0 -1.5,-2404.2 -56.9 -4.4 3.8,1243.8 237.6 0.4 -0.2,453.4 -549.6 -15.6 -3.9,894.7 0 -1.7,799.6 278.6 -2.3 -1.3,55.8 -134 -5.8 4.1,-281.1 212 5.4 1.6,12 -375.4 -6.8 -4.1,-232.9 0 0.6,369 45.3 1.3 -0.5,187.2 220 0 2.1,-138.7 -122.9 0.7 0.5,-141.9 42.9 2.3 1.7,20.9 106.2 1 1.9,64.3 0 -0.2,63.8 -18.4 -0.3 0.3,76.7 16.8 0.8 -1.6,-115.7 48.9 1.2 -0.4,-40.9 -59.8 -0.8 0.8,14.9 10.9 0.4 0.7,-60.8 72.8 0.9 0.9,79.6 0 -0.1,-76.9 -48.9 -0.1 0.6,-8.8 -14.4 -0.1 0.5,59.3 -1 0.5 -0.7,15.8 23.5 -0.1,2.5 -7.4 -0.8 -0.9,-11.2 -25.1 -0.8 0.5,14.3 -2.2 0.9 -0.3,23.1 0 -0.1,10.9 7.2 0.2 -0.3,-17.5 -12.6 0 0.4,2 11.5 0.4 -0.3,-21.8 -9.7 -0.1 0.4,16.9 12.7 0.3 -0.5,14.9 0.7 0.1 -0.6,-16.8 -5.2 0 0.3,1 3.9 0.3 0.2,4.7,8 -24.8,3 12.1,-0.2 8.3,-2.5 -3.4,-13.1 -5.3,2.4 7.2,8.6 -0.6,-8.7 0.8,-12.8 9.8,-1.3,-6.4 3.3,0.2 0.1,2 2.5,-1 5.4,-0.5 -9,-0.9 0.4,1.5 -4.2,0.9 -3.8,-2.6 0.9,-3.9 -9'.split(',').map(r=>{const v=r.split(' ').map(Number);return[v[0],v[1]||0,v[2]||0,v[3]||0]});
export function declination(la,lo,year){
  // geodetic to geocentric, sea level
  const a=6378.137,b=6356.752,p=la*R,N=a*a/Math.hypot(a*Math.cos(p),b*Math.sin(p)),x=N*Math.cos(p),z=N*b*b/a/a*Math.sin(p),r=Math.hypot(x,z),ct=z/r,st=Math.max(1e-6,x/r),dt=year-2025,L=lo*R;
  const P=[[1]],D=[[0]];let Bt=0,Bp=0,Br=0,i=0; // Schmidt semi normalised functions and their slope
  for(let n=1;n<=10;n++){P[n]=[];D[n]=[];for(let m=0;m<=n;m++){
    if(n===m){const k=n===1?1:Math.sqrt(1-1/(2*n));P[n][n]=k*st*P[n-1][n-1];D[n][n]=k*(st*D[n-1][n-1]+ct*P[n-1][n-1])}
    else{const k=Math.sqrt(n*n-m*m),q=n-1>m?Math.sqrt((n-1)**2-m*m):0,p2=n-1>m?P[n-2][m]:0,d2=n-1>m?D[n-2][m]:0;P[n][m]=((2*n-1)*ct*P[n-1][m]-q*p2)/k;D[n][m]=((2*n-1)*(ct*D[n-1][m]-st*P[n-1][m])-q*d2)/k}
    const c=IGRF[i++],g=c[0]+c[2]*dt,h=c[1]+c[3]*dt,f=(6371.2/r)**(n+2),C=Math.cos(m*L),S=Math.sin(m*L);
    Br+=f*(n+1)*(g*C+h*S)*P[n][m];Bt-=f*(g*C+h*S)*D[n][m];Bp-=f*m*(-g*S+h*C)*P[n][m]/st}}
  const e=p-Math.asin(ct),X=-Bt*Math.cos(e)-Br*Math.sin(e);return Math.atan2(Bp,X)/R;
}

/* may this robot open this address? (RFC 9309: its own group, else *, and the longest rule wins) */
export function allowed(txt,bot,path='/'){
  const G=[];let g=null,open=false;
  for(const l of txt.split(/\r?\n/)){const m=l.replace(/#.*/,'').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);if(!m)continue;const k=m[1].toLowerCase();
    if(k==='user-agent'){if(!open)G.push(g={a:[],r:[]});g.a.push(m[2].toLowerCase());open=true}
    else if(k==='allow'||k==='disallow'){open=false;if(g&&m[2])g.r.push([k==='allow',m[2]])}}
  const b=bot.toLowerCase(),own=G.filter(x=>x.a.includes(b)),use=own.length?own:G.filter(x=>x.a.includes('*'));let best=-1,ok=true;
  for(const[y,p]of use.flatMap(x=>x.r)){const re=new RegExp('^'+p.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\$(?!$)/g,'\\$'));if(re.test(path)&&(p.length>best||p.length===best&&y)){best=p.length;ok=y}}
  return ok;
}
