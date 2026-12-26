/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/ui/tauler.js
 * ROL: El tauler: eixos, punts, gràfiques, el rastre i la bola.
 *   Tauler.munta(repte, { quanPunt(i) }) →
 *     { node, grafiques(pistes, classe), triables(si), tria(set), tocats(v),
 *       llanca(cami, tocats, quanAcaba), neteja() }
 * ARQUITECTURA: SVG amb viewBox de −7,3 a 7,3 i la y cap amunt (canvi de signe en
 *      dibuixar). L'animació només comença quan l'alumne prem el botó; amb
 *      prefers-reduced-motion surt el rastre sencer de cop.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js, js/motor/funcio.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const T = window.Textos;
    const M = 7.3;
    const f = v => Math.round(v * 1000) / 1000;
    const poli = p => p.map(([x, y]) => f(x) + ',' + f(-y)).join(' ');

    function munta(repte, op) {
        const capa = nom => svg('g', { class: nom });
        const [graella, corbes, rastre, punts, bola] = ['graella', 'corbes', 'rastre', 'punts', 'capa-bola'].map(capa);
        for (let k = -7; k <= 7; k++)
            graella.append(
                svg('line', { class: k ? 'guia' : 'eix', x1: k, x2: k, y1: -7, y2: 7 }),
                svg('line', { class: k ? 'guia' : 'eix', x1: -7, x2: 7, y1: k, y2: k })
            );
        for (let k = -6; k <= 6; k += 2)
            if (k) graella.append(svg('text', { class: 'num', x: k, y: 0.62 }, String(k).replace('-', '−')), svg('text', { 'class': 'num', 'x': -0.18, 'y': -k + 0.18, 'text-anchor': 'end' }, String(k).replace('-', '−')));
        const nodes = repte.punts.map(([x, y], i) => {
            const g = svg(
                'g',
                { 'class': 'punt', 'aria-label': T.prediu.punt(i, String(x).replace('.', ','), String(y).replace('.', ',')) },
                svg('circle', { class: 'zona', cx: x, cy: -y, r: 0.95 }),
                svg('circle', { class: 'anella', cx: x, cy: -y, r: 0.62 }),
                svg('circle', { class: 'nucli', cx: x, cy: -y, r: 0.36 }),
                svg('text', { class: 'lletra', x: x + 0.9, y: -y - 0.46 }, T.lletra(i))
            );
            const toca = () => g.classList.contains('triable') && op.quanPunt(i);
            g.addEventListener('click', toca);
            g.addEventListener('keydown', e => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                toca();
            });
            punts.append(g);
            return g;
        });
        const b = svg('circle', { class: 'bola', cx: repte.inici[0], cy: -repte.inici[1], r: 0.3 });
        bola.append(b);
        const node = svg('svg', { 'class': 'tauler', 'viewBox': `${-M} ${-M} ${2 * M} ${2 * M}`, 'role': 'group', 'aria-label': T.tauler }, graella, corbes, rastre, punts, bola);
        const posa = ([x, y]) => {
            b.setAttribute('cx', f(x));
            b.setAttribute('cy', f(-y));
        };
        let quadre = null;

        function grafiques(pistes, classe) {
            corbes.replaceChildren(
                ...pistes.flatMap(p => window.Funcio.mostreja(p.f, p.de, p.a, -8, 8).map(t => svg('polyline', { class: 'corba ' + (classe || ''), points: poli(t) })))
            );
        }
        const tocats = v => nodes.forEach((g, i) => g.classList.toggle('tocat', !!v[i]));
        function neteja() {
            if (quadre) cancelAnimationFrame(quadre);
            quadre = null;
            rastre.replaceChildren();
            tocats([]);
            posa(repte.inici);
        }
        /** quan(i) diu si el punt i ja s'ha tocat al quadre k: es pinta a mesura que hi passa. */
        function llanca(r, quanAcaba) {
            neteja();
            const linia = svg('polyline', { class: 'trac', points: '' });
            rastre.append(linia);
            const fins = k => {
                linia.setAttribute('points', poli(r.cami.slice(0, k + 1)));
                posa(r.cami[k]);
                nodes.forEach((g, i) => r.tocats[i] && !g.classList.contains('tocat') && r.cami.slice(0, k + 1).some(([x, y]) => Math.hypot(x - repte.punts[i][0], y - repte.punts[i][1]) <= 0.45) && g.classList.add('tocat'));
            };
            const acaba = () => {
                fins(r.cami.length - 1);
                tocats(r.tocats);
                quadre = null;
                quanAcaba();
            };
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) return acaba();
            const t0 = performance.now();
            const pas = t => {
                const k = Math.floor(((t - t0) / 1000) * 60);
                if (k >= r.cami.length - 1) return acaba();
                fins(Math.max(0, k));
                quadre = requestAnimationFrame(pas);
            };
            quadre = requestAnimationFrame(pas);
        }
        function triables(si) {
            nodes.forEach(g => {
                g.classList.toggle('triable', si);
                if (si) {
                    g.setAttribute('role', 'button');
                    g.setAttribute('tabindex', '0');
                } else {
                    g.removeAttribute('role');
                    g.removeAttribute('tabindex');
                    g.removeAttribute('aria-pressed');
                }
            });
        }
        const tria = s =>
            nodes.forEach((g, i) => {
                g.classList.toggle('triat', s.has(i));
                if (g.classList.contains('triable')) g.setAttribute('aria-pressed', String(s.has(i)));
            });
        return { node, grafiques, triables, tria, tocats, llanca, neteja };
    }
    window.Tauler = { munta };
})();
