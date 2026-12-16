# A Turing machine from scratch (JavaScript)

The code behind the video. Plain Node.js (20+), no dependencies.

| File | What it is |
|---|---|
| `turing/machine.mjs` | The whole machine: a tape (a Map, endless both ways), a head, a state, a rule table, and `step()` |
| `turing/parse.mjs` | Machines as text: `state read -> write move next`, plus the busy beaver notation (`1RB1LC_...`) |
| `turing/machines/*.tm` | Programs: binary +1, unary add, palindrome check, and **`utm.tm`, a universal Turing machine** |
| `turing/encode.mjs` | Writes any 0/1 machine onto the universal machine's tape, and reads the answer back |
| `turing/watch.mjs` | Prints a run step by step, the head marked under the tape |
| `turing/paradox.mjs` | The halting problem as code: whatever `halts()` answers about `trouble()`, it's wrong |
| `turing/test.mjs` | Checks every program, the 5-state busy beaver, and the universal machine against direct runs of 300 random machines |
| `run-all.mjs` | Runs everything in the video and records it in `out/` (`.txt` = terminal output, `.json` = step traces) |

```bash
npm test                                          # all checks
npm run watch -- machines/increment.tm 1011       # watch 1011 + 1
npm run demo                                      # re-record out/
```

## The universal machine's tape

```
$ ;rule;rule;... | state . % cells
```

A rule is `state-bits read write move next-state-bits`, with `<` / `>` for the move. The cells
use `a`/`b` for 0/1 and a capital letter for the simulated head. `utm.tm` is 97 rule lines, run by the same
`machine.mjs` as every other program.
