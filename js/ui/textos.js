/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js), en segona persona, i sense dir mai la funció bona.
 *      ESBORRANY: l'usuari els ha de revisar frase per frase (docs/STATE.md).
 * ARQUITECTURA: Dades pures. **negreta** i *variable* els escriu Comu.frase.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const S = ['A', 'B', 'C', 'D', 'E', 'F'];
    /** «A, B i C», a partir dels números dels punts. */
    const llista = v => {
        const L = [...v].map(i => S[i] || i);
        return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' i ' + L[L.length - 1];
    };
    return {
        titol: 'Tobogan',
        torna: '‹ Reptes',
        lletra: i => S[i],
        inici: {
            titol: 'Fes un tobogan',
            lema: 'Escriu una funció perquè la bola passi per tots els punts.',
            cursos: { 3: 'Rectes', 4: 'Corbes', 5: 'Funcions a trossos' },
            fet: 'fet',
        },
        repte: {
            una: 'Escriu una funció perquè la bola hi rodoli i passi per tots els punts.',
            varies: k => `Ara calen ${k === 2 ? 'dues' : 'tres'} funcions. Digues també on comença i on s’acaba cada una.`,
            funcio: k => (k === null ? 'La teva funció' : `Funció ${k + 1}`),
            de: 'de x =',
            a: 'fins a x =',
            domini: (de, a) => `Va de *x* = ${de} a *x* = ${a}.`,
            jatinc: 'Ja la tinc',
            valorAbsolut: 'barra de valor absolut',
        },
        prediu: {
            titol: 'Abans de deixar anar la bola',
            enunciat: 'Per quins punts passarà la teva funció? Calcula-ho i toca’ls.',
            deixa: 'Deixa anar la bola',
            canvia: 'Vull canviar la funció',
            punt: (i, x, y) => `Punt ${S[i]}: x ${x}, y ${y}`,
        },
        resultat: {
            sota: (i, d) => `Al punt **${S[i]}** la funció hi passa ${d} per sota.`,
            sobre: (i, d) => `Al punt **${S[i]}** la funció hi passa ${d} per sobre.`,
            domini: i => `Al punt **${S[i]}** no hi arriba cap funció.`,
            bola: i => `La funció passa pel punt **${S[i]}**, però la bola no hi arriba. Mira cap a on baixa.`,
            fet: 'Fet! La bola ha passat per tots els punts.',
            encert: 'I ho havies calculat bé.',
            noencert: v => `Havies dit que no passaria ${v.length === 1 ? 'pel punt' : 'pels punts'} ${llista(v)}: torna a calcular-ho.`,
            reintenta: 'Canvia la funció',
            repeteix: 'Torna-la a tirar',
            seguent: 'Repte següent',
            tots: 'Torna als reptes',
        },
        errors: { domini: 'Escriu on comença i on s’acaba, amb nombres de −7 a 7.', girat: 'El principi ha de ser més petit que el final.' },
        tauler: 'Tauler amb eixos de −7 a 7',
    };
});
