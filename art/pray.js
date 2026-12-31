/* prayer times: the usual solar formulas (Meeus), minutes in UTC */
const R=Math.PI/180,sin=d=>Math.sin(d*R),cos=d=>Math.cos(d*R),tan=d=>Math.tan(d*R),ac=x=>Math.acos(x)/R,mod=(a,b)=>((a%b)+b)%b;
// fajr angle, isha angle or minutes after maghrib, small official offsets for sunrise dhuhr asr maghrib
export const METHODS={mwl:[18,17,0,[0,1,0,0]],umm:[18.5,0,90,[0,0,0,0]],egypt:[19.5,17.5,0,[0,1,0,0]],karachi:[18,18,0,[0,1,0,0]],isna:[15,15,0,[0,1,0,0]],diyanet:[18,17,0,[-7,5,4,7]],dubai:[18.2,18.2,0,[-3,3,3,3]],jakim:[20,18,0,[0,1,0,0]]};
export const METHOD_OF=tz=>/Riyadh|Aden/.test(tz)?'umm':/Cairo|Khartoum|Tripoli|Beirut|Damascus/.test(tz)?'egypt':/Karachi|Kolkata|Calcutta|Dhaka|Kabul/.test(tz)?'karachi':/^America/.test(tz)?'isna':/Istanbul/.test(tz)?'diyanet':/Dubai|Muscat/.test(tz)?'dubai':/Kuala|Singapore|Jakarta|Brunei/.test(tz)?'jakim':'mwl';
export function sun(jd){const T=(jd-2451545)/36525,L=mod(280.46646+36000.76983*T,360),M=357.52911+35999.05029*T,C=(1.914602-.004817*T)*sin(M)+.019993*sin(2*M)+.000289*sin(3*M),om=125.04-1934.136*T,lam=L+C-.00569-.00478*sin(om),e=23.439291-.0130042*T+.00256*cos(om),y=tan(e/2)**2,ec=.016708634-.000042037*T;
  return{d:Math.asin(sin(e)*sin(lam))/R,eq:4/R*(y*sin(2*L)-2*ec*sin(M)+4*ec*y*sin(M)*cos(2*L)-.5*y*y*sin(4*L)-1.25*ec*ec*sin(2*M))}}
/* y m d is the local calendar day. Returns Dates, or null for a time the sun never gives that day */
export function times(y,m,d,lat,lon,method='mwl',shade=1,ramadan=false){
  const base=Date.UTC(y,m-1,d),jd=base/864e5+2440587.5,[fa,ia,mins,adj]=METHODS[method];
  const noon=t=>{const s=sun(jd+t/1440);return 720-4*lon-s.eq};let z=noon(720-4*lon);z=noon(z);
  const at=(alt,sg,alt2)=>{let t=z+sg*300;for(let i=0;i<4;i++){const s=sun(jd+t/1440),a=alt2?alt2(s.d):alt,h=ac((sin(a)-sin(lat)*sin(s.d))/(cos(lat)*cos(s.d)));if(isNaN(h))return NaN;t=720-4*lon-s.eq+sg*h*4}return t};
  const rise=at(-.833,-1),set=at(-.833,1),asr=at(0,1,dc=>Math.atan(1/(shade+tan(Math.abs(lat-dc))))/R),night=1440-(set-rise);
  let f=at(-fa,-1),i=mins?set+(ramadan?120:mins):at(-ia,1);
  const lim=(a)=>night*a/60;if(Math.abs(lat)>48||isNaN(f)||isNaN(i)){if(isNaN(f)||rise-f>lim(fa))f=rise-lim(fa);if(!mins&&(isNaN(i)||i-set>lim(ia)))i=set+lim(ia)}
  const D=(t,o=0)=>isNaN(t)?null:new Date(base+Math.round(t+o)*6e4);
  return{fajr:D(f),sunrise:D(rise,adj[0]),dhuhr:D(z,adj[1]),asr:D(asr,adj[2]),maghrib:D(set,adj[3]),isha:D(i,mins?adj[3]:0)};
}
const p2=n=>String(n).padStart(2,'0'),st=d=>d.toISOString().replace(/[-:]|\.\d+/g,'');
export function ics(ev,name,before=0){
  const e=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),enc=new TextEncoder,fold=l=>{let o='',n=0;for(const c of l){const k=enc.encode(c).length;if(n+k>73){o+='\r\n ';n=1}o+=c;n+=k}return o},now=st(new Date);
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wisam Asim//Prayer times//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+e(name),...ev.flatMap(v=>['BEGIN:VEVENT','UID:'+st(v.t)+'-'+v.k+'@wisam-apps.github.io','DTSTAMP:'+now,'DTSTART:'+st(v.t),'DTEND:'+st(new Date(+v.t+6e5)),'SUMMARY:'+e(v.n),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(v.n),`TRIGGER:-PT${before}M`,'END:VALARM','END:VEVENT']),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
export const ramadan=d=>{try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',timeZone:'UTC'}).format(d)==='9'}catch(e){return false}};
