// node tools/logic.test.mjs : the sums behind the free tools
import assert from 'assert/strict';
import {clean,qibla,sunAt,declination,allowed} from '../art/logic.js';
const near=(a,b,e,n)=>assert(Math.abs(a-b)<=e,`${n}: ${a} should be ${b}`);
assert.equal(clean('الْعِلْمُ نُورٌ'),'العلم نور');assert.equal(clean('ا\u0654كل'),'أكل');assert.equal(clean('إلى مدرســة أحمد',{tat:1,alef:1,ya:1,ta:1}),'الي مدرسه احمد');
near(qibla(51.5074,-.1278).deg,118.99,.1,'London');near(qibla(40.7128,-74.006).deg,58.48,.1,'New York');near(qibla(-6.2088,106.8456).deg,295.15,.1,'Jakarta');
// the sun stands over the Kaaba on 27 or 28 May at 12:18 in Mecca, so it shows the qibla everywhere it is up
const s=new Date(Date.UTC(2026,4,28,9,18));for(const[a,b]of[[51.5,-.13],[30.04,31.24],[3.14,101.69]])near(sunAt(s,a,b).az,qibla(a,b).deg,.7,'sun over Mecca');near(sunAt(s,21.4225,39.8262).alt,90,.6,'overhead');
assert(!allowed('User-agent: *\nDisallow: /','GPTBot'));assert(allowed('User-agent: *\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /','OAI-SearchBot'));assert(allowed('User-agent: *\nDisallow:','x'));assert(allowed('User-agent: *\nDisallow: /admin/','x'));assert(!allowed('User-agent: a\nUser-agent: GPTBot\nDisallow: /','gptbot'));assert(allowed('','x'));
for(const[n,a,b]of[['London',51.5,-.13],['New York',40.71,-74],['Sydney',-33.87,151.2],['Cape Town',-33.92,18.42],['Mecca',21.42,39.83],['Tokyo',35.68,139.65],['Oslo',59.91,10.75]])console.log(n,declination(a,b,2027).toFixed(2));
console.log('ok');
