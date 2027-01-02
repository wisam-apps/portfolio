/* the thinking behind the third set of tools, no page needed: tested on its own */

/* one order, every cost counted. f: fee %, r: returns %, a returned order pays delivery twice and its product goes back to the shelf */
export function cost(d){
  const r=d.ret/100,f=d.fee/100,fix=d.fixed/Math.max(1,d.orders),parts=[(1-r)*d.buy,d.pack,d.ship,d.ads,f*d.price,r*d.ship+r*d.price,fix],own=(1-r)*d.buy+d.pack+d.ship*(1+r)+d.ads+fix;
  const at=m=>{const k=(1-r)*(1-m)-f;return k>0?own/k:Infinity};
  return{parts,profit:d.price-parts.reduce((a,b)=>a+b,0),floor:at(0),goal:at(d.want/100)};
}

/* where do the people from an ad get lost? the guides are rough and the page says so */
export const GUIDE=[.01,.7,.05,.3];
export function doctor(d){
  const v=d.visits||d.clicks,rate=[d.clicks/d.shown,d.visits/d.clicks,d.carts/v,d.orders/d.carts].map(n=>isFinite(n)?n:0),each=d.orders?d.spend/d.orders:Infinity,max=d.value*d.margin/100;
  let sick='good';
  if(d.clicks<100)sick='few';
  else if(each>max){const s=rate.map((n,i)=>n/GUIDE[i]),low=Math.min(...s);sick=low<1?['ad','load','page','pay'][s.indexOf(low)]:'math'}
  return{rate,each,max,sick};
}

/* hreflang: read the tags of one page and name what is wrong */
const FIX={jp:'ja',cn:'zh',gr:'el',dk:'da',ua:'uk',cz:'cs',sp:'es'},NO={UK:'GB',EU:'',UN:'',LA:''};
export function badCode(c){
  if(/^x-default$/i.test(c))return null;
  const m=c.match(/^([a-z]{2,3})(?:-([a-z]{4}))?(?:-([a-z]{2}))?$/i);if(!m)return'';
  const l=m[1].toLowerCase(),r=m[3]?.toUpperCase(),known=(t,x)=>new Intl.DisplayNames('en',{type:t,fallback:'none'}).of(x);
  if(FIX[l])return c.replace(m[1],FIX[l]);if(!known('language',l))return'';
  if(r&&r in NO&&!(l==='lo'&&r==='LA'))return NO[r]?l+'-'+NO[r]:l;if(r&&!known('region',r))return l;return null;
}
export function hreflang(html,page){
  const at=(t,n)=>t.match(new RegExp('\\s'+n+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')','i'))?.slice(1).find(x=>x!==undefined)?.trim(),
    L=(html.match(/<(?:xhtml:)?link\b[^>]*>/gi)||[]).map(t=>[at(t,'hreflang'),at(t,'href')||'']).filter(q=>q[0]!==undefined),out=[],seen=new Map;
  if(!L.length)return[['none','']];
  for(const[c,u]of L){const b=badCode(c);if(b!==null)out.push(['code',c+(b?' → '+b:'')]);if(!/^https?:\/\//i.test(u))out.push(['abs',u||c]);const k=c.toLowerCase();if(seen.has(k)&&seen.get(k)!==u)out.push(['dup',c]);seen.set(k,u)}
  if(!seen.has('x-default'))out.push(['xdef','']);
  const same=u=>u.trim().replace(/#.*$/,'');if(page&&!L.some(q=>same(q[1])===same(page)))out.push(['self',page]);
  return out;
}

/* files -> one zip, stored without packing */
const TAB=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?3988292384^n>>>1:n>>>1;return n>>>0});
export function zip(files){
  const E=new TextEncoder,parts=[],dir=[];let at=0,n=0;
  for(const[name,data]of files){const nm=E.encode(name),d=typeof data==='string'?E.encode(data):data;let c=-1;for(const b of d)c=TAB[(c^b)&255]^c>>>8;c=(c^-1)>>>0;
    const h=new DataView(new ArrayBuffer(30));[[0,67324752,4],[4,20],[6,2048],[8,0],[10,0],[12,33],[14,c,4],[18,d.length,4],[22,d.length,4],[26,nm.length],[28,0]].forEach(([o,v,w])=>w?h.setUint32(o,v,true):h.setUint16(o,v,true));
    const e=new DataView(new ArrayBuffer(46));[[0,33639248,4],[4,20],[6,20],[8,2048],[14,33],[16,c,4],[20,d.length,4],[24,d.length,4],[28,nm.length],[42,at,4]].forEach(([o,v,w])=>w?e.setUint32(o,v,true):e.setUint16(o,v,true));
    parts.push(new Uint8Array(h.buffer),nm,d);dir.push(new Uint8Array(e.buffer),nm);at+=30+nm.length+d.length;n++}
  const size=dir.reduce((a,b)=>a+b.length,0),z=new DataView(new ArrayBuffer(22));[[0,101010256,4],[8,n],[10,n],[12,size,4],[16,at,4]].forEach(([o,v,w])=>w?z.setUint32(o,v,true):z.setUint16(o,v,true));
  const all=[...parts,...dir,new Uint8Array(z.buffer)],out=new Uint8Array(all.reduce((a,b)=>a+b.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length}return out;
}

/* rows of [text | number | {f: formula, v: value}] -> a real Excel file with living formulas */
export function xlsx(rows,rtl){
  const x=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',N='http://schemas.openxmlformats.org/',M=`${N}spreadsheetml/2006/main`,R=`${N}officeDocument/2006/relationships`,P=`${N}package/2006/`;
  const cell=(c,i,j)=>{const a='AB'[j]+(i+1);return typeof c==='string'?`<c r="${a}" t="inlineStr"><is><t>${x(c)}</t></is></c>`:typeof c==='number'?`<c r="${a}" s="1"><v>${c}</v></c>`:`<c r="${a}" s="2"><f>${x(c.f)}</f>${isFinite(c.v)?`<v>${c.v}</v>`:''}</c>`};
  return zip([['[Content_Types].xml',`${H}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
  ['_rels/.rels',`${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="1" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`${H}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF4C9"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD4FF3F"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fillId="2" applyFill="1"/><xf xfId="0" numFmtId="4" fontId="1" fillId="3" applyNumberFormat="1" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`],
  ['xl/worksheets/sheet1.xml',`${H}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"${rtl?' rightToLeft="1"':''}/></sheetViews><cols><col min="1" max="1" width="46" customWidth="1"/><col min="2" max="2" width="18" customWidth="1"/></cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((c,j)=>cell(c,i,j)).join('')}</row>`).join('')}</sheetData></worksheet>`]]);
}
