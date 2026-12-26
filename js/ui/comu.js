/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: js/ui/comu.js
 * ROL: Eines petites de la interfície: crear elements (HTML i SVG), escriure
 *      frases amb **negreta** i *variable*, desar i llegir del navegador sense
 *      que cap error aturi el web, i anunciar canvis als lectors de pantalla.
 * ARQUITECTURA: Script clàssic, global «Comu». Cap atribut style (la CSP no el
 *      deixaria): només classes i atributs de presentació dels SVG.
 * DEPENDÈNCIES: index.html ha de tenir #ns (un <svg> buit) i #anunci.
 * ============================================================================
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);

    /** el('button', { class: 'boto', onclick: f }, 'Text', node…) */
    function el(nom, attrs, ...fills) {
        return omple(document.createElement(nom), attrs, fills);
    }
    /** El mateix per als SVG. L'espai de noms surt de #ns: cap adreça escrita al codi. */
    function svg(nom, attrs, ...fills) {
        return omple(document.createElementNS($('ns').namespaceURI, nom), attrs, fills);
    }
    function omple(e, attrs, fills) {
        Object.entries(attrs || {}).forEach(([k, v]) => {
            if (v === null || v === undefined || v === false) return;
            if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
            else e.setAttribute(k, v === true ? '' : v);
        });
        fills.flat(Infinity).forEach(f => {
            if (f !== null && f !== undefined && f !== false) e.append(f);
        });
        return e;
    }

    /** «**negreta** i *n*» → nodes. La resta és text pla: mai innerHTML. */
    function frase(text) {
        return String(text)
            .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
            .filter(Boolean)
            .map(t => {
                if (t.startsWith('**')) return el('b', {}, frase(t.slice(2, -2)));
                if (t.startsWith('*')) return el('i', { class: 'v' }, t.slice(1, -1));
                return document.createTextNode(t);
            });
    }

    /** Una expressió: les lletres soles, en cursiva, i sense partir-se al final de la línia. */
    function mat(expr) {
        return el(
            'span',
            { class: 'mat' },
            String(expr)
                .split(/([a-z])/)
                .filter(Boolean)
                .map(t => (/^[a-z]$/.test(t) ? el('i', { class: 'v' }, t) : t))
        );
    }

    /** Un avís: tipus «be», «mal» o «info». Es llegeix sol en canviar. */
    function avis(caixa, tipus, contingut) {
        caixa.className = 'avis ' + (tipus || '');
        caixa.replaceChildren(...(contingut ? [].concat(contingut).flat(Infinity) : []));
    }
    function anuncia(text) {
        const a = $('anunci');
        if (a) a.textContent = text;
    }

    /** Navegador: res d'això no pot fallar mai (mode privat, quota, dades velles…). */
    function llegeix(clau) {
        try {
            const v = JSON.parse(localStorage.getItem(clau));
            return v && typeof v === 'object' ? v : null;
        } catch (e) {
            return null;
        }
    }
    function desa(clau, dada) {
        try {
            localStorage.setItem(clau, JSON.stringify(dada));
            return true;
        } catch (e) {
            return false;
        }
    }

    /** Teclat propi: tecles = [{ t: '7' }, { t: 'n', v: true }, { t: '⌫', acc: 'esborra', nom: 'Esborra' }] */
    function teclat(tecles, quan) {
        return el(
            'div',
            { class: 'tecles', role: 'group', 'aria-label': 'Teclat' },
            tecles.map(k =>
                el(
                    'button',
                    {
                        'type': 'button',
                        'class': k.v ? 'v' : null,
                        'aria-label': k.nom,
                        // que el camp no perdi el focus
                        'onpointerdown': e => e.preventDefault(),
                        'onclick': () => quan(k),
                    },
                    k.v ? el('i', { class: 'v' }, k.t) : k.t
                )
            )
        );
    }
    /** Escriu (o esborra) al lloc del cursor d'un <input>. */
    function escriu(camp, k) {
        const a = camp.selectionStart ?? camp.value.length;
        const b = camp.selectionEnd ?? a;
        const v = camp.value;
        let c;
        if (k.acc === 'esborra') {
            const i = a === b ? Math.max(0, a - 1) : a;
            camp.value = v.slice(0, i) + v.slice(b);
            c = i;
        } else {
            camp.value = v.slice(0, a) + (k.text || k.t) + v.slice(b);
            c = a + (k.text || k.t).length;
        }
        camp.focus();
        camp.setSelectionRange(c, c);
        camp.dispatchEvent(new Event('input', { bubbles: true }));
    }

    /** Enter en un camp. Sense preventDefault, el mateix Enter premeria el botó que agafa el focus després. */
    function enter(camp, quan) {
        camp.addEventListener('keydown', e => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            quan();
        });
        return camp;
    }

    /** Fletxes del teclat entre elements d'un taulell: el veí més proper en aquella direcció. */
    function vei(elements, actual, tecla) {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[tecla];
        if (!d) return null;
        const centre = e => {
            const r = e.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
        };
        const [x, y] = centre(actual);
        let millor = null,
            cost = Infinity;
        elements.forEach(e => {
            if (e === actual) return;
            const [a, b] = centre(e);
            const endavant = (a - x) * d[0] + (b - y) * d[1];
            const costat = Math.abs((a - x) * d[1]) + Math.abs((b - y) * d[0]);
            if (endavant < 1) return;
            const c = endavant + 2.5 * costat;
            if (c < cost) {
                cost = c;
                millor = e;
            }
        });
        return millor;
    }

    window.Comu = { $, el, svg, frase, mat, avis, anuncia, llegeix, desa, teclat, escriu, enter, vei };
})();
