/* klang.js - all sounds are made here with Web Audio: a calm bed of chords for day, evening and night, a tone for every colour,
   six instruments and the music box that reads the window like a disc. Every tone fits the chord that is sounding. */
import { TAU } from './vorlagen.js';
const f = m => 440 * Math.pow(2, (m - 69) / 12);
const DUR = [0, 2, 4, 5, 7, 9, 11], LYD = [0, 2, 4, 6, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], P_DUR = [0, 2, 4, 7, 9], P_MOLL = [0, 3, 5, 7, 10];
export const STIMMUNG = {
    tag: { grund: 53, skala: LYD, penta: P_DUR, puls: 62, akk: [[0, 4, 7, 9], [4, 6, 8, 11], [5, 7, 9, 11], [1, 4, 5, 7]], hell: 1250 },
    abend: { grund: 50, skala: DUR, penta: P_DUR, puls: 56, akk: [[0, 4, 7, 9], [3, 5, 7, 9], [5, 7, 9, 11], [3, 4, 7, 10], [0, 2, 4, 8], [4, 7, 8, 10]], hell: 950 },
    nacht: { grund: 49, skala: DOR, penta: P_MOLL, puls: 50, akk: [[0, 4, 7, 9], [6, 8, 10, 13], [2, 4, 6, 9], [3, 7, 9, 10]], hell: 760 }
};
/* partials [multiple, loudness, seconds], an = attack, halt = held tone, hoch = octave */
export const INSTRUMENTE = {
    spieluhr: { name: 'Spieluhr', T: [[1, 1, 1.7], [4.02, .30, .6], [6.3, .11, .28]], an: .003, hoch: 12, laut: 1 },
    harfe: { name: 'Harfe', T: [[1, 1, 2.1], [2, .42, 1.3], [3, .20, .7], [4, .08, .4]], an: .005, hoch: 0, laut: 1.15 },
    glocken: { name: 'Glocken', T: [[.5, .30, 3.4], [1, 1, 2.8], [2.01, .48, 1.9], [3.02, .20, 1.1], [5.43, .11, .5]], an: .004, hoch: 0, laut: .82 },
    schale: { name: 'Klangschale', T: [[1, 1, 5.2], [2.74, .34, 3.4], [5.2, .12, 1.7]], an: .05, hoch: -12, laut: .92, schwebt: 1 },
    celesta: { name: 'Celesta', T: [[1, 1, 1.5], [2, .16, 1.0], [3.98, .20, .5], [8.1, .05, .2]], an: .002, hoch: 12, laut: 1 },
    orgel: { name: 'Kleine Orgel', T: [[1, .8, 1.5], [2, .5, 1.4], [3, .20, 1.2], [4, .24, 1.2], [6, .08, .9]], an: .07, hoch: 0, laut: .62, halt: 1 }
};
/** colour -> [step of the five-tone scale, octave]: hue chooses the step, brightness the octave */
export function tonVon(hex) { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b), h = d < .04 ? 0 : (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6, l = .3 * r + .59 * g + .11 * b; return [Math.min(4, h * 5 | 0), l < .24 ? 0 : l < .62 ? 1 : 2]; }

export class Klang {
    constructor() { this.an = true; this.musik = true; this.S = STIMMUNG.tag; this.inst = 'spieluhr'; }
    stufe(n) { const s = this.S.skala, l = s.length; return this.S.grund + s[((n % l) + l) % l] + 12 * Math.floor(n / l); }
    akkord(i) { return this.S.akk[i % this.S.akk.length].map(n => this.stufe(n)); }
    stimme(n) { const neu = STIMMUNG[n] || STIMMUNG.tag; if (neu === this.S) { return; } this.S = neu; this.takt = 0; if (this.c) { this.naechst = Math.max(this.naechst, this.c.currentTime + 1.4); } }
    start() {
        if (this.c) { if (this.c.state !== 'running') { this.c.resume(); } return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) { return; } const c = this.c = new K({ latencyHint: 'interactive' });
        const k = this.presse = c.createDynamicsCompressor(); k.threshold.value = -17; k.ratio.value = 4; k.attack.value = .01; k.release.value = .3; this.gesamt = c.createGain(); this.gesamt.gain.value = this.an ? 1.15 : 0; k.connect(this.gesamt); this.gesamt.connect(c.destination);
        // a chapel: long soft echo, darker towards the end
        const n = c.sampleRate * 4.4 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += (Math.random() * 2 - 1 - y) * (.70 - .60 * t); d[i] = y * Math.pow(1 - t, 2.9) * Math.min(1, i / 900); } }
        const v = c.createConvolver(); v.buffer = b; this.hall = c.createGain(); this.hall.gain.value = 1.05; this.hall.connect(v); v.connect(k); this.bett = c.createGain(); this.bett.gain.value = 0; this.bett.connect(k); this.bett.connect(this.hall); this.bett.gain.linearRampToValueAtTime(this.musik ? .55 : 0, c.currentTime + 5); this.naechst = c.currentTime + .2; this.takt = 0; this.uhr = setInterval(() => this.plane(), 200);
    }
    ton(m, t, v, o = {}) {
        const c = this.c, I = INSTRUMENTE[o.inst || this.inst] || INSTRUMENTE.spieluhr, g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null, ziel = o.ziel || this.presse, F = f(m + (o.inst ? 0 : I.hoch)); if (p) { p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); g.connect(p); p.connect(ziel); p.connect(this.hall); } else { g.connect(ziel); g.connect(this.hall); } g.gain.value = v * I.laut;
        let ende = 0; for (const [x, a, z] of I.T) { if (F * x > 9500) { continue; } const d = z * (o.lang || 1); for (const w of I.schwebt ? [-1, 1] : [0]) { const s = c.createOscillator(), h = c.createGain(); s.frequency.value = F * x + w * (.5 + x * .25); s.detune.value = (Math.random() - .5) * 4; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(a * (w ? .5 : 1), t + I.an); if (I.halt) { h.gain.setValueAtTime(a, t + d * .45); } h.gain.exponentialRampToValueAtTime(.0007, t + d); s.connect(h); h.connect(g); s.start(t); s.stop(t + d + .05); } ende = Math.max(ende, d); } setTimeout(() => { try { (p || g).disconnect(); g.disconnect(); } catch (e) { /* already gone */ } }, (t - c.currentTime + ende + .3) * 1000);
    }
    flaeche(noten, t, d, v) {
        const c = this.c, l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime(420, t); l.frequency.linearRampToValueAtTime(this.S.hell, t + d * .5); l.frequency.linearRampToValueAtTime(420, t + d + 2); l.Q.value = .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(3.4, d * .45)); g.gain.setValueAtTime(v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d + 3); l.connect(g); g.connect(this.bett); setTimeout(() => g.disconnect(), (t - c.currentTime + d + 4) * 1000);
        noten.forEach((m, i) => { for (const x of [-5, 5]) { const s = c.createOscillator(), h = c.createGain(); s.type = i ? 'sawtooth' : 'triangle'; s.frequency.value = f(m + (i ? 0 : 12)); s.detune.value = x + (Math.random() - .5) * 3; h.gain.value = i ? .048 : .10; s.connect(h); h.connect(l); s.start(t); s.stop(t + d + 3.1); } });
    }
    plane() {
        const c = this.c; if (!c || c.state !== 'running') { return; } if (this.naechst < c.currentTime - 1) { this.naechst = c.currentTime + .1; }
        while (this.naechst < c.currentTime + .7) { const t = this.naechst, B = 60 / this.S.puls, i = this.takt % 8, a = this.takt / 8 | 0, A = this.akkord(a); if (this.musik) { if (i === 0) { this.flaeche([A[0] - 12, ...A], t, B * 8, .62); } if (!this.spielt && [1, 0, 1, 0, 0, 1, 0, 0][i] && Math.random() < .8) { this.ton(A[(i * 2 + a) % A.length] + 12, t + Math.random() * .03, .085, { inst: 'harfe', pan: Math.sin(this.takt * .9) * .5, ziel: this.bett }); } if (!this.spielt && i === 6 && Math.random() < .5) { this.ton(A[1 + (Math.random() * 3 | 0)] + 24, t, .035, { inst: 'glocken', pan: .8 * (Math.random() - .5), ziel: this.bett }); } } this.takt++; this.naechst += B; }
    }
    hoehe(hex, plus = 0) { const [s, o] = tonVon(hex), k = s + plus, P = this.S.penta; return this.S.grund + 12 * (o + 1 + Math.floor(k / 5)) - 12 + P[((k % 5) + 5) % 5]; }
    /** the tone of a colour */
    farbe(hex, o = {}) { if (!this.c) { return; } this.ton(this.hoehe(hex, o.plus), o.t || this.c.currentTime + .005 + (o.warte || 0), .24 * (o.laut || 1), { pan: o.pan }); }
    tippe(h = .5) { if (this.c) { this.ton(this.S.grund + 12 + this.S.penta[Math.min(4, h * 5 | 0)], this.c.currentTime + .005, .075, { inst: 'celesta' }); } }
    lauf(farben, v = .13) { if (!this.c) { return; } const t = this.c.currentTime + .01; farben.map(x => this.hoehe(x)).sort((a, b) => a - b).forEach((m, i) => this.ton(m, t + i * .085 + i * i * .003, v, { pan: i / farben.length - .5 })); }
    schluss() { if (!this.c) { return; } const A = this.akkord(0), t = this.c.currentTime + .1; for (let i = 0; i < 11; i++) { this.ton(A[i % 4] + 12 * (i / 4 | 0), t + i * .12, .13, { pan: i / 11 - .5, lang: 1.4 }); } }
    /** music box: T = [{ winkel, r, f }]; a ray of light turns and lets the colours sound. o: { runden, winkel(a), ende() } -> stop function */
    uhrwerk(T, o) {
        if (!this.c) { this.start(); } const c = this.c, N = 24, D = .27, S = Array.from({ length: N }, () => []); for (const e of T) { S[Math.round(((e.winkel / TAU + 1) % 1) * N) % N].push(e); } S.forEach(s => s.sort((a, b) => a.r - b.r)); if (!c) { return () => 0; } const t0 = c.currentTime + .5; let i = 0, aus = false; this.spielt = true;
        const uhr = setInterval(() => { while (!aus && i < N * o.runden && t0 + i * D < c.currentTime + .3) { const A = S[i % N], ru = i / N | 0, da = new Set(), t = t0 + i * D; let n = 0; A.forEach((e, k) => { if ((k + ru + i) % 2 && A.length > 2) { return; } const m = this.hoehe(e.f); if (da.has(m) || n > 3) { return; } da.add(m); this.ton(m, t + n * .035, .17 - n * .03, { pan: Math.sin(e.winkel) * .6 }); n++; }); if (i % 6 === 0) { this.ton(this.S.grund + this.S.penta[[0, 3, 0, 2][(i / 6 | 0) % 4]], t, .10, { inst: 'harfe' }); } i++; } if (!aus) { o.winkel((c.currentTime - t0) / D / N * TAU); if (c.currentTime > t0 + N * o.runden * D) { halt(); this.schluss(); o.ende(); } } }, 60);
        const halt = () => { aus = true; this.spielt = false; clearInterval(uhr); }; return halt;
    }
    schalte(an) { this.an = an; if (this.c) { this.gesamt.gain.setTargetAtTime(an ? 1.15 : 0, this.c.currentTime, .15); } }
    schalteMusik(an) { this.musik = an; if (this.c) { this.bett.gain.cancelScheduledValues(this.c.currentTime); this.bett.gain.setTargetAtTime(an ? .55 : 0, this.c.currentTime, .8); } }
    pause(x) { if (this.c) { if (x) { this.c.suspend(); } else { this.c.resume(); } } }
}
