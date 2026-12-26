/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/motor/bola.js
 * ROL: La bola: cau, llisca per les funcions, en surt volant quan s'acaben i
 *      recull els punts que toca. I què ha fallat, dit amb nombres.
 *   simula({ inici, pistes: [{ f, de, a }], punts })
 *     → { cami: [[x, y], …] a 60 per segon, tocats: [booleans], final }
 *   diagnosi(pistes, punts, tocats) → una entrada per punt no tocat
 * ARQUITECTURA: Pur i determinista, sense DOM. Pas fix de 1/480 s.
 *   Física: massa puntual, sense fregament ni rebot. Una pista és un terra d'una sola
 *   cara: només atura el que hi ve de dalt. Damunt d'una pista, la bola té una
 *   velocitat s al llarg de la corba (positiva cap a la dreta) i l'acceleració és
 *   −g · sin θ. Se'n va si s'acaba el domini o si la corba es doblega cap avall més
 *   de pressa del que cau ella (s² · κ > g · cos θ).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Bola = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const G = 7,
        DT = 1 / 480,
        CADA = 8, // un punt del camí cada 8 passos: 60 per segon
        TEMPS = 12,
        RADI = 0.4, // a quina distància es toca un punt
        LIMIT = 7.6; // més enllà, la bola ha sortit
    const e = 1e-4;
    const d1 = (f, x) => (f(x + e) - f(x - e)) / (2 * e);
    const d2 = (f, x) => (f(x + e) - 2 * f(x) + f(x - e)) / (e * e);
    const dins = (p, x) => x >= p.de && x <= p.a && Number.isFinite(p.f(x));

    function simula({ inici, pistes, punts }) {
        let [x, y] = inici,
            vx = 0,
            vy = 0,
            sobre = -1, // la pista on és, o −1 si vola
            s = 0,
            final = 'temps',
            quiet = 0;
        const cami = [[x, y]],
            tocats = punts.map(() => false);
        let extra = null; // quan ja els té tots, un moment més i prou
        const aterra = (i, X) => {
            const m = d1(pistes[i].f, X),
                L = Math.hypot(1, m);
            s = (vx + vy * m) / L;
            x = X;
            y = pistes[i].f(X);
            sobre = i;
        };
        for (let n = 1; n <= TEMPS / DT; n++) {
            const x0 = x,
                y0 = y;
            if (sobre < 0) {
                vy -= G * DT;
                x += vx * DT;
                y += vy * DT;
            } else {
                const f = pistes[sobre].f,
                    m = d1(f, x),
                    L = Math.hypot(1, m);
                s -= (G * m * DT) / L;
                const k = d2(f, x) / L ** 3;
                vx = s / L;
                vy = (s * m) / L;
                x += vx * DT;
                if (!dins(pistes[sobre], x) || (k < 0 && s * s * -k > G / L)) {
                    sobre = -1;
                    y += vy * DT;
                } else y = f(x);
            }
            // ha travessat alguna altra pista, de dalt a baix?
            for (let i = 0; i < pistes.length; i++) {
                const p = pistes[i];
                if (i === sobre || !dins(p, x)) continue;
                const abans = y0 - (dins(p, x0) ? p.f(x0) : p.f(x));
                if (abans >= -1e-9 && y < p.f(x)) {
                    aterra(i, x);
                    break;
                }
            }
            punts.forEach(([a, b], i) => {
                if (Math.hypot(x - a, y - b) <= RADI) tocats[i] = true;
            });
            if (n % CADA === 0) cami.push([x, y]);
            if (extra === null && tocats.every(Boolean)) extra = n + 0.35 / DT;
            if (extra !== null && n >= extra) {
                final = 'tots';
                break;
            }
            if (Math.abs(x) > LIMIT || y < -LIMIT) {
                final = 'fora';
                break;
            }
            quiet = sobre >= 0 && Math.abs(s) < 0.01 && Math.abs(d1(pistes[sobre].f, x)) < 0.01 ? quiet + 1 : 0;
            if (quiet > 0.5 / DT) {
                final = 'quieta';
                break;
            }
        }
        return { cami, tocats, final };
    }

    const r2 = v => Math.round(v * 100) / 100;
    /**
     * De cada punt no tocat, què ha passat:
     *   { punt, tipus: 'sota' | 'sobre', d }  la funció més propera hi passa d unitats per sota o per sobre
     *   { punt, tipus: 'domini' }             cap funció no arriba a aquella x
     *   { punt, tipus: 'bola' }               una funció hi passa, però la bola no
     */
    function diagnosi(pistes, punts, tocats) {
        const o = [];
        punts.forEach(([a, b], i) => {
            if (tocats[i]) return;
            const D = pistes.filter(p => dins(p, a)).map(p => p.f(a) - b);
            if (!D.length) return o.push({ punt: i, tipus: 'domini' });
            const d = D.sort((p, q) => Math.abs(p) - Math.abs(q))[0];
            if (Math.abs(d) < 0.3) o.push({ punt: i, tipus: 'bola' });
            else o.push({ punt: i, tipus: d < 0 ? 'sota' : 'sobre', d: r2(Math.abs(d)) });
        });
        return o;
    }
    /** Per quins punts passen les funcions, mirant només els nombres (no la bola). */
    const passa = (pistes, punts) => punts.map(([a, b]) => pistes.some(p => dins(p, a) && Math.abs(p.f(a) - b) < 0.3));

    return { simula, diagnosi, passa, RADI };
});
