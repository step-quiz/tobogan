/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: El controlador: la portada i cada repte, que sempre va igual:
 *        escriure la funció → dir per quins punts passarà → deixar anar la bola → mirar què ha fallat
 *      La gràfica no es dibuixa fins que la bola surt: primer s'ha de calcular.
 *      Desa tobogan:v1:estat = { versio: 1, fets: { id: [textos] } }.
 * DEPENDÈNCIES: tots els altres scripts (vegeu l'ordre a index.html).
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el, frase, avis, anuncia, llegeix, desa, teclat, escriu, enter } = window.Comu;
    const { Funcio, Bola, Nivells, Tauler, Textos: T } = window;
    const CLAU = 'tobogan:v1:estat';
    const S = { fets: {}, N: null, tauler: null };
    {
        const o = llegeix(CLAU);
        if (o && o.versio === 1 && o.fets && typeof o.fets === 'object')
            Nivells.LLISTA.forEach(n => {
                const v = o.fets[n.id];
                if (Array.isArray(v) && v.length === n.funcions && v.every(x => x && typeof x.y === 'string' && x.y.length <= 40)) S.fets[n.id] = v;
            });
    }
    const guarda = () => desa(CLAU, { versio: 1, fets: S.fets });
    const nombre = v => String(v).replace('.', ',').replace('-', '−');
    const tactil = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    // ── Marc comú ───────────────────────────────────────────────────────────
    let vist = false;
    function mostra(...nodes) {
        const cos = $('cos');
        cos.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
        $('torna').hidden = !S.N;
        $('nom').textContent = S.N ? S.N.nom : T.titol;
        window.scrollTo(0, 0);
        const t = cos.querySelector('h1');
        if (t && vist) t.focus({ preventScroll: true });
        vist = true;
    }
    const boto = (text, quan, classe) => el('button', { type: 'button', class: 'boto ' + (classe || ''), onclick: quan }, text);
    const botoText = (text, quan) => el('button', { type: 'button', class: 'boto-text', onclick: quan }, text);

    function portada() {
        S.N = null;
        mostra(
            el('h1', { tabindex: -1 }, T.inici.titol),
            el('p', {}, T.inici.lema),
            [3, 4, 5].map(c => [
                el('h3', {}, T.inici.cursos[c]),
                el(
                    'div',
                    { class: 'targes' },
                    Nivells.LLISTA.filter(n => n.curs === c).map(n =>
                        el('button', { type: 'button', class: 'targa', onclick: () => navega(n.id) }, n.nom, S.fets[n.id] ? el('em', {}, '✓', el('span', { class: 'sr' }, ' ' + T.inici.fet)) : null)
                    )
                ),
            ])
        );
    }

    // ── Un repte ────────────────────────────────────────────────────────────
    const TECLES = [
        [{ t: 'x', v: true }, { t: '7' }, { t: '8' }, { t: '9' }, { t: '(' }, { t: ')' }, { t: '²', nom: 'al quadrat' }],
        [{ t: '+', nom: 'més' }, { t: '4' }, { t: '5' }, { t: '6' }, { t: '·', nom: 'per' }, { t: '/', nom: 'dividit entre' }, { t: '^', nom: 'elevat a' }],
        [{ t: '−', nom: 'menys' }, { t: '1' }, { t: '2' }, { t: '3' }, { t: '0' }, { t: ',', nom: 'coma' }, { t: '⌫', acc: 'esborra', nom: 'esborra' }],
    ].flat();

    function obre(n) {
        S.N = n;
        const guardat = S.fets[n.id];
        const E = { files: Array.from({ length: n.funcions }, (_, i) => ({ y: guardat ? guardat[i].y : '', de: guardat ? guardat[i].de : '', a: guardat ? guardat[i].a : '' })), tria: new Set(), abans: null };
        const tauler = Tauler.munta(n, {
            quanPunt(i) {
                if (E.tria.has(i)) E.tria.delete(i);
                else E.tria.add(i);
                tauler.tria(E.tria);
            },
        });
        const sota = el('div', {});
        mostra(el('h1', { tabindex: -1, class: 'sr' }, n.nom), el('div', { class: 'taulell' }, tauler.node), sota);
        escriure();

        /** 1 · La funció (i el domini, si no ve donat). */
        function escriure() {
            tauler.neteja();
            tauler.triables(false);
            E.tria.clear();
            tauler.tria(E.tria);
            if (E.abans) tauler.grafiques(E.abans, 'fantasma');
            const M = el('div', { class: 'avis' });
            let actiu = null;
            const camps = E.files.map((f, i) => {
                const camp = (clau, nom, classe, max) => {
                    const c = enter(
                        el('input', { 'class': 'camp ' + classe, 'type': 'text', 'inputmode': tactil ? 'none' : 'text', 'autocomplete': 'off', 'autocapitalize': 'none', 'spellcheck': 'false', 'maxlength': max, 'value': f[clau], 'aria-label': nom, 'onfocus': () => (actiu = c), 'oninput': () => (f[clau] = c.value) }),
                        envia
                    );
                    return c;
                };
                const nom = T.repte.funcio(n.funcions > 1 ? i : null);
                const y = camp('y', nom, 'formula', 40);
                const [de, a] = n.domini ? [null, null] : [camp('de', `${nom}, ${T.repte.de}`, 'curt', 5), camp('a', `${nom}, ${T.repte.a}`, 'curt', 5)];
                const caixa = el(
                    'div',
                    { class: 'funcio' },
                    el('div', { class: 'linia' }, el('span', { class: 'igual' }, frase('*y* =')), y),
                    n.domini ? null : el('div', { class: 'linia domini' }, el('span', {}, T.repte.de), de, el('span', {}, T.repte.a), a)
                );
                return { y, de, a, caixa };
            });
            const errada = (c, text) => {
                c.classList.add('mal');
                c.focus();
                avis(M, 'mal', text);
                anuncia(text);
            };
            function envia() {
                const pistes = [];
                for (let i = 0; i < camps.length; i++) {
                    const c = camps[i];
                    [c.y, c.de, c.a].forEach(x => x && x.classList.remove('mal'));
                    let f;
                    try {
                        f = Funcio.compila(c.y.value);
                    } catch (e) {
                        return errada(c.y, e.message);
                    }
                    let [de, a] = n.domini || [];
                    if (!n.domini) {
                        const V = [c.de, c.a].map(x => {
                            const t = x.value.trim().replace('−', '-').replace(',', '.');
                            return /^-?\d+(\.\d+)?$/.test(t) && Math.abs(Number(t)) <= 7 ? Number(t) : null;
                        });
                        const k = V.indexOf(null);
                        if (k >= 0) return errada([c.de, c.a][k], T.errors.domini);
                        if (V[0] >= V[1]) return errada(c.de, T.errors.girat);
                        [de, a] = V;
                    }
                    pistes.push({ f, de, a });
                }
                E.pistes = pistes;
                predir();
            }
            sota.replaceChildren(
                el('p', {}, n.funcions > 1 ? T.repte.varies(n.funcions) : T.repte.una),
                ...camps.map(c => c.caixa),
                n.domini ? el('p', { class: 'petit' }, frase(T.repte.domini(nombre(n.domini[0]), nombre(n.domini[1])))) : '',
                M,
                teclat(n.tecla ? TECLES.map(k => (k.t === '^' ? { t: n.tecla, nom: T.repte.valorAbsolut } : k)) : TECLES, k => escriu(actiu || camps[0].y, k)),
                boto(T.repte.jatinc, envia)
            );
            actiu = camps[0].y;
        }

        /** 2 · Per on passarà. La gràfica encara no es veu. */
        function predir() {
            tauler.grafiques([], '');
            tauler.triables(true);
            tauler.tria(E.tria);
            sota.replaceChildren(
                el('h2', { tabindex: -1 }, T.prediu.titol),
                el('p', { class: 'recorda' }, ...E.files.flatMap((f, i) => [i ? ' ·  ' : '', frase('*y* = '), window.Comu.mat(f.y.replace(/-/g, '−'))])),
                el('p', {}, T.prediu.enunciat),
                boto(T.prediu.deixa, llancar),
                botoText(T.prediu.canvia, escriure)
            );
            sota.querySelector('h2').focus({ preventScroll: true });
        }

        /** 3 · La bola, i què ha passat. */
        function llancar() {
            tauler.triables(false);
            tauler.grafiques(E.pistes, '');
            const r = Bola.simula({ inici: n.inici, pistes: E.pistes, punts: n.punts });
            sota.replaceChildren(el('p', { class: 'recorda' }, ...E.files.flatMap((f, i) => [i ? ' ·  ' : '', frase('*y* = '), window.Comu.mat(f.y.replace(/-/g, '−'))])));
            tauler.node.scrollIntoView({ block: 'nearest' });
            tauler.llanca(r, () => resultat(r));
        }
        function resultat(r) {
            E.abans = E.pistes;
            const M = el('div', { class: 'avis' }),
                tots = r.tocats.every(Boolean),
                passa = Bola.passa(E.pistes, n.punts),
                // el que havia calculat malament: punts per on passa i no havia dit
                deMes = n.punts.map((_, i) => i).filter(i => passa[i] && !E.tria.has(i));
            let botons;
            if (tots) {
                S.fets[n.id] = E.files.map(f => ({ y: f.y, de: f.de, a: f.a }));
                guarda();
                avis(M, 'be', [T.resultat.fet, ' ', deMes.length ? T.resultat.noencert(deMes) : T.resultat.encert]);
                const seg = Nivells.LLISTA[Nivells.LLISTA.indexOf(n) + 1];
                botons = [boto(seg ? T.resultat.seguent : T.resultat.tots, () => navega(seg ? seg.id : '')), botoText(T.resultat.repeteix, llancar)];
            } else {
                const D = Bola.diagnosi(E.pistes, n.punts, r.tocats).slice(0, 2);
                avis(
                    M,
                    'mal',
                    D.map(d => el('p', {}, frase(d.d === undefined ? T.resultat[d.tipus](d.punt) : T.resultat[d.tipus](d.punt, nombre(d.d)))))
                );
                botons = [boto(T.resultat.reintenta, escriure), botoText(T.resultat.repeteix, llancar)];
            }
            sota.append(M, ...botons);
            anuncia(M.textContent);
            botons[0].focus({ preventScroll: true });
            M.scrollIntoView({ block: 'nearest' });
        }
    }

    // ── Engegada: l'adreça mana ─────────────────────────────────────────────
    let on = null;
    function ruta(id) {
        const n = Nivells.per(id),
            nou = n ? id : '';
        if (nou === on) return;
        on = nou;
        if (n) obre(n);
        else portada();
    }
    function navega(id) {
        try {
            location.hash = id;
        } catch (e) {
            // sense adreça també funciona
        }
        ruta(id);
    }
    const deAdreca = () => {
        try {
            return decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            return '';
        }
    };
    $('torna').textContent = T.torna;
    $('torna').addEventListener('click', () => navega(''));
    window.addEventListener('hashchange', () => ruta(deAdreca()));
    ruta(deAdreca());
})();
