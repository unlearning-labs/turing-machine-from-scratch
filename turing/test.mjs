// node turing/test.mjs — checks every machine, and checks the universal
// machine against the direct run on hundreds of random machines.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { run, tapeText } from './machine.mjs'
import { parseRules, parseStandard } from './parse.mjs'
import { encode, decode } from './encode.mjs'

const load = (name, blank = '_') =>
  parseRules(readFileSync(new URL(`machines/${name}`, import.meta.url), 'utf8'), { blank })

// the first machines: tally adds one mark, and the exercise answers
const first = (name, input) => { const r = load(name); return run(r, input, { start: Object.keys(r)[0] }) }
for (let n = 0; n <= 20; n++) {
  assert.equal(tapeText(first('tally.tm', '1'.repeat(n))), '1'.repeat(n + 1), `tally ${n}`)
  assert.equal(tapeText(first('answers/tally2.tm', '1'.repeat(n))), '1'.repeat(n + 2), `tally2 ${n}`)
  assert.equal(first('answers/parity.tm', '1'.repeat(n)).state, n % 2 ? 'odd' : 'even', `parity ${n}`)
}
// increment: n -> n + 1, for every n up to 64
for (let n = 0; n <= 64; n++) {
  const m = run(load('increment.tm'), n.toString(2))
  assert.equal(tapeText(m), (n + 1).toString(2), `increment ${n}`)
}
// unary add: a + b, for small a and b
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
  const m = run(load('add.tm'), '1'.repeat(a) + '+' + '1'.repeat(b))
  assert.equal(tapeText(m), '1'.repeat(a + b), `add ${a}+${b}`)
}
// palindromes: every string of a's and b's up to length 7
for (let len = 0; len <= 7; len++) for (let i = 0; i < 2 ** len; i++) {
  const s = i.toString(2).padStart(len, '0').replace(/0/g, 'a').replace(/1/g, 'b').slice(0, len)
  const m = run(load('palindrome.tm'), s)
  assert.equal(m.state, s === [...s].reverse().join('') ? 'yes' : 'no', `palindrome ${s}`)
}

// the universal machine, against the direct run, on random 0/1 machines
const utm = load('utm.tm')
let seed = 7
const rand = (n) => { seed = (seed * 1103515245 + 12345) % 2 ** 31; return seed % n }
let compared = 0
for (let trial = 0; compared < 300; trial++) {
  const count = 1 + rand(4)
  const names = ['A', 'B', 'C', 'D'].slice(0, count)
  const rules = {}
  for (const s of names) {
    rules[s] = {}
    for (const r of ['0', '1']) {
      if (rand(5) === 0) continue // no rule here: halts
      rules[s][r] = [String(rand(2)), rand(2) ? 'R' : 'L', rand(6) === 0 ? 'H' : names[rand(count)]]
    }
  }
  const input = Array.from({ length: rand(5) }, () => rand(2)).join('')
  const direct = run(rules, input, { start: 'A', blank: '0', limit: 60 })
  if (direct.steps === 60) continue // still running: not a fair test
  const enc = encode(rules, input, { start: 'A', padLeft: 61 })
  const u = run(utm, enc.tape, { limit: 5e7 })
  assert.equal(u.state, 'halt', `universal machine finished, trial ${trial}`)
  const got = decode(tapeText(u), enc)
  assert.equal(got.state, direct.state, `state, trial ${trial}`)
  assert.equal(got.tape, tapeText(direct).replace(/^0+/, '').replace(/0+$/, ''), `tape, trial ${trial}`)
  compared++
}

// the 5-state busy beaver champion
const bb5 = parseStandard(readFileSync(new URL('machines/bb5.txt', import.meta.url), 'utf8').trim())
const m = run(bb5, '', { start: 'A', blank: '0' })
assert.equal(m.steps, 47_176_870)
assert.equal([...m.tape.values()].filter((s) => s === '1').length, 4098)

console.log(`all checks pass (universal machine matched the direct run on ${compared} random machines)`)
