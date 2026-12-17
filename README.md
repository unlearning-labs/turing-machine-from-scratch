# A Turing machine from scratch (JavaScript)

The code behind the video. Plain Node.js (20+), no dependencies.

## Start here

1. **Install Node.js** 20 or newer from https://nodejs.org (the LTS button). Open a terminal
   (Terminal on macOS and Linux, PowerShell on Windows) and check it:
   ```
   node --version
   ```
   You should see `v20` or higher.
2. **Get the code.** Either `git clone https://github.com/unlearning-labs/turing-machine-from-scratch.git`,
   or click **Code → Download ZIP** on GitHub and unzip it. Then go into the folder:
   ```
   cd turing-machine-from-scratch
   ```
   Every command below is typed in this folder. There is nothing to install: no `npm install`.
3. **Check that everything works:**
   ```
   npm test
   ```
   Expected (it takes a few seconds):
   ```
   all checks pass (universal machine matched the direct run on 300 random machines)
   ```
4. **Your first machine.** Three marks become four:
   ```
   npm run watch -- machines/tally.tm 111
   ```
   The last two lines should be:
   ```
     4   _ _ 1 1 1 1 _ _   done
                     ^
   ```
   Each line is one step: the tape, a `^` under the head, and the state on the right.

## Follow the build

The video builds the machine in three small stages. Run each one and compare with the video:

| Command | What it adds |
|---|---|
| `node stages/1-tape.mjs` | a tape (a `Map`: `set` writes a square, `get` reads it), a head, a state |
| `node stages/2-one-rule.mjs` | a rule card, and one step done by hand |
| `node stages/3-loop.mjs` | the step in a function, repeated until no rule matches |

`turing/machine.mjs` is stage 3 wrapped in functions, so every program can use it.

## Exercises

| Exercise | Try it | Answer |
|---|---|---|
| Add **two** marks: `111` becomes `11111` | copy `machines/tally.tm` and change it | `turing/machines/answers/tally2.tm` |
| Predict: what does `increment.tm` make of `111`? | `npm run watch -- machines/increment.tm 111` | `1000` (seven plus one is eight) |
| Even or odd number of marks? End in state `even` or `odd` | write `machines/parity.tm` | `turing/machines/answers/parity.tm` |

Run an answer with `npm run watch -- machines/answers/parity.tm 1111`. Machine paths are relative to
the `turing/` folder.

## All the files

| File | What it is |
|---|---|
| `stages/*.mjs` | The guided build, three stages |
| `turing/machine.mjs` | The whole machine: a tape (a Map, endless both ways), a head, a state, a rule table, and `step()` |
| `turing/parse.mjs` | Machines as text: `state read -> write move next`, plus the busy beaver notation (`1RB1LC_...`) |
| `turing/machines/*.tm` | Programs: `tally.tm` (add a mark), binary +1, unary add, palindrome check, and **`utm.tm`, a universal Turing machine** |
| `turing/encode.mjs` | Writes any 0/1 machine onto the universal machine's tape, and reads the answer back |
| `turing/watch.mjs` | Prints a run step by step, the head marked under the tape |
| `turing/paradox.mjs` | The halting problem as code: whatever `halts()` answers about `trouble()`, it's wrong |
| `turing/test.mjs` | Checks every program, the 5-state busy beaver, and the universal machine against direct runs of 300 random machines |
| `run-all.mjs` | Runs everything in the video and records it in `out/` (`.txt` = terminal output, `.json` = step traces) |

```bash
npm test                                          # all checks
npm run watch -- machines/tally.tm 111            # watch 111 become 1111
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
