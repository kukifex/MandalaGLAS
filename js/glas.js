/* glas.js - real looking stained glass. Two pictures describe the window: colour, and a map (red = lead height, green = random number of the piece,
   blue = kind of glass). One WebGL2 shader makes glass, lead, stone wall, coloured rays and patches of light out of them. */
import { TAU } from './vorlagen.js';
export const GLAS = { klar: 'Klar', gewellt: 'Gewellt', hammer: 'Gehämmert', opal: 'Opal', iris: 'Schillernd' }, GNR = { klar: 1, gewellt: 2, hammer: 3, opal: 4, iris: 5 };
export const BLEI = { blei: ['Blei', [.16, .17, .20]], schwarz: ['Schwarz', [.03, .03, .04]], messing: ['Messing', [.72, .48, .18]], kupfer: ['Kupfer', [.62, .27, .15]], silber: ['Silber', [.62, .66, .74]] };
/* light behind the window, sky, wall, how strong the wall is lit */
export const TAGE = { tag: { name: 'Tag', licht: [1.12, 1.03, .88], himmel: [.80, .90, 1.06], wand: [.36, .32, .30], raum: .52, kerze: 0 }, abend: { name: 'Abend', licht: [1.35, .84, .50], himmel: [.86, .62, .74], wand: [.27, .19, .20], raum: .34, kerze: .35 }, nacht: { name: 'Nacht', licht: [.86, .98, 1.30], himmel: [.38, .46, .80], wand: [.10, .11, .20], raum: .22, kerze: 1 } };

/* ---------- the two pictures */
const leinwand = N => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { alpha: false }); x.setTransform(N / 1000, 0, 0, N / 1000, N / 2, N / 2); x.lineJoin = x.lineCap = 'round'; return x; };
const zufall = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const bleibreite = n => Math.max(4.6, Math.min(11, 15.5 - Math.log2(n) * 1.35));
export class Karten {
    constructor(n = 1536) { this.n = n; this.f = leinwand(n); this.k = leinwand(n); this.pfade = new Map(); }
    pfad(d) { let p = this.pfade.get(d); if (!p) { this.pfade.set(d, p = new Path2D(d)); } return p; }
    leer(farbe = '#c8d4e4') { for (const x of [this.f, this.k]) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = x === this.f ? farbe : '#000'; x.fillRect(0, 0, this.n, this.n); x.restore(); } }
    /** F: { index: [hex, kind] } */
    fenster(L, F) {
        this.leer(); const w = bleibreite(L.length); let jetzt = null; const schnitt = d => { d = d || null; if (d === jetzt) { return; } for (const x of [this.f, this.k]) { if (jetzt) { x.restore(); } if (d) { x.save(); x.clip(this.pfad(d), 'evenodd'); } } jetzt = d; };      // neighbours with the same edge share one cut
        for (let i = 0; i < L.length; i++) {
            const f = L[i], p = this.pfad(f.d), c = F[i]; schnitt(f.clip); this.f.fillStyle = c ? c[0] : '#c8d4e4'; this.f.fill(p, 'evenodd'); this.k.fillStyle = `rgb(0,${zufall(i) * 255 | 0},${(c ? GNR[c[1]] || 1 : 0) * 40})`; this.k.fill(p, 'evenodd'); this.blei(p, w);
            for (const z of f.zu || []) { const q = this.pfad(z.d); schnitt(z.clip); if (z.c) { this.f.fillStyle = z.c; this.f.fill(q, 'evenodd'); if (!z.c.startsWith('rgba')) { this.k.fillStyle = 'rgb(0,60,40)'; this.k.fill(q, 'evenodd'); } } if (z.w) { this.blei(q, w * z.w); } }
        } schnitt(null);
    }
    blei(p, w) { for (const [b, h] of [[1, 95], [.70, 180], [.36, 250]]) { this.k.lineWidth = w * b; this.k.strokeStyle = `rgb(${h},128,0)`; this.k.stroke(p); } }
}
/** marks the fields nobody can touch because others lie on top (still = not needed for a finished window) */
export function schau(L) {
    const G = 500, c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d', { alpha: false, willReadFrequently: true }), hex = i => `rgb(${(i & 15) * 16 + 8},${(i >> 4 & 15) * 16 + 8},${(i >> 8 & 15) * 16 + 8})`; x.setTransform(G / 1000, 0, 0, G / 1000, G / 2, G / 2);
    L.forEach((f, i) => { if (f.clip) { x.save(); x.clip(new Path2D(f.clip), 'evenodd'); } x.fillStyle = hex(i + 1); x.fill(new Path2D(f.d), 'evenodd'); if (f.clip) { x.restore(); } }); const d = x.getImageData(0, 0, G, G).data, n = new Uint32Array(4096); for (let j = 0; j < G; j++) { for (let i = 0; i < G; i++) { if (Math.hypot(i - G / 2, j - G / 2) > 238) { continue; } const o = (j * G + i) * 4; if ((d[o] & 15) === 8 && (d[o + 1] & 15) === 8 && (d[o + 2] & 15) === 8) { n[(d[o] >> 4) + (d[o + 1] >> 4) * 16 + (d[o + 2] >> 4) * 256]++; } } } L.forEach((f, i) => { f.platz = n[i + 1]; f.still = f.still || n[i + 1] < 26; }); return L;
}
/** flat picture for lists, print and SVG: fields with their colours */
export function alsSvg(L, F, art = 'farbe', blei = '#1c1826') {
    const u = art === 'umriss', w = u ? 2.2 : bleibreite(L.length), C = new Map(), clip = d => { if (!d) { return ''; } if (!C.has(d)) { C.set(d, 'c' + C.size); } return ` clip-path="url(#${C.get(d)})"`; }, zu = z => { const fuell = !z.c || (u && z.c.startsWith('rgba')) ? 'none' : !u || z.c === '#1a1622' ? z.c : z.s ? '#222' : '#fff', strich = z.w ? ` stroke-width="${r2(w * z.w)}"` : ' stroke="none"'; return `<path d="${z.d}" fill="${fuell}"${strich}${clip(z.clip)}/>`; }, r2 = x => Math.round(x * 100) / 100;
    const t = L.map((f, i) => `<path d="${f.d}" fill="${u ? '#fff' : F[i] ? F[i][0] : '#e4e8f0'}"${clip(f.clip)}/>${(f.zu || []).map(zu).join('')}`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000"><defs><clipPath id="r"><circle r="482"/></clipPath>${[...C].map(([d, n]) => `<clipPath id="${n}"><path d="${d}" clip-rule="evenodd"/></clipPath>`).join('')}</defs><g clip-path="url(#r)" stroke="${u ? '#222' : blei}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd">${t}</g><circle r="484" fill="none" stroke="${u ? '#222' : blei}" stroke-width="${u ? 3 : 14}"/></svg>`;
}
export function kleinbild(x, L, F, g) {
    const s = g / 1000, w = Math.max(6, bleibreite(L.length)); x.save(); x.setTransform(s, 0, 0, s, g / 2, g / 2); x.beginPath(); x.arc(0, 0, 482, 0, 7); x.clip(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#16121e';
    let jetzt = null; const schnitt = d => { d = d || null; if (d === jetzt) { return; } if (jetzt) { x.restore(); } if (d) { x.save(); x.clip(new Path2D(d), 'evenodd'); } jetzt = d; };
    L.forEach((f, i) => { schnitt(f.clip); const p = new Path2D(f.d); x.fillStyle = F[i] ? F[i][0] : '#dfe5ee'; x.fill(p, 'evenodd'); x.lineWidth = w; x.stroke(p); for (const z of f.zu || []) { schnitt(z.clip); const q = new Path2D(z.d); if (z.c) { x.fillStyle = z.c; x.fill(q, 'evenodd'); } if (z.w) { x.lineWidth = w * z.w; x.stroke(q); } } }); schnitt(null);
    const v = x.createRadialGradient(-120, -150, 20, -60, -80, 620); v.addColorStop(0, 'rgba(255,255,255,.42)'); v.addColorStop(.45, 'rgba(255,255,255,.04)'); v.addColorStop(1, 'rgba(10,4,30,.42)'); x.fillStyle = v; x.fillRect(-500, -500, 1000, 1000); x.restore(); x.save(); x.setTransform(s, 0, 0, s, g / 2, g / 2); x.lineWidth = 16; x.strokeStyle = '#b89458'; x.beginPath(); x.arc(0, 0, 486, 0, 7); x.stroke(); x.restore();
}

/* ---------- noise: soft in red and green, streaks in blue, hammered cells in alpha */
function rauschen() {
    const S = 256, d = new Uint8Array(S * S * 4); let s = 4711; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const lage = (nx, ny) => { const t = Array.from({ length: nx * ny }, R); return (x, y) => { const u = x / S * nx, v = y / S * ny, i = u | 0, j = v | 0, f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), q = (m, n) => t[(n % ny) * nx + m % nx]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
    for (let c = 0; c < 3; c++) { const L = c < 2 ? [4, 8, 16, 32].map(n => lage(n, n)) : [lage(4, 24), lage(8, 64), lage(16, 128)], G = c < 2 ? [.5, .27, .15, .08] : [.5, .3, .2]; for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) { let v = 0; for (let k = 0; k < L.length; k++) { v += L[k](x, y) * G[k]; } d[(y * S + x) * 4 + c] = Math.max(0, Math.min(255, ((v - .5) * 1.7 + .5) * 255)); } } }
    const M = 14, P = []; for (let j = 0; j < M; j++) { for (let i = 0; i < M; i++) { P.push([(i + .15 + .7 * R()) / M * S, (j + .15 + .7 * R()) / M * S]); } } for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) { const i = x / S * M | 0, j = y / S * M | 0; let b = 1e9; for (let q = -1; q <= 1; q++) { for (let p = -1; p <= 1; p++) { const z = P[((j + q + M) % M) * M + (i + p + M) % M]; let dx = Math.abs(z[0] - x), dy = Math.abs(z[1] - y); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); b = Math.min(b, dx * dx + dy * dy); } } d[(y * S + x) * 4 + 3] = Math.max(0, 255 - Math.sqrt(b) * 21); } } return d;
}
const VS = '#version 300 es\nvoid main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }';
const FS = `#version 300 es
precision highp float; out vec4 aus;
uniform vec2 uM, uL; uniform float uSaum, uR, uZeit, uRaum, uKerze, uHg, uFein, uBoden; uniform vec3 cL, cH, cW, uBlei, uMix; uniform vec2 uStrahl; uniform sampler2D tA, tB, tK, tN;
vec2 uvV(vec2 p) { return vec2(.5 + p.x * .48, .5 - p.y * .48); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec4 ra(vec2 q) { return texture(tN, q); }
vec3 farbe(vec2 p, float lod) { return lin(textureLod(tB, uvV(p), lod).rgb); }
float zuf(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float hell(vec2 q) { float d = dot(q, q); return .36 + 1.22 * exp(-d * 1.05) + 1.7 * exp(-d * 8.); }
vec3 glas(vec2 p, float r) {
    vec2 uv = uvV(p); vec4 K = texture(tK, uv); float an = min(.85, K.r * 2.684), art = floor(min(5., K.b / (1. - an) * 6.375) + .5), g = clamp((K.g - an * .502) / (1. - an), 0., 1.), bl = smoothstep(.06, .27, K.r);   // an = how much lead covers this point: take it out of the other two values
    float w = g * 6.283; mat2 D = mat2(cos(w), -sin(w), sin(w), cos(w)); vec2 q = D * p + g * 7.;
    // the colour flows from the finger over the window
    vec3 c = lin(texture(tB, uv).rgb); float saum = 0.; if (uMix.z < 2.4) { float f = distance(p, uMix.xy) + (ra(p * .5).r - .5) * .22, m = smoothstep(uMix.z, uMix.z - .10, f); vec3 alt = lin(texture(tA, uv).rgb); saum = uSaum * smoothstep(.01, .12, distance(alt, c)) * smoothstep(uMix.z - .22, uMix.z - .06, f) * smoothstep(uMix.z + .03, uMix.z - .05, f); c = mix(alt, c, m); }   // the bright edge only where the colour really changes
    // surface of the glass: how it bends the light
    vec4 n1 = ra(q * .55), n2 = ra(q * 1.7); vec2 b = (n1.rg - .5) * .10; float str = n2.b, funkel = 0., milch = 0.;
    if (art > 1.5 && art < 2.5) { vec4 a1 = ra(q * vec2(.35, 1.3)), a2 = ra(q * vec2(.35, 1.3) + vec2(0., .012)); b = vec2((a1.r - .5) * .35, (a2.r - a1.r) * 7.); str = .5 + (a2.r - a1.r) * 5.5 + (str - .5) * .3; }
    else if (art > 2.5 && art < 3.5) { vec2 u = q * 1.45; float h = ra(u).a, hx = ra(u + vec2(.006, 0.)).a, hy = ra(u + vec2(0., .006)).a; b = vec2(h - hx, h - hy) * 1.7; str = .30 + h * .75; funkel = pow(max(0., h), 10.) * .8; }
    else if (art > 3.5 && art < 4.5) { float s = ra(q * .7 + (n1.rg - .5) * .6).r; milch = .42 + .30 * s; str = .40 + s * .45; }
    else if (art > 4.5) { b *= 2.2; }
    vec2 z = p + b - uL; float I = hell(z); vec3 L = mix(cH, cL, clamp(I * .8 - .25, 0., 1.)) * I; if (uStrahl.y > .001) { float a = atan(p.x, p.y) - uStrahl.x; a = abs(mod(a + 3.1416, 6.2832) - 3.1416); L += cL * exp(-a * a * 26.) * uStrahl.y * 1.7 * smoothstep(0., .12, r); }
    vec3 t = c * (.62 + .80 * str); t = mix(t, t * t * 1.6 + t * .35, .35);
    if (art < .5) { t = vec3(.30, .36, .44) * (.55 + .7 * str); L *= .86; }
    if (milch > 0.) { t = mix(t, c * .95 + sqrt(c) * .16 + .05, milch); L = mix(L, vec3(dot(L, vec3(.4))) * mix(cH, cL, .6) * 1.15, .55); }
    if (art > 4.5) { float h = n1.r * 1.4 + dot(p - uL, vec2(.8, .6)) * .9 + n2.g * .3; vec3 re = .5 + .5 * cos(6.283 * (h + vec3(0., .33, .67))); t = mix(t, t * (.55 + 1.0 * re) + re * .09, .58); }
    vec3 o = t * L * 1.25 + cL * funkel * c * I * .5; float sp = pow(max(0., 1. - length(b * 5. + z * .8)), 14.); o += cL * sp * .30; vec2 bz = p * 46. + g * 9.; float bs = zuf(floor(bz)); o += (cL * .5 + c) * I * .35 * step(.985, bs) * smoothstep(.32, .10, length(fract(bz) - .5));      // little air bubbles
    float schmutz = textureLod(tK, uv, 3.2 + uFein).r; o *= 1. - .55 * smoothstep(.08, .55, schmutz); o += (c * 1.2 + .22) * saum * .9;
    // lead: round came, lit from the room and by the glow of the glass beside it
    vec2 e = vec2(.0016, 0.); vec2 gr = vec2(textureLod(tK, uv + e, 1.).r - textureLod(tK, uv - e, 1.).r, textureLod(tK, uv - e.yx, 1.).r - textureLod(tK, uv + e.yx, 1.).r); vec3 nb = normalize(vec3(-gr * 2.2, 1.)), li = normalize(vec3(uL - p + vec2(-.3, .5), .9)); float di = max(0., dot(nb, li)), gl = pow(max(0., dot(nb, normalize(li + vec3(0., 0., 1.)))), 22.); vec3 um = farbe(p, 4.) * hell(p - uL);
    vec3 bm = uBlei * (.10 + .55 * di * (uRaum + .25)) * mix(cL, vec3(1.), .5) + (uBlei * .7 + .12) * gl * (.35 + .4 * uRaum) + uBlei * um * .55 + um * .035; o += um * .16; return mix(o, bm, bl);
}
vec3 wand(vec2 p, float r) {
    vec2 s = p * vec2(2.1, 3.4) + 20.; s.x += mod(floor(s.y), 2.) * .5; vec2 f = fract(s), id = floor(s); float fu = smoothstep(.0, .035, min(f.x, 1. - f.x) * 1.5) * smoothstep(.0, .05, min(f.y, 1. - f.y)), n = ra(p * .37).r * .5 + ra(p * 1.9).g * .3 + ra(p * 6.3).r * .3; vec3 stein = cW * (.55 + .5 * n + .22 * (zuf(id) - .5)) * mix(.45, 1., fu);
    float li = uRaum * (.55 + .45 * smoothstep(2.6, .6, length(p - vec2(-.5, .7)))); vec3 o = stein * stein * li * 2.2;
    // glow of the window on the stone beside it, and rays that leave it away from the sun
    vec2 k = p / max(r, 1.) * .90; vec3 nah = farbe(k, 5.) * hell(k - uL); o += stein * nah * exp(-(r - 1.) * 3.4) * 1.5; vec2 A = uL * .55, d = p - A; vec3 S = vec3(0.); float j = zuf(gl_FragCoord.xy) * .055; for (int i = 0; i < 12; i++) { float t = (float(i) + .5) / 12. * .92 + j; vec2 q = p - d * t; float rq = length(q); if (rq < .97) { S += farbe(q, 3.6 + 2.2 * (1. - t)) * (1. - t * .55); } } o += S / 12. * cL * exp(-(r - 1.) * 1.25) * (.42 + .25 * uRaum) * (.75 + .5 * ra(vec2(atan(d.x, d.y) * .8, uZeit * .004)).r);
    // the coloured picture on the floor
    float bo = uBoden - p.y; if (bo > 0.) { float w = bo + .12; vec2 fl = vec2((p.x + uL.x * (.35 + w * .9)) / (.62 + w * .85), (w - .56) / .44); float t2 = length(fl); vec2 pl = vec2(p.x / (.35 + w), 1. / (.35 + w) * 1.2) * 2.6; vec2 pf = abs(fract(pl) - .5); vec3 platte = cW * (.5 + .4 * ra(pl * .2).r) * mix(.5, 1., smoothstep(.49, .45, max(pf.x, pf.y))); o = platte * platte * uRaum * 1.6 + S / 12. * .10; float mk = smoothstep(1.04, .90, t2); if (mk > 0.) { o += platte * farbe(vec2(fl.x, -fl.y), 2.6 + 1.6 * t2) * cL * 3.0 * mk * (.8 + .3 * uRaum); } o *= smoothstep(-.02, .06, bo) * .75 + .25; }
    // candle light from below at night
    if (uKerze > .01) { float fl = .92 + .08 * sin(uZeit * 2.1) * sin(uZeit * 1.27); o += stein * vec3(1., .52, .20) * uKerze * fl * (exp(-length((p - vec2(-1.45, -1.05)) * vec2(1., .8)) * 1.7) + exp(-length((p - vec2(1.45, -1.05)) * vec2(1., .8)) * 1.7)) * 1.1; }
    return o;
}
void main() {
    vec2 p = (gl_FragCoord.xy - uM) / uR; float r = length(p), px = 1.5 / uR; vec3 o;
    if (r < 1.004) { o = glas(p, r); } else { o = uHg > 1.5 ? vec3(3.) : wand(p, r); }
    // round frame of brass and stone
    float t = (r - 1.) / .085; if (t > -.02 && t < 1.02) { vec2 nd = p / r; float pr = t < .30 ? sin((t / .30 - .5) * 3.1416) : t < .38 ? -1.2 : sin(((t - .38) / .62 - .5) * 3.1416) * .9; vec3 n = normalize(vec3(nd * pr, .75)), li = normalize(vec3(-.4, .7, .8)); float di = max(0., dot(n, li)), gl = pow(max(0., dot(n, normalize(li + vec3(0., 0., 1.)))), 26.); vec3 um = farbe(nd * .93, 4.) * hell(nd * .93 - uL), m = vec3(.70, .46, .18); float fu = 1.; if (t > .34) { float a = atan(p.x, p.y) / 6.2832 * 28., k = abs(fract(a) - .5); fu = smoothstep(.5, .5 - .012, k); m = cW * (1.05 + .45 * (zuf(vec2(floor(a), 3.)) - .5)) * (.55 + .5 * ra(p * 1.3).r + .45 * ra(p * 5.).g) * mix(.25, 1., fu); } vec3 f = m * (di * (uRaum * .9 + .16) + .05) + (t < .34 ? vec3(1., .82, .5) * gl * (.35 + uRaum * .5) : vec3(0.)) + m * um * (t < .34 ? .5 : .85 * (1. - t)); o = mix(o, f, smoothstep(-.02, .03, t) * smoothstep(1.02, .97, t)); }
    // dust in the light
    if (uHg < .5) { for (int i = 0; i < 2; i++) { float z = 5. + 4. * float(i); vec2 q = p * z + vec2(uZeit * .05 * (1. + float(i)), -uZeit * .035) + float(i) * 7.; vec2 c = floor(q); float h = zuf(c); vec2 f = fract(q) - .5 - .3 * vec2(sin(uZeit * .3 + h * 40.), cos(uZeit * .23 + h * 60.)); if (h > .72) { o += cL * exp(-dot(f, f) * 900.) * .16 * (.5 + .5 * sin(uZeit * .6 + h * 90.)) * smoothstep(2.4, .4, r); } } o *= 1. - .30 * smoothstep(1.1, 2.7, r); }
    o = 1. - exp(-o * 1.32); o = mix(o, o * o * (3. - 2. * o), .30); float l = dot(o, vec3(.3, .55, .15)); o = max(vec3(0.), mix(vec3(l), o, 1.10)); o = pow(o, vec3(1. / 2.2)); o += (zuf(gl_FragCoord.xy + 3.) - .5) * .010; aus = vec4(o, 1.);
}`;

export class Fenster {
    constructor(c, n) {
        this.c = c; const g = this.g = c.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!g) { throw new Error('WebGL 2 fehlt'); }
        this.karten = new Karten(n); this.licht = [-.25, .3]; this.ziel = null; this.zeit = 0; this.mix = [0, 0, 9]; this.strahl = [0, 0]; this.strahlZ = 0; this.tag = 'tag'; this.blei = 'blei'; this.F = JSON.parse(JSON.stringify(TAGE.tag)); this.lage = { x: .5, y: .5, r: .4 }; this.lz = null; this.tex = {}; this.baue();
    }
    baue() {
        const g = this.g, sh = (t, q) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) { throw new Error(g.getShaderInfoLog(s)); } return s; }, p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) { throw new Error(g.getProgramInfoLog(p)); } g.useProgram(p); this.u = {}; for (const n of ['uM', 'uL', 'uSaum', 'uR', 'uZeit', 'uRaum', 'uKerze', 'uHg', 'uFein', 'uBoden', 'cL', 'cH', 'cW', 'uBlei', 'uMix', 'uStrahl', 'tA', 'tB', 'tK', 'tN']) { this.u[n] = g.getUniformLocation(p, n); } g.bindVertexArray(g.createVertexArray());
        ['tA', 'tB', 'tK', 'tN'].forEach((n, i) => { const t = g.createTexture(); this.tex[n] = t; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); const w = n === 'tN' ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.uniform1i(this.u[n], i); if (n === 'tN') { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 256, 256, 0, g.RGBA, g.UNSIGNED_BYTE, rauschen()); g.generateMipmap(g.TEXTURE_2D); } else { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([200, 210, 225, 255])); g.generateMipmap(g.TEXTURE_2D); } });
        g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); this.neu = true;
    }
    lade(n, x) { const g = this.g; g.activeTexture(g.TEXTURE0 + ['tA', 'tB', 'tK'].indexOf(n)); g.bindTexture(g.TEXTURE_2D, this.tex[n]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, x.canvas); g.generateMipmap(g.TEXTURE_2D); }
    /** the pictures have changed; ort = [x, y] in the window from where the colour flows, null = at once */
    zeig(ort) { if (ort) { this.saum = this.zeit - (this.wann === undefined ? -9 : this.wann) > .5 ? 1 : 0; this.wann = this.zeit; const t = this.tex.tA; this.tex.tA = this.tex.tB; this.tex.tB = t; const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex.tA); this.mix = [ort[0], ort[1], 0]; } else { this.mix = [0, 0, 9]; } this.lade('tB', this.karten.f); this.lade('tK', this.karten.k); }
    groesse(b, h, d) { this.b = b; this.h = h; this.d = d; const x = Math.round(b * d), y = Math.round(h * d); if (this.c.width !== x || this.c.height !== y) { this.c.width = x; this.c.height = y; } }
    /** where the window hangs: middle and radius as parts of the page (radius of the shorter side) */
    haenge(x, y, r, sofort) { this.lz = { x, y, r }; if (sofort) { this.lage = { x, y, r }; } }
    /** page -> window coordinates (radius 1, y up) */
    ort(px, py) { const r = this.lage.r * Math.min(this.b, this.h); return [(px - this.lage.x * this.b) / r, (this.lage.y * this.h - py) / r]; }
    tick(dt) {
        this.zeit += dt; const k = Math.min(1, dt * 2.2), T = TAGE[this.tag], F = this.F; for (const n of ['licht', 'himmel', 'wand']) { for (let i = 0; i < 3; i++) { F[n][i] += (T[n][i] - F[n][i]) * k * .6; } } for (const n of ['raum', 'kerze']) { F[n] += (T[n] - F[n]) * k * .6; } if (this.lz) { for (const n of ['x', 'y', 'r']) { this.lage[n] += (this.lz[n] - this.lage[n]) * Math.min(1, dt * 4); } }
        const t = this.zeit, w = this.ziel || [-.28 + .62 * Math.sin(t * .043), .26 + .30 * Math.sin(t * .031 + 1)], g = this.ziel ? 3 : .5; this.licht[0] += (w[0] - this.licht[0]) * Math.min(1, dt * g); this.licht[1] += (w[1] - this.licht[1]) * Math.min(1, dt * g); if (this.mix[2] < 2.6) { this.mix[2] += dt * (1.2 + this.mix[2] * 1.6); } this.strahl[1] += (this.strahlZ - this.strahl[1]) * k;
    }
    male(o = {}) {
        const g = this.g, u = this.u, B = this.c.width, H = this.c.height, l = o.lage || this.lage, R = l.r * Math.min(B, H), F = this.F; if (g.isContextLost()) { return; } g.viewport(0, 0, B, H); g.useProgram(this.p); g.uniform2f(u.uM, l.x * B, (1 - l.y) * H); g.uniform1f(u.uR, R); g.uniform2f(u.uL, ...this.licht); g.uniform1f(u.uZeit, this.zeit); g.uniform1f(u.uSaum, this.saum || 0); g.uniform1f(u.uRaum, F.raum); g.uniform1f(u.uKerze, F.kerze); g.uniform1f(u.uHg, o.hg || 0); g.uniform1f(u.uFein, Math.max(0, Math.log2(720 / R))); g.uniform1f(u.uBoden, -Math.max(1.22, Math.min(1.6, (1 - l.y) * H / R - .62))); const at = this.atem || 1; g.uniform3f(u.cL, ...F.licht.map(x => x * at)); g.uniform3f(u.cH, ...F.himmel.map(x => x * at)); g.uniform3f(u.cW, ...F.wand); g.uniform3f(u.uBlei, ...BLEI[this.blei][1]); g.uniform3f(u.uMix, ...this.mix); g.uniform2f(u.uStrahl, ...this.strahl); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    /** a picture in any size; hg 0 = with wall and rays, 2 = on white (print) */
    foto(b, h, hg = 0, r = .44) { const B = this.c.width, H = this.c.height, m = this.mix, at = this.atem; this.atem = 1; this.mix = [0, 0, 9]; this.c.width = b; this.c.height = h; this.male({ lage: { x: .5, y: h > b * 1.3 ? .44 : .5, r }, hg }); const k = document.createElement('canvas'); k.width = b; k.height = h; k.getContext('2d').drawImage(this.c, 0, 0); this.c.width = B; this.c.height = H; this.mix = m; this.atem = at; this.male(); return k; }
}
export { TAU };
