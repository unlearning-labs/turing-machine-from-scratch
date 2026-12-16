// A Turing machine: a tape, a head, a state, a rule table.
// rules[state][symbol] = [write, move, next]
// move is 'L' or 'R'

export function makeMachine(rules, input = '', options = {}) {
  const { start = 'start', blank = '_' } = options
  const tape = new Map()
  ;[...input].forEach((symbol, i) => tape.set(i, symbol))
  return { rules, tape, head: 0, state: start, blank, steps: 0 }
}

// One step: read, find the rule, write, move, switch state.
export function step(m) {
  const symbol = m.tape.get(m.head) ?? m.blank
  const rule = m.rules[m.state]?.[symbol]
  if (!rule) return false // no rule here: the machine halts
  const [write, move, next] = rule
  m.tape.set(m.head, write)
  m.head += move === 'R' ? 1 : -1
  m.state = next
  m.steps++
  return true
}

export function run(rules, input, options = {}) {
  const m = makeMachine(rules, input, options)
  const limit = options.limit ?? Infinity
  while (m.steps < limit && step(m)) {}
  return m
}

// The written part of the tape, blanks trimmed off both ends.
export function tapeText(m) {
  const written = [...m.tape].filter(([, s]) => s !== m.blank)
  if (written.length === 0) return ''
  const cells = written.map(([i]) => i)
  let text = ''
  for (let i = Math.min(...cells); i <= Math.max(...cells); i++) {
    text += m.tape.get(i) ?? m.blank
  }
  return text
}
