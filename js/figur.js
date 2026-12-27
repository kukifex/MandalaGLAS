/* figur.js - people for the pictures: face, hair, hat, ears, wings. Class Figur = the drawing board of formen.js with a movable paper:
   rein(x, y, size, angle, side) moves it, raus() puts it back; everything drawn in between is turned, scaled and mirrored with it.
   Head space: middle between the eyes about 0/10, face 100 to each side, crown -150, chin 132. */
import { Bild, N, TAU, FORM, zu, auf, halb, band, oval, eck, kasten, kreis, klapp, setze, wandle, linie, pol } from './formen.js';
export const DU = '#1a1622', SCHATTEN = 'rgba(60,16,80,.24)', LICHT = 'rgba(255,255,255,.42)';
/** skin: natural colours for people */
export const HAUT = { hell: '#fbdcc8', rosig: '#f8cdb4', sonne: '#eeb48c', honig: '#d4935f', braun: '#a9683f', dunkel: '#7d4a2e', mond: '#dcd6f4', eis: '#d4ecf8', moos: '#bcdca0', alt: '#f0c8a8' };
const b2 = t => band(t, 6);
export class Figur extends Bild {
    constructor() { super(); this.S = []; this.T = null; }
    rein(x, y, s = 1, w = 0, seite = 1, sx = 1) { const a = this.T, c = Math.cos(w) * s, d = Math.sin(w) * s, n = [c * seite * sx, d * seite * sx, -d, c, x, y]; this.S.push(a); this.T = a ? [a[0] * n[0] + a[2] * n[1], a[1] * n[0] + a[3] * n[1], a[0] * n[2] + a[2] * n[3], a[1] * n[2] + a[3] * n[3], a[0] * n[4] + a[2] * n[5] + a[4], a[1] * n[4] + a[3] * n[5] + a[5]] : n; return this; }
    raus() { this.T = this.S.pop(); return this; }
    t(d) { return this.T && d ? wandle(d, ...this.T) : d; }
    f(c, d, o = {}) { return super.f(c, this.t(d), o.in ? { ...o, in: this.t(o.in) } : o); }
    zu(z) { return super.zu(this.T ? { ...z, d: this.t(z.d), ...(z.clip ? { clip: this.t(z.clip) } : {}) } : z); }
    /** thin drawn line of changing width, colour stays */
    st(t, c = DU) { return this.zu({ d: b2(t), c, s: 1 }); }          // s = stays dark on a printed colouring page
    /** pieces of one group: list of paths */
    viele(c, D, o = {}) { const k = o.ring || 'v' + this.k++; D.forEach((d, i) => this.f(Array.isArray(c) ? c[i % c.length] : c, d, { ...o, ring: k + (Array.isArray(c) ? '.' + i % c.length : ''), nr: i })); return this; }

    /** one eye, outer corner to +x. a: iris [dark, light], art gross | mandel | zu | froh, sx sy where it looks (screen), v = side */
    auge1(v, o) {
        const [c1, c2] = o.iris, x = (o.sx || 0) * 5 * v, y = (o.sy || 0) * 4, br = o.braue || '#4a2c3c';
        if (o.art === 'zu' || o.art === 'froh') { if (o.art === 'zu') { this.st('-26,4,1 -12,14,5 6,17,7 22,8,6 36,2,0').st('8,16,4 12,26,0').st('18,12,4 26,22,0').st('-6,15,3 -6,23,0'); } else { this.st('-26,14,1 -14,-2,6 4,-9,7 20,0,6 30,12,0').st('20,-2,4 34,-8,0'); } return this.st(`-22,${-38 + (o.bv || 0)},2 -4,-48,6 16,-47,5 32,-38,1`, br); }
        const m = o.art === 'mandel', W = m ? zu('-26,10! -18,-8 -2,-18 15,-17 29,-9! 21,10 6,17 -12,17') : zu('-25,10! -20,-11 -4,-24 14,-22 27,-7! 23,13 8,23 -10,21');
        this.fest('#fdfcff', W).fest(DU, oval(1 + x, y - 1, 18.5, m ? 21 : 23.5), W).fest(c1, oval(1 + x, y - 1, 16.5, m ? 19 : 21.5), W).fest(c2, oval(1 + x, y + 9, 12.5, 11), W).fest(DU, oval(1 + x, y - 1, 7.6, 10.4), W).fest('rgba(24,12,48,.42)', zu(m ? '-40,-40! 40,-40! 34,-6 14,-9 -4,-9 -28,8' : '-40,-40! 40,-40! 34,-2 14,-12 -4,-13 -28,8'), W);
        this.fest('#ffffff', oval(1 + x - 6.5 * v, y - 9, 5.8, 7), W).fest('#ffffff', oval(1 + x + 7 * v, y + 9, 3, 3.4), W);
        this.fest(DU, m ? zu('-31,14! -21,-11 -3,-23 16,-22 30,-16 45,-25! 38,-8 28,-5! 15,-14 -2,-14.5 -16,-6') : zu('-28,12! -22,-13 -4,-28 15,-27 29,-15 41,-20! 35,-6 27,-4! 14,-18 -4,-19.5 -18,-8')).fest(DU, zu(m ? '22,-19! 32,-28 38,-35! 35,-22 30,-14!' : '22,-20! 31,-28 36,-33! 34,-21 29,-14!'));
        if (o.wimpern) { this.fest(DU, zu('10,-24! 18,-36 22,-42! 22,-30 19,-23!')); }
        this.st(m ? '28,-3,3 20,11,2.6 4,18,.8' : '27,-2,3 22,14,2.8 6,24,.8').st(m ? '-20,-17,.6 -2,-29,2.2 18,-28,2 30,-22,.4' : '-20,-21,.6 -4,-35,2.2 16,-34,2.2 29,-25,.4', '#8a4a5c');
        const h = o.bv || 0, z = o.bz || 0; return this.st(`-23,${-41 + z + h},3.4 -4,${-53 + z * .4 + h},6.6 17,${-53 + h},5 35,${-41 + h},.8`, br);
    }
    /** face with everything in it. o: haut, dreh -1..1 (turned to the side), iris, art, sx sy, mund, lippen, ohren: 'spitz' | 'rund' | 0, bz = angry or soft brow, rouge, sprossen, ring (group of the skin) */
    gesicht(o = {}) {
        const c = o.haut || HAUT.hell, t = o.dreh || 0, k = o.ring || 'haut' + this.k++, au = { iris: ['#2c6cb8', '#7cd0f4'], ...o }, ke = t * 13;
        const F = zu(`0,-152! 66,-138 104,-74 ${105 - t * 4},2 ${93 - t * 5},58 ${58 + ke * .7},106 ${20 + ke},130 ${ke},134 ${-20 + ke},130 ${-58 + ke * .7},106 ${-93 - t * 5},58 ${-105 - t * 4},2 -104,-74 -66,-138`);
        if (o.ohren === 'spitz') { for (const v of [1, -1]) { if (v * t > .7) { continue; } const O = zu('92,-22! 122,-52 158,-78 196,-92! 184,-50 158,-6 124,34 90,36!'); this.f(c, v > 0 ? O : klapp(O), { ring: k, nr: v > 0 ? 1 : 2 }); this.rein(0, 0, 1, 0, v).fest('rgba(190,60,80,.34)', zu('106,-10! 134,-36 172,-72! 152,-20 122,18 106,20!')).raus(); } } else if (o.ohren) { for (const v of [1, -1]) { const O = zu('94,-14! 116,-24 126,-4 118,26 98,38!'); this.f(c, v > 0 ? O : klapp(O), { ring: k, nr: v > 0 ? 1 : 2 }); } }
        this.f(c, F, { ring: k }).fest(SCHATTEN, zu('-130,-160! 130,-160! 130,-40! 104,-30 60,-46 0,-50 -60,-46 -104,-30 -130,-40!'), F);
        const r = o.rouge || 'rgba(244,84,110,.20)'; this.fest(r, oval(66 + t * 14, 58, 20 - t * 5, 11), F).fest(r, oval(-66 + t * 14, 58, 20 + t * 5, 11), F);
        if (o.sprossen) { for (const [x, y] of [[-70, 48], [-58, 56], [-48, 46], [48, 46], [58, 56], [70, 48]]) { this.fest('#b8683c', oval(x + t * 14, y, 2.6, 2.6)); } }
        for (const v of [-1, 1]) { this.rein(v * 47 + t * 14, 12, o.auge || 1.12, 0, v, 1 - Math.max(0, v * t) * .22).auge1(v, au).raus(); }
        const nx = t * 20; this.st(t < -.1 ? `${nx + 5},58,0 ${nx - 1},65,3.2 ${nx - 6},61,0` : `${nx - 5},58,0 ${nx + 1},65,3.2 ${nx + 6},61,0`, '#a8505c').fest('rgba(255,255,255,.5)', oval(nx + t * 2, 50, 2.6, 5));
        this.rein(t * 17, 0, 1, 0, 1, 1 - Math.abs(t) * .12); const l = o.lippen || '#dc4c68', d = '#7c1c38';
        if (o.mund === 'offen') { this.zu({ d: zu('-22,85! -10,87 0,86 10,87 22,85! 15,104 0,111 -15,104'), c: d, s: 1 }).fest('#ffffff', zu('-18,86! 0,88 18,86! 14,92 -14,92')).fest('#f07c8c', zu('-11,103 0,99 11,103 0,109')).st('-25,84,1 -10,86,3 0,85,2.4 10,86,3 25,84,1', d); }
        else if (o.mund === 'frech') { this.fest(l, zu('-18,92! -7,87 0,89 8,84 24,80! 12,92 0,95 -8,95')).fest(l, zu('-14,93! 0,95 20,85! 12,101 -4,103')).st('-20,92,1 -8,94,3 4,93,3 16,87,3 27,78,.6', d).fest('rgba(255,255,255,.6)', oval(3, 98, 5, 1.7)); }
        else if (o.mund === 'ernst') { this.fest(l, zu('-17,91! -7,84 0,87 7,84 17,91! 0,93')).fest(l, zu('-14,92! 0,94 14,92! 7,102 -7,102')).st('-19,92,1 -8,91,3 0,93,2.6 8,91,3 19,92,1', d).fest('rgba(255,255,255,.6)', oval(1, 97, 5, 1.6)); }
        else { this.fest(l, zu('-18,88! -8,83 0,86 8,83 18,88! 8,92 0,91 -8,92')).fest(l, zu('-15,90! 0,93 15,90! 8,101 -8,101')).st('-23,85,.6 -10,91,3 0,91,2.4 10,91,3 23,85,.6', d).fest('rgba(255,255,255,.6)', oval(1, 96, 5, 1.7)); }
        return this.raus();
    }
    /** strands over the forehead: from the parting px/py to the tips; T = [[valley x, y], [tip x, y], [valley], …] from left to right */
    pony(c, T, o = {}) {
        const px = o.px || 0, py = o.py || -176, D = [], rand = v => { const h = o.h || 1.0; return [v[0] * .52 + px * .48, py + (v[1] - py) * .10 - 4 * h, v[0] * 1.03, py + (v[1] - py) * .42]; };
        for (let i = 0; i + 2 < T.length; i += 2) { const a = T[i], s = T[i + 1], e = T[i + 2], A = rand(a), E = rand(e); D.push(`M${px} ${py}C${A.join(' ')} ${a[0]} ${a[1]}C${a[0] + (s[0] - a[0]) * .1} ${a[1] + (s[1] - a[1]) * .5} ${s[0] - (s[0] - a[0]) * .4} ${s[1] - (s[1] - a[1]) * .2} ${s[0]} ${s[1]}C${s[0] + (e[0] - s[0]) * .1} ${s[1] + (e[1] - s[1]) * .45} ${e[0] - (e[0] - s[0]) * .1} ${e[1] - (e[1] - s[1]) * .4} ${e[0]} ${e[1]}C${E[2]} ${E[3]} ${E[0]} ${E[1]} ${px} ${py}Z`); }
        const n = D.length, M = (n - 1) / 2, k = o.ring || 'po' + this.k++; D.map((d, i) => i).sort((a, b) => o.vorn !== undefined ? Math.abs(b - o.vorn) - Math.abs(a - o.vorn) : Math.abs(b - M) - Math.abs(a - M)).forEach(i => { this.f(c[i % c.length], D[i], { ring: k + '.' + i % c.length, nr: i }); const s = T[i * 2 + 1], a = T[i * 2], e = T[i * 2 + 2], x = (a[0] + e[0]) / 2 * .88 + px * .12, y = (py + (a[1] + e[1]) / 2) / 2 - 2; if (!o.matt && Math.abs(x) < 92) { this.fest(LICHT, zu(`${x - Math.abs(e[0] - a[0]) * .30},${y - 4} ${x},${y - 9} ${x + Math.abs(e[0] - a[0]) * .30},${y - 4} ${x + 3},${y + 7}`), D[i]); } });
        return this;
    }
    /** locks: each "x,y,width …"; colours in turn */
    locken(c, L, o = {}) { return this.viele(c, L.map(b2), o); }
    /** the same on both sides */
    lockenp(c, L, o = {}) { const k = o.ring || 'lo' + this.k++; L.forEach((t, i) => this.p(c[i % c.length], b2(t), { ...o, ring: k + '.' + i % c.length })); return this; }
    /** plait: segments along a line */
    zopf(c, x0, y0, x1, y1, x2, y2, n, w, o = {}) { const k = o.ring || 'zo' + this.k++; for (let i = 0; i < n; i++) { const p = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * x1 + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * y2], a = p(i / n), e = p((i + 1) / n), W = w * (1 - .35 * i / n), v = Math.atan2(e[0] - a[0], -(e[1] - a[1])) + Math.PI, l = Math.hypot(e[0] - a[0], e[1] - a[1]) * 1.5; for (const s of [-1, 1]) { this.f(c[(i + (s > 0)) % c.length], setze(`M0 0C${s * W * .5} ${-l * .1} ${s * W * .72} ${l * .3} ${s * W * .5} ${l * .62}C${s * W * .34} ${l * .9} ${s * W * .1} ${l} 0 ${l}C${s * W * .1} ${l * .7} ${-s * W * .1} ${l * .3} 0 0Z`, a[0], a[1], 1, v), { ring: k + '.' + (i + (s > 0)) % c.length, nr: i * 2 + (s > 0) }); } } return this; }
    /** back of the hat brim, before the hair */
    hutHinten(c, o = {}) { return this.f(c, zu('-262,-62 -170,-134 0,-158 170,-134 262,-62 150,-84 0,-92 -150,-84'), { ring: o.ring || 'kr' }); }
    /** pointed hat: farbe (one or stripes), band, schnalle, krempe; spitz = where the tip goes (to the right; links = mirrored) */
    hut(o) {
        if (o.links) { return this.rein(0, 0, 1, 0, -1).hut({ ...o, links: 0 }).raus(); }
        const [kx, ky, sx, sy] = o.spitz || [70, -330, 168, -330], k = 'hu' + this.k++, c = [].concat(o.farbe), L = zu(`-122,-112! -84,-210 ${kx - 74},${ky + 6} ${(kx + sx) / 2 - 6},${Math.min(ky, sy) - 22} ${sx},${sy}! ${(kx + sx) / 2 + 6},${(ky + sy) / 2 + 16} ${kx + 6},${ky + 66} 96,-196 122,-112! 0,-84`);
        if (c.length > 1) { this.fuell(L, c, c.map((_, i) => 0).length ? Array.from({ length: 9 }, (_, i) => [zu(`-240,${-60 - i * 40}! 0,${-34 - i * 42 + (i % 2) * 6} 260,${-72 - i * 36}! 300,${-480}! -260,-480!`), i, i]) : [], { min: .02 }); } else { this.f(c[0], L, { ring: k }); }
        this.fest(SCHATTEN, zu(`122,-112! 96,-196 ${kx + 6},${ky + 66} ${kx - 14},${ky + 62} 58,-190 70,-100!`), L).fest(LICHT, zu('-96,-140! -72,-210 -40,-262 -34,-258 -58,-200 -78,-134'), L);
        if (o.band) { const U = zu('-126,-118! 0,-92 126,-118! 116,-162! 0,-136 -116,-162!'); this.f(o.band, U, { ring: k + 'b' }); }
        this.f(o.krempe || c[0], zu('-268,-54 -190,-112 -122,-128 0,-104 122,-128 190,-112 268,-54 160,-74 70,-68 0,-62 -70,-68 -160,-74'), { ring: o.kr || 'kr' }).fest(LICHT, zu('-210,-92 -140,-112 -60,-98 -64,-92 -140,-104'));
        if (o.schnalle) { this.f(o.schnalle, zu('-26,-150! 26,-150! 26,-100! -26,-100!'), { ring: k + 's' }).f(o.band, zu('-13,-138! 13,-138! 13,-112! -13,-112!'), { ring: k + 'b', nr: 1 }); }
        return this;
    }
    /** hair behind the neck, so that nothing shines through: half width, down to y */
    masse(c, br, y, o = {}) { return this.f(c, halb(`0,-170 ${br * .8},-120 ${br},0 ${br * 1.02},${y * .6} ${br * .9},${y}! 40,${y - 26} 0,${y - 8}`), o); }
    /** dress of a portrait up to the shoulders, with a seam */
    kleid(c, saum, o = {}) { const t = o.tief || 262; this.f(c, zu(`-152,220! -90,${t - 12} 0,${t} 90,${t - 12} 152,220! 186,280 206,480! -206,480! -186,280`), { ring: o.ring || 'kl' }); if (saum) { this.f(saum, zu(`-152,220! -90,${t - 12} 0,${t} 90,${t - 12} 152,220! 163,238! 94,${t + 12} 0,${t + 26} -94,${t + 12} -163,238!`), { ring: 'sa' }); } return this; }
    /** cloak around the shoulders with a standing collar and a clasp */
    umhang(c, innen, spange, o = {}) { this.f(innen, zu('-58,150! -40,206 0,236 40,206 58,150! 100,196 70,300! -70,300! -100,196'), { ring: 'ui' }); const k = o.ring || 'um'; this.p(c, zu('0,240! 40,212 62,140! 92,168 100,200! 150,214 192,268 214,480! 0,480!'), { ring: k }).lp(auf('70,250 110,330 120,460'), .5); return spange ? this.f(spange, kreis(0, 246, 20), { ring: 'us' }).fest(LICHT, oval(-6, 240, 5, 7)) : this; }
    /* whole figure: 0/0 = base of the neck, head at 0/-82 in size .44, waist at 100, feet about 330 */
    kopf(o = {}, f = () => 0, g = () => 0) { this.rein(o.x || 0, o.y || -82, o.gr || .44, o.w || 0); f(); this.gesicht(o); g(); return this.raus(); }
    /** arm along points "x,y,width …" with a hand at the end (direction w) */
    arm(c, ring, t, w = 0, o = {}) { const L = t.trim().split(/\s+/), [x, y] = L[L.length - 1].split(',').map(Number); this.f(c, setze(zu(o.faust ? '-8,-4 -11,8 -6,17 4,18 10,10 9,-3' : '-6,-4 -9,8 -7,22 -1,30 6,24 7,12 15,8 13,1 6,-3'), x, y, o.g || 1, w), { ring, nr: (o.nr || 0) + 1 }); return this.f(c, b2(t), { ring, nr: o.nr || 0 }); }
    /** neck and shoulders for a portrait, bare up to the neckline; the head comes afterwards */
    hals(c, ring, o = {}) { const s = o.breit || 1; this.f(c, halb(`0,80! 25,80! 25,140 28,166 58,186 ${112 * s},204 ${160 * s},236 ${178 * s},300 ${186 * s},560! 0,560!`), { ring }).fest(SCHATTEN, zu('-25,96! 25,96! 26,140 8,160 -14,156 -26,136')); return this.st('-46,204,.6 -26,210,2 -10,220,.6', '#b8707c').st('46,204,.6 26,210,2 10,220,.6', '#b8707c'); }

    /** pair of wings around 0/0; art: falter | libelle | blatt | nacht; c = [border, cells, second cells, dots] */
    fluegel(art, c, o = {}) {
        const k = 'fl' + this.k++, P = (f, d, r, x = {}) => this.p(f, d, { ring: k + r, ...x });
        if (art === 'falter') {
            const O = zu('10,-6! 60,-120 170,-250 300,-290 372,-250! 366,-150 330,-60 250,0 130,26 40,20'), U = zu('16,20! 110,30 230,40 286,110 270,200 218,270! 200,214 150,220 100,180 50,110');
            P(c[0], U, 'r'); P(c[1], zu('60,54! 140,52 210,64 246,112 240,160! 190,130 120,100'), 'u1'); P(c[2], zu('70,86! 130,116 190,146 226,176! 210,214 176,194 120,160'), 'u2'); P(c[0], O, 'r', { nr: 2 });
            P(c[1], zu('62,-44! 120,-150 210,-232 300,-262! 270,-190 200,-110 120,-54'), 'o1'); P(c[2], zu('80,-32! 160,-72 250,-160 318,-248! 344,-200 330,-140 260,-80 170,-40'), 'o2'); P(c[1], zu('76,-14! 170,-26 260,-64 316,-104! 296,-46 220,-8 130,8'), 'o3');
            for (const [x, y, r] of [[318, -206, 15], [306, -152, 13], [282, -106, 11], [236, 122, 12], [222, 158, 9]]) { P(c[3], oval(x, y, r, r), 'p'); }
        } else if (art === 'libelle') {
            for (const [w, l, br, n] of [[.92, 400, 92, 0], [1.66, 330, 80, 1]]) { const D = setze(`M0 0C${br * .3} ${-l * .2} ${br * 1.1} ${-l * .55} ${br * .9} ${-l * .82}C${br * .8} ${-l * 1.02} ${-br * .5} ${-l * 1.04} ${-br * .7} ${-l * .8}C${-br * .9} ${-l * .5} ${-br * .3} ${-l * .2} 0 0Z`, 0, 0, 1, w); P(c[0], D, 'r', { nr: n * 2 }); for (const [a, e, q, i] of [[.14, .52, .30, 0], [.56, .92, .34, 1]]) { for (const s of [-1, 1]) { P(c[1 + (i + (s > 0)) % 2], setze(`M${s * 3} ${-l * a}C${s * br * q * 2.2} ${-l * (a + .10)} ${s * br * q * 2.4} ${-l * (e - .10)} ${s * br * q * .9} ${-l * e}C${s * 5} ${-l * (e - .04)} ${s * 3} ${-l * (e - .12)} ${s * 3} ${-l * a}Z`, br * .05, 0, 1, w), 'z' + (i + (s > 0)) % 2, { nr: n * 8 + i * 4 + (s > 0) * 2 }); } } }
        } else if (art === 'blatt') {
            for (const [w, l, br, i] of [[.62, 330, 150, 0], [1.12, 370, 150, 1], [1.66, 300, 130, 2], [2.16, 230, 110, 1]].reverse()) { const D = setze(`M0 0C${br * .75} ${-l * .25} ${br * .62} ${-l * .72} 0 ${-l}C${-br * .62} ${-l * .72} ${-br * .75} ${-l * .25} 0 0Z`, 0, 0, 1, w), r = 'b' + i; for (const v of [1, -1]) { const E = v > 0 ? D : klapp(D); this.f(c[i % c.length], E, { ring: k + r, nr: l * 2 + (v > 0) }); this.rein(0, 0, 1, 0, v).li(setze(`M0 ${-l * .1}L0 ${-l * .84}M0 ${-l * .34}L${br * .30} ${-l * .52}M0 ${-l * .34}L${-br * .30} ${-l * .52}M0 ${-l * .54}L${br * .24} ${-l * .70}M0 ${-l * .54}L${-br * .24} ${-l * .70}`, 0, 0, 1, w), .4).raus(); } }
        } else {
            const S = [[60, -150], [190, -270], [360, -300], [330, -190], [390, -110], [300, -70], [330, 30], [220, 20], [200, 110], [110, 50]];
            P(c[0], zu('6,0! 60,-150 190,-270! 280,-262 372,-300! 336,-210 392,-104! 330,-60 330,34! 270,0 198,112! 160,50 30,70!'), 'r'); P(c[1], zu('48,-20! 90,-130 192,-240! 260,-222 330,-256! 220,-120'), 'z1'); P(c[2], zu('60,-6! 220,-110 326,-226! 316,-160 360,-108! 200,-40'), 'z2'); P(c[1], zu('66,8! 200,-26 336,-88! 304,-50 304,6! 190,10'), 'z1', { nr: 2 }); P(c[2], zu('56,20! 180,20 280,8! 220,40 196,86! 140,44'), 'z2', { nr: 2 });
        }
        return this;
    }
    /** little magic: four pointed sparkles [x, y, size] */
    funkeln(c, L, o = {}) { return this.viele(c, L.map(([x, y, s]) => `M${x} ${y - s}Q${x + s * .16} ${y - s * .16} ${x + s} ${y}Q${x + s * .16} ${y + s * .16} ${x} ${y + s}Q${x - s * .16} ${y + s * .16} ${x - s} ${y}Q${x - s * .16} ${y - s * .16} ${x} ${y - s}Z`), o); }
    sterne(c, L, o = {}) { const k = o.ring || 'st' + this.k++; L.forEach(([x, y, r, w], i) => this.stern(x, y, r, c, { ring: k, nr: i, w: w || 0 })); return this; }
    /** crescent moon, open to the right (seite -1: to the left) */
    sichel(c, x, y, r, w = 0, o = {}) { return this.f(c, setze(`M${.42 * 100} -91C-6 -112 -100 -70 -100 0C-100 70 -6 112 42 91C-16 70 -42 38 -42 0C-42 -38 -16 -70 42 -91Z`, x, y, r / 100, w), o); }
    blume(x, y, r, n, c, m, o = {}) { const k = o.ring || 'bm' + this.k++; for (let j = 0; j < n; j++) { this.f(c, setze(FORM.rund(r * .18, r, TAU / n / 2 * 1.05), x, y, 1, j / n * TAU + (o.w || 0)), { ring: k, nr: (o.nr || 0) * 20 + j }); } return this.f(m, kreis(x, y, Math.round(r * .32)), { ring: k + 'm', nr: o.nr || 0 }); }
}
export { N, TAU, FORM, zu, auf, halb, band, oval, eck, kasten, kreis, klapp, setze, wandle, linie, pol };
