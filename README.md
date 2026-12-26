# tobogan

Static site (`tobogan.step-quiz.net`): the student writes functions so that a ball slides along them and goes through every point. Before the
ball drops, he has to say which points his function goes through. For 3r (lines), 4t (parabolas, hyperbolas, exponentials) and Batxillerat.
Catalan UI.

**Status: prototype. Fifteen levels: eight with lines, four with curves and three with piecewise functions.** The user has approved the idea, not yet this
design. What is left:
`docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what the site does and why, the physics, how to add a level, levels to come |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/funcio.js` | reads y = f(x) without `eval` and samples its graph (copied from `figures`, plus x²) |
| `js/motor/bola.js` | the ball: free fall, sliding, taking off; and what went wrong, in numbers |
| `js/motor/nivells.js` | the levels (data) |
| `js/ui/textos.js` | every string a student sees |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/tauler.js` | axes, points, graphs, trail and ball |
| `js/ui/app.js` | controller: home, write, predict, drop, result; hash routes |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours, common layout, what is only of this site |
| `tools/versio.py`, `tools/un_fitxer.py` | `?v=` of CSS and JS; everything in one HTML, to show it as an artifact |

`/#suau` (any level id) opens that level.

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                  # parser, physics, every level can be done and the usual mistakes fail
python3 tests/navegador/prova.py       # every level in Chrome (needs Playwright)
```

Storage: `tobogan:v1:estat` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
