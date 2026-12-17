// A Turing machine: a tape, a head, a state, a rule card.
//   rules[state][symbol] = [write, move, next]
//   move is 'L' or 'R'
// stages/3-loop.mjs, wrapped in functions to share.

export function makeMachine(rules, input = '', options = {}) {
  // position -> symbol; a missing square is blank
  const tape = new Map()
  for (let i = 0; i < input.length; i++) {
    tape.set(i, input[i])
  }
  return {
    rules,
    tape,
    head: 0,
    state: options.start || 'start',
    blank: options.blank || '_',
    steps: 0,
  }
}

// The symbol under the head.
export function read(m) {
  if (m.tape.has(m.head)) return m.tape.get(m.head)
  return m.blank
}

// One step: read, find the rule, write, move, switch.
// Returns false when no rule matches: that means stop.
export function step(m) {
  const symbol = read(m)
  const card = m.rules[m.state]
  if (!card || !card[symbol]) return false
  const [write, move, next] = card[symbol]
  m.tape.set(m.head, write)
  if (move === 'R') m.head = m.head + 1
  else m.head = m.head - 1
  m.state = next
  m.steps = m.steps + 1
  return true
}

// Step until no rule matches, or until the limit
// (some machines never stop).
export function run(rules, input, options = {}) {
  const m = makeMachine(rules, input, options)
  const limit = options.limit || Infinity
  while (m.steps < limit) {
    if (!step(m)) break
  }
  return m
}

// The written part of the tape, blanks trimmed off both ends.
export function tapeText(m) {
  let first = Infinity
  let last = -Infinity
  for (const [position, symbol] of m.tape) {
    if (symbol === m.blank) continue
    if (position < first) first = position
    if (position > last) last = position
  }
  let text = ''
  for (let i = first; i <= last; i++) {
    text += m.tape.has(i) ? m.tape.get(i) : m.blank
  }
  return text
}
