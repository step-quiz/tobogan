/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/motor/nivells.js
 * ROL: Els reptes: d'on surt la bola, per quins punts ha de passar i quantes
 *      funcions es poden escriure.
 * ARQUITECTURA: Dades pures. La finestra va de −7 a 7 en els dos eixos.
 *   { id, nom, curs, inici, punts, funcions, domini, tecla, solucio }
 *     curs      3 i 4, els d'ESO; 5, Batxillerat
 *     funcions  quantes se n'han d'escriure
 *     domini    [de, a] si ja ve donat; null si l'escriu l'alumne, a cada funció
 *     tecla     una tecla que cal al repte i que surt en lloc de «^»
 *     solucio   [{ y, de, a }] només per a les proves: mai no es veu, i no és l'única
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Nivells = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const T = [-6, 6];
    const LLISTA = [
        // ── 3r · la recta ─────────────────────────────────────────────────────
        { id: 'baixa', nom: 'La primera rampa', curs: 3, inici: [-5, 6.4], punts: [[-3, 3], [0, 0], [4, -4]], funcions: 1, domini: T, solucio: [{ y: '-x' }] },
        { id: 'amunt', nom: 'Més amunt', curs: 3, inici: [-4, 6.8], punts: [[-2, 4], [0, 2], [5, -3]], funcions: 1, domini: T, solucio: [{ y: '-x+2' }] },
        { id: 'suau', nom: 'Més suau', curs: 3, inici: [-6, 6], punts: [[-4, 3], [0, 1], [4, -1]], funcions: 1, domini: T, solucio: [{ y: '-0,5x+1' }] },
        { id: 'enrere', nom: 'Cap a l’altra banda', curs: 3, inici: [4.5, 6.8], punts: [[3, 3], [0, -3], [-1, -5]], funcions: 1, domini: T, solucio: [{ y: '2x-3' }] },
        { id: 'punt', nom: 'De punt a punt', curs: 3, inici: [-5, 6.6], punts: [[-3, 3], [3, -1], [6, -3]], funcions: 1, domini: T, solucio: [{ y: '-2x/3+1' }] },
        { id: 'tall', nom: 'El tall no es veu', curs: 3, inici: [-1.7, 6.9], punts: [[-2, 6], [-4, 2], [-6, -2]], funcions: 1, domini: T, solucio: [{ y: '2x+10' }] },
        { id: 'dues', nom: 'Dues rampes', curs: 3, inici: [-5.5, 6.5], punts: [[-4, 4], [-2, 3], [1, -3], [-2, -6]], funcions: 2, domini: null, solucio: [{ y: '-0,5x+2', de: -6, a: 0 }, { y: 'x-4', de: -6, a: 6 }] },
        { id: 'pla', nom: 'I després, pla', curs: 3, inici: [-5, 6.4], punts: [[-4, 3], [-2, 1], [2, -1], [5, -1]], funcions: 2, domini: null, solucio: [{ y: '-x-1', de: -6, a: 0 }, { y: '-1', de: 0, a: 6 }] },
        // ── 4t · corbes ───────────────────────────────────────────────────────
        { id: 'vall', nom: 'La vall', curs: 4, inici: [-6, 6], punts: [[-4, 0], [0, -4], [4, 0]], funcions: 1, domini: T, solucio: [{ y: '0,25x²-4' }] },
        { id: 'costat', nom: 'La vall, de costat', curs: 4, inici: [-2.6, 6.8], punts: [[-2, 3], [0, -3], [2, -5], [4, -3]], funcions: 1, domini: T, solucio: [{ y: '0,5(x-2)²-5' }] },
        { id: 'corba', nom: 'Cada cop més plana', curs: 4, inici: [1.2, 6.6], punts: [[2, 3], [3, 2], [6, 1]], funcions: 1, domini: [1, 7], solucio: [{ y: '6/x' }] },
        { id: 'meitat', nom: 'Sempre la meitat', curs: 4, inici: [-2.6, 6.8], punts: [[-2, 4], [-1, 2], [0, 1], [1, 0.5]], funcions: 1, domini: T, solucio: [{ y: '0,5^x' }] },
        // ── Batxillerat · a trossos ───────────────────────────────────────────
        { id: 'punxa', nom: 'En punxa', curs: 5, inici: [-5, 6], punts: [[-4, 0], [0, -4], [4, 0]], funcions: 1, domini: T, tecla: '|', solucio: [{ y: '|x|-4' }] },
        { id: 'tres', nom: 'Tres trossos', curs: 5, inici: [-5.5, 6.8], punts: [[-5, 5], [-4, 3], [-2, 0], [-1, -1], [2, -3], [6, -5]], funcions: 3, domini: null, solucio: [{ y: '-2x-5', de: -6, a: -3 }, { y: '-x-2', de: -3, a: 0 }, { y: '-0,5x-2', de: 0, a: 6 }] },
        { id: 'grao', nom: 'El graó', curs: 5, inici: [-5, 5.3], punts: [[-4, 4], [2, -1], [6, -3]], funcions: 2, domini: null, solucio: [{ y: '-0,5x+2', de: -6, a: -2 }, { y: '-0,5x', de: -2, a: 6 }] },
    ];
    return { LLISTA, per: id => LLISTA.find(n => n.id === id) || null };
});
