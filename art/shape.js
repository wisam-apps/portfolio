/* Arabic for programs that cannot join letters: base letters -> presentation forms, then the line is turned around */
const B='ءآأؤإئابةتثجحخدذرزسشصضطظعغ',C='فقكلمنهوىي',F={},ONE='آأؤإاةدذرزوى';let u=0xfe80;
for(const c of B+C){if(c==='ء'){F[c]=[u++];continue}F[c]=ONE.includes(c)?[u,u+1]:[u,u+1,u+2,u+3];u+=ONE.includes(c)?2:4}
const LA={'آ':0xfef5,'أ':0xfef7,'إ':0xfef9,'ا':0xfefb}, mk=/[\u064b-\u065f\u0670]/, S=String.fromCharCode;
const EXTRA={'پ':[0xfb56,0xfb57,0xfb58,0xfb59],'چ':[0xfb7a,0xfb7b,0xfb7c,0xfb7d],'ژ':[0xfb8a,0xfb8b],'گ':[0xfb92,0xfb93,0xfb94,0xfb95],'ک':[0xfb8e,0xfb8f,0xfb90,0xfb91],'ی':[0xfbfc,0xfbfd,0xfbfe,0xfbff]};Object.assign(F,EXTRA);
export function join(t){
  const out=[],L=[];for(const c of t.replace(/[\u200b-\u200f]/g,'')){if(mk.test(c)&&L.length)L.at(-1).m+=c;else L.push({c,m:''})}
  const two=c=>c==='ـ'||F[c]?.length===4, any=c=>c==='ـ'||F[c]?.length>1;
  for(let i=0;i<L.length;i++){const{c,m}=L[i],p=L[i-1]?.c,n=L[i+1]?.c,f=F[c];if(!f){out.push(c+m);continue}
    const a=p&&two(p)&&any(c)&&!L[i-1].cut;
    if(c==='ل'&&LA[n]){out.push(S(LA[n]+(a?1:0))+m+L[i+1].m);L[i+1].cut=1;i++;continue}
    const b=n&&two(c)&&any(n);out.push(S(f[a&&b?3:b?2:a?1:0])+m)}
  return out.join('');
}
const MIR={'(':')',')':'(','[':']',']':'[','{':'}','}':'{','«':'»','»':'«','<':'>','>':'<'};
export function flip(t){return t.split('\n').map(l=>{
  const g=l.match(/[A-Za-z0-9\u00c0-\u024f٠-٩]+(?:[ .,:\/@_%+-]*[A-Za-z0-9\u00c0-\u024f٠-٩]+)*%?|.[\u064b-\u065f\u0670]*/gu)||[];
  return g.reverse().map(x=>MIR[x]||x).join('')}).join('\n')}
export const isAr=t=>/[\u0600-\u06ff]/.test(t);
