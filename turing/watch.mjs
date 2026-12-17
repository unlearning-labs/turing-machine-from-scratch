// Watch a machine work, one line per step, the head marked under the tape.
//   node turing/watch.mjs machines/increment.tm 1011
import { readFileSync } from 'node:fs'
import { makeMachine, step } from './machine.mjs'
import { parseRules } from './parse.mjs'

export function picture(m, from, to) {
  let cells = '', mark = ''
  for (let i = from; i <= to; i++) {
    cells += ' ' + (m.tape.get(i) ?? m.blank)
    mark += i === m.head ? ' ^' : '  '
  }
  return [cells, mark]
}

export function watch(rules, input, { from = -2, to = input.length + 2, ...options } = {}) {
  const m = makeMachine(rules, input, options)
  const lines = []
  do {
    const [cells, mark] = picture(m, from, to)
    lines.push(`${String(m.steps).padStart(3)}  ${cells}   ${m.state}`, `     ${mark}`)
  } while (step(m))
  return lines
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, input = ''] = process.argv.slice(2)
  const url = new URL(file, import.meta.url)
  const rules = parseRules(readFileSync(url, 'utf8'))
  // start in the first state in the file
  const start = Object.keys(rules)[0]
  console.log(watch(rules, input, { start }).join('\n'))
}
