// Write a machine onto the universal machine's tape, and read the result back.
// The machine must use the symbols 0 and 1, with 0 as the blank.

const bitsFor = (n, width) => n.toString(2).padStart(width, '0')

export function encode(rules, input, { start = 'start', padLeft = 0 } = {}) {
  // number the states: the start state first, then in order of appearance
  const states = [start]
  for (const [state, row] of Object.entries(rules)) {
    if (!states.includes(state)) states.push(state)
    for (const [, , next] of Object.values(row)) if (!states.includes(next)) states.push(next)
  }
  const width = Math.max(1, Math.ceil(Math.log2(states.length)))
  const code = (state) => bitsFor(states.indexOf(state), width)

  let tape = '$'
  for (const [state, row] of Object.entries(rules)) {
    for (const [read, [write, move, next]] of Object.entries(row)) {
      if (!'01'.includes(read) || !'01'.includes(write)) throw new Error('only 0 and 1 can be encoded')
      tape += ';' + code(state) + read + write + (move === 'L' ? '<' : '>') + code(next)
    }
  }
  const cells = ('0'.repeat(padLeft) + (input || '0')).replace(/0/g, 'a').replace(/1/g, 'b')
  const head = cells.slice(0, padLeft) + cells[padLeft].toUpperCase() + cells.slice(padLeft + 1)
  tape += '|' + code(start) + '.%' + head
  return { tape, states, width }
}

// Read the simulated machine's state and tape back off a finished run.
export function decode(text, { states, width }) {
  const key = text.slice(text.indexOf('|') + 1, text.indexOf('%'))
  const state = states[parseInt(key.slice(0, width), 2)]
  const cells = text.slice(text.indexOf('%') + 1)
    .replace(/[aA]/g, '0').replace(/[bB]/g, '1').replace(/_/g, '0')
  return { state, tape: cells.replace(/^0+/, '').replace(/0+$/, '') }
}
