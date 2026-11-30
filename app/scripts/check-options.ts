/**
 * Trainer tests: options must differ as VALUES (not only as text), and the right answer that is SHOWN must equal
 * the one that was checked. Usage: npx tsx scripts/check-options.ts [variants]
 */
import { trainerSets } from '../src/data/materials/trainer-sets'
import type { TQ } from '../src/lib/trainer/kit'

/** Value of a TeX number (fractions, roots, π, logs) or of text such as «40 км/ч», «4%»; null if it is not a number. */
function num(src: string): number | null {
  const s = src.replace(/\$/g, '').replace(/\{,\}/g, '.').replace(/(\d),(\d)/g, '$1.$2')
    .replace(/(\d)[   ](?=\d{3}(\D|$))/g, '$1')
    .replace(/\\left|\\right|\\,/g, '').replace(/\\cdot/g, '*')
    .replace(/\s*(см²|см|км\/ч|тг|\\%|\^\\circ)\s*$/, '')
  let i = 0
  const ws = () => { while (s[i] === ' ') i++ }
  const eat = (x: string) => { ws(); if (s.startsWith(x, i)) { i += x.length; return true } return false }
  const digits = (): number => { ws(); const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw new Error('digits'); i += m[0].length; return Number(m[0]) }
  const group = (): number => {
    ws()
    if (eat('{')) { const v = expr(); if (!eat('}')) throw new Error('}'); return v }
    if (/\d/.test(s[i] ?? '')) return Number(s[i++])
    throw new Error('group')
  }
  const atom = (): number | null => {
    ws()
    let v: number
    if (/\d/.test(s[i] ?? '')) v = digits()
    else if (eat('\\dfrac') || eat('\\frac')) { const a = group(), b = group(); v = a / b }
    else if (eat('\\sqrt[3]')) v = Math.cbrt(group())
    else if (eat('\\sqrt')) v = Math.sqrt(group())
    else if (eat('\\pi')) v = Math.PI
    else if (eat('\\lg')) v = Math.log10(digits())
    else if (eat('\\log_')) { const b = group(); v = Math.log(digits()) / Math.log(b) }
    else if (eat('(')) { v = expr(); if (!eat(')')) throw new Error(')') }
    else return null
    if (eat('^')) v **= group()
    return v
  }
  const term = (): number => {
    let v = atom()
    if (v === null) throw new Error('term')
    for (;;) {
      const star = eat('*'), w = atom()
      if (w === null) { if (star) throw new Error('*'); return v }
      v *= w
    }
  }
  const expr = (): number => {
    let v = eat('-') ? -term() : term()
    for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v }
  }
  try { const v = expr(); ws(); return i === s.length && Number.isFinite(v) ? v : null } catch { return null }
}
const samples: [string, number][] = [['$\\frac{1}{2}$', 0.5], ['-\\dfrac{3}{4}', -0.75], ['2\\sqrt{5}', 2 * Math.sqrt(5)], ['\\frac{2\\pi}{3}', (2 * Math.PI) / 3], ['1 + \\frac{\\sqrt3}{2}', 1 + Math.sqrt(3) / 2],
  ['40 км/ч', 40], ['57,6 км/ч', 57.6], ['3(\\sqrt{5} + \\sqrt{2})', 3 * (Math.sqrt(5) + Math.SQRT2)], ['\\log_{6} 13', Math.log(13) / Math.log(6)], ['35^\\circ', 35], ['121 000 тг', 121000], ['12\\%', 12]]
for (const [t, want] of samples) { const g = num(t); if (g === null || Math.abs(g - want) > 1e-9) throw new Error(`num(${t}) = ${g}, want ${want}`) }

/** All solutions in [−20; 20] of «x = [±|(−1)^n] a + period·n» as a key; null if the option is not such a family. */
function family(s: string): string | null {
  const m = /^x = (.*) \+ (.*?), \\ n/.exec(s.replace(/\$/g, ''))
  if (!m) return null
  const alt = /^\(-1\)\^\{?(n\+1|n)\}?/.exec(m[1]), pm = m[1].startsWith('\\pm')
  const base = num(m[1].replace(/^\(-1\)\^(\{[^}]*\}|n)/, '').replace('\\pm', '')), per = num(m[2].replace(/ n/g, ''))
  if (base === null || per === null) throw new Error(`cannot read family ${s}`)
  const xs = new Set<string>()
  for (let n = -80; n <= 80; n++) {
    const bases = pm ? [base, -base] : [alt && Math.abs(n + (alt[1] === 'n+1' ? 1 : 0)) % 2 ? -base : base]
    for (const b of bases) { const x = b + per * n; if (Math.abs(x) <= 20) xs.add((Math.abs(x) < 1e-9 ? 0 : x).toFixed(6)) }
  }
  return [...xs].sort().join('|')
}

const N = Number(process.argv[2]) || 300
const bad = new Map<string, [number, string]>(), unread = new Map<string, number>(), loose = new Map<string, number>()
const add = (k: string, ex: string) => bad.set(k, [(bad.get(k)?.[0] ?? 0) + 1, bad.get(k)?.[1] ?? ex])
const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1)
let total = 0
for (const m of trainerSets) for (let s = 1; s <= N; s++) for (const q of m.gen!(s) as TQ[]) {
  total++
  const show = `${m.id} v${s}: ${q.q.ru} | ${q.opts.map((o, i) => (i === q.ans ? '>>' : '') + o.ru).join(' ; ')}`
  const vals = q.opts.map((o) => family(o.ru) ?? num(o.ru) ?? `t:${o.ru}`)
  const R = vals[q.ans]
  vals.forEach((v, i) => {
    if (i === q.ans) return
    if (v === R || (typeof v === 'number' && typeof R === 'number' && Math.abs(v - R) < 1e-6 * Math.max(1, Math.abs(R)))) add(`${q.type}: a wrong option equals the right one`, show)
  })
  if (typeof R === 'string' && R.startsWith('t:')) bump(unread, q.type)
  const ev = q.verify.flatMap((v) => (v.kind === 'value' ? [v] : []))
  if (typeof R === 'number' && ev.length && !ev.some((v) => Math.abs(v.expect - R) < 1e-4 * Math.max(1, Math.abs(R)) || Math.abs(v.expect - R * Math.PI) < 1e-4)) bump(loose, q.type)
  const rt = q.verify.find((v) => v.kind === 'roots')
  if (rt?.kind === 'roots' && typeof R === 'string' && !R.startsWith('t:')) {
    const [lo, hi] = rt.range, shown = R.split('|').map(Number).filter((x) => x >= lo && x <= hi).sort((a, b) => a - b), want = [...rt.roots].sort((a, b) => a - b)
    if (shown.length !== want.length || shown.some((x, i) => Math.abs(x - want[i]) > 1e-4)) add(`${q.type}: the shown family is not the checked one`, show)
  }
}
for (const [k, [n, ex]] of bad) console.log(`✗ ${n}× ${k}\n     ${ex}`)
console.log('right answer is words/pairs, compared as text only:', JSON.stringify(Object.fromEntries(unread)))
console.log('shown answer is not the number in its check:', JSON.stringify(Object.fromEntries(loose)))
console.log(`${total} questions, ${[...bad.values()].reduce((a, b) => a + b[0], 0)} with a problem`)
process.exit(bad.size ? 1 : 0)
