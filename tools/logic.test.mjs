// node tools/logic.test.mjs : the sums behind the free tools
import assert from 'assert/strict';
import {writeFileSync} from 'fs';
import {cost,doctor,hreflang,badCode,zip,xlsx} from '../art/logic3.js';
import {clean,qibla,sunAt,declination,allowed} from '../art/logic.js';
const near=(a,b,e,n)=>assert(Math.abs(a-b)<=e,`${n}: ${a} should be ${b}`);
assert.equal(clean('الْعِلْمُ نُورٌ'),'العلم نور');assert.equal(clean('ا\u0654كل'),'أكل');assert.equal(clean('إلى مدرســة أحمد',{tat:1,alef:1,ya:1,ta:1}),'الي مدرسه احمد');
near(qibla(51.5074,-.1278).deg,118.99,.1,'London');near(qibla(40.7128,-74.006).deg,58.48,.1,'New York');near(qibla(-6.2088,106.8456).deg,295.15,.1,'Jakarta');
// the sun stands over the Kaaba on 27 or 28 May at 12:18 in Mecca, so it shows the qibla everywhere it is up
const s=new Date(Date.UTC(2026,4,28,9,18));for(const[a,b]of[[51.5,-.13],[30.04,31.24],[3.14,101.69]])near(sunAt(s,a,b).az,qibla(a,b).deg,.7,'sun over Mecca');near(sunAt(s,21.4225,39.8262).alt,90,.6,'overhead');
assert(!allowed('User-agent: *\nDisallow: /','GPTBot'));assert(allowed('User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /','OAI-SearchBot'));assert(allowed('User-agent: *\nDisallow:','x'));assert(allowed('User-agent: *\nDisallow: /admin/','x'));assert(!allowed('User-agent: a\nUser-agent: GPTBot\nDisallow: /','gptbot'));assert(allowed('','x'));
for(const[n,a,b]of[['London',51.5,-.13],['New York',40.71,-74],['Sydney',-33.87,151.2],['Cape Town',-33.92,18.42],['Mecca',21.42,39.83],['Tokyo',35.68,139.65],['Oslo',59.91,10.75]])console.log(n,declination(a,b,2027).toFixed(2));
// third set
const C={buy:20,pack:2,ship:8,ads:10,fee:3,ret:10,fixed:0,orders:100,price:100,want:20},k=cost(C);near(k.parts.reduce((a,b)=>a+b,0)+k.profit,100,1e-9,'parts make the price');
near(cost({...C,price:k.floor}).profit,0,1e-9,'the floor earns nothing');const g=cost({...C,price:k.goal});near(g.profit/(k.goal*.9),.2,1e-9,'the goal keeps its margin');assert.equal(cost({...C,ret:60,fee:45}).floor,Infinity);
const A={spend:500,shown:60000,clicks:900,visits:700,carts:14,orders:3,value:60,margin:40};assert.equal(doctor(A).sick,'page');assert.equal(doctor({...A,clicks:50}).sick,'few');assert.equal(doctor({...A,visits:200,carts:20}).sick,'load');assert.equal(doctor({...A,carts:60}).sick,'pay');assert.equal(doctor({...A,orders:40}).sick,'good');assert.equal(doctor({...A,carts:50,orders:16}).sick,'math');assert.equal(doctor({...A,shown:400000,carts:50,orders:16}).sick,'ad');
const tag=(c,u)=>`<link rel="alternate" hreflang="${c}" href="${u}">`,keys=(h,p)=>hreflang(h,p).map(q=>q[0]).join();
assert.equal(keys(tag('en','https://a.co/')+tag('ar','https://a.co/ar/')+tag('x-default','https://a.co/'),'https://a.co/ar/'),'');assert.equal(keys(tag('en-UK','https://a.co/')+tag('ar','/ar/'),'https://a.co/de/'),'code,abs,xdef,self');assert.equal(keys('<p>',''),'none');
for(const[c,w]of[['en-UK','en-GB'],['jp','ja'],['zh-Hant-TW',null],['pt-BR',null],['uk',null],['es-419',''],['qx',''],['ms',null],['my',null]])assert.equal(badCode(c),w,c);
if(process.argv[2]){writeFileSync(process.argv[2]+'/t.zip',zip([['a/مرحبا.txt','سلام'],['b.bin',new Uint8Array([1,2,3])]]));writeFileSync(process.argv[2]+'/t.xlsx',xlsx([['سعر & "x"',5],['ضعف',{f:'B1*2',v:10}]],true))}
console.log('ok');
