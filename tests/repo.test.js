/**
 * ============================================================================
 * PROJECTE: tobogan (Step Quiz, vanilla JS)
 * FITXER: tests/repo.test.js
 * ROL: Comprovacions de tot el repositori (sense navegador):
 *   1. Cada fitxer local que citen els HTML existeix, i cada JS de js/ es carrega.
 *   2. Cap petició a internet: cap adreça externa a src, cap fetch,
 *      XMLHttpRequest, Worker, import ni eval (també fa que funcioni amb doble clic).
 *   3. Cap Math.random a js/, cap atribut style i cap variable amb un nom prohibit.
 *   4. Cada JS i CSS té la capçalera estàndard amb el seu camí.
 *   5. Textos curts: cap text de js/ui/textos.js passa de 40 paraules.
 *   6. Llicència, atribució del README, _headers, CLAUDE.md i documents.
 * ÚS: node tests/repo.test.js
 * ============================================================================
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { suite, ok, finish } = require('./harness');

const ARREL = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ARREL, f), 'utf8');
const exists = f => fs.existsSync(path.join(ARREL, f));
function llista(dir, ext) {
    const out = [];
    for (const e of fs.readdirSync(path.join(ARREL, dir), { withFileTypes: true })) {
        const rel = path.posix.join(dir, e.name);
        if (e.isDirectory()) out.push(...llista(rel, ext));
        else if (e.name.endsWith(ext)) out.push(rel);
    }
    return out;
}
const htmls = fs.readdirSync(ARREL).filter(f => f.endsWith('.html'));
const jss = llista('js', '.js');
const css = llista('css', '.css');
const sense = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1'); // sense comentaris

suite('1. Fitxers citats');
{
    const falten = [],
        carregats = new Set();
    for (const h of htmls)
        for (const m of read(h).matchAll(/\b(?:src|href)="([^"#]+)"/g)) {
            const rel = m[1].split('?')[0];
            if (/^(https?:|mailto:|\/\/)/.test(rel)) continue;
            carregats.add(rel);
            if (!exists(rel)) falten.push(`${h} → ${rel}`);
        }
    ok(`tots els fitxers que citen els ${htmls.length} HTML existeixen`, !falten.length, falten.join(', '));
    const orfes = [...jss, ...css].filter(f => !carregats.has(f));
    ok('cap CSS ni JS sense carregar', !orfes.length, orfes.join(', '));
}

suite('2. Cap petició a internet (i funciona amb doble clic)');
{
    const externes = [];
    for (const h of htmls)
        for (const m of read(h).matchAll(/<(?:script|link|img|iframe|source)\b[^>]*\b(?:src|href)="((?:https?:)?\/\/[^"]+)"/g))
            externes.push(`${h} → ${m[1]}`);
    ok('cap script, estil ni imatge de fora', !externes.length, externes.join(', '));
    ok('cap <script type="module">', !htmls.some(h => /type="module"/.test(read(h))));
    const prohibits = [];
    for (const f of jss) {
        const s = sense(read(f));
        for (const [nom, re] of [
            ['fetch(', /\bfetch\s*\(/],
            ['XMLHttpRequest', /XMLHttpRequest/],
            ['Worker', /new\s+Worker\b/],
            ['import', /^\s*import\s/m],
            ['adreça http', /['"`]https?:\/\//],
            ['eval', /\beval\s*\(|new\s+Function\s*\(/],
        ])
            if (re.test(s)) prohibits.push(`${f}: ${nom}`);
    }
    ok('cap fetch, XMLHttpRequest, Worker, import, adreça http ni eval a js/', !prohibits.length, prohibits.join(', '));
    const inline = htmls.filter(
        h => /<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(read(h)) || /<style/.test(read(h)) || /\sstyle="/.test(read(h))
    );
    ok('cap script ni estil dins dels HTML (la CSP de _headers no els deixaria)', !inline.length, inline.join(', '));
}

suite('3. Codi');
{
    const amb = jss.filter(f => /Math\.random/.test(sense(read(f))));
    ok('cap Math.random a js/ (atzar amb llavor)', !amb.length, amb.join(', '));
    const est = jss.filter(f => /['"]style['"]|\.style\b|\bstyle="/.test(sense(read(f))));
    ok('cap atribut style als JS (la CSP no el deixaria)', !est.length, est.join(', '));
    const html = jss.filter(f => /innerHTML|insertAdjacentHTML/.test(sense(read(f))));
    ok('cap innerHTML', !html.length, html.join(', '));
    const nom = jss.filter(f => new RegExp('\\b(var|let|const|function)\\s+' + 'clau' + 'de\\b').test(sense(read(f))));
    ok('cap variable ni funció amb el nom que ja fa servir el visor de claude.ai', !nom.length, nom.join(', '));
}

suite('4. Capçaleres dels fitxers');
{
    const mal = [...jss, ...css].filter(f => !read(f).includes(`FITXER: ${f}`));
    ok(`els ${jss.length} JS i els ${css.length} CSS tenen la capçalera amb el seu camí`, !mal.length, mal.join(', '));
}

suite('5. Textos curts (≤ 40 paraules)');
{
    const T = require('../js/ui/textos.js');
    const llargs = [];
    const recorre = (o, camí) => {
        for (const [k, v] of Object.entries(o)) {
            const c = camí ? `${camí}.${k}` : k;
            const txt = typeof v === 'function' ? v('X', 'X', 'X', 'X', 'X', 'X') : v;
            if (typeof txt === 'string') {
                const n = txt.split(/\s+/).filter(Boolean).length;
                if (n > 40) llargs.push(`${c} (${n})`);
            } else if (txt && typeof txt === 'object') recorre(txt, c);
        }
    };
    recorre(T, '');
    ok('cap text de js/ui/textos.js passa de 40 paraules', !llargs.length, llargs.join(', '));
}

suite('6. Llicència, atribució i documents');
{
    ok('LICENSE i LLICENCIA.md', exists('LICENSE') && exists('LLICENCIA.md'));
    const bloc =
        "<!-- atribucio-centre:inici -->\n\n---\n\nMaterial desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.\nContingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).\n\n<!-- atribucio-centre:final -->";
    ok('el README acaba amb el bloc d’atribució', read('README.md').trimEnd().endsWith(bloc));
    ok("_headers: la CSP diu connect-src 'none'", /connect-src 'none'/.test(read('_headers')));
    ok(
        'CLAUDE.md porta el bloc de regles comunes',
        /<!-- regles-comunes:inici -->[\s\S]+<!-- regles-comunes:fi -->/.test(read('CLAUDE.md'))
    );
    const citats = [];
    for (const f of ['README.md', 'CLAUDE.md', 'docs/SPEC.md', 'docs/STATE.md'])
        for (const m of read(f)
            .replace(/<!-- regles-comunes:inici -->[\s\S]*?<!-- regles-comunes:fi -->/, '')
            .matchAll(/`((?:js|css|tests|tools|docs)\/[\w./-]+\.\w+)`/g))
            if (!exists(m[1])) citats.push(`${f} → ${m[1]}`);
    ok('els documents només citen fitxers que existeixen', !citats.length, citats.join(', '));
}

finish('REPOSITORI');
