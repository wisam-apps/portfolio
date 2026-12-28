/* The brand studio. Type a name and it becomes a mark, a website, an app and a launch.
   Everything here is drawn live, in 3D, with no library and no images. */

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
layout(std140) uniform S { mat4 V, I, L; vec4 eye, res, look, pal[5]; };
#define sat(x) clamp(x, 0., 1.)
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
/* pictures are painted with four inks, so a new colour is only a new number */
vec3 ink(vec3 w){ return pal[0].rgb + w.r*(pal[1].rgb - pal[0].rgb) + w.g*(pal[2].rgb - pal[0].rgb) + w.b*(pal[3].rgb - pal[0].rgb); }
/* the studio wall */
vec3 back(vec3 d){ float y = max(d.y, 0.) - .1, x = dot(d, look.xyz); return pal[4].rgb*(.13 + 1.25*exp(-y*y*9. - (1. - x)*13.)); }
`;
const LIT = `
uniform sampler2DShadow Z;
const vec3 LD = vec3(-.46, .74, .49);
float box(vec2 q, vec2 c, vec2 h, float e){ vec2 d = abs(q - c) - h; return smoothstep(e, -e, d.x)*smoothstep(e, -e, d.y); }
/* two soft boxes and a coloured strip, the way a product photographer lights a table */
vec3 env(vec3 r, float ro){
  float e = .06 + ro*.9, k = 1./(1. + ro*5.);
  vec3 c = mix(pal[4].rgb*.25, pal[4].rgb*1.1 + .06, smoothstep(-.5, .9, r.y));
  if(r.y > .02) c += vec3(1., .97, .93)*4.6*k*box(r.xz/r.y, vec2(-.25, .5), vec2(1., .42), e);
  if(r.x < -.02) c += vec3(1.)*3.4*k*box(r.yz/-r.x, vec2(.35, .25), vec2(1.1, .2), e);
  if(r.x > .02) c += (pal[2].rgb*.7 + .3)*3.*k*box(r.yz/r.x, vec2(.3, -.3), vec2(1.2, .22), e);
  return c; }
float shade(vec3 p, vec3 n, float r){ vec3 c = (L*vec4(p + n*.035, 1.)).xyz*.5 + .5; if(any(greaterThan(abs(c - .5), vec3(.5)))) return 1.;
  float s = 0., a = ign(gl_FragCoord.xy)*6.283; for(int i = 0; i < 12; i++){ float t = float(i)*2.4 + a, q = sqrt((float(i) + .5)/12.)*r; s += texture(Z, vec3(c.xy + vec2(cos(t), sin(t))*q, c.z - .0012)); } return s/12.; }
vec3 lit(vec3 alb, vec3 p, vec3 n, vec3 v, float ro, float me){
  vec3 l = normalize(LD), h = normalize(l + v), f0 = mix(vec3(.045), alb, me), dif = alb*(1. - me), r = reflect(-v, n);
  float nl = max(dot(n, l), 0.), nv = max(dot(n, v), .03), nh = max(dot(n, h), 0.), a = ro*ro, d = nh*nh*(a*a - 1.) + 1., k = (ro + 1.)*(ro + 1.)/8., sh = nl > 0. ? mix(shade(p, n, .002), shade(p, n, .011), .5) : 0., ao = mix(.45, 1., sat(p.y*1.4 + .25 + n.y*.3));
  vec3 F = f0 + (1. - f0)*pow(1. - max(dot(v, h), 0.), 5.), Fr = f0 + (max(vec3(1. - ro), f0) - f0)*pow(1. - nv, 5.);
  vec3 c = (dif/3.1416 + F*min(a*a/(3.1416*d*d), 60.)/((nl*(1. - k) + k)*(nv*(1. - k) + k)*4.))*nl*sh*vec3(4.1, 3.95, 3.7);
  c += dif*ao*mix(pal[4].rgb*.55 + .03, vec3(.42) + pal[4].rgb*.5, n.y*.5 + .5) + env(r, ro)*Fr*ao;
  return c + dif*(pal[2].rgb*.8 + .2)*pow(max(dot(n, normalize(vec3(.75, .2, -.6))), 0.), 2.)*1.5; }
`;
const OBJV = COMMON + `
layout(location = 0) in vec3 p; layout(location = 1) in vec3 n; layout(location = 2) in vec3 u; uniform mat4 M; out vec3 P, N, U;
void main(){ vec4 w = M*vec4(p, 1.); P = w.xyz; N = mat3(M)*(n/max(vec3(dot(M[0], M[0]), dot(M[1], M[1]), dot(M[2], M[2])), 1e-5)); U = u; gl_Position = V*w; }`;
const OBJF = COMMON + LIT + `
in vec3 P, N, U; out vec4 o; uniform sampler2D A, B; uniform vec4 col, mt, uvx;
/* col: ink weights and glow. mt: rough, metal, screen light, how much of the second picture. uvx: page height, scroll, bar, metal ink */
void main(){ if(res.w > 0. && P.y < 0.) discard;
  vec3 v = normalize(eye.xyz - P), n = normalize(N); if(dot(n, v) < 0.) n = -n;
  vec3 w = col.rgb; float glow = col.a;
  if(U.z > .5){ vec2 q = U.xy; if(q.y > uvx.z) q.y += uvx.y; vec2 gx = dFdx(U.xy), gy = dFdy(U.xy); gx.y /= uvx.x; gy.y /= uvx.x; vec4 a = textureGrad(A, vec2(q.x, q.y/uvx.x), gx, gy); w = mt.w > 0. ? mix(a.rgb, texture(B, U.xy).rgb, smoothstep(-.12, .12, mt.w*1.24 - .12 - U.x)) : a.rgb; glow = mt.z; }
  vec3 alb = max(ink(w), 0.); o = vec4(lit(alb, P, n, v, mt.x, mt.y)*(1. - glow*.45) + alb*glow*1.15, res.w > 0. ? sat(P.y*.5) : 1.); if(res.w > 0.) o.rgb *= min(1., 1.1/max(o.r, max(o.g, o.b))); }`;
const NONE = COMMON + `void main(){}`;
const SHV = COMMON + `layout(location = 0) in vec3 p; uniform mat4 M; void main(){ gl_Position = L*(M*vec4(p, 1.)); }`;
const FLOORV = COMMON + `out vec3 P; void main(){ vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2)*2. - 1.; vec4 a = I*vec4(q, 1., 1.); P = a.xyz/a.w; gl_Position = vec4(q, .99999, 1.); }`;
const FLOORF = COMMON + LIT + `
in vec3 P; out vec4 o; uniform sampler2D R;
void main(){ vec3 d = normalize(P - eye.xyz), c = back(d); gl_FragDepth = 1.;
  if(d.y < 0.){ vec3 p = eye.xyz - d*eye.y/d.y; float s = length(p.xz - look.xz*1.), far = smoothstep(5., 17., s), pool = exp(-s*s*.035);
    vec4 q = V*vec4(p, 1.); gl_FragDepth = q.z/q.w*.5 + .5; vec2 uv = gl_FragCoord.xy*res.xy; float hh = textureLod(R, uv, 3.).a; float lo = 1.4 + hh*4.4; vec2 q2 = exp2(lo)*res.xy*1.1; vec4 r = vec4(0); for(int i = 0; i < 4; i++) r += textureLod(R, uv + q2*vec2(i%2*2 - 1, i/2*2 - 1)*(i%3 == 0 ? vec2(1, .4) : vec2(.4, -1)), lo)*.25;
    float sh = mix(shade(p, vec3(0, 1, 0), .006), shade(p, vec3(0, 1, 0), .03), .6), f = .1 + .75*pow(1. + d.y, 4.);
    vec3 g = back(normalize(vec3(d.x, -d.y, d.z)))*mix(.5 + .35*pool, 1., far)*mix(.18 + .82*sh, 1., far); c = g*(1. - f*(1. - r.a)*step(.001, r.a)*.7) + r.rgb*f*(1. - r.a*.75)*(1. - far*.6); }
  o = vec4(c, 1.); }`;
const BITV = COMMON + `
uniform vec4 col; out vec3 P, N; flat out float K;
void main(){ float i = float(gl_InstanceID), a = h1(i), b = h1(i + 71.), c = h1(i + 143.), s = .55 + a*.7, t = eye.w*s; K = floor(c*4.);
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) - .5; q *= vec2(.05, .085)*(.7 + b*.7); float x = t*3.1 + i, y = t*2.3 + i*2.; vec3 e = vec3(cos(y), 0., -sin(y)), f = vec3(sin(y)*sin(x), cos(x), cos(y)*sin(x));
  vec3 w = vec3((a - .5)*11. + sin(t*1.3 + i)*.35, 6.8 - mod(b*7.4 + eye.w*s*.85, 7.4), (c - .5)*7. - .6); P = w + e*q.x + f*q.y; N = cross(e, f); gl_Position = i < col.x*340. && w.y > .02 ? V*vec4(P, 1.) : vec4(2., 2., 2., 1.); }`;
const BITF = COMMON + `
in vec3 P, N; flat in float K; out vec4 o;
void main(){ if(res.w > 0. && P.y < 0.) discard; vec3 n = normalize(N); vec3 c = K < 1. ? pal[1].rgb : K < 2. ? pal[2].rgb : K < 3. ? pal[3].rgb : pal[1].rgb*.5 + pal[2].rgb*.5; o = vec4(c*(.35 + 1.5*abs(dot(n, normalize(vec3(-.46, .74, .49))))), res.w > 0. ? sat(P.y*.5) : 1.); }`;
const BEAMF = COMMON + `in vec3 P, N, U; out vec4 o; uniform vec4 col; void main(){ float k = abs(dot(normalize(N), normalize(eye.xyz - P))); o = vec4((pal[2].rgb*.75 + .25)*col.a*pow(k, 2.5)*pow(max(1. - U.y, 0.), 1.7), 0.); }`;
const FULL = `#version 300 es
out vec2 uv; void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv*2. - 1., 0., 1.); }`;
const FX = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D A, B; uniform vec4 k;`;
const DOWN = FX + `void main(){ vec2 e = .5/vec2(textureSize(A, 0)); vec3 c = texture(A, uv).rgb*4.; for(int i = 0; i < 4; i++) c += texture(A, uv + e*2.*vec2(i%2*2 - 1, i/2*2 - 1)).rgb; c /= 8.; if(k.x > 0.) c = min(c*smoothstep(.85, 1.9, max(c.r, max(c.g, c.b))), 12.); o = vec4(c, 1.); }`;
const UP = FX + `void main(){ vec2 e = .5/vec2(textureSize(A, 0)); vec3 c = vec3(0); for(int i = 0; i < 4; i++){ vec2 d = vec2(i%2*2 - 1, i/2*2 - 1); c += texture(A, uv + e*d).rgb*2. + texture(A, uv + e*2.*(i < 2 ? vec2(d.x, 0) : vec2(0, d.x))).rgb; } o = vec4(c/12.*k.x, 1.); }`;
const FINAL = FX + `
/* a tone curve made for products: brand colours stay the colour they were picked */
vec3 film(vec3 c){ float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? x - 6.25*x*x : .04; float p = max(c.r, max(c.g, c.b)); if(p > .76){ float n = 1. - .0576/(p - .52); c = mix(c*n/p, vec3(n), 1. - 1./(.15*(p - n) + 1.)); } c = max(c, 0.); return mix(c*12.92, 1.055*pow(max(c, 1e-6), vec3(1./2.4)) - .055, step(.0031308, c)); }
void main(){ vec3 c = texture(A, uv).rgb + texture(B, uv).rgb*.05; vec2 q = uv - .5; c *= 1. - dot(q, q)*.55; c = film(c*k.x); o = vec4(c + (fract(52.98*fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5)/200., 1.)*k.y; o.a = 1.; }`;

/* ---------- small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x*x*x*(x*(x*6 - 15) + 10); }, lerp = (a, b, t) => a + (b - a)*t, RAD = Math.PI/180;
const mul = (a, b) => { const o = new Float32Array(16); for(let c = 0; c < 4; c++) for(let r = 0; r < 4; r++) for(let k = 0; k < 4; k++) o[c*4 + r] += a[k*4 + r]*b[c*4 + k]; return o; };
const nor = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); }, sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const view = (e, to, up = [0, 1, 0]) => { const z = nor(sub(e, to)), x = nor(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const inv = m => { const o = new Float32Array(16), s = []; for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++){ s[i*8 + j] = m[j*4 + i]; s[i*8 + 4 + j] = i === j ? 1 : 0; } for(let i = 0; i < 4; i++){ let p = i; for(let r = i; r < 4; r++) if(Math.abs(s[r*8 + i]) > Math.abs(s[p*8 + i])) p = r; for(let k = 0; k < 8; k++){ const t = s[i*8 + k]; s[i*8 + k] = s[p*8 + k]; s[p*8 + k] = t; } const d = s[i*8 + i]; for(let k = 0; k < 8; k++) s[i*8 + k] /= d; for(let r = 0; r < 4; r++) if(r !== i){ const f = s[r*8 + i]; for(let k = 0; k < 8; k++) s[r*8 + k] -= f*s[i*8 + k]; } } for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++) o[j*4 + i] = s[i*8 + 4 + j]; return o; };
/* place, turn (degrees, y then x then z) and scale */
const pose = ([x, y, z], [a, b, c] = [0, 0, 0], s = 1) => { const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s], ca = Math.cos(a*RAD), sa = Math.sin(a*RAD), cb = Math.cos(b*RAD), sb = Math.sin(b*RAD), cc = Math.cos(c*RAD), sc = Math.sin(c*RAD);
  return new Float32Array([(cb*cc + sb*sa*sc)*sx, ca*sc*sx, (-sb*cc + cb*sa*sc)*sx, 0, (-cb*sc + sb*sa*cc)*sy, ca*cc*sy, (sb*sc + cb*sa*cc)*sy, 0, sb*ca*sz, -sa*sz, cb*ca*sz, 0, x, y, z, 1]); };

/* ---------- colour: one hue makes the whole palette ---------- */
const oklch = (L, C, h) => { const go = c => { const a = c*Math.cos(h*RAD), b = c*Math.sin(h*RAD), l = (L + .3963377774*a + .2158037573*b)**3, m = (L - .1055613458*a - .0638541728*b)**3, s = (L - .0894841775*a - 1.291485548*b)**3; return [4.0767416621*l - 3.3077115913*m + .2309699292*s, -1.2684380046*l + 2.6097574011*m - .3413193965*s, -.0041960863*l - .7034186147*m + 1.707614701*s]; }; let c = C, v = go(c); while(c > .002 && v.some(x => x < -.0005 || x > 1.0005)) v = go(c *= .96); return v.map(x => clamp(x)); };
export const palette = (h, turn = 40) => [oklch(.2, .045, h), oklch(h > 85 && h < 125 ? .74 : .64, .24, h), oklch(.86, .19, h + turn), oklch(.965, .022, h + 30), oklch(.33, .1, h)];
export const css = v => 'rgb(' + v.map(x => Math.round(255*(x <= .0031308 ? 12.92*x : 1.055*x**(1/2.4) - .055))).join(',') + ')';

/* ---------- shapes ---------- */
const mesh = () => { const v = [], ix = []; return {v, ix, add: (p, n, u, w, lab = 0) => (v.push(...p, ...n, u, w, lab), v.length/9 - 1), tri: (...t) => ix.push(...t)}; };
/* spin a side line around the middle. rows: [radius, height, label?], a repeated row makes a hard edge */
function lathe(rows, seg = 56, flat = false){ const m = mesh(), n = rows.length, lab = rows.filter(r => r[2]), y0 = Math.max(...lab.map(r => r[1])), y1 = Math.min(...lab.map(r => r[1]));
  for(let j = 0; j < n - 1; j++){ const [r0, h0, l0] = rows[j], [r1, h1, l1] = rows[j + 1]; if(r0 === r1 && h0 === h1) continue; const side = k => { const a = rows[k], b = rows[k + 1]; return a && b && (a[0] !== b[0] || a[1] !== b[1]) ? nor([a[1] - b[1], b[0] - a[0], 0]) : null; }, me = side(j), av = o => o && dot(o, me) > .3 ? nor([o[0] + me[0], o[1] + me[1], 0]) : me, a0 = av(side(j - 1)), a1 = av(side(j + 1)), L = l0 && l1 ? 1 : 0, s0 = m.v.length/9;
    for(let i = 0; i <= seg; i++) for(const [r, h, a] of [[r0, h0, a0], [r1, h1, a1]]){ const t = i/seg*Math.PI*2, q = flat ? (Math.floor(i) + .5)/seg*Math.PI*2 : t; m.add([Math.sin(t)*r, h, Math.cos(t)*r], [Math.sin(q)*a[0], a[1], Math.cos(q)*a[0]], i/seg, L ? (y0 - h)/(y0 - y1) : 0, L); }
    for(let i = 0; i < seg; i++){ const k = s0 + i*2; m.tri(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
  return m; }
/* round the corners of an outline: [x, y, radius] */
function outline(pts, seg = 7){ const o = [], n = pts.length; pts.forEach(([x, y, r], i) => { const a = pts[(i + n - 1)%n], b = pts[(i + 1)%n], u = nor([a[0] - x, a[1] - y]), w = nor([b[0] - x, b[1] - y]), ang = Math.acos(clamp(u[0]*w[0] + u[1]*w[1], -1, 1))/2, d = r/Math.tan(ang), c = nor([u[0] + w[0], u[1] + w[1]]), k = r/Math.sin(ang), C = [x + c[0]*k, y + c[1]*k], s = [x + u[0]*d - C[0], y + u[1]*d - C[1]], e = [x + w[0]*d - C[0], y + w[1]*d - C[1]]; let t0 = Math.atan2(s[1], s[0]), t1 = Math.atan2(e[1], e[0]); if(t1 - t0 > Math.PI) t1 -= 2*Math.PI; if(t1 - t0 < -Math.PI) t1 += 2*Math.PI; for(let j = 0; j <= seg; j++){ const t = lerp(t0, t1, j/seg); o.push([C[0] + Math.cos(t)*r, C[1] + Math.sin(t)*r, Math.cos(t), Math.sin(t)]); } }); return o; }
const rect = (w, h, r) => [[-w/2, -h/2, r], [w/2, -h/2, r], [w/2, h/2, r], [-w/2, h/2, r]];
/* give an outline thickness, with a soft edge */
function slab(pts, D, b){ const m = mesh(), o = outline(pts), n = o.length, xs = o.map(p => p[0]), ys = o.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1)/2, cy = (y0 + y1)/2;
  for(const s of [1, -1]){ const U = x => s > 0 ? (x - x0)/(x1 - x0) : (x1 - x)/(x1 - x0), Y = y => (y1 - y)/(y1 - y0); let prev = -1;
    for(let k = 0; k <= 5; k++){ const f = k/5*Math.PI/2, ins = b*(1 - Math.cos(f)), z = s*(D/2 - b*(1 - Math.sin(f))), st = m.v.length/9; for(const [x, y, nx, ny] of o) m.add([x - nx*ins, y - ny*ins, z], [nx*Math.cos(f), ny*Math.cos(f), s*Math.sin(f)], U(x), Y(y)); if(prev >= 0) for(let i = 0; i < n; i++){ const j = (i + 1)%n; m.tri(prev + i, prev + j, st + i, st + i, prev + j, st + j); } prev = st; if(k === 0){ if(s > 0) m.first = st; else for(let i = 0; i < n; i++){ const j = (i + 1)%n; m.tri(m.first + i, m.first + j, st + i, st + i, m.first + j, st + j); } } }
    const c = m.add([cx, cy, s*D/2], [0, 0, s], U(cx), Y(cy), 1), st = m.v.length/9; for(const [x, y, nx, ny] of o) m.add([x - nx*b, y - ny*b, s*D/2], [0, 0, s], U(x - nx*b), Y(y - ny*b), 1); for(let i = 0; i < n; i++) m.tri(c, st + i, st + (i + 1)%n); }
  return m; }
function tube(pts, r){ const m = mesh(), S = 10; pts.forEach((p, i) => { const d = nor(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), x = nor(cross(d, [0, 0, 1])), y = cross(d, x); for(let j = 0; j <= S; j++){ const t = j/S*Math.PI*2, n = x.map((v, k) => v*Math.cos(t) + y[k]*Math.sin(t)); m.add(p.map((v, k) => v + n[k]*r), n, 0, 0); if(i && j){ const a = m.v.length/9 - 1; m.tri(a, a - 1, a - S - 1, a - 1, a - S - 2, a - S - 1); } } }); return m; }
const ball = () => lathe(Array.from({length: 25}, (_, i) => [Math.sin(i/24*Math.PI), Math.cos(i/24*Math.PI)]).map(r => [Math.max(r[0], 1e-4), r[1]]), 40);

/* blow a flat drawing up like a balloon: solve for a soft skin over the painted pixels, then walk the edge.
   Returns the solid and the pencil line that would draw it. */
function puff(cv, size, fat){ const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, a = new Float32Array(w*h), u = new Float32Array(w*h), dia = new Float32Array(w*h), lam = .0045, inside = [];
  for(let i = 0; i < w*h; i++){ const x = i%w, y = i/w | 0; a[i] = x < 2 || y < 2 || x > w - 3 || y > h - 3 ? 0 : d[i*4 + 3]/255; }
  for(let i = 0; i < w*h; i++) if(a[i] > .5){ inside.push(i); let s = lam; for(const j of [i - 1, i + 1, i - w, i + w]) s += a[j] > .5 ? 1 : 1/Math.max(.15, (a[i] - .5)/(a[i] - a[j])); dia[i] = s; }
  for(let k = 0; k < 40; k++){ const L = inside.length; for(let q = 0; q < L; q++){ const i = k & 1 ? inside[L - 1 - q] : inside[q]; u[i] += 1.75*((u[i - 1] + u[i + 1] + u[i - w] + u[i + w] + 1)/dia[i] - u[i]); if(u[i] < 0) u[i] = 0; } }
  const m = mesh(), F = new Int32Array(w*h).fill(-1), B = new Int32Array(w*h).fill(-1), E = new Map(), pt = [], next = new Map(), sc = size/h, top = fat*Math.sqrt(lam), X = x => (x - w/2 + .5)*sc, Y = y => (h/2 - .5 - y)*sc, grad = i => [(u[i + 1] - u[i - 1])/2, (u[i + w] - u[i - w])/2], g0 = top/sc;
  for(const i of inside){ const [gx, gy] = grad(i), r = Math.sqrt(u[i]), n = nor([-gx*g0, gy*g0, 2*r]), x = i%w, y = i/w | 0; F[i] = m.add([X(x), Y(y), r*top], n, x/w, y/h); B[i] = m.add([X(x), Y(y), -r*top], [n[0], n[1], -n[2]], x/w, y/h); }
  const edge = (i, j) => { const k = i < j ? i*4 + (j - i > 1 ? 1 : 0) : j*4 + (i - j > 1 ? 1 : 0); if(!E.has(k)){ const p = a[i] > .5 ? i : j, q = p === i ? j : i, t = (a[p] - .5)/(a[p] - a[q]), x = lerp(p%w, q%w, t), y = lerp(p/w | 0, q/w | 0, t), [gx, gy] = grad(p); pt.push([x/w, y/h]); E.set(k, [m.add([X(x), Y(y), 0], nor([-gx, gy, 1e-4]), x/w, y/h), pt.length - 1]); } return E.get(k); };
  for(let y = 1; y < h - 2; y++) for(let x = 1; x < w - 2; x++){ const c = [y*w + x, y*w + x + 1, (y + 1)*w + x + 1, (y + 1)*w + x], f = [], b = [], e = []; for(let k = 0; k < 4; k++){ const i = c[k], j = c[(k + 1)%4], p = a[i] > .5; if(p){ f.push(F[i]); b.push(B[i]); } if(p !== a[j] > .5){ const v = edge(i, j); f.push(v[0]); b.push(v[0]); e.push(v[1]); } }
    for(let k = 2; k < f.length; k++){ m.tri(f[0], f[k - 1], f[k]); m.tri(b[0], b[k], b[k - 1]); } for(let k = 0; k + 1 < e.length; k += 2) for(const [p, q] of [[e[k], e[k + 1]], [e[k + 1], e[k]]]) next.has(p) ? next.get(p).push(q) : next.set(p, [q]); }
  const seen = new Set(), line = []; for(const s of next.keys()) if(!seen.has(s)){ const L = []; let c = s; while(c !== undefined && !seen.has(c)){ seen.add(c); L.push(pt[c]); c = next.get(c).find(x => !seen.has(x)); } L.push(L[0]); if(L.length > 8) line.push(L); }
  return {m, line: line.sort((p, q) => q.length - p.length)}; }

/* ---------- marks: ten ways to draw one ---------- */
const TREE = ['M60 112V70M60 78C60 60 34 64 26 44M60 74c0-18 26-14 34-34M60 70V26M46 112c6-8 6-22 4-34M74 112c-6-8-6-22-4-34', 'M26 44a15 15 0 1 1 10-26 18 18 0 0 1 46-2 15 15 0 0 1 12 26'];
const T2 = Math.PI*2, isAr = s => /[\u0600-\u06ff]/.test(s);
const initial = n => { const s = n.trim(); return [...(isAr(s) && s.startsWith('ال') && s.length > 3 ? s.slice(2) : s)][0]?.toUpperCase() || '?'; };
const MARKS = [
  (c, l) => { c.beginPath(); c.arc(0, 0, 92, 0, T2); c.fill(); l.cut(() => l.put(138)); },
  (c, l, r) => { const n = 5 + r%4; for(let i = 0; i < n; i++){ c.save(); c.rotate(i/n*T2); c.beginPath(); c.ellipse(0, -54, 118/n + 6, 40, 0, 0, T2); c.fill(); c.restore(); } l.cut(() => { c.beginPath(); c.arc(0, 0, 25, 0, T2); c.fill(); }); c.beginPath(); c.arc(0, 0, 14, 0, T2); c.fill(); },
  (c, l) => { c.beginPath(); c.roundRect(-88, -88, 176, 176, [88, 88, 20, 88]); c.fill(); l.cut(() => l.put(128)); },
  c => { c.lineWidth = 23; [82, 47].forEach(q => { c.beginPath(); c.moveTo(-q, 78); c.lineTo(-q, -4); c.arc(0, -4, q, Math.PI, 0); c.lineTo(q, 78); c.stroke(); }); c.beginPath(); c.arc(0, 62, 18, 0, T2); c.fill(); },
  (c, l) => { c.lineWidth = 17; c.beginPath(); c.arc(0, 0, 82, -.55, 4.35); c.stroke(); c.beginPath(); c.arc(Math.cos(-1.24)*82, Math.sin(-1.24)*82, 17, 0, T2); c.fill(); l.put(104); },
  (c, l, r) => { const n = 10 + r%3*2; c.lineWidth = 15; for(let i = 0; i < n; i++){ const t = i/n*T2, q = i%2 ? 70 : 90; c.beginPath(); c.moveTo(Math.cos(t)*42, Math.sin(t)*42); c.lineTo(Math.cos(t)*q, Math.sin(t)*q); c.stroke(); } c.beginPath(); c.arc(0, 0, 25, 0, T2); c.fill(); },
  (c, l) => { c.save(); c.rotate(Math.PI/4); c.beginPath(); c.roundRect(-68, -68, 136, 136, 30); c.fill(); c.restore(); l.cut(() => l.put(100)); },
  c => { for(const s of [1, -1]){ c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(7, 88); c.bezierCurveTo(7, 20, 20, -20, 88, -34); c.bezierCurveTo(92, 34, 62, 78, 7, 88); c.fill(); c.restore(); } c.beginPath(); c.arc(0, -62, 27, 0, T2); c.fill(); },
  (c, l) => { c.beginPath(); c.arc(0, 0, 92, 0, T2); c.fill(); l.cut(() => { c.lineWidth = 13; for(const y of [-30, 8, 46]){ c.beginPath(); c.moveTo(-110, y); c.bezierCurveTo(-50, y - 36, 0, y + 36, 110, y - 8); c.stroke(); } }); },
  c => { c.save(); c.translate(-90, -76); c.scale(1.5, 1.5); c.lineWidth = 8; TREE.forEach(p => c.stroke(new Path2D(p))); c.restore(); }];
export const TREE_MARK = MARKS.length - 1, MARK_COUNT = MARKS.length;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- the engine ---------- */
export async function brand(cv, {phone = false, latin = 'sans-serif', arabic = 'sans-serif'} = {}){
  const g = cv.getContext('webgl2', {alpha: false, antialias: false, depth: false, powerPreference: 'high-performance'}); if(!g || !g.getExtension('EXT_color_buffer_float')) throw new Error('no webgl2');
  const par = g.getExtension('KHR_parallel_shader_compile'), an = g.getExtension('EXT_texture_filter_anisotropic'), UNIT = {A: 0, B: 1, R: 2, Z: 3}, rest = () => new Promise(r => setTimeout(r, 16)), P = {}, jobs = [];
  for(const [n, s] of Object.entries({obj: [OBJV, OBJF], sh: [SHV, NONE], floor: [FLOORV, FLOORF], bit: [BITV, BITF], beam: [OBJV, BEAMF], down: [FULL, DOWN], up: [FULL, UP], fin: [FULL, FINAL]})){ const p = g.createProgram(), sh = s.map((src, i) => { const x = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER); g.shaderSource(x, src); g.compileShader(x); g.attachShader(p, x); return x; }); g.linkProgram(p); jobs.push([n, p, sh]); g.flush(); await rest(); }
  for(const [n, p, sh] of jobs){ while(par && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await rest(); if(!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(n + ': ' + sh.map(x => g.getShaderInfoLog(x)).join(' ') + g.getProgramInfoLog(p)); g.useProgram(p); const q = P[n] = {p}; for(const k of ['M', 'col', 'mt', 'uvx', 'k']) q[k] = g.getUniformLocation(p, k); for(const u in UNIT) g.uniform1i(g.getUniformLocation(p, u), UNIT[u]); const b = g.getUniformBlockIndex(p, 'S'); if(b !== g.INVALID_INDEX) g.uniformBlockBinding(p, b, 0); }
  const U = new Float32Array(80), ubo = g.createBuffer(); g.bindBufferBase(g.UNIFORM_BUFFER, 0, ubo); g.bufferData(g.UNIFORM_BUFFER, U.byteLength, g.DYNAMIC_DRAW); const push = () => g.bufferSubData(g.UNIFORM_BUFFER, 0, U), bind = (u, t) => { g.activeTexture(g.TEXTURE0 + UNIT[u]); g.bindTexture(g.TEXTURE_2D, t); }, empty = g.createVertexArray(), full = () => { g.bindVertexArray(empty); g.drawArrays(g.TRIANGLES, 0, 3); };

  /* geometry */
  let tris = 0; const load = (m, old) => { const o = old || {v: g.createVertexArray(), a: g.createBuffer(), i: g.createBuffer()}; g.bindVertexArray(o.v); g.bindBuffer(g.ARRAY_BUFFER, o.a); g.bufferData(g.ARRAY_BUFFER, new Float32Array(m.v), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, o.i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.ix), g.STATIC_DRAW); for(let k = 0; k < 3; k++){ g.enableVertexAttribArray(k); g.vertexAttribPointer(k, 3, g.FLOAT, false, 36, k*12); } o.n = m.ix.length; return o; };
  const VAN = [[-1.72, .34, .1], [1.78, .34, .12], [1.84, .98, .2], [1.42, 1.2, .24], [1.02, 1.98, .2], [-1.72, 1.98, .2]], arc = (w, h, y) => Array.from({length: 23}, (_, i) => { const t = i/22; return [Math.cos(Math.PI*(1 - t))*w, y + Math.sin(Math.PI*t)*h, 0]; });
  const G = {
    paper: load(slab(rect(3.4, 2.55, .04), .024, .008)), site: load(slab(rect(3.9, 2.44, .13), .1, .03)), phone: load(slab(rect(.92, 1.9, .16), .1, .04)), card: load(slab(rect(1.5, .375, .13), .07, .03)), ball: load(ball()), pole: load(lathe([[.001, 1], [.07, 1], [.07, 1], [.07, 0]], 20)), disc: load(lathe([[.001, 1], [.97, 1], [1, .93], [1, 0]], 90)), beam: load(lathe([[.04, 0, 1], [.75, -7, 1]], 40)),
    pencil: load(lathe([[.001, 0], [.012, .03], [.012, .03], [.055, .16], [.055, .16], [.055, 1.5], [.055, 1.5], [.05, 1.5], [.05, 1.6], [.05, 1.6], [.055, 1.62], [.055, 1.74], [.001, 1.76]], 6, true)), lead: load(lathe([[.001, -.002], [.022, .058], [.001, .06]], 16)),
    can: load(lathe([[.001, 1.185], [.24, 1.185], [.265, 1.2], [.28, 1.2], [.285, 1.17], [.285, 1.17], [.345, 1.06], [.345, 1.06, 1], [.345, .1, 1], [.345, .1], [.27, .012], [.001, .012]], 64)), rim: load(lathe([[.001, 1.178], [.235, 1.178], [.25, 1.205], [.283, 1.205], [.29, 1.165], [.27, 1.16]], 64)),
    cup: load(lathe([[.375, 1.02, 1], [.27, .02, 1], [.27, .02], [.255, 0], [.001, 0]], 64)), lid: load(lathe([[.001, 1.13], [.27, 1.13], [.3, 1.155], [.335, 1.155], [.352, 1.12], [.352, 1.06], [.395, 1.05], [.4, 1.01], [.375, .99]], 64)),
    bottle: load(slab(rect(.78, .92, .16), .36, .1)), neck: load(lathe([[.13, .16], [.13, 0]], 32)), cap: load(lathe([[.001, .34], [.17, .34], [.19, .32], [.19, .32], [.19, 0], [.001, 0]], 48)), bag: load(slab(rect(.86, 1.06, .02), .34, .012)), ring: load(lathe(Array.from({length: 17}, (_, i) => [1 + Math.cos(i/8*Math.PI)*.012, -Math.sin(i/8*Math.PI)*.012]), 120)), strap: load(tube(arc(.2, .3, .5), .014)),
    van: load(slab(VAN, 1.42, .12)), wheel: load(lathe([[.001, .11], [.26, .11], [.31, .07], [.31, -.07], [.26, -.11], [.001, -.11]], 40)), hub: load(lathe([[.001, .13], [.05, .13], [.06, .12], [.15, .115], [.17, .13], [.18, .1]], 40)), glass: load(slab(rect(1.18, .74, .1), .05, .02)), lamp: load(slab(rect(.2, .13, .05), .06, .02))};
  await rest();

  /* pictures: painted in four inks. red is the brand colour, green the accent, blue the light, black the dark */
  const D = '#000', M1 = '#f00', M2 = '#0f0', M3 = '#00f', w3 = (r, gr, b, a = 1) => `rgba(${r*255},${gr*255},${b*255},${a})`, pics = {};
  const pic = (n, w, h, draw) => { const p = pics[n] || (pics[n] = {t: g.createTexture(), c: canvas(w, h)}), c = p.c.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = 'alphabetic'; draw(c, w, h); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); bind('A', p.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, p.c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, n === 'wrap' ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if(an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  const font = (s, px) => isAr(s) ? `800 ${px}px ${arabic}` : `900 expanded ${px}px ${latin}`;
  let B = {name: 'Tabaldi', kind: TREE_MARK, seed: 1, field: 'can', hue: 45, turn: 42, words: {order: 'Order now', way: 'Your order is on the way', fresh: 'New'}}, stencil = canvas(512, 512), tints = {}, lineM = [], lineW = [], wordW = 2, sketchKey = '', pal = palette(45, 42), solid = {};
  const write = (c, s, x, y, max, px, fill, al = 'left') => { c.font = font(s, px); c.direction = isAr(s) ? 'rtl' : 'ltr'; const w = c.measureText(s).width, k = Math.min(1, max/w); c.font = font(s, px*k); c.textAlign = al; c.fillStyle = fill; c.fillText(s, x, y); return [w*k, px*k]; };
  const stamp = (c, x, y, s, fill, al = 1) => { if(!tints[fill]){ const t = tints[fill] = canvas(512, 512), q = t.getContext('2d'); q.drawImage(stencil, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = fill; q.fillRect(0, 0, 512, 512); } c.globalAlpha = al; c.drawImage(tints[fill], x - s/2, y - s/2, s, s); c.globalAlpha = 1; };
  const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, T2); c.fill(); };
  const pill = (c, x, y, h, s, f, tf, al = 0) => { c.font = font(s, h*.42); const w = c.measureText(s).width + h*1.1; box(c, x - w*al, y, w, h, h/2, f); write(c, s, x - w*al + w/2, y + h*.645, w, h*.42, tf, 'center'); return w; };
  /* a flat drawing of the product for the site, the app and the poster */
  const item = (c, x, y, h, f = M1, m = M3) => { const s = h/100; c.save(); c.translate(x, y); c.scale(s, s); const sheen = (a, b, w, H) => { c.fillStyle = w3(0, 0, 1, .13); c.beginPath(); c.roundRect(a, b, w, H, w/2); c.fill(); };
    if(B.field === 'can'){ box(c, -27, -50, 54, 100, 9, w3(.1, 0, .72)); box(c, -29, -42, 58, 84, 7, f); sheen(-24, -36, 4, 72); stamp(c, 0, -10, 38, m); write(c, B.name, 0, 27, 42, 15, m, 'center'); }
    else if(B.field === 'cup'){ c.fillStyle = f; c.beginPath(); c.moveTo(-31, -36); c.lineTo(31, -36); c.lineTo(23, 50); c.lineTo(-23, 50); c.fill(); box(c, -35, -46, 70, 12, 5, D); box(c, -28, -52, 56, 9, 4, D); sheen(-22, -26, 6, 64); stamp(c, 0, 0, 34, m); write(c, B.name, 0, 32, 40, 13, m, 'center'); }
    else if(B.field === 'bottle'){ box(c, -13, -52, 26, 24, 4, D); box(c, -34, -30, 68, 80, 14, f); box(c, -23, -12, 46, 50, 5, M3); stamp(c, 0, 7, 28, D); write(c, B.name, 0, 32, 38, 11, D, 'center'); sheen(-29, -20, 4, 58); }
    else { c.strokeStyle = m === M3 ? w3(.45, 0, 0) : D; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -28, 15, 21, 0, Math.PI, 0); c.stroke(); box(c, -37, -30, 74, 80, 3, f); stamp(c, 0, 4, 44, m); write(c, B.name, 0, 40, 60, 13, m, 'center'); } c.restore(); };
  function paint(){ tints = {}; const {name: N, words: W} = B, ar = isAr(N);
    pic('site', 1280, 2002, c => { c.fillStyle = M3; c.fillRect(0, 0, 1280, 2002); box(c, 0, 48, 1280, 753, 0, M1); disc(c, 985, 452, 330, w3(.82, 0, 0)); disc(c, 985, 452, 250, M2); stamp(c, 330, 720, 760, w3(.9, 0, 0)); c.fillStyle = M3; c.fillRect(0, 801, 1280, 609); c.fillStyle = w3(0, 0, .84); c.fillRect(0, 0, 1280, 48); [D, M1, M2].forEach((f, i) => disc(c, 30 + i*24, 24, 8, f)); box(c, 420, 9, 440, 30, 15, M3); write(c, N, 640, 31, 380, 18, D, 'center');
      stamp(c, 90, 112, 64, M3); write(c, N, 134, 124, 300, 34, M3); [600, 712, 824].forEach(x => box(c, x, 106, 78, 11, 6, w3(.4, 0, .6))); pill(c, 1220, 84, 54, W.order, D, M3, 1);
      const [, px] = write(c, N, 64, 470, 610, 190, M3); box(c, 66, 520, 430, 15, 8, w3(.35, 0, .65)); box(c, 66, 549, 330, 15, 8, w3(.35, 0, .65)); pill(c, 64, 606, 84, W.order, M2, D); item(c, 985, 452, 470, D, M2);
      [[M2, D, M2], [M1, M3, D], [w3(0, 0, .84), M1, M3]].forEach(([bg, f, m], i) => { const x = 64 + i*394; box(c, x, 870, 364, 470, 38, bg); item(c, x + 182, 1070, 270, f, m); box(c, x + 40, 1250, 180, 16, 8, i === 1 ? M3 : D); box(c, x + 40, 1282, 110, 12, 6, i === 1 ? w3(.4, 0, .6) : w3(0, 0, .5)); });
      box(c, 0, 1410, 1280, 592, 0, D); for(let y = 0; y < 5; y++) for(let x = 0; x < 9; x++) stamp(c, x*160 + (y%2)*80, 1450 + y*130, 84, w3(.2, 0, 0)); stamp(c, 640, 1610, 260, M2); write(c, N, 640, 1860, 1000, 120, M3, 'center'); });
    pic('app', 540, 1116, c => { c.fillStyle = M3; c.fillRect(0, 0, 540, 1116); box(c, 180, 16, 180, 34, 17, D); stamp(c, 66, 112, 62, M1); write(c, N, 108, 125, 270, 36, D); disc(c, 478, 112, 26, w3(0, 0, .86)); box(c, 34, 170, 472, 410, 50, M1); disc(c, 370, 375, 160, M2); item(c, 378, 372, 330, D, M2); write(c, N, 66, 270, 200, 66, M3); box(c, 68, 300, 130, 12, 6, w3(.35, 0, .65)); box(c, 68, 324, 96, 12, 6, w3(.35, 0, .65)); pill(c, 66, 484, 58, W.fresh, M2, D);
      [[34, M2, D, M2], [282, w3(0, 0, .85), M1, M3]].forEach(([x, bg, f, m]) => { box(c, x, 606, 224, 300, 38, bg); item(c, x + 112, 730, 190, f, m); box(c, x + 28, 856, 110, 14, 7, D); }); box(c, 34, 936, 472, 96, 48, D); write(c, W.order, 270, 998, 380, 38, M3, 'center'); box(c, 190, 1084, 160, 8, 4, w3(0, 0, .5)); });
    pic('bill', 1280, 800, c => { c.fillStyle = M1; c.fillRect(0, 0, 1280, 800); c.save(); c.translate(980, 420); for(let i = 0; i < 18; i++){ c.rotate(T2/18); c.fillStyle = w3(.86, 0, 0); c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -110); c.lineTo(1300, 110); c.fill(); } c.restore(); disc(c, 980, 420, 300, M2); item(c, 980, 420, 560, D, M2); stamp(c, 130, 130, 130, M3); const [, px] = write(c, N, 70, 560, 580, 230, M3); pill(c, 72, 620, 96, W.fresh, M2, D); });
    pic('van', 1200, 560, c => { c.fillStyle = M3; c.fillRect(0, 0, 1200, 560); c.fillStyle = M1; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(300, 200, 620, 470, 1200, 250); c.lineTo(1200, 560); c.lineTo(0, 560); c.fill(); c.fillStyle = M2; c.beginPath(); c.moveTo(0, 440); c.bezierCurveTo(300, 330, 620, 560, 1200, 390); c.lineTo(1200, 440); c.bezierCurveTo(620, 600, 300, 390, 0, 500); c.fill();
      c.fillStyle = D; c.beginPath(); c.moveTo(800, 70); c.lineTo(918, 70); c.lineTo(1035, 262); c.lineTo(800, 262); c.fill(); c.strokeStyle = w3(0, 0, .55); c.lineWidth = 5; c.beginPath(); c.moveTo(772, 40); c.lineTo(772, 520); c.stroke(); box(c, 800, 300, 60, 14, 7, D); stamp(c, 150, 160, 190, M1); write(c, N, 268, 208, 450, 130, D); });
    pic('bag', 512, 640, c => { c.fillStyle = M3; c.fillRect(0, 0, 512, 640); stamp(c, 256, 270, 330, M1); write(c, N, 256, 540, 420, 84, D, 'center'); });
    pic('wrap', 1536, 768, c => { c.fillStyle = M1; c.fillRect(0, 0, 1536, 768); for(const x of [-384, 384, 1152]){ c.fillStyle = w3(.84, 0, 0); c.beginPath(); c.ellipse(x + 384, 300, 250, 320, 0, 0, T2); c.fill(); c.fillStyle = M2; c.beginPath(); c.moveTo(x, 640); c.bezierCurveTo(x + 220, 560, x + 520, 760, x + 768, 640); c.lineTo(x + 768, 768); c.lineTo(x, 768); c.fill(); stamp(c, x + 384, 255, 300, M3); write(c, N, x + 384, 545, 430, 118, M3, 'center'); } });
    pic('label', 512, 604, c => { c.fillStyle = M1; c.fillRect(0, 0, 512, 604); box(c, 86, 110, 340, 384, 20, M3); stamp(c, 256, 250, 190, D); write(c, N, 256, 430, 280, 66, D, 'center'); });
    pic('card', 800, 200, c => { c.fillStyle = M3; c.fillRect(0, 0, 800, 200); box(c, 34, 34, 132, 132, 36, M1); stamp(c, 100, 100, 92, M3); const rt = isAr(W.way), x = rt ? 764 : 196; write(c, N, x, 92, 540, 48, D, rt ? 'right' : 'left'); write(c, W.way, x, 146, 560, 34, w3(0, 0, .42), rt ? 'right' : 'left'); }); }
  /* the pencil: guides first, then the real outline of the mark and the name */
  const map = (l, k) => k ? [512 + (l[0] - .5)*wordW/3.4*1024, 384 + (.66 + (l[1] - .5)*.62)/2.55*768] : [512 + (l[0] - .5)*1.5/3.4*1024, 384 + (-.32 + (l[1] - .5)*1.5)/2.55*768];
  function sketch(q){ const key = q.toFixed(3); if(key === sketchKey) return; sketchKey = key; let tip = [512, 384];
    pic('paper', 1024, 768, c => { c.fillStyle = w3(0, .0, .97); c.fillRect(0, 0, 1024, 768); c.strokeStyle = w3(0, 0, .72, .8); c.lineWidth = 1.5; c.beginPath(); for(let x = 32; x < 1024; x += 32){ c.moveTo(x, 0); c.lineTo(x, 768); } for(let y = 32; y < 768; y += 32){ c.moveTo(0, y); c.lineTo(1024, y); } c.stroke();
      const cy = 384 - .32/2.55*768, r = .69/3.4*1024, g1 = clamp(q/.3); c.strokeStyle = w3(.8, 0, .2, .75); c.lineWidth = 2.4; [[r, 0], [r*.62, .3], [r*1.18, .55]].forEach(([R, d]) => { const k = clamp((g1 - d)/.45); if(k > 0){ c.beginPath(); c.arc(512, cy, R, -1.57, -1.57 + k*6.4); c.stroke(); if(k < 1) tip = [512 + Math.cos(-1.57 + k*6.28)*R, cy + Math.sin(-1.57 + k*6.28)*R]; } }); c.setLineDash([7, 7]); c.beginPath(); c.moveTo(512 - 250*g1, cy); c.lineTo(512 + 250*g1, cy); c.moveTo(512, cy - 230*g1); c.lineTo(512, cy + 210*g1); c.stroke(); c.setLineDash([]);
      const all = [...lineM.map(l => [l, 0]), ...lineW.map(l => [l, 1])], total = all.reduce((s, l) => s + l[0].length, 0); let left = total*clamp((q - .24)/.7); c.strokeStyle = w3(.05, 0, .06, .92); c.lineWidth = 3.4; c.lineJoin = 'round';
      for(const pass of [0, 1]){ let k = left; c.lineWidth = pass ? 2 : 5.4; c.globalAlpha = pass ? .5 : 1; for(const [l, wd] of all){ if(k <= 0) break; c.beginPath(); const n = Math.min(l.length, Math.ceil(k)); for(let i = 0; i < n; i++){ const p = map(l[i], wd), j = pass ? 2.2*Math.sin(i*.07) + 1.5 : .5*Math.sin(i*.9); c[i ? 'lineTo' : 'moveTo'](p[0] + j, p[1] + j*.6); if(!pass && i === n - 1) tip = p; } c.stroke(); k -= l.length; } } c.globalAlpha = 1;
      const s = clamp((q - .8)/.2); if(q > .9) stamp(c, 512, cy, 1.5/3.4*1024, M1, clamp((q - .9)/.1)*.85); [M1, M2, D].forEach((f, i) => { if(s > i*.3){ c.strokeStyle = f; c.lineWidth = 9; c.beginPath(); for(let k = 0; k < 14*clamp((s - i*.3)*3); k++) c.lineTo(842 + k*8, 90 + i*62 + (k%2 ? 30 : 0)); c.stroke(); } }); });
    sketch.tip = [(tip[0]/1024 - .5)*3.4, (tip[1]/768 - .5)*2.55]; }

  /* a new name, mark or product. Colour alone never gets here */
  const drawMark = (c, s) => { c.save(); c.translate(s/2, s/2); c.scale(s/212, s/212); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; const ch = initial(B.name); MARKS[B.kind%MARKS.length](c, {cut: f => { c.globalCompositeOperation = 'destination-out'; f(); c.globalCompositeOperation = 'source-over'; }, put: px => { c.font = font(ch, px); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(ch), k = Math.min(1.6, px*.82/Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); c.save(); c.scale(k, k); c.fillText(ch, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight)/2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2); c.restore(); }}, B.seed); c.restore(); };
  function set(o){ const n = {...B, ...o}, same = n.name === B.name && n.face === B.face && n.kind === B.kind && n.seed === B.seed && solid.mark, all = !same || n.field !== B.field || n.words !== B.words; B = n;
    if(!same){ stencil = canvas(512, 512); drawMark(stencil.getContext('2d'), 512); const a = canvas(176, 176); drawMark(a.getContext('2d', {willReadFrequently: true}), 176); let r = puff(a, 2, .3); solid.mark = load(r.m, solid.mark); lineM = r.line;
      const t = canvas(8, 8).getContext('2d'); t.font = font(B.name, 84); const wd = clamp(t.measureText(B.name).width + 30, 90, 620), w = canvas(Math.ceil(wd), 128), c = w.getContext('2d', {willReadFrequently: true}); write(c, B.name, w.width/2, isAr(B.name) ? 82 : 94, w.width - 20, 84, '#fff', 'center'); wordW = Math.min(2.7, w.width/128*.62); r = puff(w, 1, .16); solid.word = load(r.m, solid.word); lineW = r.line; solid.wide = w.width/128; sketchKey = ''; }
    if(all) paint(); }

  /* frame buffers */
  const tex = (w, h, f, lin, mips = 1) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, mips, f, w, h); const l = lin ? g.LINEAR : g.NEAREST; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips > 1 ? g.LINEAR_MIPMAP_LINEAR : l); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, l); for(const a of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, a, g.CLAMP_TO_EDGE); return t; };
  const target = (w, h, {ms = 0, depth, mips = 1} = {}) => { const f = g.createFramebuffer(), r = {f, w, h, junk: []}; g.bindFramebuffer(g.FRAMEBUFFER, f); if(ms) for(const [at, fm] of [[g.COLOR_ATTACHMENT0, g.RGBA16F], [g.DEPTH_ATTACHMENT, g.DEPTH_COMPONENT24]]){ const b = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorageMultisample(g.RENDERBUFFER, ms, fm, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, at, g.RENDERBUFFER, b); r.junk.push(() => g.deleteRenderbuffer(b)); } else { r.t = tex(w, h, g.RGBA16F, true, mips); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, r.t, 0); if(depth){ const b = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, b); r.junk.push(() => g.deleteRenderbuffer(b)); } } r.free = () => { r.junk.forEach(x => x()); r.t && g.deleteTexture(r.t); g.deleteFramebuffer(f); }; return r; };
  const SZ = phone ? 1024 : 2048, zt = tex(SZ, SZ, g.DEPTH_COMPONENT24, true), zf = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, zt); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL); g.bindFramebuffer(g.FRAMEBUFFER, zf); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, zt, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE);
  let sizeKey = '', ms, flat, refl, bloom = []; const size = (w, h) => { const k = w + 'x' + h; if(k === sizeKey) return; [ms, flat, refl, ...bloom].forEach(x => x && x.free()); sizeKey = k; ms = target(w, h, {ms: 4}); flat = target(w, h); refl = target(Math.max(8, w >> 1), Math.max(8, h >> 1), {depth: true, mips: 6}); bloom = []; for(let i = 0, a = w, b = h; i < 5; i++){ a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); bloom.push(target(a, b)); } };
  const into = (r, clear) => { g.bindFramebuffer(g.FRAMEBUFFER, r ? r.f : null); g.viewport(0, 0, r ? r.w : cv.width, r ? r.h : cv.height); if(clear) g.clear(clear); };

  /* ---------- the show ---------- */
  function cast(a, t, nar, side){ const E = i => ease((a - i)/.62), e = [1, E(1), E(2), E(3), E(4)], L = [], go = (list, k) => { let v = list[0]; for(let i = 1; i < list.length; i++) v = Array.isArray(v) ? v.map((x, j) => lerp(x, list[i][j], e[i])) : lerp(v, list[i], e[i]); return v; };
    const add = (geo, m, col, mt = [.35, 0, 0, 0], pc = null, uvx = [1, 0, 0, 0], pb = null) => L.push({geo, m, col, mt, pc, uvx, pb}), bob = (k, s = .04) => Math.sin(t*1.1 + k)*s, N = (w, n) => w.map((x, i) => lerp(x, n[i], nar)), pop = d => { const x = clamp((a - 4 - d)/.4); return x <= 0 ? 0 : 1 + Math.pow(2, -9*x)*Math.sin((x*9 - .75)*2.1)*-1; };
    /* paper and pencil */
    if(e[1] < 1){ const q = e[1]; add(G.paper, pose([side*6.5*q*q, .02 + q*1.3, -3.2*q], [-90 + 34*q, 0, -36*q*side]), [0, 0, 1, 0], [.8, 0, 0, 0], 'paper'); const s = clamp(a/.86), up = ease((s - .97)/.03) + q*4, [x, y] = sketch.tip || [0, 0], px = x + side*1.2*Math.min(up, 1), py = .035 + up*.7, pz = y + .1*up; const m = pose([px, py, pz], [24, 20*side, -34*side]); add(G.pencil, m, [0, 1, 0, 0], [.32, 0, 0, 0]); add(G.lead, m, [0, 0, .04, 0], [.5, 0, 0, 0]); }
    /* the mark stands up from the page, and later crowns the billboard */
    const inS = e[2], k = e[4], hide = inS*(1 - k), bw = N([-.45, 2.78, -2.7], [0, 3.7, -2.4]);
    if(e[1] > 0){ const M = go([[0, .03, -.32], [0, 1.95, 0], [-1.72, 2.5, .1], [-1.7, 2.6, -1], [bw[0], bw[1] + 1.98, bw[2]]]), S = go([.75, .98, .03, .0, .62]), yaw = go([0, 0, 0, 0, 0]) + Math.sin(t*.7)*22*e[1]*(1 - hide); if(S > .02) add(solid.mark, pose([M[0], M[1] + bob(0)*e[1], M[2]], [lerp(-90, 0, e[1]), yaw, 0], [S, S, S*lerp(.02, 1, e[1])]), k > .5 ? [0, 1, 0, .12] : [1, 0, 0, 0], [.2, 0, 0, 0]);
      const F = go([[0, .03, .66], [0, .62, .35], [-1.5, 2.5, .1], [0, 0, 0], [0, 0, 0]]), w = go([.62, Math.min(1.05, 3.3/solid.wide), .03, 0, 0]); if(w > .02 && inS < .99) add(solid.word, pose([F[0], F[1] + bob(1, .02)*e[1], F[2]], [lerp(-90, 0, e[1]), Math.sin(t*.7 - .4)*10*e[1], 0], [w, w, w*lerp(.02, 1, e[1])]), [0, 0, 1, 0], [.25, 0, 0, 0]); }
    /* a ring of light stays with the brand all the way */
    if(e[1] > 0){ const c = go([[0, 1.6, -1.6], [0, 1.72, -1.6], [0, 1.72, -2], N([-.3, 1.9, -2.6], [0, 2.1, -2.6]), [bw[0], bw[1] + .1, bw[2] - .5]]), R = go([.01, 1.75, N([2.35], [2.1])[0], N([2.5], [2.05])[0], N([2.75], [2.5])[0]]); add(G.ring, pose(c, [90, 0, 0], [R, R*1.4, R]), [0, 1, 0, 2.6*e[1]], [.4, 0, 0, 0]); }
    /* the palette rolls out */
    const pl = e[1]*(1 - e[2]); if(pl > 0) [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 0], [.5, .5, 0, 0]].forEach((c, i) => { const z = ease((e[1] - .35 - i*.08)*2.6)*(1 - e[2]), x = (i - 2)*.72*(1 - nar*.3); if(z > 0) add(G.ball, pose([x, .2*z, 1.75 - Math.abs(i - 2)*.16], [0, 0, 0], .2*z), c, [.16, i === 4 ? .85 : 0, 0, 0]); });
    /* the website, which grows up to be a billboard */
    if(e[2] > 0){ const p = go([[2, -2.4, -2.5], [2, -2.4, -2.5], [0, 1.62, 0], N([-1.2, 1.85, -1.5], [-.25, 2.5, -1.5]), bw]), r = go([[0, 60, 0], [0, 60, 0], [-3, -13, 0], [0, 20, 0], [0, 7, 0]]), s = go([1, 1, N([1.06], [1])[0], 1, N([1.14], [1.02])[0]]), read = clamp((a - 2.55)/.75); add(G.site, pose([p[0], p[1] + bob(2, .03)*(1 - k), p[2]], [r[0], r[1] + Math.sin(t*.5)*3*(1 - k), 0], s), [0, 0, .1, 0], [.3, 0, .62, k], 'site', [2002/800, ease(read)*1.5, .06, 0], 'bill'); if(k > 0) for(const x of [-1.25, 1.25]) add(G.pole, pose([p[0] + x, 0, p[2] - .12 - x*.12], [0, 0, 0], [1, Math.max(.01, (p[1] - 1.1)*k), 1]), [0, 0, .12, 0], [.35, .6, 0, 0]); }
    /* the app */
    if(e[3] > 0){ const p = go([[3.6, -2, 1], [3.6, -2, 1], [3.6, -2, 1], N([.92, 1.3, .9], [.42, 1.42, .9]), N([-2.25, .98, 1.2], [-.98, .92, 1.6])]), r = go([[0, -90, 30], [0, -90, 30], [0, -90, 30], [-2, -17, 2], [-9, 26, 0]]), s = go([1, 1, 1, 1.16, N([.9], [.86])[0]]); add(G.phone, pose([p[0], p[1] + bob(3, .035)*(1 - k), p[2]], [r[0], r[1] + Math.sin(t*.6 + 1)*5*(1 - k), r[2]], s), [0, 0, .05, 0], [.22, 0, .7, 0], 'app');
      const n = ease((a - 3.5)/.25)*(1 - ease((a - 4)/.3)); if(n > 0) add(G.card, pose([lerp(p[0], N([.42], [.1])[0], n), 2.2 + bob(5, .04), lerp(p[2], 1.62, n)], [0, 8, -2], n*N([1], [.86])[0]), [0, 0, 1, 0], [.35, 0, .5, 0], 'card'); }
    /* the product */
    const goods = (p, r, s, f = B.field) => { if(s <= 0) return; const m = pose(p, [0, r, 0], s), at = (q, z = 1) => mul(m, pose(q, [0, 0, 0], z)), metal = [0, 0, .82, 0];
      if(f === 'can'){ add(G.can, m, metal, [.24, 0, 0, 0], 'wrap'); add(G.rim, m, metal, [.22, 1, 0, 0]); } else if(f === 'cup'){ add(G.cup, m, [0, 0, 1, 0], [.5, 0, 0, 0], 'wrap'); add(G.lid, m, [0, 0, .06, 0], [.3, 0, 0, 0]); } else if(f === 'bottle'){ add(G.bottle, at([0, .47, 0]), [1, 0, 0, 0], [.1, 0, 0, 0], 'label'); add(G.neck, at([0, .9, 0]), metal, [.2, 1, 0, 0]); add(G.cap, at([0, 1, 0]), [0, 0, .05, 0], [.18, 0, 0, 0]); } else { add(G.bag, at([0, .53, 0]), [0, 0, .94, 0], [.6, 0, 0, 0], 'bag'); for(const z of [-.1, .1]) add(G.strap, at([0, .56, z]), [1, 0, 0, 0], [.5, 0, 0, 0]); } };
    const h3 = e[3], pd = .14*ease(k*1.6), sp = Math.sin(t*.6)*26; if(k > 0) add(G.disc, pose(N([.15, 0, 1.35], [.05, 0, 1.3]), [0, 0, 0], [1.42*k, pd + .001, 1.05*k]), [.6, 0, 0, 0], [.18, 0, 0, 0]);
    if(h3 > 0){ const p = go([[-.55, 0, 1.3], [0, 0, 0], [-.55, 0, 1.3], N([-.5, 0, 1.35], [-.62, 0, 1.4]), N([.15, pd, 1.75], [.05, pd, 1.75])].map((v, i) => i < 3 ? [-.5, 0, 1.35] : v)); goods([p[0], p[1] + (1 - h3)*-1.4, p[2]], sp - 6, go([.9, .9, .9, 1.12, 1.12])); }
    goods([...N([-.62, pd, 1.2], [-.55, pd, 1.15])], -sp*.8 + 14, .92*pop(.18)); goods([...N([.95, pd, 1.2], [.66, pd, 1.15])], sp*.9 - 14, .92*pop(.28)); goods(N([-1.18, 0, 1.75], [1.12, 0, 1.9]), 14, 1.02*pop(.4), B.field === 'bag' ? 'cup' : 'bag');
    /* the van brings the first orders */
    if(k > 0){ const go2 = ease((a - 4.05)/.6), x = lerp(10, N([2.42], [1.35])[0], go2), m = pose([x, 0, N([-.5], [-.75])[0]], [0, 158, 0], N([.95], [.78])[0]), at = (q, r = [0, 0, 0], z = 1) => mul(m, pose(q, r, z)); add(G.van, m, [0, 0, .96, 0], [.25, 0, 0, 0], 'van'); add(G.glass, at([1.27, 1.56, 0], [-28, 90, 0]), [0, 0, .03, 0], [.08, 0, 0, 0]); for(const z of [-.5, .5]) add(G.lamp, at([1.8, .78, z], [0, 90, 0]), [0, .3, 1, 1.6], [.3, 0, 0, 0]); for(const wx of [-1.05, 1.12]) for(const z of [-.62, .62]){ const w = at([wx, .31, z], [90, 0, 0]); add(G.wheel, w, [0, 0, .01, 0], [.9, 0, 0, 0]); add(G.hub, mul(w, pose([0, 0, 0], [z < 0 ? 180 : 0, 0, 0])), [0, 0, .8, 0], [.3, .9, 0, 0]); } }
    return {L, e, k}; }

  let shown = pal.map(p => [...p]), last = 0;
  /* s: {a act 0..5, t seconds, yaw, tilt, shift [x, y] of the lens, res scale} */
  function draw(s){ const w = Math.max(16, Math.round(cv.width*(s.scale || 1))), h = Math.max(16, Math.round(cv.height*(s.scale || 1))), as = w/h, bx = s.box || [1, 1], ar = as*bx[0]/bx[1], nar = ease((1.06 - ar)/.2), a = clamp(s.a, 0, 5); size(w, h); if(a < 1.7) sketch(clamp(a/.86)); const {L, e, k} = cast(a, s.t, nar, s.shift?.[0] < 0 ? -1 : 1);
    /* colours glide to the new palette */
    pal = palette(B.hue, B.turn); const m = 1 - Math.exp(-Math.min(.1, Math.max(0, s.t - last))*9); last = s.t; shown = shown.map((c, i) => c.map((x, j) => lerp(x, pal[i][j], s.now ? 1 : m)));
    const at = l => { let v = l[0]; for(let i = 1; i < 5; i++) v = v.map((x, j) => lerp(x, l[i][j], e[i])); return v; }, E0 = at([[0, 5., 2.7], [0, 1.55, 7.4], [.7, 1.75, 6.9], [-.2, 1.5, 6.7], [.1, 1.5, 9.4]]), to = at([[0, 0, .02], [0, 1.42, 0], [0, 1.6, 0], [0, 1.42, 0], [.1, lerp(1.95, 2.3, nar), 0]]), yaw = (s.yaw || 0)*lerp(.35, 1, e[1]), far = Math.max(1, at([[1.12], [.92], [1.14], [lerp(1.34, 1.06, nar)], [lerp(1.36, .8, nar)]])[0]/ar);
    let v = sub(E0, to).map(x => x*far); const cy = Math.cos(yaw), sy = Math.sin(yaw); v = [v[0]*cy + v[2]*sy, Math.max(v[1]*(1 + (s.tilt || 0)), .2 - to[1]), v[2]*cy - v[0]*sy]; const eye = v.map((x, i) => x + to[i]), fov = 34*RAD, f = bx[1]/Math.tan(fov/2), n = .2, z = 60, sh = s.shift || [0, 0];
    const pj = new Float32Array([f/as, 0, 0, 0, 0, f, 0, 0, -sh[0], -sh[1], (z + n)/(n - z), -1, 0, 0, 2*z*n/(n - z), 0]), VW = view(eye, to), VP = mul(pj, VW), l = nor([-.46, .74, .49]), R = lerp(3.4, 6.4, e[4]), LV = view(l.map((x, i) => x*14 + [0, 1.2, 0][i]), [0, 1.2, 0]), LP = mul(new Float32Array([1/R, 0, 0, 0, 0, 1/R, 0, 0, 0, 0, -2/28, 0, 0, 0, -1, 1]), LV), fw = nor([to[0] - eye[0], 0, to[2] - eye[2]]);
    U.set(VP, 0); U.set(inv(VP), 16); U.set(LP, 32); U.set([...eye, s.t], 48); U.set([1/w, 1/h, 0, 0], 52); U.set([...fw, 0], 56); shown.forEach((c, i) => U.set([...(i === 4 ? c.map(x => x*lerp(1, .62, k)) : c), 1], 60 + i*4)); push();
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.BLEND); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.2, 2); g.bindFramebuffer(g.FRAMEBUFFER, zf); g.viewport(0, 0, SZ, SZ); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.sh.p); for(const o of L){ g.uniformMatrix4fv(P.sh.M, false, o.m); g.bindVertexArray(o.geo.v); g.drawElements(g.TRIANGLES, o.geo.n, g.UNSIGNED_INT, 0); } g.disable(g.POLYGON_OFFSET_FILL); bind('Z', zt);
    const bits = ease((a - 4.25)/.3), all = () => { g.useProgram(P.obj.p); for(const o of L){ if(o.pc) bind('A', pics[o.pc].t); if(o.pb) bind('B', pics[o.pb].t); g.uniformMatrix4fv(P.obj.M, false, o.m); g.uniform4fv(P.obj.col, o.col); g.uniform4fv(P.obj.mt, o.mt); g.uniform4fv(P.obj.uvx, o.uvx); g.bindVertexArray(o.geo.v); g.drawElements(g.TRIANGLES, o.geo.n, g.UNSIGNED_INT, 0); } if(bits > 0){ g.useProgram(P.bit.p); g.uniform4f(P.bit.col, bits*(phone ? .55 : 1), 0, 0, 0); g.bindVertexArray(empty); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, 340); } };
    /* the glossy floor: the same show upside down, at half size */
    const mir = mul(VP, new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])); U.set(mir, 0); U[49] = -eye[1]; U[55] = 1; push(); g.clearColor(0, 0, 0, 0); into(refl, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); all(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, refl.t); g.generateMipmap(g.TEXTURE_2D);
    U.set(VP, 0); U[49] = eye[1]; U[55] = 0; push(); into(ms, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); all(); bind('R', refl.t); g.useProgram(P.floor.p); full();
    if(k > 0){ g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.depthMask(false); g.useProgram(P.beam.p); [[-3.6, -4.4, 0], [-1.4, -4.8, 1.4], [1.6, -4.8, 2.8], [3.8, -4.4, 4.1]].forEach(([x, zz, q]) => { g.uniformMatrix4fv(P.beam.M, false, pose([x*lerp(1, .55, nar), 0, zz], [180 - 8 + Math.sin(s.t*.5 + q)*6, 0, Math.sin(s.t*.6 + q*1.7)*24])); g.uniform4f(P.beam.col, 0, 0, 0, .3*k); g.bindVertexArray(G.beam.v); g.drawElements(g.TRIANGLES, G.beam.n, g.UNSIGNED_INT, 0); }); g.depthMask(true); g.disable(g.BLEND); }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, flat.f); g.blitFramebuffer(0, 0, w, h, 0, 0, w, h, g.COLOR_BUFFER_BIT, g.NEAREST); g.disable(g.DEPTH_TEST);
    bind('A', flat.t); g.useProgram(P.down.p); bloom.forEach((b, i) => { into(b); g.uniform4f(P.down.k, i ? 0 : 1, 0, 0, 0); full(); bind('A', b.t); }); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.useProgram(P.up.p); g.uniform4f(P.up.k, 1, 0, 0, 0); for(let i = 4; i > 0; i--){ bind('A', bloom[i].t); into(bloom[i - 1]); full(); } g.disable(g.BLEND);
    bind('A', flat.t); bind('B', bloom[0].t); into(null); g.useProgram(P.fin.p); g.uniform4f(P.fin.k, 1.12, s.fade ?? 1, 0, 0); full(); draw.n = L.length; }
  return {draw, set, get brand(){ return B; }, gl: g, lost: () => g.isContextLost()};
}
