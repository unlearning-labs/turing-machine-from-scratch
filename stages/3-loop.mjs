// Stage 3: repeat the step until no rule matches.
//   node stages/3-loop.mjs
import { show } from './show.mjs'

const tape = new Map([[0, '1'], [1, '1'], [2, '1']])
let head = 0
let state = 'findEnd'

const rules = {
  findEnd: {
    1: ['1', 'R', 'findEnd'],
    _: ['1', 'R', 'done'],
  },
}

function step() {
  let symbol = '_'
  if (tape.has(head)) symbol = tape.get(head)
  const card = rules[state]
  // no rule matches: stop
  if (!card || !card[symbol]) return false
  const [write, move, next] = card[symbol]
  tape.set(head, write)
  if (move === 'R') head = head + 1
  else head = head - 1
  state = next
  return true
}

show(tape, head, state)
while (step()) {
  show(tape, head, state)
}
