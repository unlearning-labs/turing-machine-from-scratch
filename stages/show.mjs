// Prints the tape with a ^ under the head, and the state on the right.
export function show(tape, head, state) {
  let cells = ''
  let mark = ''
  for (let i = 0; i <= 5; i++) {
    cells += ' ' + (tape.has(i) ? tape.get(i) : '_')
    mark += i === head ? ' ^' : '  '
  }
  console.log(cells + '   ' + state)
  console.log(mark)
}
