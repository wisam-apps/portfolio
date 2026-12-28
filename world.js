/* The world. Meroe and the Nile, drawn live on your graphics card.
   No video, no images, no library. This file is all of it. */

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(std140) uniform W { mat4 V, I, L, S0, S1; vec4 eye, sun, key, kc, res, cc, jit, pyr[13]; };
uniform sampler2D NO, HN, HF, SK, M0, M1, RF, A, B, C;
const float PI = 3.14159265;
#define sat(x) clamp(x, 0., 1.)

/* ---------- noise ---------- */
float n2(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3. - 2.*f); return textureLod(NO, (i + f + .5)/256., 0.).x; }
float fb(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 5; i++){ s += a*n2(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 7.3; a *= .5; } return s/.97; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p + 5.588238*mod(res.z, 64.), vec2(.06711056, .00583715)))); }
float h1(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }

/* ---------- the land: river, fields, dunes, far mesas ---------- */
float shore(vec2 p){ return abs(p.y + 70. - 26.*sin(p.x*.0045 + .5) - 9.*sin(p.x*.013)) - 64.; }
vec4 land(vec2 p){ vec2 q = (p - vec2(0, 145))/1100.; return max(abs(q.x), abs(q.y)) < .495 ? textureLod(HN, q + .5, 0.) : textureLod(HF, (p - vec2(0, 145))/14000. + .5, 0.); }

/* ---------- the sky is computed once per sun position, then looked up ---------- */
vec2 suv(vec3 d){
  float e = asin(clamp(d.y, -1., 1.)), a = acos(clamp(dot(normalize(d.xz + 1e-5), normalize(sun.xz)), -1., 1.));
  return vec2(a/PI, .5 + .5*sign(e)*sqrt(abs(e)/(PI*.5)));
}
vec3 air(vec3 d, float lod){ return textureLod(SK, suv(d), lod).rgb; }
float hg(float c, float g){ return (1. - g*g)/(4.*PI*pow(1. + g*g - 2.*g*c, 1.5)); }
`;

const LIGHT = `
/* ---------- soft shadows: the further the caster, the softer the edge ---------- */
float tap(sampler2D m, vec2 u, float z){ return step(z, textureLod(m, u, 0.).x); }
float soft(sampler2D m, vec3 c, float span, float rnd){
  float r = min(3.2, span*.02), z = c.z, sum = 0., cnt = 0.; vec2 px = vec2(r/span);
  for(int i = 0; i < 5; i++){ float a = float(i)*2.4 + rnd*6.283, q = sqrt((float(i) + .5)/5.); float d = textureLod(m, c.xy + vec2(cos(a), sin(a))*q*px, 0.).x; if(d < z){ sum += d; cnt++; } }
  if(cnt < .5) return 1.;
  float w = clamp((z - sum/cnt)*1500.*.016, span*.0007, r); float s = 0.;
  for(int i = 0; i < 8; i++){ float a = float(i)*2.4 + rnd*6.283 + 1., q = sqrt((float(i) + .5)/8.); s += tap(m, c.xy + vec2(cos(a), sin(a))*q*w/span, z); }
  return s/8.;
}
float shadow(vec3 P, vec3 N){
  float rnd = ign(gl_FragCoord.xy); vec3 q = P + N*.07 + key.xyz*.05;
  vec3 c = (S0*vec4(q, 1)).xyz*.5 + .5; vec2 e = abs(c.xy - .5);
  if(max(e.x, e.y) < .47) return soft(M0, c, 130., rnd);
  c = (S1*vec4(P + N*.4 + key.xyz*.25, 1)).xyz*.5 + .5; e = abs(c.xy - .5);
  return max(e.x, e.y) < .49 ? soft(M1, c, 700., rnd) : 1.;
}
float hard(vec3 P){
  vec3 c = (S0*vec4(P, 1)).xyz*.5 + .5; vec2 e = abs(c.xy - .5); if(max(e.x, e.y) < .48) return tap(M0, c.xy, c.z - .0002);
  c = (S1*vec4(P, 1)).xyz*.5 + .5; e = abs(c.xy - .5); return max(e.x, e.y) < .49 ? tap(M1, c.xy, c.z - .0004) : 1.;
}
/* ---------- sun or moon, plus the sky, plus light bounced off the sand ---------- */
vec3 lit(vec3 alb, vec3 N, float ndl, float sh, float ao){
  vec3 sky = air(normalize(N + vec3(0, .7, 0)), 5.)*.95 + air(vec3(0, 1, 0), 4.)*.3 + cc.w*vec3(.3, .5, 1.05);
  vec3 bounce = kc.rgb*vec3(.55, .36, .2)*max(key.y, 0.)*.42*(.62 - .5*N.y);
  return alb*(kc.rgb*ndl*sh + (sky + bounce)*ao);
}
`;

const BAKE = COMMON + `
in vec2 uv; out vec4 o; uniform vec4 k;
float nq(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6. - 15.) + 10.); ivec2 c = ivec2(i);
  float a = texelFetch(NO, c & 255, 0).x, b = texelFetch(NO, (c + ivec2(1, 0)) & 255, 0).x, d = texelFetch(NO, (c + ivec2(0, 1)) & 255, 0).x, e = texelFetch(NO, (c + 1) & 255, 0).x;
  return mix(mix(a, b, f.x), mix(d, e, f.x), f.y); }
float fq(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 6; i++){ s += a*nq(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 7.3; a *= .5; } return s; }
/* a dune climbs slowly with the wind, then drops off a sharp crest */
float dune(vec2 p, float l){
  float along = dot(p, vec2(-.42, .91)), u = dot(p, vec2(.91, .42))/l + nq(vec2(along/l*.45, 3.7))*1.7 + nq(p/l*.9)*.35, f = fract(u);
  float a = smoothstep(.12, .8, nq(vec2(floor(u)*5.31 + 2.5, along/l*.38)));
  return a*(f < .76 ? pow(f/.76, 1.7) : pow((1. - f)/.24, 1.3));
}
float H(vec2 p){
  float s = shore(p); if(s < 0.) return max(-5., s*.11);
  float calm = smoothstep(80., 175., length((p - vec2(0, 140))*vec2(.72, 1.))), sand = smoothstep(38., 95., s);
  float h = 1.5*(1. - exp(-s/6.)) + smoothstep(16., 74., s)*3.6;
  h += sand*(dune(p, 82.)*12.*mix(.06, 1., calm) + dune(p.yx + 40., 27.)*1.7*mix(.25, 1., calm) + (fq(p*.018) - .5)*3.*mix(.35, 1., calm));
  float r = length(p - vec2(0, 140)), open = p.y > 0. ? mix(.0, 1., smoothstep(.06, .34, abs(p.x/p.y + .02))) : 1., far = smoothstep(1300., 2300., r)*smoothstep(150., 700., s)*open, m = fq(p*.00052 + 1.7);
  h += far*(smoothstep(.47, .545, m)*95. + smoothstep(.55, .585, m)*85. + smoothstep(.62, .64, m)*60. + (fq(p*.006) - .5)*34.);
  return h;
}
void main(){ vec2 p = (uv - .5)*k.x + vec2(0, 145); float e = k.x/1024.*.6, h = H(p); o = vec4(h, (H(p - vec2(e, 0)) - H(p + vec2(e, 0)))/(2.*e), (H(p - vec2(0, e)) - H(p + vec2(0, e)))/(2.*e), shore(p)); }`;

/* light scattered by air, dust and ozone: this is why the sunset is red */
const SKYLUT = COMMON + `
in vec2 uv; out vec4 o;
const float RE = 6.36e6; const vec3 BR = vec3(5.8, 13.5, 33.1)*1e-6; const vec3 OZ = vec3(.65, 1.88, .085)*2.1e-6;
float hit(vec3 p, vec3 d, float r){ float b = dot(p, d), c = dot(p, p) - r*r, h = b*b - c; return h < 0. ? -1. : -b + sqrt(h); }
vec3 dens(vec3 p){ float h = max(length(p) - RE, 0.); return vec3(exp(-h/8000.), exp(-h/1300.), max(0., 1. - abs(h - 25000.)/15000.)); }
vec3 ext(vec3 d){ return BR*d.x + 1.1e-5*d.y + OZ*d.z; }
void main(){
  float a = uv.x*PI, v = uv.y*2. - 1., e = sign(v)*v*v*PI*.5, s = asin(sun.y);
  vec3 d = vec3(cos(e)*cos(a), sin(e), cos(e)*sin(a)), l = vec3(cos(s), sin(s), 0), p = vec3(0, RE + 30., 0);
  float t = hit(p, d, 6.46e6); float b = dot(p, d), h = b*b - dot(p, p) + RE*RE; bool gr = h > 0. && b < 0.; if(gr) t = -b - sqrt(h);
  float mu = dot(d, l), pr = .0597*(1. + mu*mu), pm = hg(mu, .78)*.8 + hg(mu, .3)*.2; vec3 tr = vec3(1), L = vec3(0); float t0 = 0.;
  for(int i = 0; i < 28; i++){
    float x = (float(i) + 1.)/28., t1 = t*x*x, dt = t1 - t0; vec3 q = p + d*(t0 + dt*.5); t0 = t1; vec3 n = dens(q), T = exp(-ext(n)*dt);
    vec3 od = vec3(0); float ts = hit(q, l, 6.46e6), bb = dot(q, l), hh = bb*bb - dot(q, q) + RE*RE;
    float vis = (hh > 0. && bb < 0.) ? 0. : 1.; for(int j = 0; j < 6; j++){ float y = (float(j) + .5)/6.; od += dens(q + l*ts*y*y)*2.*y/6.*ts; }
    vec3 sT = exp(-ext(od))*vis, sc = BR*n.x*pr + 8e-6*n.y*pm;
    vec3 ms = (BR*n.x + 8e-6*n.y)*.045*(sT + vec3(.35, .5, .8)*(smoothstep(-.1, .25, l.y) + .12*smoothstep(-.3, -.1, l.y))*.36);
    L += tr*(sT*sc + ms)*dt; tr *= T;
  }
  if(gr) L += tr*vec3(.3, .2, .12)*max(l.y, 0.)*.32;
  o = vec4(L*20., 1);
}`;

const FULL = COMMON + `out vec2 uv; void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv*2. - 1., 1, 1); }`;

const LANDV = COMMON + `
layout(location = 0) in vec2 g; uniform vec4 k; out vec3 P;
void main(){
  vec2 p = k.x > 2000. ? sign(g)*pow(abs(g), vec2(2.2))*k.x*.5 + vec2(0, 145) : g*k.x*.5 + vec2(0, 145); float h = land(p).x;
  vec2 q = abs(p - vec2(0, 145)); if(k.x > 2000. && max(q.x, q.y) < 530.) h -= 60.;
  P = vec3(p.x, h, p.y); gl_Position = V*vec4(P, 1);
}`;

const LANDF = COMMON + LIGHT + `
in vec3 P; out vec4 o;
void main(){
  if(res.w > 0. && P.y < 0.) discard;
  vec4 h = land(P.xz); vec3 N = normalize(vec3(h.y, 1, h.z)), E = eye.xyz - P; float D = length(E), s = h.w, px = D*jit.z; vec2 p = P.xz; E /= D;
  float grain = n2(p*.7), big = fb(p*.021), rock = smoothstep(.75, .55, N.y)*smoothstep(900., 1300., length(p));
  float green = smoothstep(2., 6., s + big*4.)*smoothstep(46., 22., s + (big - .5)*34.), wet = smoothstep(3.4, .2, s + grain*1.2);
  /* wind ripples, only where a pixel is small enough to hold them */
  float r1 = (1. - smoothstep(.03, .12, px))*(1. - green)*(1. - wet)*(1. - rock);
  if(r1 > 0.){ float ph = dot(p, vec2(16., 7.)) + n2(p*.55)*7. + n2(p*.13)*16.; ph += .5*sin(ph); float a = (.05 + .24*smoothstep(.3, .75, n2(p*.09 + 5.)))*r1; N.xz += vec2(.91, .4)*cos(ph)*a; }
  float r2 = 1. - smoothstep(.3, 1.4, px); if(r2 > 0.){ vec2 w = p*.23; float a = fb(w), b = fb(w + vec2(.3, 0)), c = fb(w + vec2(0, .3)); N.xz += vec2(a - b, a - c)*mix(.42, 1.6, green)*r2; }
  N = normalize(N);
  vec3 alb = mix(vec3(.5, .29, .135), vec3(.63, .41, .215), sat(big*1.5 - .25)); alb *= .86 + .28*mix(.5, grain, 1. - smoothstep(.3, 2., px));
  float grit = smoothstep(.56, .74, fb(p*.05 + 9.))*(1. - smoothstep(60., 150., length(p - vec2(0, 140)))); alb = mix(alb, vec3(.23, .145, .09), grit*.65);
  float st = smoothstep(.83, .9, n2(p*2.3))*grit*(1. - smoothstep(.1, .4, px)); alb *= 1. - .5*st;
  vec2 plot = floor(p/vec2(27., 15.) + n2(p*.05)*.6); float crop = h1(vec3(plot, 3.)), row = .5 + .5*sin(p.y*4.2 + crop*9.); row = mix(.6, row, 1. - smoothstep(.1, .5, px));
  vec3 veg = mix(vec3(.035, .062, .014), vec3(.115, .13, .03), crop)*(.45 + .9*n2(p*1.7))*(.5 + .6*row); veg = mix(veg, vec3(.13, .085, .05), smoothstep(.62, .8, h1(vec3(plot, 8.))));
  alb = mix(alb, veg, green); alb = mix(alb, vec3(.085, .055, .035), wet*.85);
  if(rock > 0.){ float ly = n2(vec2(P.y*.11 + fb(p*.004)*3., 1.)); alb = mix(alb, mix(vec3(.2, .115, .07), vec3(.38, .23, .14), ly), rock); }
  float ao = 1.; for(int i = 0; i < 13; i++){ vec2 q = abs(p - pyr[i].xy); float d = max(max(q.x, q.y) - pyr[i].z, 0.); ao *= 1. - .6*exp(-d/(pyr[i].z*.4)); }
  float sh = shadow(P, N), nl = max(dot(N, key.xyz), 0.); nl = mix(nl, sqrt(nl)*.8, .25);
  vec3 c = lit(alb, N, nl, sh, ao);
  vec3 Hf = normalize(E + key.xyz); float f = pow(1. - max(dot(E, Hf), 0.), 5.); c += kc.rgb*sh*nl*wet*(.04 + f)*pow(max(dot(N, Hf), 0.), 90.)*6.;
  float gl = step(.9965, h1(floor(vec3(p*46., 1.))))*r1*pow(max(dot(N, Hf), 0.), 14.); c += kc.rgb*gl*sh*1.6;
  o = vec4(c, 1);
}`;

const BLOCKV = COMMON + `
layout(location = 0) in vec3 p; layout(location = 1) in vec3 n; layout(location = 2) in vec4 a; layout(location = 3) in vec4 b;
out vec3 P, Q, Nf; flat out vec4 S;
void main(){
  float loose = step(50., b.w), yaw = b.w - 100.*loose; vec3 q = p*b.xyz, m = n; vec3 c = a.xyz;
  if(loose > 0.){ float t = fract(a.w*7.13)*1.2 - .6, u = fract(a.w*3.77)*1. - .5; mat2 r = mat2(cos(t), sin(t), -sin(t), cos(t)), w = mat2(cos(u), sin(u), -sin(u), cos(u)); q.xy = r*q.xy; m.xy = r*m.xy; q.yz = w*q.yz; m.yz = w*m.yz; c.y += land(c.xz).x; }
  mat2 r = mat2(cos(yaw), sin(yaw), -sin(yaw), cos(yaw)); q.xz = r*q.xz; m.xz = r*m.xz;
  P = c + q; Q = p; Nf = m; S = vec4(b.xyz, a.w); gl_Position = V*vec4(P, 1);
}`;

const BLOCKF = COMMON + LIGHT + `
in vec3 P, Q, Nf; flat in vec4 S; out vec4 o;
void main(){
  if(res.w > 0. && P.y < 0.) discard;
  vec3 N = normalize(Nf), E = eye.xyz - P; float D = length(E), px = D*jit.z, near = 1. - smoothstep(.04, .22, px); E /= D;
  /* worn edges catch the light */
  vec3 e = (1. - abs(Q))*S.xyz; vec3 an = abs(N); float ed = .07 + .06*fract(S.w*91.);
  vec3 w = (1. - smoothstep(0., ed, e))*step(an, vec3(.7)); N = normalize(N + sign(Q)*w*.75*near);
  vec2 q = an.x > .6 ? P.zy : an.y > .6 ? P.xz : P.xy; float g = n2(q*5.) , g2 = n2(q*17.), str = n2(vec2(q.x*.35, P.y*7. + S.w*50.));
  N = normalize(N + near*vec3(n2(q*9.) - .5, n2(q*9. + 40.) - .5, n2(q*9. + 80.) - .5)*.5);
  float seed = fract(S.w*13.7); vec3 alb = mix(vec3(.34, .195, .095), vec3(.53, .335, .175), seed); alb = mix(alb, vec3(.27, .165, .1), step(.88, fract(S.w*37.))*.6);
  alb *= .72 + .3*str + .26*g*near + .14*(1. - near); alb *= 1. - near*.35*smoothstep(.62, .9, g2);
  float stain = fb(vec2((P.x + P.z)*.16, P.y*.045)); alb *= .74 + .5*stain;
  float up = smoothstep(.6, .9, Nf.y), hgt = P.y - land(P.xz).x, drift = smoothstep(2.6 + 2.*stain, .2, hgt + g*.8);
  alb = mix(alb, vec3(.55, .34, .17), max(up*.55, drift*.75));
  float joint = mix(1., .6 + .4*smoothstep(0., .07, min(e.x > 0. && an.x < .6 ? e.x : 9., min(an.y < .6 ? e.y : 9., an.z < .6 ? e.z : 9.))), near);
  float ao = joint*(.62 + .38*sat(hgt/3.))*mix(1., .75, up), sh = shadow(P, normalize(Nf));
  o = vec4(lit(alb, N, max(dot(N, key.xyz), 0.), sh, ao), 1);
}`;

const MESHV = COMMON + `
layout(location = 0) in vec3 p; layout(location = 1) in vec3 n; layout(location = 4) in vec4 c; layout(location = 2) in vec4 a; layout(location = 3) in vec4 b;
out vec3 P, Nf; flat out vec4 K; out float up;
void main(){
  float t = eye.w; vec3 q = p, m = n, o = a.xyz; up = p.y;
  if(b.z > 1.5){ q.y += abs(p.x)*sin(t*(7. + b.y) + b.y*40.)*.75; }
  if(b.z > .5 && b.z < 1.5){ float r = sin(t*.7 + b.y)*.035 + .06; mat2 R = mat2(cos(r), sin(r), -sin(r), cos(r)); q.xy = R*q.xy; m.xy = R*m.xy; }
  q *= a.w; mat2 r = mat2(cos(b.x), sin(b.x), -sin(b.x), cos(b.x)); q.xz = r*q.xz; m.xz = r*m.xz;
  if(b.z < .5){ o.y = land(a.xz).x - .15; float s = sin(t*.9 + a.x*.13)*.6 + sin(t*2.1 + b.y*9. + q.x*.4)*.4 + .5; q.xz += vec2(.91, .42)*s*q.y*q.y*.0022*(1. + length(p.xz)*.25); }
  else if(b.z < 1.5) { o.x += mod(t*.55 + b.y*200., 420.) - 210.; o.z += 26.*sin(o.x*.0045 + .5) + 9.*sin(o.x*.013); o.y = sin(t*.8 + b.y)*.06; }
  else { float w = t*.05 + b.y; o += vec3(cos(w)*90., sin(t*.4 + b.y*7.)*1.5, sin(w)*50.); }
  P = o + q; Nf = m; K = c; gl_Position = V*vec4(P, 1);
}`;

const MESHF = COMMON + LIGHT + `
in vec3 P, Nf; flat in vec4 K; in float up; out vec4 o;
void main(){
  if(res.w > 0. && P.y < 0.) discard;
  vec3 N = normalize(Nf), E = normalize(eye.xyz - P); if(dot(N, E) < 0.) N = -N; float d = dot(N, key.xyz), sh = shadow(P, N*.5), thin = step(.5, K.w);
  float ao = K.w > .5 && K.w < 1.5 ? .45 + .55*sat(length(P.xz)*0. + (up - 7.5)*.3 + .5) : 1.;
  vec3 c = lit(K.rgb, N, max(d, 0.), sh, ao);
  c += K.rgb*vec3(1.15, 1.05, .55)*kc.rgb*thin*sh*(max(-d, 0.)*.75 + .5*pow(max(dot(-E, key.xyz), 0.), 6.));
  o = vec4(c, 1);
}`;

const SKYF = COMMON + `
in vec2 uv; out vec4 o;
void main(){
  vec4 q = I*vec4(uv*2. - 1., 1, 1); vec3 d = normalize(q.xyz/q.w - eye.xyz); float mu = dot(d, sun.xyz), up = max(d.y, 0.), nt = sun.w;
  vec3 c = air(d, 0.); float cd = 0.;
  /* thin high clouds, lit from below when the sun is low */
  if(d.y > .012){
    vec2 w = d.xz/(d.y + .09); float t = eye.w*.0035; vec2 a = vec2(dot(w, vec2(.8, .6)), dot(w, vec2(-.6, .8)));
    float f = fb(a*vec2(.5, 1.25) + t + fb(a*.8 - t)*1.3), g = fb(a*vec2(2.6, 6.5) + f*3.2 + 20.), z = fb(a*vec2(9., 15.) + g*4. + 7.);
    cd = smoothstep(.5, .95, f*.78 + g*.3 + (z - .5)*.14)*smoothstep(.012, .11, d.y); cd = pow(cd, .85)*mix(.9, .3, nt);
    vec3 cl = cc.rgb*(hg(mu, .72)*2.4 + .16 + .1*hg(mu, .3)) + air(vec3(0, 1, 0), 4.)*.5 + c*.25;
    c = mix(c, cl, cd);
  }
  /* the sun, a little bigger than life, as a long lens would see it */
  float ang = acos(clamp(mu, -1., 1.)); float disc = smoothstep(.0112, .0100, ang); c += cc.rgb*disc*mix(16., 26., smoothstep(.02, .3, sun.y))*sqrt(max(1. - pow(ang/.0113, 2.), .0))*(1. - cd*.6)*smoothstep(-.004, .003, d.y);
  if(nt > 0.){
    vec3 x = normalize(vec3(.1, .2, -.97)), g = normalize(cross(x, vec3(.6, .78, .1))), y = cross(g, x); float b = dot(d, g), l = atan(dot(d, y), dot(d, x));
    vec2 m = vec2(l*2.2, b*3.4); float f = fb(m*2.1 + 3.), f2 = fb(m*5.7 + f*2.2), f3 = fb(m*17. + f2*3.), band = exp(-b*b*30.), core = exp(-l*l*1.9);
    float dust = smoothstep(.36, .7, fb(m*vec2(3.2, 5.6) + f2*.9 + 11.) + .3*exp(-b*b*170.) - .08);
    vec3 mw = (vec3(.36, .46, .8)*band*(.06 + f2*f2*f3*3.6) + vec3(1.1, .72, .46)*exp(-b*b*60.)*core*(.1 + 4.2*f*f*f3))*(1. - .82*dust*band);
    vec3 s = vec3(0); for(int i = 0; i < 2; i++){ float k = i == 0 ? 210. : 38.; vec3 id = floor(d*k); float h = h1(id + float(i)*17.); vec3 at = normalize(id + .5 + .75*(vec3(h1(id + 3.), h1(id + 5.), h1(id + 9.)) - .5));
      float z = length(d - at)/jit.z, on = step(i == 0 ? .7 - band*.5 : .86, h), br = i == 0 ? .025 + .28*pow(fract(h*331.7), 5.) : .1 + 3.4*pow(fract(h*331.7), 7.); s += on*br*exp(-z*z*(i == 0 ? 1.7 : 1.7 - .35*min(br, 3.)))*(.75 + .25*sin(eye.w*2.6 + h*900.))*mix(vec3(1, .78, .55), vec3(.68, .84, 1.25), fract(h*77.)); }
    vec3 night = vec3(.0011, .0024, .0066)*(1. + .9*exp(-up*4.)) + mw*.085*smoothstep(-.02, .2, d.y) + s*.42*smoothstep(.0, .12, d.y);
    c += night*nt*(1. - cd*.75);
  }
  if(res.w < 0. && d.y < 0.) c = air(vec3(d.x, .004, d.z), 1.);
  o = vec4(max(c, 0.), 1);
}`;

const WATERV = COMMON + `layout(location = 0) in vec2 g; out vec3 P; void main(){ P = vec3(g.x*7000., 0, g.y*7000.); gl_Position = V*vec4(P, 1); }`;
const WATERF = COMMON + LIGHT + `
in vec3 P; out vec4 o;
float wv(vec2 p, float t){ return n2(p*vec2(.32, .5) + t*vec2(.35, .2))*1.1 + n2(p*vec2(1.1, 1.5) - t*vec2(.5, .45))*.42 + n2(p*vec2(3.1, 3.9) + t*vec2(.9, -.7))*.15; }
void main(){
  float dep = -land(P.xz).x; vec3 E = eye.xyz - P; float D = length(E), px = D*jit.z; E /= D; vec2 p = P.xz; float t = eye.w, e = max(.07, px*.7);
  float calm = .35 + .65*smoothstep(.3, .7, fb(p*.012 + t*.004)), a = calm*.115/(1. + px*2.2), h = wv(p, t);
  vec3 N = normalize(vec3((h - wv(p + vec2(e, 0), t))/e*a, 1, (h - wv(p + vec2(0, e), t))/e*a));
  float f = .02 + .98*pow(1. - max(dot(E, N), .02), 5.); f = mix(f, .02 + .6*pow(1. - max(E.y, 0.), 7.), .35);
  vec2 u = gl_FragCoord.xy*res.xy; vec2 off = N.xz*vec2(.3, .8)*min(1., 26./D + .12); off = vec2(dot(off, normalize(vec2(-E.z, E.x))), abs(dot(off, E.xz)));
  vec3 rf = textureLod(RF, clamp(u + off*vec2(.6, .75), .002, .998), 1.2 + 1.6*calm).rgb;
  float sh = hard(P + key.xyz*.3); vec3 Hf = normalize(E + key.xyz); float nh = max(dot(N, Hf), 0.), al = .035 + .05*sat(px*1.5) + .025*calm; al *= al; float dg = al*al/(PI*pow(nh*nh*(al*al - 1.) + 1., 2.));
  float ff = .02 + .98*pow(1. - max(dot(E, Hf), 0.), 5.); vec3 glint = kc.rgb*PI*dg*ff*.25*max(key.y + .05, 0.)/max(E.y + .06, .06)*sh*step(0., key.y);
  vec3 body = lit(vec3(.052, .058, .036), vec3(0, 1, 0), max(key.y, 0.)*.8 + .08, sh, 1.); float k = 1. - exp(-max(dep, 0.)*1.25);
  float foam = smoothstep(.10, .02, dep + .06*n2(p*2.3 + t*.3) - .03*sin(t*.8 + p.x*.2))*smoothstep(.35, .75, n2(p*5. + t*.2));
  o = vec4(rf*f + glint + (1. - f)*body*k + foam*lit(vec3(.6), vec3(0, 1, 0), max(key.y, 0.), sh, 1.)*.4, (1. - f)*(1. - k));
}`;

/* dusty air: march from the eye to the surface and ask the sun, step by step, "can you see me?" */
const FOGF = COMMON + LIGHT + `
in vec2 uv; out vec4 o; uniform vec4 k;
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy)*2; float z = texelFetch(A, c, 0).x; vec4 q = I*vec4(uv*2. - 1., z*2. - 1., 1); vec3 P = q.xyz/q.w, d = P - eye.xyz; float D = length(d); d /= D; bool sky = z >= 1.;
  float mu = dot(d, key.xyz), ph = hg(mu, .72)*.62 + hg(mu, .1)*.38, T = 1., end = min(D, 520.), n = k.x, t0 = 0., j = fract(ign(gl_FragCoord.xy)); vec3 L = vec3(0), am = air(normalize(vec3(d.x, .09, d.z)), 3.) + cc.w*vec3(.5, .7, 1.1);
  for(float i = 0.; i < n; i++){
    float x = (i + 1.)/n, t1 = end*x*x, dt = t1 - t0; vec3 s = eye.xyz + d*(t0 + dt*j); t0 = t1; float y = max(s.y, 0.), sr = shore(s.xz);
    float mist = k.y*exp(-y/3.2)*smoothstep(30., -20., sr)*(.35 + 1.3*n2(s.xz*.035 + eye.w*.03)), dust = k.z*exp(-y/11.), g = max(s.y - 5., 0.);
    dust += k.w*exp(-g/.9)*smoothstep(50., 80., sr)*smoothstep(.45, .85, n2(s.xz*vec2(.05, .11) - eye.w*vec2(.5, .23)));
    float dn = mist + dust, tr = exp(-dn*dt); L += T*(1. - tr)*(am*.8 + kc.rgb*PI*ph*hard(s)); T *= tr;
  }
  if(!sky){ float far = max(D - 60., 0.), b = 1. - exp(-far*mix(.00016, .0003, sat(1. - P.y/200.))*(1. + k.y*30.)); vec3 hz = air(normalize(vec3(d.x, max(d.y, .015), d.z)), 1.); L += T*b*(hz + cc.w*vec3(.4, .6, 1.)*.5); T *= 1. - b; }
  o = vec4(L, T);
}`;
const FOGUP = COMMON + `
in vec2 uv; out vec4 o; float ln(float z){ return 1./(1.0001 - z); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), h = textureSize(B, 0); float z = ln(texelFetch(A, p, 0).x), w = 0.; vec4 s = vec4(0); vec2 q = gl_FragCoord.xy*.5 - .5; ivec2 b = ivec2(floor(q)); vec2 f = q - vec2(b);
  for(int i = 0; i < 4; i++){ ivec2 d = ivec2(i & 1, i >> 1), c = clamp(b + d, ivec2(0), h - 1); float zz = ln(texelFetch(A, c*2, 0).x), g = (d.x == 1 ? f.x : 1. - f.x)*(d.y == 1 ? f.y : 1. - f.y) + .02; g *= exp(-abs(zz - z)/z*24.) + 1e-4; s += texelFetch(B, c, 0)*g; w += g; } o = s/w; }`;

/* every frame is noisy and a little too small. Many of them, lined up, make a sharp one */
const TAA = COMMON + `
in vec2 uv; out vec4 o; uniform vec4 k;
vec3 to(vec3 c){ c *= kc.w; c /= 1. + max(c.r, max(c.g, c.b)); return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0, -.5)), dot(c, vec3(-.25, .5, -.25))); }
vec3 un(vec3 y){ vec3 c = max(vec3(y.x + y.y - y.z, y.x + y.z, y.x - y.y - y.z), 0.); return c/max(1. - max(c.r, max(c.g, c.b)), .002)/kc.w; }
vec3 cubic(sampler2D t, vec2 u, vec2 s){
  vec2 p = u*s, c = floor(p - .5) + .5, f = p - c, w0 = f*(-.5 + f*(1. - .5*f)), w1 = 1. + f*f*(-2.5 + 1.5*f), w2 = f*(.5 + f*(2. - 1.5*f)), w3 = f*f*(-.5 + .5*f), w = w1 + w2;
  vec2 a = (c - 1.)/s, m = (c + w2/w)/s, b = (c + 2.)/s;
  vec4 r = vec4(textureLod(t, vec2(m.x, a.y), 0.).rgb, 1)*w.x*w0.y + vec4(textureLod(t, vec2(a.x, m.y), 0.).rgb, 1)*w0.x*w.y + vec4(textureLod(t, m, 0.).rgb, 1)*w.x*w.y + vec4(textureLod(t, vec2(b.x, m.y), 0.).rgb, 1)*w3.x*w.y + vec4(textureLod(t, vec2(m.x, b.y), 0.).rgb, 1)*w.x*w3.y;
  return max(r.rgb/r.a, 0.);
}
void main(){
  vec2 sz = vec2(textureSize(A, 0)), q = (uv + jit.xy*.5)*sz; ivec2 i = ivec2(floor(q)), mx = ivec2(sz) - 1; vec3 m = vec3(0), v = vec3(0), cur = vec3(0); float w = 0., best = 1., bw = 0.;
  for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ ivec2 c = clamp(i + ivec2(x, y), ivec2(0), mx); vec3 s = to(texelFetch(A, c, 0).rgb); m += s; v += s*s; vec2 d = vec2(c) + .5 - q; float g = exp(-2.2*dot(d, d)); cur += s*g; w += g; bw = max(bw, g); best = min(best, texelFetch(B, c, 0).x); }
  cur /= w; m /= 9.; v = sqrt(max(v/9. - m*m, 0.));
  vec4 P = I*vec4((uv + jit.xy*.5)*2. - 1., best*2. - 1., 1); vec4 l = L*vec4(P.xyz/P.w, 1); vec2 u = l.xy/l.w*.5 + .5; float mv = length((u - uv)*sz);
  bool out_ = l.w <= 0. || u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. || k.x > .5;
  if(out_){ o = vec4(un(cur), 1); return; }
  vec3 h = to(cubic(C, u, vec2(textureSize(C, 0)))), r = v*mix(1.5, 1., sat(mv)) + .004; vec3 d = h - m, a = abs(d/r); float n = max(a.x, max(a.y, a.z)); if(n > 1.) h = m + d/n;
  o = vec4(un(mix(h, cur, mix(.045, .11, sat(mv*.5))*(.35 + .65*bw))), 1);
}`;

const DOWN = COMMON + `in vec2 uv; out vec4 o; uniform vec4 k; void main(){ vec2 e = .5/vec2(textureSize(A, 0))*2.; vec3 c = textureLod(A, uv, 0.).rgb*.5; for(int i = 0; i < 4; i++) c += textureLod(A, uv + e*vec2(i & 1, i >> 1)*2. - e, 0.).rgb*.125; if(k.x > 0.){ float l = max(c.r, max(c.g, c.b))*kc.w; c *= min(1., 40./max(l, 1e-4)); } o = vec4(c, 1); }`;
const UP = COMMON + `in vec2 uv; out vec4 o; uniform vec4 k; void main(){ vec2 e = 1./vec2(textureSize(A, 0)); vec3 c = vec3(0); for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++) c += textureLod(A, uv + e*vec2(x, y), 0.).rgb*float((2 - abs(x))*(2 - abs(y)))/16.; o = vec4(c*k.x, 1); }`;

/* film: bloom, lens, tone curve, grain. Then the page curl that shows what the world is made of */
const FINAL = COMMON + `
in vec2 uv; out vec4 o; uniform vec4 k, m;
vec3 agx(vec3 c){
  c = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104)*c;
  c = sat((log2(max(c, 1e-10)) + 12.47393)/16.5); vec3 x = c*c, y = x*x; c = 15.5*y*x - 40.14*y*c + 31.96*y - 6.868*x*c + .4298*x + .1191*c - .00232;
  float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.36)); l = pow(max(l, 0.), 1.36); c = l + (c - l)*1.4;
  return sat(mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116)*c);
}
vec3 film(vec2 u){
  vec2 e = 1./vec2(textureSize(A, 0)), r = u - .5; float ca = dot(r, r)*.0016; vec3 c = textureLod(A, u, 0.).rgb; c.r = textureLod(A, u - r*ca, 0.).r; c.b = textureLod(A, u + r*ca, 0.).b;
  vec3 b = (textureLod(A, u + vec2(e.x, 0), 0.).rgb + textureLod(A, u - vec2(e.x, 0), 0.).rgb + textureLod(A, u + vec2(0, e.y), 0.).rgb + textureLod(A, u - vec2(0, e.y), 0.).rgb)*.25, s = c - b;
  c = max(c + s*.9/(1. + 6.*abs(s)*kc.w), c*.4); c = mix(c, textureLod(B, u, 0.).rgb, .075); c *= kc.w*mix(1., .42, smoothstep(.15, .95, length(r*vec2(1.05, 1.15)))); c = agx(c);
  return c + (h1(vec3(gl_FragCoord.xy, mod(res.z, 97.))) - .5)*.024*(1. - c*.6);
}
float zl(vec2 u){ float z = textureLod(C, u, 0.).x; return 1./(1.00005 - z); }
/* the back of the page: the same frame as bare geometry */
vec3 bones(vec2 u){ vec2 e = 1.1/vec2(textureSize(C, 0)); float z = zl(u), a = zl(u + vec2(e.x, 0)), b = zl(u - vec2(e.x, 0)), c = zl(u + vec2(0, e.y)), d = zl(u - vec2(0, e.y)); float l = (abs(a + b - 2.*z) + abs(c + d - 2.*z))/z; l = smoothstep(.004, .05, l); float g = fract(log2(z)*5.); g = smoothstep(.06, .0, abs(g - .5))*.35; return vec3(.045, .05, .04) + vec3(.83, 1, .25)*max(l, g)*.85; }
void main(){
  if(k.x <= 0.){ o = vec4(film(uv)*k.w, 1); return; }
  float as = k.y, ro = .2, sd = k.z; vec2 p = vec2(sd > 0. ? uv.x : 1. - uv.x, uv.y)*vec2(as, 1); vec2 dir = normalize(vec2(1, -.16)), or = vec2(as, 0); float full = dot(vec2(as, 1) - or, dir), lo = dot(vec2(0, 1) - or, dir), R = ro*mix(.55, 1., as/1.7);
  float x = dot(p - or, dir), c = mix(.02, lo*2. - PI*R - .1, k.x), dx = x - c; vec2 s = p; float back = 0., th = 0.; vec4 col = vec4(0);
  if(dx > R){ float f = exp(-(dx - R)*7.)*.6; o = vec4(0, 0, 0, f); return; }
  float far = c + R*PI - min(dx, 0.); if(dx > 0.) far = c + R*(PI - asin(dx/R));
  vec2 q = p + dir*(far - x); vec2 qu = q/vec2(as, 1); bool on = qu.x <= 1. && qu.x >= 0. && qu.y >= 0. && qu.y <= 1.;
  if(on){ if(sd < 0.) qu.x = 1. - qu.x; float l = dx > 0. ? sqrt(max(1. - pow(dx/R, 2.), 0.)) : 1.; vec3 b = bones(qu)*(.35 + .65*l) + vec3(.9, 1, .7)*pow(l, 8.)*step(0., dx)*.09; o = vec4(b, 1); return; }
  float nr = dx > 0. ? c + R*asin(dx/R) : x; q = p + dir*(nr - x); qu = q/vec2(as, 1); if(qu.x > 1. || qu.y < 0. || qu.y > 1.){ o = vec4(0); return; }
  vec2 fu = clamp(qu, 0., 1.); if(sd < 0.) fu.x = 1. - fu.x; float l = dx > 0. ? sqrt(max(1. - pow(dx/R, 2.), 0.)) : 1., dim = dx < 0. ? 1. - .45*exp(dx*5.) : .55; o = vec4(film(fu)*(.3 + .7*l)*dim, 1);
}`;

const NONE = COMMON + `in vec3 P; void main(){ if(res.w > 0. && P.y < 0.) discard; }`;

/* ---------- small maths ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for(let c = 0; c < 4; c++) for(let r = 0; r < 4; r++) o[c*4 + r] = a[r]*b[c*4] + a[4 + r]*b[c*4 + 1] + a[8 + r]*b[c*4 + 2] + a[12 + r]*b[c*4 + 3]; return o; };
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], nor = a => { const l = Math.hypot(...a) || 1; return a.map(v => v/l); };
const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const look = (e, f, u = [0, 1, 0]) => { const s = nor(cross(f, u)), v = cross(s, f); return new Float32Array([s[0], v[0], -f[0], 0, s[1], v[1], -f[1], 0, s[2], v[2], -f[2], 0, -dot(s, e), -dot(v, e), dot(f, e), 1]); };
const persp = (f, a, n, z) => { const t = 1/Math.tan(f/2); return new Float32Array([t/a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n)/(n - z), -1, 0, 0, 2*z*n/(n - z), 0]); };
const inv = m => { const a = Array.from({length: 4}, (_, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(c => c < 4 ? m[c*4 + r] : +(c - 4 === r))); for(let i = 0; i < 4; i++){ let p = i; for(let r = i; r < 4; r++) if(Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; for(let c = 0; c < 8; c++) a[i][c] /= d; for(let r = 0; r < 4; r++) if(r !== i){ const f = a[r][i]; for(let c = 0; c < 8; c++) a[r][c] -= f*a[i][c]; } } const o = new Float32Array(16); for(let r = 0; r < 4; r++) for(let c = 0; c < 4; c++) o[c*4 + r] = a[r][c + 4]; return o; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { x = clamp((x - a)/(b - a)); return x*x*(3 - 2*x); };
const RAD = Math.PI/180;

/* colour of the sun after its light has crossed the air */
function sunlight(el, alt = 30){
  const RE = 6.36e6, s = Math.sin(el), c = Math.cos(el), y0 = RE + alt, b = y0*s, T = -b + Math.sqrt(b*b - y0*y0 + 6.46e6**2); let r = 0, m = 0, o = 0, t0 = 0;
  for(let i = 0; i < 40; i++){ const t1 = T*((i + 1)/40)**2, t = (t0 + t1)/2, d = t1 - t0, h = Math.max(0, Math.hypot(c*t, y0 + s*t) - RE); t0 = t1; r += Math.exp(-h/8000)*d; m += Math.exp(-h/1300)*d; o += Math.max(0, 1 - Math.abs(h - 25000)/15000)*d; }
  return [[5.8, .65], [13.5, 1.88], [33.1, .085]].map(([a, z]) => Math.exp(-(a*1e-6*r + 1.1e-5*m*.8 + z*2.1e-6*o)));
}

/* ---------- things that stand on the land ---------- */
const PYR = [[27, 98, 12.4, .95], [-25, 105, 10.6, .86], [61, 122, 8.6, .78], [-58, 131, 9.2, .97], [30, 153, 7.4, .7], [-25, 161, 6.6, .92], [93, 107, 7.2, .68], [-97, 103, 7.8, .9], [-72, 172, 6, .6], [62, 184, 5.6, .86], [-113, 150, 5.6, .74], [109, 160, 6.2, .93], [-45, 204, 4.6, .8]];
const shore = (x, z) => Math.abs(z + 70 - 26*Math.sin(x*.0045 + .5) - 9*Math.sin(x*.013)) - 64;
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };

/* every stone of every pyramid is its own block */
function stones(){
  const o = [], solid = [], R = rng(7), put = (x, y, z, hx, hy, hz, yaw = 0, both = true) => { const k = [x, y, z, R(), hx, hy, hz, yaw]; o.push(...k); if(both) solid.push(...k); }, CH = .44, COT = .364;
  const course = (cx, cz, y, hx, hz, dep, keep, jit, both = true) => { for(let s = 0; s < 4; s++){ const along = s & 1 ? hz : hx, off = s & 1 ? hx : hz; let u = -along; while(u < along - .05){ let l = Math.min(.55 + R()*.85, along - u); if(along - u - l < .3) l = along - u; const m = u + l/2, d = off - dep/2 - R()*jit; u += l; if(R() > keep) continue; const sg = s < 2 ? 1 : -1; s & 1 ? put(cx + d*sg, y, cz + m, dep/2, CH/2 - .008, l/2 - .008, 0, both) : put(cx + m, y, cz + d*sg, l/2 - .008, CH/2 - .008, dep/2, 0, both); } } };
  for(const [x, z, hb, cut] of PYR){
    const top = hb/COT*cut, n = Math.floor((top + 2)/CH);
    for(let i = 0; i < n; i++){ const y = -2 + i*CH, hw = hb - Math.max(y, 0)*COT, late = clamp((y/top - .8)/.2); course(x, z, 4.0 + y + 1, hw, hw, Math.min(.9, hw), 1 - late*late*.45, .05 + late*.25, false); solid.push(x, 5 + y, z, R(), hw - .08, CH/2, hw - .08, 0); if(hw > .8) put(x, 5 + y, z, hw - .55, CH/2 - (i%2)*.01, hw - .55, 0, false); }
    for(let i = 0; i < 6; i++){ const h = hb - top*COT; put(x + (R() - .5)*h*1.6, 5.0 + top - 1.9 + R()*.5, z + (R() - .5)*h*1.6, .3 + R()*.3, .2 + R()*.15, .3 + R()*.3, R()*3); }
    /* the chapel and its gate face the sunrise */
    const g = hb*.2, gz = z + hb + hb*.62, gh = hb*.62; for(const s of [-1, 1]) for(let i = 0; i*CH < gh; i++){ const w = g*(1 - i*CH/gh*.16); course(x + s*(g + hb*.075), gz, 4.5 + i*CH, w, hb*.11*(1 - i*CH/gh*.12), .5, .97, .04); }
    for(let i = 0; i < 2; i++) put(x, 4.5 + gh*(.62 + i*.12), gz, hb*.16, CH/2, hb*.09);
    for(let i = 0; i*CH < gh*.72; i++) for(const s of [-1, 1]) for(let k = 0; k < 4; k++) if(R() < .95) put(x + s*g*1.05, 4.5 + i*CH, z + hb*.9 + (k + .5)*hb*.165, .35, CH/2 - .01, hb*.08);
    for(let i = 0; i < 46; i++){ const a = R()*6.28, d = hb*(1.12 + R()*R()*1.1), k = .14 + R()*R()*.4; put(x + Math.cos(a)*d*1.1, k*.3, z + Math.sin(a)*d*1.1, k*(1 + R()*.6), k*.7, k, 100 + R()*3); }
  }
  return [new Float32Array(o), new Float32Array(solid)];
}
/* one date palm: a leaning trunk and thirty four fronds, each with its own leaflets */
function palm(rich){
  const v = [], tri = (a, b, c, n, k) => { for(const p of [a, b, c]) v.push(...p, ...n, ...k); }, R = rng(3), axis = y => [.012*y*y, y, .004*y*y];
  const ring = y => axis(y), RI = rich ? 22 : 9, SD = rich ? 8 : 5;
  for(let i = 0; i < RI; i++){ const y0 = i/RI*9.6, y1 = (i + 1)/RI*9.6, a0 = ring(y0), a1 = ring(y1), r0 = .3 - .12*y0/9.6 + (i ? 0 : .1), r1 = r0*.8; for(let s = 0; s < SD; s++){ const p = [s, s + 1].map(k => [Math.cos(k/SD*6.283), Math.sin(k/SD*6.283)]), P = (c, r, q) => [c[0] + q[0]*r, c[1], c[2] + q[1]*r], n = nor([p[0][0] + p[1][0], .25, p[0][1] + p[1][1]]), k = [.17 + .05*(i & 1), .115 + .03*(i & 1), .07, 0]; tri(P(a0, r0, p[0]), P(a0, r0, p[1]), P(a1, r1, p[1]), n, k); tri(P(a0, r0, p[0]), P(a1, r1, p[1]), P(a1, r1, p[0]), n, k); } }
  const F = rich ? 38 : 20, LN = rich ? 24 : 10, crown = axis(9.6);
  for(let f = 0; f < F; f++){
    const q = f/F, yaw = f*2.39996 + R()*.3, dead = q > .88, pitch = (1.35 - q*1.95 - (dead ? .6 : 0)), len = 3.5 + R()*.9 - (dead ? 1 : 0), g = .75 + R()*.5, col = dead ? [.2, .13, .065, 1] : [.062*g, .098*g, .026*g, 1], h = [Math.cos(yaw), 0, Math.sin(yaw)], sd = [-h[2], 0, h[0]]; let p = crown.slice(), last = p;
    for(let j = 1; j <= LN; j++){
      const t = j/LN, a = pitch - 1.5*Math.pow(t, 1.5)*(1 - q*.35), d = [h[0]*Math.cos(a), Math.sin(a), h[2]*Math.cos(a)], up = nor(cross(sd, d)).map(x => -x); p = p.map((x, i) => x + d[i]*len/LN); const wr = .035*(1 - t*.8);
      tri(last.map((x, i) => x + sd[i]*wr), last.map((x, i) => x - sd[i]*wr), p, up, [.13, .12, .045, 1]); last = p; if(t < .1) continue;
      const L = .78*Math.pow(Math.sin(Math.PI*(.1 + .86*t)), .6), wd = (rich ? .036 : .085); for(const s of [-1, 1]){ const o = nor([0, 1, 2].map(i => sd[i]*s*.8 + d[i]*.62 + up[i]*.34 - (i === 1 ? .22 : 0))), tip = p.map((x, i) => x + o[i]*L*(.85 + R()*.3)); tri(p.map((x, i) => x - d[i]*wd), p.map((x, i) => x + d[i]*wd), tip, nor(up.map((x, i) => x + o[i]*.15 + sd[i]*s*-.3)), col); }
    }
  }
  return new Float32Array(v);
}
function reeds(){ const v = [], R = rng(5); for(let i = 0; i < 26; i++){ const a = R()*6.28, r = R()*.7, x = Math.cos(a)*r, z = Math.sin(a)*r, h = .7 + R()*1.3, l = (R() - .3)*.7, w = [Math.cos(a*3)*.035, 0, Math.sin(a*3)*.035], g = .6 + R()*.7, n = nor([Math.cos(a), .6, Math.sin(a)]); const A = [x - w[0], 0, z - w[2]], B = [x + w[0], 0, z + w[2]], M = [x + l*.3, h*.65, z + l*.2], T = [x + l, h, z + l*.6]; for(const t of [[A, B, M], [M.map((q, k) => q - w[k]*.7), M.map((q, k) => q + w[k]*.7), T]]) for(const p of t) v.push(...p, ...n, .085*g, .1*g, .03*g, 1); } return new Float32Array(v); }
function bush(){ const v = [], R = rng(9); for(let i = 0; i < 230; i++){ const a = R()*6.28, y = R(), r = Math.sqrt(1 - y*y)*(.75 + R()*.3), n = nor([Math.cos(a)*r, y*.8 + .15, Math.sin(a)*r]), c = [n[0]*(.8 + R()*.3), y*.9, n[2]*(.8 + R()*.3)], g = .55 + .6*y + R()*.3, e = () => c.map(x => x + (R() - .5)*.3); for(const p of [e(), e(), e()]) v.push(...p, ...n, .055*g, .078*g, .022*g, 1); } return new Float32Array(v); }
/* a felucca, the boat this river has carried for thousands of years */
function felucca(){
  const v = [], quad = (a, b, c, d, k) => { const n = nor(cross(sub(b, a), sub(c, a))); for(const p of [a, b, c, a, c, d]) v.push(...p, ...n, ...k); }, wood = [.16, .095, .05, 0], N = 12, W = t => 1.15*Math.pow(Math.sin(Math.PI*clamp(t*.93 + .05)), .7), X = t => (t - .5)*9, Y = t => .75 + 1.1*Math.pow(Math.abs(t - .45)*1.7, 2.4);
  for(let i = 0; i < N; i++){ const a = i/N, b = (i + 1)/N; for(const s of [-1, 1]){ quad([X(a), Y(a), s*W(a)], [X(b), Y(b), s*W(b)], [X(b), -.3, s*W(b)*.45], [X(a), -.3, s*W(a)*.45], wood); quad([X(a), Y(a), s*W(a)], [X(b), Y(b), s*W(b)], [X(b), Y(b) - .16, s*W(b)*1.03], [X(a), Y(a) - .16, s*W(a)*1.03], [.42, .38, .3, 0]); } quad([X(a), .45, W(a)*.8], [X(b), .45, W(b)*.8], [X(b), .45, -W(b)*.8], [X(a), .45, -W(a)*.8], [.12, .075, .045, 0]); }
  const pole = (a, b, r) => { for(let s = 0; s < 5; s++){ const q = [s, s + 1].map(k => [Math.cos(k/5*6.283)*r, Math.sin(k/5*6.283)*r]); quad([a[0] + q[0][0], a[1], a[2] + q[0][1]], [a[0] + q[1][0], a[1], a[2] + q[1][1]], [b[0] + q[1][0]*.5, b[1], b[2] + q[1][1]*.5], [b[0] + q[0][0]*.5, b[1], b[2] + q[0][1]*.5], wood); } };
  pole([1.4, 0, 0], [1.2, 6.2, 0], .1); const a = [3.6, 1.3, 0], b = [-1.6, 12.4, 0], c = [-3.7, 1.7, .5]; pole(a, b, .07);
  const S = 9, at = (i, j) => { const u = i/S, w = j/S, e = a.map((x, k) => x + (b[k] - x)*u), f = a.map((x, k) => x + (c[k] - x)*u), p = e.map((x, k) => x + (f[k] - x)*w); p[2] += Math.sin(Math.PI*w)*Math.sin(Math.PI*Math.min(1, u*.9))*1.15; return p; };
  for(let i = 0; i < S; i++) for(let j = 0; j < S; j++){ const d = .92 + .08*((i + j) & 1); quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), [.68*d, .63*d, .52*d, 2]); }
  for(const x of [-2.6, .2]){ pole([x, .45, .2], [x + .05, 1.5, .2], .3); pole([x + .05, 1.5, .2], [x + .05, 1.95, .2], .17); }
  return new Float32Array(v);
}
function bird(){ const v = [], k = [.05, .045, .04, 0], t = (a, b, c) => { for(const p of [a, b, c]) v.push(...p, 0, 1, 0, ...k); }; t([0, 0, .55], [.1, 0, -.4], [-.1, 0, -.4]); for(const s of [-1, 1]){ t([0, 0, .22], [0, 0, -.2], [s*.7, .02, .1]); t([s*.7, .02, .1], [s*.35, 0, -.17], [s*1.3, 0, -.22]); } return new Float32Array(v); }

/* ---------- the flight: where the camera is, what it looks at, and the hour of the day ---------- */
const PATH = [
  /* p      eye                 looks at           lens  sun: azimuth, height */
  [0.00,  5, 1.7, -86,      -1, 12, 98,         27,  1.6, -14],
  [0.08,  5, 1.7, -83,      -1, 12, 98,         27,  1.6, -4.5],
  [0.15,  4, 1.8, -76,      -1, 12.5, 98,       28,  1.8, 1.2],
  [0.21,  4, 2.2, -62,       0, 13, 98,         31,  2.4, 4.6],
  [0.28,  3, 5.0, -30,       5, 14, 98,         38,    9, 10],
  [0.35, -1, 8.5, 14,       14, 16, 98,         47,   36, 17],
  [0.42, -5, 9, 60,         24, 18, 98,         56,   72, 24],
  [0.48, -9, 9.5, 102,      28, 17.5, 101,      62,  112, 26],
  [0.54, -5, 11, 146,       21, 16.5, 96,       55,  144, 21],
  [0.61,  1, 14, 205,        8, 14, 92,         42,  170, 13],
  [0.68,  2, 17, 252,        1, 13, 84,         35,  177, 7.5],
  [0.74,  1, 16.9, 251,      1, 13, 84,         35,  177, 5.6],
  [0.80, -1, 16.8, 250,      0, 13, 84,         34.5, 177.5, 1.5],
  [1.00, -4, 16.5, 246,      0, 13, 84,         34,  177.5, 1.5]];
export function flight(p){
  let i = 0; while(i < PATH.length - 2 && p > PATH[i + 1][0]) i++; const a = PATH[Math.max(0, i - 1)], b = PATH[i], c = PATH[i + 1], d = PATH[Math.min(PATH.length - 1, i + 2)], h = c[0] - b[0], t = clamp((p - b[0])/h);
  const at = k => { const m0 = i ? (c[k] - a[k])/(c[0] - a[0])*h : 0, m1 = d !== c ? (d[k] - b[k])/(d[0] - b[0])*h : 0, t2 = t*t, t3 = t2*t; return (2*t3 - 3*t2 + 1)*b[k] + (t3 - 2*t2 + t)*m0 + (3*t2 - 2*t3)*c[k] + (t3 - t2)*m1; };
  return {eye: [at(1), at(2), at(3)], to: [at(4), at(5), at(6)], fov: at(7), az: at(8), el: at(9)};
}
const sunDir = (az, el) => [-Math.sin(az*RAD)*Math.cos(el*RAD), Math.sin(el*RAD), Math.cos(az*RAD)*Math.cos(el*RAD)];

/* ---------- the engine ---------- */
export async function world(cv, {phone = false} = {}){
  const g = cv.getContext('webgl2', {alpha: true, antialias: false, depth: false, powerPreference: 'high-performance'}); if(!g || !g.getExtension('EXT_color_buffer_float')) throw new Error('no webgl2'); g.getExtension('OES_texture_float_linear');
  const par = g.getExtension('KHR_parallel_shader_compile'), UNIT = {NO: 0, HN: 1, HF: 2, SK: 3, M0: 4, M1: 5, RF: 6, A: 7, B: 8, C: 9};
  const rest = () => new Promise(r => setTimeout(r, 20));
  /* hand the shaders over one by one and let the page breathe while they compile */
  const jobs = []; for(const [n, s] of Object.entries({bake: [FULL, BAKE], lut: [FULL, SKYLUT], land: [LANDV, LANDF], landS: [LANDV, NONE], block: [BLOCKV, BLOCKF], blockS: [BLOCKV, NONE], mesh: [MESHV, MESHF], meshS: [MESHV, NONE], sky: [FULL, SKYF], water: [WATERV, WATERF], fog: [FULL, FOGF], fogup: [FULL, FOGUP], taa: [FULL, TAA], down: [FULL, DOWN], up: [FULL, UP], fin: [FULL, FINAL]})){ const p = g.createProgram(), sh = s.map((src, i) => { const x = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER); g.shaderSource(x, src); g.compileShader(x); g.attachShader(p, x); return x; }); g.linkProgram(p); jobs.push([n, p, sh]); g.flush(); await rest(); }
  const P = {}; for(const [n, p, sh] of jobs){ while(par && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 12)); if(!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(n + ': ' + sh.map(x => g.getShaderInfoLog(x)).join(' ') + g.getProgramInfoLog(p)); g.useProgram(p); for(const u in UNIT) g.uniform1i(g.getUniformLocation(p, u), UNIT[u]); const b = g.getUniformBlockIndex(p, 'W'); if(b < 1e9) g.uniformBlockBinding(p, b, 0); P[n] = {p, k: g.getUniformLocation(p, 'k')}; }

  const U = new Float32Array(160), ubo = g.createBuffer(); g.bindBufferBase(g.UNIFORM_BUFFER, 0, ubo); g.bufferData(g.UNIFORM_BUFFER, U.byteLength, g.DYNAMIC_DRAW); const push = () => g.bufferSubData(g.UNIFORM_BUFFER, 0, U); PYR.forEach((p, i) => U.set([p[0], p[1], p[2], 0], 108 + i*4));
  const bind = (u, t) => { g.activeTexture(g.TEXTURE0 + UNIT[u]); g.bindTexture(g.TEXTURE_2D, t); }, use = (n, ...k) => { g.useProgram(P[n].p); if(k.length) g.uniform4f(P[n].k, k[0], k[1] || 0, k[2] || 0, k[3] || 0); }, empty = g.createVertexArray(), full = () => { g.bindVertexArray(empty); g.drawArrays(g.TRIANGLES, 0, 3); };
  const tex = (w, h, f = g.RGBA16F, o = {}) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE15); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, o.mips || 1, f, w, h); const l = o.near ? g.NEAREST : g.LINEAR; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, o.mips ? g.LINEAR_MIPMAP_LINEAR : l); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, l); if(!o.wrap) for(const a of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, a, g.CLAMP_TO_EDGE); return t; };
  const target = (w, h, {color = true, depth, mips} = {}) => { const f = g.createFramebuffer(), r = {f, w, h}; g.bindFramebuffer(g.FRAMEBUFFER, f); if(color){ r.t = tex(w, h, g.RGBA16F, {mips}); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, r.t, 0); } else g.drawBuffers([g.NONE]); if(depth){ r.d = tex(w, h, g.DEPTH_COMPONENT24, {near: true}); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, r.d, 0); } r.free = () => { g.deleteFramebuffer(f); r.t && g.deleteTexture(r.t); r.d && g.deleteTexture(r.d); }; return r; };
  const into = (r, clear) => { g.bindFramebuffer(g.FRAMEBUFFER, r ? r.f : null); g.viewport(0, 0, r ? r.w : cv.width, r ? r.h : cv.height); if(clear) g.clear(clear); };

  /* noise, then the land, both drawn by the card itself */
  const R = rng(11), nz = tex(256, 256, g.RGBA8, {wrap: true}); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 256, 256, g.RGBA, g.UNSIGNED_BYTE, Uint8Array.from({length: 262144}, () => R()*256)); bind('NO', nz);
  g.disable(g.DEPTH_TEST); const near = target(1024, 1024), far = target(1024, 1024); into(near); use('bake', 1100); full(); into(far); use('bake', 14000); full(); bind('HN', near.t); bind('HF', far.t); await rest();

  const buf = (d, t = g.ARRAY_BUFFER) => { const b = g.createBuffer(); g.bindBuffer(t, b); g.bufferData(t, d, g.STATIC_DRAW); return b; }, attr = (l, n, st, off, div = 0) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, st, off); g.vertexAttribDivisor(l, div); };
  const grid = n => { const v = g.createVertexArray(); g.bindVertexArray(v); const a = new Float32Array((n + 1)**2*2), ix = new Uint32Array(n*n*6); let k = 0; for(let y = 0; y <= n; y++) for(let x = 0; x <= n; x++){ a[k++] = x/n*2 - 1; a[k++] = y/n*2 - 1; } k = 0; for(let y = 0; y < n; y++) for(let x = 0; x < n; x++){ const i = y*(n + 1) + x; ix.set([i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1], k); k += 6; } buf(a); attr(0, 2, 8, 0); buf(ix, g.ELEMENT_ARRAY_BUFFER); return {draw: () => { g.bindVertexArray(v); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_INT, 0); }, tris: ix.length/3}; };
  const fine = grid(phone ? 180 : 300), rough = grid(140), sheet = grid(1); await rest();
  const cube = []; for(const [n, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) for(const s of [1, -1]) if(!(n[1] && s < 0)) for(const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) cube.push(...n.map((x, i) => x*s + a[i]*u + b[i]*v), ...n.map(x => x*s));
  const many = (mesh, inst, st, color) => { const v = g.createVertexArray(); g.bindVertexArray(v); buf(mesh); attr(0, 3, st*4, 0); attr(1, 3, st*4, 12); if(color) attr(4, 4, st*4, 24); buf(inst); attr(2, 4, 32, 0, 1); attr(3, 4, 32, 16, 1); const n = mesh.length/st, c = inst.length/8; return {draw: () => { g.bindVertexArray(v); g.drawArraysInstanced(g.TRIANGLES, 0, n, c); }, tris: n/3*c, count: c}; };
  const [bricks, hull] = stones(), box = new Float32Array(cube), wall = many(box, bricks, 6), body = many(box, hull, 6), Q = rng(21), trees = [], close = [], tufts = [], bushes = [];
  await rest();
  for(let i = 0; bushes.length < (phone ? 90 : 240)*8 && i < 9000; i++){ const x = (Q() - .5)*560, z = -170 + Q()*250, s = shore(x, z); if(s < 6 || s > 60 || (Math.abs(x) < 7 && z > 0)) continue; bushes.push(x, 0, z, .5 + Q()*Q()*2.2, Q()*6.28, Q(), 0, 0); }
  for(let i = 0; trees.length + close.length < (phone ? 70 : 150)*8 && i < 9000; i++){ const x = (Q() - .5)*(Q() < .6 ? 300 : 900), z = -150 + Q()*215, s = shore(x, z), side = z > -57; if(s < 5 || s > 42 || (side && Math.abs(x) < 17 + s*.3) || Math.sin(x*.05 + (side ? 1 : 4)) + Q()*1.6 < .7) continue; (!phone && side && Math.abs(x) < 95 ? close : trees).push(x, 0, z, .72 + Q()*.62, Q()*6.28, Q(), 0, 0); }
  for(let i = 0; tufts.length < (phone ? 220 : 620)*8 && i < 40000; i++){ const x = (Q() - .5)*420, z = -135 + Q()*160, s = shore(x, z); if(s < -1.4 || s > 7 || n1(x) < .3) continue; tufts.push(x, 0, z, .7 + Q()*.9, Q()*6.28, Q(), 0, 0); }
  function n1(x){ return .5 + .5*Math.sin(x*.21)*Math.sin(x*.067 + 1); }
  await rest(); const thin = palm(false), palms = many(thin, new Float32Array(trees), 10, true), tall = many(palm(true), new Float32Array(close), 10, true), tallLo = many(thin, new Float32Array(close), 10, true), grass = many(reeds(), new Float32Array(tufts), 10, true), boats = many(felucca(), new Float32Array([-64, 0, -46, 1, .12, .62, 1, 0, 60, 0, -74, 1.05, 3.05, .24, 1, 0, 0, 0, -104, .95, .05, .93, 1, 0]), 10, true), birds = many(bird(), new Float32Array(Array.from({length: 15}, (_, i) => { const s = i & 1 ? 1 : -1, k = (i + 1) >> 1; return [s*k*2.2 + Q(), 46 + Q()*2, 92 - k*1.9 + Q(), .75, 1.2, .8 + i*.006 + Q()*.01, 2, 0]; }).flat()), 10, true);
  await rest(); const shrubs = many(bush(), new Float32Array(bushes), 10, true), common = [palms, grass, shrubs, boats, birds], lean = [palms, tallLo, shrubs, boats], info = {blocks: wall.count, tris: 0};

  const lut = target(128, 256, {mips: 6}), S = phone ? 1024 : 2048, sm = [0, 1].map(() => target(S, S, {color: false, depth: true})); bind('SK', lut.t); bind('M0', sm[0].d); bind('M1', sm[1].d);
  let main, refl, fog, hist, bloom, W = 0, H = 0, scale = 0, frame = 0, prev = null, lutKey = '', wideKey = '', flip = 0, reset = 1;
  function size(w, h, s){
    if(w !== W || h !== H){ hist && hist.forEach(x => x.free()); bloom && bloom.forEach(x => x.free()); W = w; H = h; hist = [target(w, h), target(w, h)]; bloom = []; for(let i = 0, a = w, b = h; i < 6; i++){ a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); bloom.push(target(a, b)); } scale = 0; reset = 1; }
    if(s !== scale){ [main, refl, fog].forEach(x => x && x.free()); scale = s; const a = Math.round(w*s/2)*2, b = Math.round(h*s/2)*2; main = target(a, b, {depth: true}); refl = target(a >> 1, b >> 1, {depth: true, mips: 5}); fog = target(a >> 1, b >> 1); bind('RF', refl.t); }
  }
  const halton = (i, b) => { let f = 1, r = 0; while(i > 0){ f /= b; r += f*(i%b); i = Math.floor(i/b); } return r; };
  const scene = (sh, lo) => { const x = sh ? 'S' : ''; use('land' + x, 1100); (lo || sh ? rough : fine).draw(); if(!sh){ use('land', 14000); rough2.draw(); } use('block' + x); (lo || sh ? body : wall).draw(); use('mesh' + x); (lo || sh ? lean : [tall, ...common]).forEach(t => t.draw()); };
  const rough2 = grid(phone ? 160 : 240); info.tris = fine.tris + rough2.tris + wall.tris + tall.tris + common.reduce((a, t) => a + t.tris, 0);

  let cam = null;
  /* one frame. s: {p flight 0..1, az, el sun, t seconds, peel 0..1, dir, fade} */
  function draw(s){
    const w = cv.width, h = cv.height;
    if(!s.hold){ size(w, h, s.scale || .6); /* never while holding: new buffers would be empty */
      frame++; const f = flight(s.p), as = w/h, E = f.eye, F = nor(sub(f.to, E)), fov = 2*Math.atan(Math.tan(f.fov*RAD/2)*clamp(1.25/as, 1, 1.75)), jx = (halton(frame%16 + 1, 2) - .5)*2/main.w, jy = (halton(frame%16 + 1, 3) - .5)*2/main.h;
      const view = look(E, F), pr = persp(fov, as, .5, 14000), clean = mul(pr, view), pj = pr.slice(); pj[8] -= jx; pj[9] -= jy; const V = mul(pj, view); cam = {clean, inv: inv(clean), eye: E};
      const el = s.el, sd = sunDir(s.az, el), nt = step(-5, -12, el), moon = el < -5.2, kd = moon ? sunDir(108, 27) : sunDir(s.az, Math.max(el, .35)), sl = sunlight(Math.max(el, -.6)*RAD), up = step(-.9, .9, el);
      const kc = moon ? [.22, .43, 1].map(x => x*.085*nt) : sl.map(x => x*6.4*up), ex = Math.exp([[-90, 2.35], [-13, 2.35], [-9, 2.1], [-5, 1.55], [-1.5, .7], [1, -.05], [4, -.55], [8, -.8], [15, -.85], [35, -.9], [90, -.95]].reduce((r, k, i, a) => i && el >= a[i - 1][0] ? a[i - 1][1] + (k[1] - a[i - 1][1])*clamp((el - a[i - 1][0])/(k[0] - a[i - 1][0])) : r, 2.35)), cl = sunlight(Math.max(el + .5, -.4)*RAD, 5000).map(x => x*5.6*step(-4.5, -.5, el));
      /* two shadow maps: a sharp one near the camera, a wide one for everything */
      const cast = (c, r) => { const u = Math.abs(kd[1]) > .98 ? [0, 0, 1] : [0, 1, 0], m = look([0, 0, 0], kd.map(x => -x), u), q = [0, 1, 2].map(i => m[i]*c[0] + m[4 + i]*c[1] + m[8 + i]*c[2]), t = 2*r/S; q[0] = Math.round(q[0]/t)*t; q[1] = Math.round(q[1]/t)*t; const o = new Float32Array([1/r, 0, 0, 0, 0, 1/r, 0, 0, 0, 0, -1/750, 0, -q[0]/r, -q[1]/r, q[2]/750, 1]); return mul(o, m); };
      const S0 = cast(E.map((x, i) => x + F[i]*52), 65), S1 = cast([0, 6, 118], 350);
      U.set(V, 0); U.set(inv(V), 16); U.set(prev || clean, 32); U.set(S0, 48); U.set(S1, 64); U.set([...E, s.t], 80); U.set([...sd, nt], 84); U.set([...kd, 0], 88); U.set([...kc, ex], 92); U.set([1/main.w, 1/main.h, frame, 0], 96); U.set([...cl, .0036*nt], 100); U.set([jx, jy, 2*Math.tan(fov/2)/main.h, 0], 104); push();
      g.disable(g.BLEND); const key = s.az.toFixed(2) + el.toFixed(2); if(key !== lutKey){ lutKey = key; g.disable(g.DEPTH_TEST); into(lut); use('lut'); full(); g.activeTexture(g.TEXTURE0 + UNIT.SK); g.generateMipmap(g.TEXTURE_2D); }
      g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
      [S0, S1].forEach((m, i) => { if(i && key === wideKey && frame%5) return; if(i) wideKey = key; U.set(m, 0); push(); into(sm[i], g.DEPTH_BUFFER_BIT); scene(true); }); g.disable(g.POLYGON_OFFSET_FILL);
      /* the river's mirror: the same world, upside down, at half size */
      const mir = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), VM = mul(V, mir); U.set(VM, 0); U.set(inv(VM), 16); U[99] = 1; U[81] = -E[1]; U[106] *= 2; push(); into(refl, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if(s.p < .4 || s.p > .55){ scene(false, true); use('sky'); full(); g.activeTexture(g.TEXTURE0 + UNIT.RF); g.generateMipmap(g.TEXTURE_2D); }
      U.set(V, 0); U.set(inv(V), 16); U[99] = 0; U[81] = E[1]; U[106] /= 2; push();
      into(main, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); scene(false); use('sky'); full(); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.SRC_ALPHA, g.ZERO, g.ONE); use('water'); sheet.draw();
      g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.depthMask(false); bind('A', main.d); into(fog); use('fog', phone ? 7 : 11, .0042*step(9, 1, el)*(1 - nt*.65), .0003 + .0008*step(20, 2, el), .010); full();
      bind('B', fog.t); g.bindFramebuffer(g.FRAMEBUFFER, plain(main)); g.viewport(0, 0, main.w, main.h); g.enable(g.BLEND); use('fogup'); full(); g.disable(g.BLEND);
      flip ^= 1; bind('A', main.t); bind('B', main.d); bind('C', hist[flip ^ 1].t); into(hist[flip]); use('taa', reset); full(); reset = 0; prev = clean;
      bind('A', hist[flip].t); bloom.forEach((b, i) => { into(b); use('down', i ? 0 : 1); full(); bind('A', b.t); }); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for(let i = 5; i > 0; i--){ bind('A', bloom[i].t); into(bloom[i - 1]); use('up', .85); full(); } g.disable(g.BLEND);
    }
    bind('A', hist[flip].t); bind('B', bloom[0].t); bind('C', main.d); into(null, g.COLOR_BUFFER_BIT); g.useProgram(P.fin.p); g.uniform4f(P.fin.k, s.peel || 0, w/h, s.dir || 1, s.fade ?? 1); full();
  }
  const bare = new Map(); function plain(r){ if(!bare.has(r)){ const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, r.t, 0); bare.forEach(x => g.deleteFramebuffer(x)); bare.clear(); bare.set(r, f); } return bare.get(r); }
  /* screen point <-> place in the sky, so a finger can hold the sun */
  const place = (az, el) => { const d = sunDir(az, el), m = cam.clean, q = [0, 1, 3].map(i => m[i]*d[0] + m[4 + i]*d[1] + m[8 + i]*d[2]); return q[2] > 0 ? [q[0]/q[2]*.5 + .5, .5 - q[1]/q[2]*.5] : null; };
  const aim = (x, y) => { const m = cam.inv, v = [x*2 - 1, 1 - y*2, 1, 1], q = [0, 1, 2, 3].map(i => m[i]*v[0] + m[4 + i]*v[1] + m[8 + i]*v[2] + m[12 + i]*v[3]), d = nor([0, 1, 2].map(i => q[i]/q[3] - cam.eye[i])); return {az: (Math.atan2(-d[0], d[2])/RAD + 360)%360, el: Math.asin(d[1])/RAD}; };
  return {draw, place, aim, info, gl: g, reset: () => { reset = 1; }};
}
