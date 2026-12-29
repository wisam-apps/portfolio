import {$,$$} from './kit.js';
import {film} from './films.js';
$$('[data-film]').forEach(film);
$$('.lg a').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('lang',a.lang)}catch(e){}}));
document.addEventListener('click',e=>{const d=$('.lg');if(d.open&&!d.contains(e.target))d.open=false});
const el=$('#tool');
if(el){const D=JSON.parse($('#S').textContent),go=()=>import('./tools.js').then(m=>m.TOOLS[el.dataset.tool](el,D.S,D.U));
  if(location.hash==='#tool')go();else new IntersectionObserver((e,o)=>{if(e.at(-1).isIntersecting){o.disconnect();go()}},{rootMargin:'900px'}).observe(el)}
