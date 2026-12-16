// Machines as text. One rule per line:
//
//   state  read  ->  write  move  next
//
//   carry  1     ->  0      L     carry
//
// Shorthands:
//   read 0,1   lists several symbols
//   read *     any symbol this state has no other rule for
//   write *    write back what you read
// Lines starting with # are comments.

export function parseRules(text, { blank = '_' } = {}) {
  const lines = []
  const alphabet = new Set([blank])
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (line === '' || line.startsWith('#')) continue
    const [state, read, arrow, write, move, next, ...extra] = line.split(/\s+/)
    if (arrow !== '->' || !next || extra.length || !['L', 'R'].includes(move)) {
      throw new Error(`bad rule: ${line}`)
    }
    const reads = read === '*' ? ['*'] : read.split(',')
    reads.forEach((s) => s !== '*' && alphabet.add(s))
    if (write !== '*') alphabet.add(write)
    lines.push({ state, reads, write, move, next })
  }

  const rules = {}
  const add = (state, symbol, write, move, next) => {
    rules[state] ??= {}
    if (rules[state][symbol]) throw new Error(`two rules for ${state} reading ${symbol}`)
    rules[state][symbol] = [write === '*' ? symbol : write, move, next]
  }
  for (const r of lines) for (const s of r.reads) if (s !== '*') add(r.state, s, r.write, r.move, r.next)
  for (const r of lines) {
    if (r.reads[0] !== '*') continue
    for (const s of alphabet) if (!rules[r.state]?.[s]) add(r.state, s, r.write, r.move, r.next)
  }
  return rules
}

// The busy beaver notation: "1RB1LC_1RC1RB_..."
// One group per state (A, B, C...), one triple per symbol
// read (0, then 1): write, move, next state.
// "---" means no rule; a next state of Z means halt.
export function parseStandard(text) {
  const rules = {}
  text.split('_').forEach((group, i) => {
    const state = String.fromCharCode(65 + i)
    rules[state] = {}
    for (let symbol = 0; symbol * 3 < group.length; symbol++) {
      const [write, move, next] = group.slice(symbol * 3, symbol * 3 + 3)
      if (write === '-') continue
      rules[state][String(symbol)] = [write, move, next]
    }
  })
  return rules
}
