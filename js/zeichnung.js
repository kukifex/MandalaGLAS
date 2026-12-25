/* zeichnung.js - free drawing with mirrors: every stroke becomes pieces of glass and lead. A stroke is stored as its points,
   so that nothing gets lost: { a brush, p points, f colour, g kind of glass, b width, n copies, m mirrored, s seed } */
import { TAU } from './vorlagen.js';
import { GNR } from './glas.js';
export const PINSEL = { band: 'Glasband', perlen: 'Perlen', blatt: 'Blätter', scherbe: 'Scherbe', blei: 'Bleilinie', staub: 'Sternenstaub' };
const r1 = x => Math.round(x * 10) / 10, kreis = (x, y, r) => `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;
export function glatt(p, zu) { if (p.length < 3) { return `M${p[0].join(' ')}L${(p[1] || [p[0][0] + .1, p[0][1]]).join(' ')}`; } const m = (a, b) => `${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}`; if (zu) { const l = p.length; let d = `M${m(p[l - 1], p[0])}`; for (let i = 0; i < l; i++) { d += `Q${p[i].join(' ')} ${m(p[i], p[(i + 1) % l])}`; } return d + 'Z'; } let d = `M${p[0].join(' ')}`; for (let i = 1; i < p.length - 1; i++) { d += `Q${p[i].join(' ')} ${m(p[i], p[i + 1])}`; } return d + `L${p[p.length - 1].join(' ')}`; }
/* points at equal distances along the stroke: [x, y, direction] */
function schritte(p, w) { const A = [[p[0][0], p[0][1], p[1] ? Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) : 0]]; let rest = w; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = Math.hypot(x1 - x0, y1 - y0); let z = rest; while (z <= l) { A.push([x0 + (x1 - x0) * z / l, y0 + (y1 - y0) * z / l, Math.atan2(y1 - y0, x1 - x0)]); z += w; } rest = z - l; } return A; }
/** the pieces of a stroke: [{ d, linie: width | 0, blei: bool }] */
export function teile(s, fertig = true) {
    const b = s.b; if (s.a === 'band') { return [{ d: glatt(s.p), linie: b, blei: true }]; } if (s.a === 'blei' || (s.a === 'scherbe' && (!fertig || s.p.length < 4))) { return [{ d: glatt(s.p), linie: s.a === 'blei' ? Math.max(4, b * .45) : 5, nur: true }]; } if (s.a === 'scherbe') { return [{ d: glatt(s.p, true), linie: 0, blei: true }]; }
    if (s.a === 'perlen') { return schritte(s.p, b * 1.28).map(([x, y], i) => ({ d: kreis(x, y, b * (i % 2 ? .42 : .60)), linie: 0, blei: true })); }
    if (s.a === 'blatt') { return schritte(s.p, b * .95).map(([x, y, w], i) => { const v = w + (i % 2 ? .95 : -.95), l = b * 1.75, q = b * .52, c = Math.cos(v), n = Math.sin(v), P = (u, k) => `${r1(x + u * c - k * n)} ${r1(y + u * n + k * c)}`; return { d: `M${P(0, 0)}C${P(l * .3, q * 1.25)} ${P(l * .7, q)} ${P(l, 0)}C${P(l * .7, -q)} ${P(l * .3, -q * 1.25)} ${P(0, 0)}Z`, linie: 0, blei: true }; }); }
    let z = (s.s || 1) * 7919 % 2147483647 || 1; const R = () => (z = z * 16807 % 2147483647) / 2147483647; return schritte(s.p, Math.max(7, b * .55)).map(([x, y]) => { const w = R() * TAU, d = Math.sqrt(R()) * b * 1.2, r = 2.2 + Math.pow(R(), 3) * b * .30; return { d: kreis(x + Math.cos(w) * d, y + Math.sin(w) * d, r), linie: 0, blei: false }; });
}
const SPUR = [[7, 95], [4.6, 185], [2.2, 250]];
export class Zeichnung {
    constructor(karten, stand) { this.K = karten; this.n = (stand && stand.n) || 12; this.S = ((stand && stand.S) || []).slice(); this.vor = []; this.halt = null; this.male(); }
    grund() { for (let i = this.S.length - 1; i >= 0; i--) { if (this.S[i].a === 'grund') { return this.S[i]; } } return { f: '#22348c', g: 'klar' }; }
    boden() { const g = this.grund(), K = this.K; K.leer(g.f); K.k.fillStyle = `rgb(0,90,${GNR[g.g] * 40})`; K.k.fillRect(-500, -500, 1000, 1000); }
    /** draws pieces with all their copies; first all lead, then all glass, so that touching copies melt together */
    setze(s, T) {
        const kopien = (x, tu) => { for (let i = 0; i < s.n; i++) { for (let q = 0; q <= (s.m ? 1 : 0); q++) { x.save(); x.rotate(i / s.n * TAU); if (q) { x.scale(-1, 1); } tu(x); x.restore(); } } }, { f, k } = this.K, P = T.map(t => [new Path2D(t.d), t]), g = `rgb(0,${((s.s || 1) * 53) % 256},${GNR[s.g] * 40})`;
        for (const [mehr, h] of SPUR) { k.strokeStyle = `rgb(${h},128,0)`; kopien(k, x => { for (const [p, t] of P) { if (t.nur) { x.lineWidth = t.linie * mehr / 6; x.stroke(p); } else if (t.blei) { x.lineWidth = t.linie + mehr * 2.4; x.stroke(p); } } }); }
        const glas = P.filter(e => !e[1].nur); if (!glas.length) { return; } f.fillStyle = f.strokeStyle = s.f; k.fillStyle = k.strokeStyle = g; for (const x of [f, k]) { kopien(x, () => { for (const [p, t] of glas) { if (t.linie) { x.lineWidth = t.linie; x.stroke(p); } else { x.fill(p); } } }); }
        // a fine inner edge, so that the lead looks round
        k.strokeStyle = 'rgb(95,128,0)'; k.lineWidth = 2.6; kopien(k, x => { for (const [p, t] of glas) { if (t.blei && !t.linie) { x.stroke(p); } } });
    }
    /** everything new; keeps a copy of the older strokes, so that going back stays quick */
    male() { const l = this.S.length, h = this.halt; if (h && h.n <= l && this.S[h.n - 1] === h.s) { this.kopiere(h.f, this.K.f); this.kopiere(h.k, this.K.k); this.S.slice(h.n).forEach(s => this.setze(s, teile(s))); return; } this.halt = null; this.boden(); this.S.forEach((s, i) => { if (s.a !== 'grund') { this.setze(s, teile(s)); } if (i === l - 9 && l > 16) { this.sichere(i + 1); } }); }
    kopiere(von, nach) { nach.save(); nach.setTransform(1, 0, 0, 1, 0, 0); nach.drawImage(von.canvas || von, 0, 0); nach.restore(); }
    sichere(n) { if (this.S.slice(Math.max(0, n - 1)).some(s => s.a === 'grund')) { return; } const neu = q => { const c = document.createElement('canvas'); c.width = q.canvas.width; c.height = q.canvas.height; c.getContext('2d', { alpha: false }).drawImage(q.canvas, 0, 0); return c; }; this.halt = { n, s: this.S[n - 1], f: neu(this.K.f), k: neu(this.K.k) }; }
    beginne(p, o) { return { a: o.a, p: [p.map(r1)], f: o.f, g: o.g, b: o.b, n: this.n, m: o.m, s: 1 + (Math.random() * 9999 | 0) }; }
    /** a new point; draws only what is new. fertig = the finger is gone */
    weiter(s, p, fertig) {
        if (p) { s.p.push(p.map(r1)); } if (s.a === 'band' || s.a === 'blei' || s.a === 'scherbe') { if (s.a === 'scherbe' && fertig) { this.setze(s, teile(s)); return; } let l = 0, i = s.p.length - 1; while (i > 0 && l < s.b + 34) { l += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]); i--; } if (fertig) { return; } this.setze(s, teile({ ...s, p: s.p.slice(i) }, false)); return; }
        const T = teile(s), da = s._ || 0; if (T.length > da) { this.setze(s, T.slice(da)); Object.defineProperty(s, '_', { value: T.length, enumerable: false, writable: true, configurable: true }); }
    }
    ende(s) { this.weiter(s, null, true); this.S.push({ a: s.a, p: s.p, f: s.f, g: s.g, b: s.b, n: s.n, m: s.m, s: s.s }); this.vor = []; if (s.a === 'scherbe') { this.male(); } if (this.S.length > 16 && (!this.halt || this.S.length - this.halt.n > 24)) { this.halt = null; this.male(); } }
    faerbeGrund(f, g) { this.S.push({ a: 'grund', f, g }); this.vor = []; this.halt = null; this.male(); }
    weg() { const s = this.S.pop(); if (!s) { return false; } this.vor.push(s); if (s.a === 'grund') { this.halt = null; } this.male(); return true; }
    wieder() { const s = this.vor.pop(); if (!s) { return false; } this.S.push(s); if (s.a === 'grund') { this.halt = null; this.male(); } else { this.setze(s, teile(s)); } return true; }
    stand() { return { n: this.n, S: this.S }; }
    toene() { return this.S.filter(s => s.a !== 'grund').slice(-14).flatMap(s => { const m = s.p[s.p.length >> 1], w = Math.atan2(m[0], -m[1]); return Array.from({ length: s.n }, (_, i) => ({ f: s.f, winkel: (w + i / s.n * TAU + TAU) % TAU, r: Math.hypot(...m) })); }); }
}
export function zeichnungSvg(z, art = 'farbe', blei = '#1c1826') {
    const u = art === 'umriss', l = u ? '#222' : blei, G = z.S.filter(s => s.a === 'grund').pop() || { f: '#22348c' }, k = s => Array.from({ length: s.n }, (_, i) => r1(i / s.n * 360 * 10) / 10).flatMap(w => s.m ? [`rotate(${w})`, `rotate(${w}) scale(-1 1)`] : [`rotate(${w})`]);
    const E = z.S.filter(s => s.a !== 'grund').map((s, i) => { const T = teile(s), g = (id, at) => `<g ${at}>${k(s).map(t => `<use href="#${id}" transform="${t}"/>`).join('')}</g>`, li = T.filter(t => t.linie && !t.nur), fl = T.filter(t => !t.linie), nu = T.filter(t => t.nur), D = (id, L) => `<defs><path id="${id}" d="${L.map(t => t.d).join('')}"/></defs>`; let o = ''; if (li.length) { o += D('l' + i, li) + g('l' + i, `fill="none" stroke="${l}" stroke-width="${s.b + (u ? 4 : 13)}"`) + g('l' + i, `fill="none" stroke="${u ? '#fff' : s.f}" stroke-width="${s.b}"`); } if (fl.length) { o += D('f' + i, fl) + g('f' + i, `fill="${u ? '#fff' : s.f}" stroke="${fl[0].blei || u ? l : 'none'}" stroke-width="${u ? 2 : 8}"`); } if (nu.length) { o += D('n' + i, nu) + g('n' + i, `fill="none" stroke="${l}" stroke-width="${u ? 3 : nu[0].linie}"`); } return o; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000"><clipPath id="r"><circle r="482"/></clipPath><g clip-path="url(#r)" stroke-linecap="round" stroke-linejoin="round"><circle r="490" fill="${u ? '#fff' : G.f}"/>${E}</g><circle r="484" fill="none" stroke="${l}" stroke-width="${u ? 3 : 14}"/></svg>`;
}
