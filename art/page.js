import {$,$$} from './kit.js?2';
import {film,FILMS} from './films.js?2';
const F=$$('[data-film]'),el=$('#tool');
if(F.some(f=>!FILMS[f.dataset.film]))await import('./films2.js');
if(F.some(f=>!FILMS[f.dataset.film]))await import('./films3.js');
F.forEach(film);
$$('.lg a').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('lang',a.lang)}catch(e){}}));
document.addEventListener('click',e=>{const d=$('.lg');if(d.open&&!d.contains(e.target))d.open=false});
if(el){const D=JSON.parse($('#S').textContent),k=el.dataset.tool,go=()=>(/^(fix|name|logo|qr|adhan)$/.test(k)?import('./tools.js?3'):/^(tash|gpt|draw|wa|qibla)$/.test(k)?import('./tools2.js?2'):import('./tools3.js')).then(m=>m.TOOLS[k](el,D.S,D.U));
  if(location.hash==='#tool')go();else new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){o.disconnect();go()}},{rootMargin:'900px'}).observe(el)}
