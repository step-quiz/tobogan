/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: tests/motor.test.js
 * ROL: El lector de funcions, la física de la bola i que cada repte es pugui fer
 *      (i no es faci amb les errades més normals).
 * ÚS: node tests/motor.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const F = require('../js/motor/funcio.js');
const B = require('../js/motor/bola.js');
const N = require('../js/motor/nivells.js');
const pista = (y, de = -6, a = 6) => ({ f: F.compila(y), de, a });
const juga = (n, L) => B.simula({ inici: n.inici, punts: n.punts, pistes: L.map(s => pista(s.y, s.de ?? n.domini[0], s.a ?? n.domini[1])) });
const error = t => {
    try {
        F.compila(t);
        return '';
    } catch (e) {
        return e.message;
    }
};

suite('Lector');
eq('y = −0,5x + 1', F.compila('y = −0,5x + 1')(4), -1);
eq('x² i x^2', [F.compila('0,25x²-4')(-4), F.compila('-x^2')(3)].join(), '0,-9');
eq('6/x i 0,5^x', [F.compila('6/x')(3), F.compila('0,5^x')(-2)].join(), '2,4');
ok('els errors s’entenen', error('') === 'Et falta escriure la funció.' && /tancar/.test(error('2(x+1')) && /No conec «z»/.test(error('2z')));

suite('Física');
{
    const cau = B.simula({ inici: [0, 5], pistes: [], punts: [[0, 0]] });
    ok('cau recta i surt per baix', cau.tocats[0] && cau.final === 'tots' && cau.cami.every(p => p[0] === 0));
    // sense fregament: a la vall torna a pujar a l'altura d'on ha caigut (menys el que perd en aterrar)
    const v = B.simula({ inici: [-4, 4.0001], pistes: [pista('0,25x²')], punts: [[99, 99]] });
    const dreta = Math.max(...v.cami.map(p => p[0]));
    ok('a la vall conserva l’energia', Math.abs(dreta - 4) < 0.05, `arriba a x = ${dreta}`);
    ok('i hi continua fins que s’acaba el temps', v.final === 'temps');
    // caiguda lliure des del final d'una pista plana amb velocitat coneguda: paràbola
    const r = B.simula({ inici: [-5.9, 1.1], pistes: [pista('-x-5', -6, -2)], punts: [[99, 99]] });
    const i = r.cami.findIndex(p => p[0] > -2);
    const [x1, y1] = r.cami[i],
        [x2] = r.cami[i + 1],
        vx = (x2 - x1) * 60;
    ok('surt de la rampa amb la velocitat que toca', Math.abs(vx - Math.sqrt((2 * 7 * 3.9) / 2)) < 0.12, `${vx}`);
    ok('i vola', r.cami[i + 12][1] < y1 - 0.5);
    const passen = B.simula({ inici: [0, -5], pistes: [pista('0')], punts: [[0, 0]] });
    ok('per sota d’una pista no puja', !passen.tocats[0]);
    eq('dues vegades el mateix', JSON.stringify(juga(N.LLISTA[4], N.LLISTA[4].solucio)), JSON.stringify(juga(N.LLISTA[4], N.LLISTA[4].solucio)));
}

suite('Reptes');
{
    const errades = {
        baixa: [[{ y: 'x' }], [{ y: '-2x' }], [{ y: '-x+1' }]],
        amunt: [[{ y: '-x' }], [{ y: '-x-2' }], [{ y: 'x+2' }], [{ y: '-2x+2' }]],
        suau: [[{ y: '-x+1' }], [{ y: '-2x+1' }], [{ y: '0,5x+1' }], [{ y: '-0,5x' }]],
        enrere: [[{ y: '-2x-3' }], [{ y: '2x+3' }], [{ y: 'x-3' }], [{ y: '0,5x-3' }]],
        dues: [[{ y: '-0,5x+2', de: -6, a: 0 }, { y: '-x-4', de: -6, a: 6 }], [{ y: '-0,5x+2', de: -6, a: 0 }, { y: 'x-3', de: -6, a: 6 }], [{ y: '0,5x+2', de: -6, a: 0 }, { y: 'x-4', de: -6, a: 6 }]],
        punt: [[{ y: '-1,5x+1' }], [{ y: '2x/3+1' }], [{ y: '-2x/3' }], [{ y: '-0,5x+1' }], [{ y: '-x' }]],
        tall: [[{ y: '2x' }], [{ y: '2x-10' }], [{ y: '-2x+10' }], [{ y: '2x+9' }], [{ y: 'x+7' }]],
        pla: [[{ y: '-x-1', de: -6, a: 0 }, { y: '-x-1', de: 0, a: 6 }], [{ y: '-x-1', de: -6, a: 0 }, { y: '0', de: 0, a: 6 }], [{ y: '-x+1', de: -6, a: 0 }, { y: '-1', de: 0, a: 6 }], [{ y: '-x-1', de: -6, a: 0 }, { y: '-x', de: 0, a: 6 }]],
        costat: [[{ y: '0,5(x+2)²-5' }], [{ y: '0,5x²-5' }], [{ y: '-0,5(x-2)²-5' }], [{ y: '(x-2)²-5' }], [{ y: '0,5(x-2)²' }]],
        punxa: [[{ y: '|x|' }], [{ y: '-|x|-4' }], [{ y: 'x-4' }], [{ y: '-x-4' }], [{ y: '|x-4|' }], [{ y: '|x|+4' }]],
        tres: [
            [{ y: '-2x-5', de: -6, a: 6 }, { y: '-x-2', de: 5, a: 6 }, { y: '-0,5x-2', de: 5.5, a: 6 }],
            [{ y: '-2x-5', de: -6, a: -3 }, { y: 'x-2', de: -3, a: 0 }, { y: '-0,5x-2', de: 0, a: 6 }],
            [{ y: '-2x-5', de: -6, a: -3 }, { y: '-x-2', de: -3, a: 0 }, { y: '0,5x-2', de: 0, a: 6 }],
            [{ y: '-2x-5', de: -6, a: -4 }, { y: '-x-2', de: -4, a: 6 }, { y: '-0,5x-2', de: -6, a: -5 }],
        ],
        grao: [[{ y: '-0,5x+2', de: -6, a: 6 }, { y: '-0,5x', de: -6, a: -5.9 }], [{ y: '-0,5x+2', de: -6, a: -2 }, { y: '-0,5x+2', de: -2, a: 6 }], [{ y: '-0,5x+2', de: -6, a: -2 }, { y: '-0,5x-2', de: -2, a: 6 }], [{ y: '-0,5x', de: -6, a: 6 }, { y: '-0,5x', de: 0, a: 6 }]],
        vall: [[{ y: 'x²-4' }], [{ y: '-0,25x²+4' }], [{ y: '0,25x²' }], [{ y: '0,25x²+4' }]],
        corba: [[{ y: 'x/6' }], [{ y: '-6/x' }], [{ y: '3/x' }], [{ y: '6-x' }]],
        meitat: [[{ y: '2^x' }], [{ y: '-2x' }], [{ y: '0,5x' }], [{ y: '-x+1' }]],
    };
    eq('ids diferents', new Set(N.LLISTA.map(n => n.id)).size, N.LLISTA.length);
    for (const n of N.LLISTA) {
        const r = juga(n, n.solucio);
        ok(`${n.nom}: es pot fer`, r.tocats.every(Boolean), JSON.stringify(r.tocats));
        ok(`${n.nom}: la bola comença per sobre de la solució`, n.solucio.some(s => F.compila(s.y)(n.inici[0]) < n.inici[1]));
        const mal = errades[n.id].filter(L => juga(n, L).tocats.every(Boolean));
        ok(`${n.nom}: ${errades[n.id].length} errades normals no el fan`, !mal.length, JSON.stringify(mal));
        ok(`${n.nom}: i cada una té explicació`, errades[n.id].every(L => {
            const p = L.map(s => pista(s.y, s.de ?? n.domini[0], s.a ?? n.domini[1]));
            return B.diagnosi(p, n.punts, B.simula({ inici: n.inici, pistes: p, punts: n.punts }).tocats).length > 0;
        }));
        ok(`${n.nom}: dins de la finestra`, [n.inici, ...n.punts].every(([x, y]) => Math.abs(x) <= 7 && Math.abs(y) <= 7));
    }
}

suite('Què ha fallat');
{
    const p = [pista('-x')];
    eq('una unitat per sota', JSON.stringify(B.diagnosi(p, [[0, 1]], [false])), '[{"punt":0,"tipus":"sota","d":1}]');
    eq('mitja per sobre', JSON.stringify(B.diagnosi(p, [[0, -0.5]], [false])), '[{"punt":0,"tipus":"sobre","d":0.5}]');
    eq('fora del domini', B.diagnosi([pista('-x', -6, 0)], [[3, -3]], [false])[0].tipus, 'domini');
    eq('hi passa, però la bola no', B.diagnosi(p, [[0, 0]], [false])[0].tipus, 'bola');
    eq('per quins punts passa', B.passa(p, [[1, -1], [2, 2]]).join(), 'true,false');
}
finish('TOBOGAN');
