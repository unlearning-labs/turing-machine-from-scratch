// Stage 2: a rule card, and one step by hand.
//   node stages/2-one-rule.mjs
import { show } from './show.mjs'

const tape = new Map([[0, '1'], [1, '1'], [2, '1']])
let head = 0
let state = 'findEnd'

// rules[state][symbol] = [write, move, next state]
const rules = {
  findEnd: {
    1: ['1', 'R', 'findEnd'], // a mark: move right
    _: ['1', 'R', 'done'], // empty: write a mark
  },
}

show(tape, head, state)

// One step.
let symbol = '_'
if (tape.has(head)) symbol = tape.get(head)
const [write, move, next] = rules[state][symbol]
tape.set(head, write)
if (move === 'R') head = head + 1
else head = head - 1
state = next

show(tape, head, state)
