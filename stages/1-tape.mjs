// Stage 1: a tape, a head and a state.
//   node stages/1-tape.mjs
import { show } from './show.mjs'

// pairs: a square's position, and its symbol
const tape = new Map()
tape.set(0, '1') // a mark in square 0
tape.set(1, '1')
tape.set(2, '1')

console.log(tape.get(1)) // read square 1
console.log(tape.has(3)) // square 3: empty

// the square the machine is looking at
let head = 0
// the mode the machine is in
let state = 'findEnd'
show(tape, head, state)
