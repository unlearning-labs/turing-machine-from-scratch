// The halting problem, as code. Suppose someone hands you
// halts(program): for any program, will it ever stop?
// Build the program that does the opposite of its answer.

export function makeTrouble(halts) {
  return function trouble() {
    if (halts(trouble)) {
      while (true) {} // you said I stop? I loop forever
    }
    return 'stopped' // you said I loop? I stop
  }
}

// halts() must answer true or false about trouble: try both.
// Each guess runs in a worker, so a forever-loop can time out.
import { Worker } from 'node:worker_threads'

function tryGuess(guess, ms = 2000) {
  const code = `
    const { parentPort } = require('node:worker_threads')
    ${makeTrouble.toString()}
    const trouble = makeTrouble(() => ${guess})
    parentPort.postMessage(trouble())`
  return new Promise((resolve) => {
    const worker = new Worker(code, { eval: true })
    const timer = setTimeout(() => { worker.terminate(); resolve(`still looping after ${ms / 1000} s`) }, ms)
    worker.on('message', (m) => { clearTimeout(timer); worker.terminate(); resolve(m) })
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const guess of [true, false]) {
    const said = guess ? 'it stops' : 'it runs forever'
    const did = await tryGuess(guess)
    const right = guess === (did === 'stopped')
    console.log(`halts() says ${said.padEnd(16)} trouble(): ${did.padEnd(25)} ${right ? 'right' : 'wrong'}`)
  }
}
