/* formen.js - building blocks of all windows: cells of a ring, rings, frame, curves through points, and the drawing board for pictures (class Bild).
   A field is { d: path, ring: group of equal fields, nr, winkel: direction from the middle, r: distance } and for pictures also
   { f: natural colour, clip: path that cuts it, zu: [{ d, c: fixed colour, w: width of a lead line }] painted right after it }. Units: middle 0/0, radius 480. */
export const TAU = 6.28318530718, RAND = 480;
export const r1 = x => Math.round(x * 10) / 10, pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)], P = (r, a) => pol(r, a).map(r1).join(' ');
export const linie = L => 'M' + L.map(p => p.map(r1).join(' ')).join('L') + 'Z', m = (a, b, t) => a + (b - a) * t;
/** closed curve around the middle of a cell: f(angle) = radius */
const rundum = (a, b, n, f) => { const c = pol((a + b) / 2, 0), s = (b - a) / 2, L = []; for (let i = 0; i < n; i++) { const t = i / n * TAU, r = s * f(t); L.push([c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)]); } return linie(L); };

/* one cell of a ring: from radius a to b, w = half width as angle */
export const FORM = {
    blatt: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .35), w)} ${P(m(a, b, .72), w * .8)} ${P(b, 0)}C${P(m(a, b, .72), -w * .8)} ${P(m(a, b, .35), -w)} ${P(a, 0)}Z`,
    rund: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .3), w * 1.1)} ${P(b * .98, w * 1.05)} ${P(b, 0)}C${P(b * .98, -w * 1.05)} ${P(m(a, b, .3), -w * 1.1)} ${P(a, 0)}Z`,
    herz: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .4), w)} ${P(b * 1.02, w * .98)} ${P(b, w * .42)}Q${P(b * .99, w * .1)} ${P(m(a, b, .84), 0)}Q${P(b * .99, -w * .1)} ${P(b, -w * .42)}C${P(b * 1.02, -w * .98)} ${P(m(a, b, .4), -w)} ${P(a, 0)}Z`,
    spitz: (a, b, w) => `M${P(a, w)}L${P(b, 0)}L${P(a, -w)}Q${P(a * .985, 0)} ${P(a, w)}Z`,
    raute: (a, b, w) => `M${P(a, 0)}L${P((a + b) / 2, w)}L${P(b, 0)}L${P((a + b) / 2, -w)}Z`,
    drachen: (a, b, w) => `M${P(a, 0)}L${P(m(a, b, .68), w)}L${P(b, 0)}L${P(m(a, b, .68), -w)}Z`,
    kugel: (a, b) => { const r = r1((b - a) / 2), [x, y] = pol((a + b) / 2, 0); return `M${r1(x - r)} ${r1(y)}A${r} ${r} 0 1 0 ${r1(x + r)} ${r1(y)}A${r} ${r} 0 1 0 ${r1(x - r)} ${r1(y)}Z`; },
    tropfen: (a, b, w) => `M${P(b, 0)}C${P(b * .93, w * .25)} ${P(m(a, b, .55), w * .9)} ${P(m(a, b, .28), w * .9)}C${P(a, w * .9)} ${P(a, -w * .9)} ${P(m(a, b, .28), -w * .9)}C${P(m(a, b, .55), -w * .9)} ${P(b * .93, -w * .25)} ${P(b, 0)}Z`,
    traene: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .25), w * .2)} ${P(m(a, b, .45), w * .95)} ${P(m(a, b, .75), w * .9)}C${P(b * 1.01, w * .8)} ${P(b * 1.01, -w * .8)} ${P(m(a, b, .75), -w * .9)}C${P(m(a, b, .45), -w * .95)} ${P(m(a, b, .25), -w * .2)} ${P(a, 0)}Z`,
    bogen: (a, b, w) => `M${P(a, w)}Q${P(b * 1.12 - a * .12, 0)} ${P(a, -w)}A${a} ${a} 0 0 1 ${P(a, w)}Z`,
    feld: (a, b, w) => `M${P(a, -w)}L${P(b, -w)}A${b} ${b} 0 0 1 ${P(b, w)}L${P(a, w)}A${a} ${a} 0 0 0 ${P(a, -w)}Z`,
    welle: (a, b, w) => `M${P(a, -w)}C${P(m(a, b, .5), -w * 1.5)} ${P(m(a, b, .5), -w * .1)} ${P(b, -w * .4)}A${b} ${b} 0 0 1 ${P(b, w * 1.6)}C${P(m(a, b, .5), w * 1.9)} ${P(m(a, b, .5), w * .5)} ${P(a, w)}A${a} ${a} 0 0 0 ${P(a, -w)}Z`,
    kelch: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .3), w * .8)} ${P(m(a, b, .55), w * .4)} ${P(b, w * .95)}Q${P(m(a, b, .72), w * .3)} ${P(b * 1.01, 0)}Q${P(m(a, b, .72), -w * .3)} ${P(b, -w * .95)}C${P(m(a, b, .55), -w * .4)} ${P(m(a, b, .3), -w * .8)} ${P(a, 0)}Z`,
    lanzette: (a, b, w) => `M${P(a, -w * .92)}L${P(m(a, b, .62), -w * .92)}C${P(m(a, b, .82), -w * .9)} ${P(m(a, b, .93), -w * .4)} ${P(b, 0)}C${P(m(a, b, .93), w * .4)} ${P(m(a, b, .82), w * .9)} ${P(m(a, b, .62), w * .92)}L${P(a, w * .92)}A${a} ${a} 0 0 0 ${P(a, -w * .92)}Z`,
    pass3: (a, b) => rundum(a, b, 54, t => .52 + .46 * Math.pow(Math.abs(Math.cos(t * 1.5)), .7)), pass4: (a, b) => rundum(a, b, 56, t => .56 + .42 * Math.pow(Math.abs(Math.cos(t * 2)), .7)), pass5: (a, b) => rundum(a, b, 60, t => .62 + .36 * Math.pow(Math.abs(Math.cos(t * 2.5)), .7)), pass6: (a, b) => rundum(a, b, 60, t => .66 + .32 * Math.pow(Math.abs(Math.cos(t * 3)), .7)),
    stern5: (a, b) => rundum(a, b, 10, t => Math.round(t / TAU * 10) % 2 ? .44 : 1), stern6: (a, b) => rundum(a, b, 12, t => Math.round(t / TAU * 12) % 2 ? .56 : 1), stern8: (a, b) => rundum(a, b, 16, t => Math.round(t / TAU * 16) % 2 ? .62 : 1), sechseck: (a, b) => rundum(a, b, 6, () => 1), achteck: (a, b) => rundum(a, b, 8, () => 1),
    mond: (a, b, w) => `M${P(m(a, b, .25), -w)}C${P(b * 1.03, -w * .9)} ${P(b * 1.03, w * .9)} ${P(m(a, b, .25), w)}C${P(m(a, b, .62), w * .5)} ${P(m(a, b, .62), -w * .5)} ${P(m(a, b, .25), -w)}Z`,
    schale: (a, b, w) => `M${P(b, -w)}C${P(a, -w * .8)} ${P(a, w * .8)} ${P(b, w)}A${b} ${b} 0 0 0 ${P(b, -w)}Z`,
    auge: (a, b, w) => `M${P((a + b) / 2, -w)}Q${P(b * 1.5 - a * .5, 0)} ${P((a + b) / 2, w)}Q${P(a * 1.5 - b * .5, 0)} ${P((a + b) / 2, -w)}Z`,
    flamme: (a, b, w) => `M${P(a, -w * .2)}C${P(m(a, b, .25), w * 1.2)} ${P(m(a, b, .6), w * .9)} ${P(b, w * .75)}C${P(m(a, b, .78), w * .1)} ${P(m(a, b, .62), -w * .5)} ${P(m(a, b, .4), -w * .85)}C${P(m(a, b, .2), -w * .9)} ${P(m(a, b, .08), -w * .6)} ${P(a, -w * .2)}Z`,
    winkel: (a, b, w) => `M${P(a, -w)}L${P(m(a, b, .55), 0)}L${P(a, w)}L${P(m(a, b, .45), w)}L${P(b, 0)}L${P(m(a, b, .45), -w)}Z`,
    fluegel: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .1), w * .9)} ${P(m(a, b, .7), w * 1.1)} ${P(b, w * .9)}C${P(m(a, b, .92), w * .55)} ${P(m(a, b, .75), w * .5)} ${P(m(a, b, .66), 0)}C${P(m(a, b, .75), -w * .5)} ${P(m(a, b, .92), -w * .55)} ${P(b, -w * .9)}C${P(m(a, b, .7), -w * 1.1)} ${P(m(a, b, .1), -w * .9)} ${P(a, 0)}Z`,
    haus: (a, b, w) => `M${P(a, -w)}L${P(m(a, b, .6), -w)}L${P(b, 0)}L${P(m(a, b, .6), w)}L${P(a, w)}A${a} ${a} 0 0 0 ${P(a, -w)}Z`,
    tulpe: (a, b, w) => `M${P(a, 0)}C${P(m(a, b, .15), w * 1.1)} ${P(m(a, b, .6), w * 1.15)} ${P(b * .98, w * .8)}Q${P(m(a, b, .78), w * .62)} ${P(m(a, b, .7), w * .36)}Q${P(m(a, b, .86), w * .2)} ${P(b, 0)}Q${P(m(a, b, .86), -w * .2)} ${P(m(a, b, .7), -w * .36)}Q${P(m(a, b, .78), -w * .62)} ${P(b * .98, -w * .8)}C${P(m(a, b, .6), -w * 1.15)} ${P(m(a, b, .15), -w * 1.1)} ${P(a, 0)}Z`
};
/** turns a path by the angle with cosine c and sine s */
export function rot(d, c, s) { return d.replace(/([MLQCA])([^MLQCAZ]*)/g, (g, b, z) => { const n = (z.match(/-?\d*\.?\d+/g) || []).map(Number), o = []; if (b === 'A') { for (let i = 0; i < n.length; i += 7) { o.push(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], r1(n[i + 5] * c - n[i + 6] * s), r1(n[i + 5] * s + n[i + 6] * c)); } } else { for (let i = 0; i < n.length; i += 2) { o.push(r1(n[i] * c - n[i + 1] * s), r1(n[i] * s + n[i + 1] * c)); } } return b + o.join(' '); }); }
export const scheibe = r => FORM.kugel(-r, r), GRUND = { d: scheibe(480), ring: 'g', nr: 0, winkel: 0, r: 470 };

/* a ring: [form, inner, outer, count, turned by half a step, width 0..1, nested smaller copies] */
export function ausRingen(R) {
    const L = [GRUND]; R.forEach(([f, a, b, n, halb, br, nest], k) => {
        if (n === 1) { const q = f === 'kugel' || f === 'feld'; for (let i = 0; i <= (nest || 0); i++) { const s = b * Math.pow(.62, i); L.push({ d: q ? scheibe(s) : FORM[f](-s, s, .5), ring: k + '.' + i, nr: 0, winkel: 0, r: 0 }); } return; }
        const w = TAU / n / 2 * (br || .9), S = []; let A = a, B = b, W = w; for (let i = 0; i <= (nest || 0); i++) { S.push(FORM[f](A, B, W)); const h = B - A; A += h * .24; B -= h * .17; W *= .58; }
        S.forEach((d, i) => { for (let j = 0; j < n; j++) { const v = (j + (halb ? .5 : 0)) / n * TAU; L.push({ d: rot(d, Math.cos(v), Math.sin(v)), ring: k + '.' + i, nr: j, winkel: v, r: (a + b) / 2 }); } });
    }); return L;
}
export const punkt = (d, ring, x, y, nr = 0) => ({ d, ring, nr, winkel: (Math.atan2(x, -y) + TAU) % TAU, r: Math.hypot(x, y) });
/** frame on top: hides what sticks out of tilings */
export const rahmen = (L, a, n, art = 'feld') => { L.push({ d: `M0 ${-a}A${a} ${a} 0 1 0 .1 ${-a}ZM0 -520A520 520 0 1 1 -.1 -520Z`, ring: 'r', nr: 0, winkel: 0, r: 460 }); for (let j = 0; j < n; j++) { const v = j / n * TAU; L.push({ d: rot(FORM[art](a + 5, 478, TAU / n / 2 * (art === 'feld' ? 1 : .86)), Math.cos(v), Math.sin(v)), ring: art === 'feld' ? 'r' + j % 2 : 'r1', nr: j, winkel: v, r: 460 }); } return L; };
export const kreis = (x, y, r) => `M${x - r} ${y}C${x - r} ${r1(y - r * .5523)} ${r1(x - r * .5523)} ${y - r} ${x} ${y - r}C${r1(x + r * .5523)} ${y - r} ${x + r} ${r1(y - r * .5523)} ${x + r} ${y}C${x + r} ${r1(y + r * .5523)} ${r1(x + r * .5523)} ${y + r} ${x} ${y + r}C${r1(x - r * .5523)} ${y + r} ${x - r} ${r1(y + r * .5523)} ${x - r} ${y}Z`;

/* ---------- transform paths */
/** x' = a x + c y + e, y' = b x + d y + f; arcs only for turning, equal scaling and mirroring */
export function wandle(d, a, b, c, e, x, y) { const s = Math.sqrt(Math.abs(a * e - b * c)), kipp = a * e - b * c < 0; return d.replace(/([MLQCA])([^MLQCAZ]*)/g, (g, k, z) => { const n = (z.match(/-?\d*\.?\d+/g) || []).map(Number), o = [], pt = (u, v) => o.push(r1(a * u + c * v + x), r1(b * u + e * v + y)); if (k === 'A') { for (let i = 0; i < n.length; i += 7) { o.push(r1(n[i] * s), r1(n[i + 1] * s), 0, n[i + 3], kipp ? 1 - n[i + 4] : n[i + 4]); pt(n[i + 5], n[i + 6]); } } else { for (let i = 0; i < n.length; i += 2) { pt(n[i], n[i + 1]); } } return k + o.join(' '); }); }
export const setze = (d, x, y, s = 1, w = 0) => wandle(d, s * Math.cos(w), s * Math.sin(w), -s * Math.sin(w), s * Math.cos(w), x, y), klapp = d => wandle(d, -1, 0, 0, 1, 0, 0);
/** soft line through points: "x,y x,y! …", ! = corner */
const lies = t => t.trim().split(/\s+/).map(p => { const e = p.endsWith('!'), [x, y] = (e ? p.slice(0, -1) : p).split(',').map(Number); return { x, y, e }; });
function weich(L, zu) {
    const n = L.length, T = L.map((p, i) => { if (p.e || (!zu && (i === 0 || i === n - 1))) { return null; } const a = L[(i + n - 1) % n], b = L[(i + 1) % n], h = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / h, (b.y - a.y) / h]; });
    let d = `M${r1(L[0].x)} ${r1(L[0].y)}`; for (let i = 0; i < (zu ? n : n - 1); i++) { const p = L[i], q = L[(i + 1) % n], s = Math.hypot(q.x - p.x, q.y - p.y) * .36, t = T[i], u = T[(i + 1) % n]; if (!t && !u) { d += `L${r1(q.x)} ${r1(q.y)}`; continue; } const a = t ? [p.x + t[0] * s, p.y + t[1] * s] : null, b = u ? [q.x - u[0] * s, q.y - u[1] * s] : null, A = a || [p.x + (b[0] - p.x) * .5, p.y + (b[1] - p.y) * .5], B = b || [q.x + (a[0] - q.x) * .5, q.y + (a[1] - q.y) * .5]; d += `C${r1(A[0])} ${r1(A[1])} ${r1(B[0])} ${r1(B[1])} ${r1(q.x)} ${r1(q.y)}`; } return zu ? d + 'Z' : d;
}
export const zu = t => weich(lies(t), true), auf = t => weich(lies(t), false);
/** closed shape from its right half: points from the top on the axis to the bottom on the axis */
export const halb = t => { const L = lies(t), G = L.slice().reverse().filter(p => Math.abs(p.x) > .01).map(p => ({ x: -p.x, y: p.y, e: p.e })); return weich([...L, ...G], true); };
/** band of changing width along a soft line: points "x,y,width" */
export function band(t, n = 9) {
    const L = t.trim().split(/\s+/).map(p => p.split(',').map(Number)), Q = []; for (let i = 0; i < L.length - 1; i++) { const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n; Q.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u))); } } Q.push(L[L.length - 1]);
    const S = [[], []]; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.max(0, p[2]) / 2, x = -(b[1] - a[1]) / h * w, y = (b[0] - a[0]) / h * w; S[0].push([p[0] + x, p[1] + y]); S[1].unshift([p[0] - x, p[1] - y]); }); return linie([...S[0], ...S[1]]);
}
export const oval = (x, y, a, b, w = 0) => wandle(kreis(0, 0, 100), a / 100 * Math.cos(w), a / 100 * Math.sin(w), -b / 100 * Math.sin(w), b / 100 * Math.cos(w), x, y), eck = t => linie(lies(t).map(p => [p.x, p.y])), kasten = (x, y, b, h, r = 0) => r ? `M${x + r} ${y}L${x + b - r} ${y}Q${x + b} ${y} ${x + b} ${y + r}L${x + b} ${y + h - r}Q${x + b} ${y + h} ${x + b - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z` : linie([[x, y], [x + b, y], [x + b, y + h], [x, y + h]]);

/* ---------- a path as a polygon, for "is this inside?" */
const ecken = new Map();
export function vieleck(d) {
    let R = ecken.get(d); if (R) { return R; } R = []; let L = null, x = 0, y = 0; d.replace(/([MLQCAZ])([^MLQCAZ]*)/g, (g, k, z) => { const n = (z.match(/-?\d*\.?\d+/g) || []).map(Number); if (k === 'M') { R.push(L = [[n[0], n[1]]]); [x, y] = n; n.splice(0, 2); k = 'L'; } const w = { L: 2, Q: 4, C: 6, A: 7 }[k]; for (let i = 0; w && i + w <= n.length; i += w) { const e = [n[i + w - 2], n[i + w - 1]]; if (k === 'L') { L.push(e); } else if (k === 'Q') { for (let t = .2; t < 1.01; t += .2) { const u = 1 - t; L.push([u * u * x + 2 * u * t * n[i] + t * t * e[0], u * u * y + 2 * u * t * n[i + 1] + t * t * e[1]]); } } else if (k === 'C') { for (let t = .125; t < 1.01; t += .125) { const u = 1 - t; L.push([u * u * u * x + 3 * u * u * t * n[i] + 3 * u * t * t * n[i + 2] + t * t * t * e[0], u * u * u * y + 3 * u * u * t * n[i + 1] + 3 * u * t * t * n[i + 3] + t * t * t * e[1]]); } } else {
        const r = Math.max(n[i], Math.hypot(e[0] - x, e[1] - y) / 2), mx = (x + e[0]) / 2, my = (y + e[1]) / 2, h = Math.hypot(e[0] - x, e[1] - y) || 1, q = Math.sqrt(Math.max(0, r * r - h * h / 4)) * (n[i + 3] === n[i + 4] ? -1 : 1), cx = mx - (e[1] - y) / h * q, cy = my + (e[0] - x) / h * q, a = Math.atan2(y - cy, x - cx); let b = Math.atan2(e[1] - cy, e[0] - cx); if (n[i + 4]) { while (b < a) { b += TAU; } } else { while (b > a) { b -= TAU; } } for (let t = 1; t <= 12; t++) { const v = a + (b - a) * t / 12; L.push([cx + r * Math.cos(v), cy + r * Math.sin(v)]); } } [x, y] = e; } return ''; }); ecken.set(d, R); return R;
}
export function drin(d, x, y) { let c = false; for (const L of vieleck(d)) { for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) { c = !c; } } } return c; }
const grenzen = d => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const L of vieleck(d)) { for (const [x, y] of L) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } } return [a, b, c, e]; };
/** how much of a path (0..1) lies inside another one and where its middle is */
function anteil(d, clip) { const [a, b, c, e] = grenzen(d), n = 7; let g = 0, i = 0, sx = 0, sy = 0; for (let v = 0; v < n; v++) { for (let u = 0; u < n; u++) { const x = a + (c - a) * (u + .5) / n, y = b + (e - b) * (v + .5) / n; if (!drin(d, x, y)) { continue; } g++; if (Math.hypot(x, y) < 470 && (!clip || drin(clip, x, y))) { i++; sx += x; sy += y; } } } return i ? [i / g, sx / i, sy / i] : [0, 0, 0]; }

/* ---------- drawing board for pictures */
/** natural colours */
export const N = { rot: '#cc2230', hrot: '#ee5548', wein: '#8a1c3c', or: '#f0862a', aprikose: '#f8b070', gelb: '#f8cc3c', hgelb: '#fbe48c', senf: '#c8982c', gruen: '#3c9c4c', hgruen: '#8ccc5c', dgruen: '#1e6440', oliv: '#8c9c3c', tuerk: '#22a8a4', htuerk: '#8cdcd0', blau: '#2c64c8', hblau: '#7cbcec', dblau: '#1c3478', himmel: '#b8e0f4', lila: '#7c48b4', hlila: '#bca0e4', dlila: '#44287c', rosa: '#f49cb8', pink: '#e4508c', hrosa: '#fbd0dc', braun: '#8c5430', hbraun: '#c48c58', dbraun: '#54301c', sand: '#ecd0a0', creme: '#fbf0d8', weiss: '#f8f8fc', hgrau: '#ccd4e0', grau: '#8c98ac', dgrau: '#4c566c', schwarz: '#2a2834' };
const GANZ = kreis(0, 0, 470);          // a ground behind everything: the frame hides its edge, cutting every tile would only cost time
export class Bild {
    constructor() { this.L = []; this.k = 0; }
    /** one piece that can be coloured; o.in = path that cuts it, o.ring = belongs to these */
    f(c, d, o = {}) { const [an, x, y] = anteil(d, o.in); if (an < (o.min || 0)) { return this; } const F = punkt(d, o.ring || 'b' + this.k++, x, y, o.nr || 0); F.f = N[c] || c; if (o.in) { F.clip = o.in; } this.L.push(F); return this; }
    /** the piece and its mirror image */
    p(c, d, o = {}) { const ring = o.ring || 'b' + this.k++; this.f(c, d, { ...o, ring }); return this.f(c, klapp(d), { ...o, ring, nr: 1, in: o.in && (o.selbst ? o.in : klapp(o.in)) }); }
    zu(z) { const F = this.L[this.L.length - 1]; (F.zu || (F.zu = [])).push(z); return this; }
    /** lead line without a piece; w = width as part of the normal lead */
    li(d, w = .7, clip) { return this.zu({ d, w, ...(clip ? { clip } : {}) }); }
    lp(d, w = .7) { return this.li(d, w).li(klapp(d), w); }
    /** painted detail that keeps its colour */
    fest(c, d, clip) { return this.zu({ d, c: N[c] || c, ...(clip ? { clip } : {}) }); }
    /** eye that looks alive without being coloured; o: iris, dx, dy = where it looks, weiss = with white */
    auge(x, y, r, o = {}) { const dx = (o.dx || 0) * r * .3, dy = (o.dy || 0) * r * .3; if (o.weiss !== false) { this.zu({ d: oval(x, y, r, r * (o.hoch || 1.08)), c: '#fcfcff', w: .45 }); } const i = r * (o.weiss === false ? 1 : .84); if (o.iris) { this.zu({ d: kreis(r1(x + dx), r1(y + dy), r1(i)), c: N[o.iris] || o.iris }); } this.zu({ d: o.schlitz ? oval(x + dx, y + dy, i * .30, i * .86) : kreis(r1(x + dx), r1(y + dy), r1(i * (o.iris ? .68 : 1))), c: '#1a1622' }); this.zu({ d: kreis(r1(x + dx + i * .30), r1(y + dy - i * .36), r1(i * .27)), c: '#ffffff' }); return this.zu({ d: kreis(r1(x + dx - i * .26), r1(y + dy + i * .34), r1(i * .13)), c: '#ffffff' }); }
    augen(x, y, r, o = {}) { this.auge(-x, y, r, { ...o, dx: -(o.dx || 0) }); return this.auge(x, y, r, o); }
    /** cells that fill a shape, on a quiet ground that shows only between them: Z = list of [path, group, number]; c = colours by group */
    fuell(clip, c, Z, o = {}) { const k = 'b' + this.k++; this.f(c[0], clip, { ring: k + '.' + (o.je ? Z[0][1] : 0) }); this.L[this.L.length - 1].still = true; Z.forEach(([d, g, nr]) => this.f(c[(g % c.length + c.length) % c.length], d, { in: clip, ring: k + '.' + (o.je ? g : (g % c.length + c.length) % c.length), nr: nr || 0, min: o.min || .16 })); if (clip === GANZ) { this.L.forEach(f => { if (f.clip === GANZ) { delete f.clip; } }); return this; } return this.li(clip, 1); }
    /** scales; w = direction of the tips (0 = down) */
    schuppen(clip, c, b, h, w = 0, o = {}) {
        const [x0, y0, x1, y1] = grenzen(clip), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + h, Z = [], f = o.form || `M${-b / 2} ${-h * .7}L${b / 2} ${-h * .7}L${b / 2} ${h * .1}C${b / 2} ${h * .7} ${b * .2} ${h} 0 ${h}C${-b * .2} ${h} ${-b / 2} ${h * .7} ${-b / 2} ${h * .1}Z`; const nz = Math.ceil(R / h); for (let j = nz; j >= -nz; j--) { const n = Math.ceil(R / b) + 1; for (let i = -n; i <= n; i++) { const u = (i + (j & 1) * .5) * b, v = j * h, co = Math.cos(w), si = Math.sin(w); Z.push([wandle(f, co, si, -si, co, mx + u * co - v * si, my + u * si + v * co), j + 100, i]); } } return this.fuell(clip, c, Z, { min: .30, ...o });
    }
    /** stripes across a shape: width b, angle w (0 = lying), bow = bend */
    streifen(clip, c, b, w = 0, bow = 0, o = {}) { const [x0, y0, x1, y1] = grenzen(clip), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10, n = Math.ceil((R + Math.abs(bow)) / b), Z = []; for (let j = -n; j <= n; j++) { const y = (j + (o.v || 0)) * b, co = Math.cos(w), si = Math.sin(w); Z.push([wandle(`M${-R} ${y}Q0 ${y + 2 * bow} ${R} ${y}L${R} ${y + b}Q0 ${y + b + 2 * bow} ${-R} ${y + b}Z`, co, si, -si, co, mx, my), j + 100, j]); } return this.fuell(clip, c, Z, { min: .02, ...o }); }
    /** diamonds or squares */
    gitter(clip, c, b, h, o = {}) { const [x0, y0, x1, y1] = grenzen(clip), mx = (x0 + x1) / 2 + (o.x || 0), my = (y0 + y1) / 2 + (o.y || 0), n = Math.ceil((x1 - x0) / b / 2 + 1) * 2, k = Math.ceil((y1 - y0) / h / 2 + 1) * 2, Z = []; for (let j = -k; j <= k; j++) { for (let i = -n; i <= n; i++) { if (o.raute) { const x = mx + (i + (j & 1) / 2) * b, y = my + j * h / 2; Z.push([linie([[x, y - h / 2], [x + b / 2, y], [x, y + h / 2], [x - b / 2, y]]), o.raute === 2 ? i + 100 : j + 100, i]); } else { const x = mx + (i + (o.ziegel ? (j & 1) / 2 : 0) - .5) * b, y = my + (j - .5) * h; Z.push([linie([[x, y], [x + b, y], [x + b, y + h], [x, y + h]]), (o.ziegel ? j * 3 + i * 2 + ((i * j) & 1) : i + j) + 1000, i]); } } } return this.fuell(clip, c, Z, { min: .10, ...o }); }
    waben(clip, c, s, o = {}) { const [x0, y0, x1, y1] = grenzen(clip), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, Z = []; for (let j = -12; j <= 12; j++) { for (let i = -14; i <= 14; i++) { const x = mx + (i + (j & 1) / 2) * s * 1.7320508, y = my + j * s * 1.5; if (x < x0 - s || x > x1 + s || y < y0 - s || y > y1 + s) { continue; } Z.push([linie([0, 1, 2, 3, 4, 5].map(k => { const [a, b] = pol(s, k * TAU / 6); return [x + a, y + b]; })), ((i + 40) * 2 + (j & 1)) % 3 + 300, i]); } } return this.fuell(clip, c, Z, { min: .08, ...o }); }
    /** rays from a point */
    faecher(clip, c, x, y, n, o = {}) { const w = TAU / n, Z = []; for (let j = 0; j < n; j++) { const v = (j + (o.v || 0)) * w, a = pol(1400, v - w / 2), b = pol(1400, v + w / 2); Z.push([linie([[x, y], [x + a[0], y + a[1]], [x + b[0], y + b[1]]]), j, j]); } return this.fuell(clip, c, Z, { min: 0.001, ...o }); }
    /** rings around a point; R = radii from the outside in */
    ringe(clip, c, x, y, R, o = {}) { return this.fuell(clip, c, R.map((r, i) => [oval(x, y, r, r * (o.flach || 1), o.w || 0), i, 0]), { min: .02, je: 1, ...o }); }
    /** a small mandala: rings as in ausRingen for radius 480, set to x/y with radius r */
    rose(x, y, r, R, c, o = {}) { const k = 'b' + this.k++, s = r / 480, G = new Map(); ausRingen(R).slice(1).forEach(f => { if (!G.has(f.ring)) { G.set(f.ring, G.size); } const d = f.d.replace(/A/g, 'A'); this.f(c[G.get(f.ring) % c.length], wandle(d, s * Math.cos(o.w || 0), s * Math.sin(o.w || 0), -s * Math.sin(o.w || 0), s * Math.cos(o.w || 0), x, y), { ring: k + '.' + f.ring, nr: f.nr, ...(o.in ? { in: o.in, min: .1 } : {}) }); }); return o.in ? this.li(o.in, 1) : this; }
    /** petals around a point: form from FORM, radius a..b */
    kranz(form, x, y, a, b, n, c, o = {}) { const w = TAU / n / 2 * (o.br || .95), k = 'b' + this.k++, von = o.von || 0, bis = o.bis || TAU, d = FORM[form](a, b, w); for (let j = 0; j < n; j++) { const v = (j + (o.halb ? .5 : 0)) / n * TAU + (o.v || 0), q = (v - von + 9 * TAU) % TAU; if (q > bis - von + 1e-6 && bis - von < TAU - 1e-6) { continue; } this.f(Array.isArray(c) ? c[j % c.length] : c, setze(d, x, y, 1, v), { ring: k + (Array.isArray(c) ? '.' + j % c.length : ''), nr: j, ...(o.in ? { in: o.in, min: .1 } : {}) }); } return this; }

    /* backgrounds */
    strahlen(n, y, c, x = 0) { for (let j = 0; j < n; j++) { const v = (j + .5) / n * TAU, w = TAU / n / 2, a = pol(1100, v - w), b = pol(1100, v + w); this.f(c[j % c.length], linie([[x, y], [x + a[0], y + a[1]], [x + b[0], y + b[1]]]), { ring: 'h' + j % c.length, nr: j }); } return this; }
    /** rings of the sky around sun or moon */
    himmel(x, y, R, c) { R.forEach((r, i) => this.f(c[i % c.length], kreis(x, y, r), { ring: 'h' + i })); return this; }
    /** waves or hills one before the other: rows at y, height of the wave a, length l */
    wellen(Y, a, l, c, o = {}) { const k = 'w' + this.k++; Y.forEach((y, i) => { let t = `-560,${y}`; for (let x = -560 + l / 2, s = i % 2 ? 1 : -1; x < 580; x += l / 2, s = -s) { t += ` ${x + (o.schub || 0) * i},${y + s * a * (x % 3 ? 1 : .8)}`; } this.f(c[i % c.length], zu(t + ' 640,560! -640,560!'), { ring: k + '.' + i }); }); return this; }
    wolke(x, y, s, c = 'weiss', o = {}) { return this.f(c, setze(zu('-90,26! -112,-2 -84,-28 -58,-26 -36,-62 8,-64 32,-36 62,-44 92,-18 104,10 90,26!'), x, y, s), o); }
    stern(x, y, r, c = 'hgelb', o = {}) { return this.f(c, linie(Array.from({ length: 10 }, (_, i) => { const [a, b] = pol(i % 2 ? r * .46 : r, i * TAU / 10 + (o.w || 0)); return [x + a, y + b]; })), o); }
    herz(x, y, s, c = 'rot', o = {}) { return this.f(c, setze('M0 60C-60 16 -74 -8 -70 -34C-66 -64 -20 -70 0 -36C20 -70 66 -64 70 -34C74 -8 60 16 0 60Z', x, y, s, o.w || 0), o); }
    /** leaf or petal from x/y in direction w (0 = up) with middle line */
    blatt(x, y, l, b, w, c, o = {}) { this.f(c, setze(`M0 0C${b * .75} ${-l * .25} ${b * .62} ${-l * .72} 0 ${-l}C${-b * .62} ${-l * .72} ${-b * .75} ${-l * .25} 0 0Z`, x, y, 1, w), o); return o.ohne ? this : this.li(setze(`M0 0L0 ${-l * .72}`, x, y, 1, w), .5); }
    /** frame, last of all: n pieces */
    rahmen(n, art, c, a = 436) { const L = rahmen([], a, n, art); L[0].f = N[c[0]] || c[0]; L.slice(1).forEach(f => { const e = art === 'feld' ? c[f.nr % c.length] : c[1 % c.length]; f.f = N[e] || e; if (art === 'feld') { f.ring = 'r' + (f.nr % c.length); } }); if (art === 'feld') { L.shift(); } this.L.push(...L); return this.L; }
}
