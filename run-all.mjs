// Runs every machine in the video and records what the video shows:
//   out/*.txt   terminal output, quoted on screen
//   out/*.json  step-by-step traces the tape animations are drawn from
//   node run-all.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { makeMachine, step, run, tapeText } from './turing/machine.mjs'
import { parseRules, parseStandard } from './turing/parse.mjs'
import { encode, decode } from './turing/encode.mjs'
import { watch } from './turing/watch.mjs'

const here = (p) => new URL(p, import.meta.url)
mkdirSync(here('out'), { recursive: true })
const text = (p) => readFileSync(here(p), 'utf8')
const load = (name, blank = '_') => parseRules(text(`turing/machines/${name}`), { blank })
const save = (name, data) => {
  writeFileSync(here(`out/${name}`), typeof data === 'string' ? data + '\n' : JSON.stringify(data))
  console.log(`== out/${name}`)
  if (typeof data === 'string') console.log(data)
}

// every step: the state, the head, and the tape from its first touched cell (`from`)
function trace(rules, input, options = {}) {
  const m = makeMachine(rules, input, options)
  const limit = options.limit ?? Infinity
  const frames = []
  do {
    const cells = [...m.tape.keys(), m.head]
    const from = Math.min(...cells), to = Math.max(...cells)
    let tape = ''
    for (let i = from; i <= to; i++) tape += m.tape.get(i) ?? m.blank
    frames.push({ step: m.steps, state: m.state, head: m.head, from, tape })
  } while (m.steps < limit && step(m))
  return { input, blank: m.blank, frames, steps: m.steps, state: m.state, tape: tapeText(m) }
}

// getting started, as a viewer types it (npm prints its own header lines)
const npm = (...args) => execFileSync('npm', args, { cwd: here('.').pathname, encoding: 'utf8' }).trim()
save('node-version.txt', process.version)
save('npm-test.txt', npm('test'))
save('npm-watch-tally.txt', npm('run', 'watch', '--', 'machines/tally.tm', '111'))

// the guided build: each stage's output, and the first machines as text
for (const stage of ['1-tape', '2-one-rule', '3-loop']) {
  save(`stage-${stage}.txt`, execFileSync(process.execPath, [here(`stages/${stage}.mjs`).pathname], { encoding: 'utf8' }).trimEnd())
}
const watchFile = (file, input) => execFileSync(process.execPath, [here('turing/watch.mjs').pathname, file, input], { encoding: 'utf8' }).trimEnd()
save('tally.txt', watchFile('machines/tally.tm', '111'))
save('tally.json', trace(load('tally.tm'), '111', { start: 'findEnd' }))
save('tally2.txt', watchFile('machines/answers/tally2.tm', '111'))
save('parity-111.txt', watchFile('machines/answers/parity.tm', '111'))
save('parity-1111.txt', watchFile('machines/answers/parity.tm', '1111'))
save('parity-1111.json', trace(load('answers/parity.tm'), '1111'))
save('increment-111.txt', watchFile('machines/increment.tm', '111'))
save('increment.txt', watch(load('increment.tm'), '1011').join('\n'))
save('increment.json', trace(load('increment.tm'), '1011'))
save('increment-111.json', trace(load('increment.tm'), '111'))
save('add.json', trace(load('add.tm'), '111+11'))
save('palindrome-abba.json', trace(load('palindrome.tm'), 'abba'))
save('palindrome-abab.json', trace(load('palindrome.tm'), 'abab'))

// the universal machine runs the 0/1 adder, and we compare with the direct run
const add01 = load('add01.tm', '0')
const direct = run(add01, '1110110', { blank: '0' })
const enc = encode(add01, '1110110')
const utm = load('utm.tm')
const u = run(utm, enc.tape)
const back = decode(tapeText(u), enc)
save('utm-add.txt', [
  `machine on the tape: ${enc.tape.slice(0, enc.tape.indexOf('|'))}`,
  `direct run:          ${tapeText(direct)}   in ${direct.steps} steps, state ${direct.state}`,
  `universal machine:   ${back.tape}   in ${u.steps} steps, state ${back.state}`,
  `universal rules:     ${Object.values(utm).reduce((n, row) => n + Object.keys(row).length, 0)} (from ${
    text('turing/machines/utm.tm').split('\n').filter((l) => l.includes('->')).length} lines)`,
].join('\n'))
save('utm-add.json', { encoded: enc.tape, states: enc.states, width: enc.width, ...trace(utm, enc.tape) })

// busy beavers: the 2-state champion (and through the universal machine), then the 5-state one
const bb2 = parseStandard('1RB1LB_1LA1RZ')
save('bb2.json', trace(bb2, '', { start: 'A', blank: '0' }))
const bb2enc = encode(bb2, '', { start: 'A', padLeft: 4 })
const bb2u = run(utm, bb2enc.tape)
const bb2back = decode(tapeText(bb2u), bb2enc)
const bb5rules = parseStandard(text('turing/machines/bb5.txt').trim())
const started = performance.now()
const bb5 = run(bb5rules, '', { start: 'A', blank: '0' })
const seconds = (performance.now() - started) / 1000
const ones = [...bb5.tape.values()].filter((s) => s === '1').length
save('bb.txt', [
  `BB(2) champion 1RB1LB_1LA1RZ: ${run(bb2, '', { start: 'A', blank: '0' }).steps} steps, tape ${bb2back.tape} (universal machine: ${bb2u.steps} steps)`,
  `BB(5) champion ${text('turing/machines/bb5.txt').trim()}:`,
  `  halted after ${bb5.steps.toLocaleString('en-US')} steps, ${ones} ones on the tape (${seconds.toFixed(1)} s on this laptop)`,
].join('\n'))
// the first 400 steps of BB(5), for the animation
save('bb5-start.json', trace(bb5rules, '', { start: 'A', blank: '0', limit: 400 }))

save('paradox.txt', execFileSync(process.execPath, [here('turing/paradox.mjs').pathname], { encoding: 'utf8' }).trimEnd())
save('test.txt', execFileSync(process.execPath, [here('turing/test.mjs').pathname], { encoding: 'utf8' }).trimEnd())
