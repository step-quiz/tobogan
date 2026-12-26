# STATE — tobogan

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-26)

Prototype complete from start to end, with fifteen levels. **The user has not seen it yet; not published.**

| Part | State |
|---|---|
| Function reader, ball, diagnosis, levels | done, 92 checks |
| Write, predict, drop, result; home, storage, hash routes | done |
| Student texts | draft, not reviewed |

Verified in Chrome at 360 px with the CSP of `_headers` (`tests/navegador/prova.py`): the fifteen levels with a wrong function and then a good one, the
animation, own keypad, keyboard, no console errors, no horizontal scroll. Not verified: a real phone, a screen reader, Safari, any student.

## Decisions of the user (binding, 2026-12-25)

The idea as it is in `docs/SPEC.md` §1, with its condition: **say where the ball will go before dropping it**. Its own repository. Every project gets
started now and other sessions finish them. On 2026-12-26 he asked for three more levels of lines for 3r and for piecewise functions
for Batxillerat; the agent added `costat` for 4t.

## Decisions of the agent (he can change any of them)

- The prediction is «which points does the function go through», not a free drawing of the path. It is a calculation: the value of y at each x.
- A wrong prediction does not stop the student: he passes if the ball touches everything, and is told to calculate again.
- Points have letters; their coordinates are read on the axes, never written.
- No friction: at `vall` the ball comes back to the same height.
- The domain is written as «de x = … fins a x = …», not as an interval.

## What to do next, in order

1. **Show it to the user** (artifact made with `tools/un_fitxer.py`) and ask him, in one dialog: is the prediction what he had in mind?; are the levels of 3r
   in the right order?; does he want interval notation for the domain in 4t and Batxillerat? Done when he has tried the three groups.
2. **Review of the texts**, sentence by sentence (`js/ui/textos.js` and the error messages of `js/motor/funcio.js`; skill `artifact-revisio`, type
   `frases`).
3. **Publish.** Repository `step-quiz/tobogan`, Cloudflare Pages without build command, `tobogan.step-quiz.net`. With his permission: a card in
   `ins/index.html` and a row in the profile README of the organisation.
4. **More levels**, only if he asks for them: SPEC §4 says how, and which ones were left out.

Known limits: `0,5^x` is shown with the sign ^, not with an exponent; a ball that lands exactly on the end of a domain may fall through.

## History

- **2026-12-26** — Prototype.
- **2026-12-26** — Seven more levels: `punt`, `tall`, `pla`, `costat`, `punxa`, `tres`, `grao`.
