# SPEC — tobogan

Audience: a Claude (or a developer) with no context. The user approved the idea on 2026-12-25; the choices below are the agent's, except where it says
so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

Functions are 38 hours between 3r and 4t. The activities of step-quiz.net ask to read a graph, draw it or find its equation; in none does the student
write his own functions to achieve something. What was promised to the user, and he accepted: the student writes functions, each with its domain, and
drops a ball that has to go through every point; first lines, then parabolas, hyperbolas and exponentials, and piecewise functions in Batxillerat;
**before dropping the ball he must say where it will go; otherwise it becomes trial and error.** The idea comes from Marbleslides, by Desmos; here it is
in Catalan, without accounts and with the same link for the whole class.

## 2. One level

1. **Write.** The points (A, B, C…) and the ball are on the axes, −7 to 7. The student writes y = … on his own keypad; in the levels with
   `domini: null`, also from which x to which x. The graph of the previous try stays, dashed.
2. **Predict.** «Per quins punts passarà la teva funció? Calcula-ho i toca'ls.» The formula is in view; **the graph is not**.
3. **Drop.** The graph appears and the ball goes. The points it touches turn green.
4. **Result.** If something fails, at most two sentences, with numbers: «Al punt B la funció hi passa 1 per sota». If all goes well, it also says if his
   calculation was right.

Every level is open from the start, as the user decided for Patrons.

## 3. Physics (`js/motor/bola.js`)

A point of mass 1, no friction, no bounce, g = 7 units/s², fixed step of 1/480 s, so the same function always gives the same path. A graph is a floor with
one side: it only stops what comes from above. On a graph the ball has a speed s along the curve and the acceleration is −g · sin θ. It leaves the graph
when the domain ends, or when the curve bends down faster than the ball falls (s² · κ > g · cos θ). When it lands, it keeps only the component of
the velocity along the curve. A point counts as touched within 0,4 units. It ends when all the points are touched, when the ball leaves the window,
when it stops, or after 12 s.

`diagnosi` says, for each point not touched: how far above or below the closest function goes at that x; that no function reaches that x; or that the
function goes through it but the ball does not.

## 4. Levels

| Id | Course | A solution | What is new |
|---|---|---|---|
| `baixa` | 3r | y = −x | the first slope |
| `amunt` | 3r | y = −x + 2 | n |
| `suau` | 3r | y = −0,5x + 1 | m between −1 and 0 |
| `enrere` | 3r | y = 2x − 3 | m > 0: the ball goes back |
| `punt` | 3r | y = −2x/3 + 1 | the slope from two points far apart |
| `tall` | 3r | y = 2x + 10 | n is out of the window: it has to be computed |
| `dues` | 3r | y = −0,5x + 2 from −6 to 0, and y = x − 4 | two functions, domain |
| `pla` | 3r | y = −x − 1 from −6 to 0, and y = −1 from 0 to 6 | a constant function |
| `vall` | 4t | y = 0,25x² − 4 | parabola |
| `costat` | 4t | y = 0,5(x − 2)² − 5 | the vertex off the axis |
| `corba` | 4t | y = 6/x from 1 to 7 | hyperbola |
| `meitat` | 4t | y = 0,5^x | exponential |
| `punxa` | Batx. | y = \|x\| − 4 | absolute value (the key `^` becomes `\|`: field `tecla`) |
| `tres` | Batx. | y = −2x − 5, y = −x − 2 and y = −0,5x − 2, meeting at x = −3 and x = 0 | three pieces: two points for each one, and where they meet has to be computed |
| `grao` | Batx. | y = −0,5x + 2 from −6 to −2, and y = −0,5x from −2 to 6 | a jump: the two one-sided limits are different, and the ball flies |

The ball keeps only the component of its speed along the new piece, so where two pieces make a corner upwards it loses a lot: it cannot climb after `tres`. In
`punxa` it is a single function and it loses nothing.

They fit unit 6 of 3r («La funció més recta») and the parabola of 4t (unit 5 of 4t B, unit 6 of 4t A).

**To add a level:** choose a function with easy values, take three or four points that can be read on the grid (whole coordinates, or a half), put the ball above its start; write in
`tests/motor.test.js` three or four functions that a student would write by mistake; run the tests. They check that the solution works, that the
mistakes do not and that each mistake gets an explanation.

**Levels to come, not built:** −x² to make the ball fly; a piece missing in the middle, so that the ball has to jump over it; sine (its points cannot be read
on this grid: it would need ticks in π); a function with a limit at a point where it is not defined.

## 5. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- Every equivalent function works: only the ball decides.
- The graph is never on screen while the student is predicting.
