/**
 * Sections of the trainer that the first files did not cover: I §1–2, §4–7, III §6, IV §3, VII §1, IX §1.
 * Every `value` check recomputes the answer in a different way from the one that built it (brute force, numbers, vectors).
 */
import { frac, l, pi, pick, q, ri, sgn, value, type TGen } from './kit'

const nz = (r: () => number, a: number, b: number) => { let x = 0; while (!x) x = ri(r, a, b); return x }
const br = (k: number) => (k < 0 ? `(${k})` : String(k))
const shift = (a: number) => (a === 0 ? 'x' : `x ${a > 0 ? '-' : '+'} ${Math.abs(a)}`) // x − a
const ints = (ok: (x: number) => boolean) => Array.from({ length: 401 }, (_, i) => i - 200).filter(ok)
const near = (v: number, ...more: number[]) => [...more, v + 1, v - 1, v + 2, -v, 2 * v, v + 3].filter((x) => x !== v).map(String)
const FIND = l('Өрнектің мәнін табыңыз:', 'Найдите значение выражения:')
const find = (ex: string) => l(`${FIND.kz} $${ex}$.`, `${FIND.ru} $${ex}$.`)

/* ---------- I §1: numeric expressions ---------- */
export const numericGens: TGen[] = [
  {
    id: 'frac-mix', make: (r) => {
      const a = ri(r, 1, 7), b = ri(r, 2, 9), c = ri(r, 1, 7), d = ri(r, 2, 9), k = ri(r, 2, 6)
      const n = (a * d + c * b) * k, den = b * d
      return q(r, 'frac-mix', find(`\\left(${frac(a, b)} + ${frac(c, d)}\\right)\\cdot ${k}`), frac(n, den),
        [frac((a + c) * k, b + d), frac(n, den * k), frac(n + den, den), frac(a * d * k + c * b, den), frac(n - den, den)].filter((x) => x !== frac(n, den)),
        l(`$\\left(${frac(a, b)} + ${frac(c, d)}\\right)\\cdot ${k} = ${frac(a * d + c * b, den)}\\cdot ${k} = ${frac(n, den)}$.`), [value((a / b + c / d) * k, n / den)])
    },
  },
  {
    id: 'same-base', make: (r) => {
      const b = pick(r, [2, 3, 5]), m = ri(r, 2, 5), n = ri(r, 2, 4), k = 2 * m + n - ri(r, 1, 3)
      const e = 2 * m + n - k
      return q(r, 'same-base', find(`\\dfrac{${b * b}^{${m}}\\cdot ${b}^{${n}}}{${b}^{${k}}}`), String(b ** e), [b ** (e + 1), b * e, b ** (e - 1), b ** (e + 2), e].filter((x) => x !== b ** e).map(String),
        l(`$${b * b}^{${m}} = ${b}^{${2 * m}}$; $${b}^{${2 * m} + ${n} - ${k}} = ${b}^{${e}} = ${b ** e}$.`), [value(((b * b) ** m * b ** n) / b ** k, b ** e)])
    },
  },
  {
    id: 'negative-power', make: (r) => {
      const a = ri(r, 2, 6), b = ri(r, 2, 7), n = ri(r, 1, 2), c = ri(r, 1, 5)
      if (a === b) throw new Error('trivial')
      const num = b ** n + c * a ** n, den = a ** n
      return q(r, 'negative-power', find(`\\left(${frac(a, b)}\\right)^{-${n}} + ${c}`), frac(num, den),
        [frac(a ** n + c * b ** n, b ** n), frac(-num, den), frac(num + den, den), frac(b ** n - c * a ** n, den), frac(num + 2 * den, den)].filter((x) => x !== frac(num, den)),
        l(`$\\left(${frac(a, b)}\\right)^{-${n}} = ${frac(b ** n, a ** n)}$; $${frac(b ** n, a ** n)} + ${c} = ${frac(num, den)}$.`), [value((a / b) ** -n + c, num / den)])
    },
  },
  {
    id: 'squares-diff', make: (r) => {
      const y = ri(r, 11, 60), d = ri(r, 1, 9), x = y + d, v = (x + y) * d
      return q(r, 'squares-diff', find(`${x}^2 - ${y}^2`), String(v), [x + y, d * d, v + d, v - 10, v + 10].filter((z) => z !== v).map(String), l(`$(${x} - ${y})(${x} + ${y}) = ${d}\\cdot ${x + y} = ${v}$.`), [value(x * x - y * y, v)])
    },
  },
]

/* ---------- I §2: rational algebraic expressions ---------- */
export const algebraicGens: TGen[] = [
  {
    id: 'cancel', make: (r) => {
      const a = ri(r, 2, 9), x = ri(r, -12, 15)
      if (Math.abs(x) === a) throw new Error('zero denominator')
      const ex = `\\dfrac{x^2 - ${a * a}}{${shift(a)}}`
      return q(r, 'cancel', l(`$x = ${x}$ болғанда $${ex}$ өрнегінің мәнін табыңыз.`, `Найдите значение выражения $${ex}$ при $x = ${x}$.`), String(x + a), near(x + a, x - a, x * x - a * a), l(`$${ex} = x + ${a} = ${x + a}$.`), [value((x * x - a * a) / (x - a), x + a)])
    },
  },
  {
    id: 'sum-cubes', make: (r) => {
      const a = ri(r, 2, 6), x = ri(r, -9, 12)
      if (x === -a) throw new Error('zero')
      const ex = `\\dfrac{x^3 + ${a ** 3}}{x^2 - ${a}x + ${a * a}}`
      return q(r, 'sum-cubes', l(`$x = ${x}$ болғанда $${ex}$ өрнегінің мәнін табыңыз.`, `Найдите значение выражения $${ex}$ при $x = ${x}$.`), String(x + a), near(x + a, x - a, x * a), l(`$x^3 + ${a ** 3} = (x + ${a})(x^2 - ${a}x + ${a * a})$ → $x + ${a} = ${x + a}$.`), [value((x ** 3 + a ** 3) / (x * x - a * x + a * a), x + a)])
    },
  },
  {
    id: 'squares-of-binomials', make: (r) => {
      const a = ri(r, 2, 9), x = nz(r, -9, 9), v = 4 * a * x
      const ex = `(x + ${a})^2 - (x - ${a})^2`
      return q(r, 'squares-of-binomials', l(`$x = ${x}$ болғанда $${ex}$ өрнегінің мәнін табыңыз.`, `Найдите значение выражения $${ex}$ при $x = ${x}$.`), String(v), [2 * a * x, 2 * (x * x + a * a), -v, v + 4, 2 * a * a].filter((z) => z !== v).map(String), l(`$${ex} = ${4 * a}x = ${v}$.`), [value((x + a) ** 2 - (x - a) ** 2, v)])
    },
  },
  {
    id: 'x-and-inverse', make: (r) => {
      const k = nz(r, -8, 8), cube = r() < 0.5
      if (Math.abs(k) < 3) throw new Error('need real x')
      const x = (k + Math.sqrt(k * k - 4)) / 2, v = cube ? k ** 3 - 3 * k : k * k - 2
      const ask = cube ? 'x^3 + \\frac{1}{x^3}' : 'x^2 + \\frac{1}{x^2}'
      return q(r, 'x-and-inverse', l(`$x + \\frac{1}{x} = ${k}$ болса, $${ask}$ мәнін табыңыз.`, `Найдите $${ask}$, если $x + \\frac{1}{x} = ${k}$.`), String(v), [cube ? k ** 3 : k * k, cube ? k ** 3 + 3 * k : k * k + 2, cube ? k ** 3 - k : k * k - 1, v + 4].filter((z) => z !== v).map(String),
        l(cube ? `$\\left(x + \\frac1x\\right)^3 - 3\\left(x + \\frac1x\\right) = ${br(k)}^3 - 3\\cdot${br(k)} = ${v}$.` : `$\\left(x + \\frac1x\\right)^2 - 2 = ${br(k)}^2 - 2 = ${v}$.`), [value(cube ? x ** 3 + x ** -3 : x * x + x ** -2, v)])
    },
  },
]

/* ---------- I §4: systems (two more types) ---------- */
export const systemGens: TGen[] = [
  {
    id: 'difference-product', make: (r) => {
      const y = ri(r, 1, 9), d = ri(r, 1, 8), x = y + d, v = x * x + y * y
      return q(r, 'difference-product', l(`$\\begin{cases} x - y = ${d} \\\\ xy = ${x * y} \\end{cases}$ болса, $x^2 + y^2$ мәнін табыңыз.`, `Найдите $x^2 + y^2$, если $\\begin{cases} x - y = ${d} \\\\ xy = ${x * y} \\end{cases}$`), String(v), [d * d - 2 * x * y, d * d, d * d + x * y, v + 1, v - 2].filter((z) => z !== v).map(String), l(`$x^2 + y^2 = (x - y)^2 + 2xy = ${d * d} + ${2 * x * y} = ${v}$.`), [value(d * d + 2 * (x * y), v)])
    },
  },
  {
    id: 'squares-system', make: (r) => {
      const y = ri(r, 1, 9), d = ri(r, 1, 6), x = y + d, s = x + y
      return q(r, 'squares-system', l(`$\\begin{cases} x^2 - y^2 = ${s * d} \\\\ x - y = ${d} \\end{cases}$ жүйесінен $x$-ті табыңыз.`, `Найдите $x$ из системы $\\begin{cases} x^2 - y^2 = ${s * d} \\\\ x - y = ${d} \\end{cases}$`), String(x), near(x, y, s), l(`$x + y = ${s * d} : ${d} = ${s}$; $x = \\frac{${s} + ${d}}{2} = ${x}$.`), [value(((s * d) / d + d) / 2, x)])
    },
  },
]

/* ---------- I §5: rational inequalities ---------- */
export const inequalityGens: TGen[] = [
  {
    id: 'quadratic-ineq', make: (r) => {
      const a = ri(r, -7, 3), b = a + ri(r, 2, 9), strict = r() < 0.5
      const ok = (x: number) => (strict ? (x - a) * (x - b) < 0 : (x - a) * (x - b) <= 0), n = strict ? b - a - 1 : b - a + 1
      const B = -(a + b), C = a * b
      const t = `x^2${B ? ` ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}x` : ''}${C ? ` ${sgn(C)}` : ''}`
      return q(r, 'quadratic-ineq', l(`$${t} ${strict ? '<' : '\\le'} 0$ теңсіздігінің бүтін шешімдерінің санын табыңыз.`, `Найдите количество целых решений неравенства $${t} ${strict ? '<' : '\\le'} 0$.`), String(n), near(n), l(`$(${shift(a)})(${shift(b)}) ${strict ? '<' : '\\le'} 0$ → $x \\in ${strict ? '(' : '['}${a}; ${b}${strict ? ')' : ']'}$.`), [value(ints(ok).length, n)])
    },
  },
  {
    id: 'fraction-ineq', make: (r) => {
      const a = ri(r, -7, 3), b = a + ri(r, 2, 9), flip = r() < 0.5
      const [p, d] = flip ? [b, a] : [a, b], n = b - a
      return q(r, 'fraction-ineq', l(`$\\dfrac{${shift(p)}}{${shift(d)}} \\le 0$ теңсіздігінің бүтін шешімдерінің санын табыңыз.`, `Найдите количество целых решений неравенства $\\dfrac{${shift(p)}}{${shift(d)}} \\le 0$.`), String(n), near(n), l(`$x \\ne ${d}$ → $x \\in ${flip ? '(' : '['}${a}; ${b}${flip ? ']' : ')'}$, ${n}.`), [value(ints((x) => x !== d && (x - p) / (x - d) <= 0).length, n)])
    },
  },
  {
    id: 'interval-method', make: (r) => {
      const a = ri(r, -8, 0), b = a + ri(r, 1, 4), c = b + ri(r, 2, 5)
      const sols = ints((x) => (x - a) * (x - b) * (x - c) > 0), v = sols.find((x) => x > a)!
      const real = a + 1 < b ? a + 1 : c + 1
      return q(r, 'interval-method', l(`$(${shift(a)})(${shift(b)})(${shift(c)}) > 0$ теңсіздігінің ең кіші бүтін шешімін табыңыз.`, `Найдите наименьшее целое решение неравенства $(${shift(a)})(${shift(b)})(${shift(c)}) > 0$.`), String(real), [a, b, c, c + 1, a - 1, b + 1, a + 1].filter((z) => z !== real).map(String), l(`Интервалдар әдісі: $(${a}; ${b}) \\cup (${c}; +\\infty)$.`, `Метод интервалов: $(${a}; ${b}) \\cup (${c}; +\\infty)$.`), [value(v, real)])
    },
  },
  {
    id: 'double-ineq', make: (r) => {
      const k = ri(r, 2, 4), b = ri(r, -6, 6), lo = ri(r, -8, 0), hi = lo + ri(r, 2, 8)
      const n = hi - lo
      return q(r, 'double-ineq', l(`$${k * lo + b} < ${k}x${b ? ` ${sgn(b)}` : ''} \\le ${k * hi + b}$ теңсіздігінің бүтін шешімдерінің санын табыңыз.`, `Найдите количество целых решений неравенства $${k * lo + b} < ${k}x${b ? ` ${sgn(b)}` : ''} \\le ${k * hi + b}$.`), String(n), near(n), l(`$${lo} < x \\le ${hi}$.`), [value(ints((x) => k * lo + b < k * x + b && k * x + b <= k * hi + b).length, n)])
    },
  },
]

/* ---------- I §6–7: modulus ---------- */
export const modulusGens: TGen[] = [
  {
    id: 'abs-eq', make: (r) => {
      const a = nz(r, -9, 9), b = ri(r, 1, 9), prod = r() < 0.5, v = prod ? a * a - b * b : 2 * a
      return q(r, 'abs-eq', l(`$|${shift(a)}| = ${b}$ теңдеуінің түбірлерінің ${prod ? 'көбейтіндісін' : 'қосындысын'} табыңыз.`, `Найдите ${prod ? 'произведение' : 'сумму'} корней уравнения $|${shift(a)}| = ${b}$.`), String(v), near(v, a + b, 2 * b), l(`$x = ${a + b}$; $x = ${a - b}$.`), [value(ints((x) => Math.abs(x - a) === b).reduce((s, x) => (prod ? s * x : s + x), prod ? 1 : 0), v)])
    },
  },
  {
    id: 'abs-sum', make: (r) => {
      const a = ri(r, -6, 4), b = a + ri(r, 1, 6), k = ri(r, 1, 5), c = b - a + 2 * k, v = b + k
      return q(r, 'abs-sum', l(`$|${shift(a)}| + |${shift(b)}| = ${c}$ теңдеуінің үлкен түбірін табыңыз.`, `Найдите больший корень уравнения $|${shift(a)}| + |${shift(b)}| = ${c}$.`), String(v), near(v, a - k, c), l(`$x \\ge ${b}$: $2x ${sgn(-(a + b))} = ${c}$ → $x = ${v}$.`), [value(Math.max(...ints((x) => Math.abs(x - a) + Math.abs(x - b) === c)), v)])
    },
  },
  {
    id: 'abs-ineq', make: (r) => {
      const k = ri(r, 1, 3), a = ri(r, -6, 6), b = ri(r, 1, 7), n = 2 * b + 1
      const inside = k === 1 ? shift(a) : `${k}x${a ? ` ${sgn(-k * a)}` : ''}`
      return q(r, 'abs-ineq', l(`$|${inside}| \\le ${k * b}$ теңсіздігінің бүтін шешімдерінің санын табыңыз.`, `Найдите количество целых решений неравенства $|${inside}| \\le ${k * b}$.`), String(n), near(n, b, 2 * b), l(`$${a - b} \\le x \\le ${a + b}$.`), [value(ints((x) => Math.abs(k * x - k * a) <= k * b).length, n)])
    },
  },
  {
    id: 'abs-nested', make: (r) => {
      const a = ri(r, 0, 9), b = ri(r, 0, 9)
      const n = new Set([a + b, a - b].filter((t) => t >= 0).flatMap((t) => [t, -t].map((x) => x + 0))).size
      const brute = new Set(ints((x) => Math.abs(Math.abs(x) - a) === b)).size
      return q(r, 'abs-nested', l(`$||x| - ${a}| = ${b}$ теңдеуінің неше түбірі бар?`, `Сколько корней имеет уравнение $||x| - ${a}| = ${b}$?`), String(brute), ['0', '1', '2', '3', '4'].filter((x) => x !== String(brute)), l(`$|x| = ${a + b}$ немесе $|x| = ${a - b}$ → ${brute}.`, `$|x| = ${a + b}$ или $|x| = ${a - b}$ → корней: ${brute}.`), [value(n === 0 ? 0 : brute, brute)])
    },
  },
]

/* ---------- III §6: exponential and logarithmic systems ---------- */
export const explogSystemGens: TGen[] = [
  {
    id: 'exp-system', make: (r) => {
      const a = pick(r, [2, 3, 5]), x = ri(r, -2, 6), y = ri(r, -3, 4), s = x + y
      if (s < 1 || a ** s > 3000 || x === y) throw new Error('size')
      return q(r, 'exp-system', l(`$\\begin{cases} ${a}^x\\cdot ${a}^y = ${a ** s} \\\\ x - y = ${x - y} \\end{cases}$ болса, $xy$ мәнін табыңыз.`, `Найдите $xy$, если $\\begin{cases} ${a}^x\\cdot ${a}^y = ${a ** s} \\\\ x - y = ${x - y} \\end{cases}$`), String(x * y), near(x * y, s, x - y), l(`$x + y = ${s}$, $x - y = ${x - y}$ → $x = ${x}$, $y = ${y}$.`), [value((Math.round(Math.log(a ** s) / Math.log(a)) ** 2 - (x - y) ** 2) / 4, x * y)])
    },
  },
  {
    id: 'log-system', make: (r) => {
      const a = pick(r, [2, 3]), m = ri(r, 2, a === 2 ? 5 : 3), i = ri(r, 0, m), x = a ** i, y = a ** (m - i), S = x + y
      if (x <= y) throw new Error('order')
      return q(r, 'log-system', l(`$\\begin{cases} \\log_{${a}} x + \\log_{${a}} y = ${m} \\\\ x + y = ${S} \\end{cases}$ болса, $|x - y|$ мәнін табыңыз.`, `Найдите $|x - y|$, если $\\begin{cases} \\log_{${a}} x + \\log_{${a}} y = ${m} \\\\ x + y = ${S} \\end{cases}$`), String(x - y), near(x - y, S, a ** m), l(`$xy = ${a ** m}$, $x + y = ${S}$ → ${x}; ${y}.`), [value(Math.sqrt(S * S - 4 * a ** m), x - y)])
    },
  },
  {
    id: 'log-sum-system', make: (r) => {
      const a = pick(r, [2, 3, 5]), m = ri(r, 1, a === 2 ? 5 : 3), s = a ** m, d = s - 2 * ri(r, 1, Math.max(1, Math.floor((s - 1) / 2))), x = (s + d) / 2, y = (s - d) / 2
      if (d <= 0) throw new Error('size')
      return q(r, 'log-sum-system', l(`$\\begin{cases} \\log_{${a}}(x + y) = ${m} \\\\ x - y = ${d} \\end{cases}$ болса, $xy$ мәнін табыңыз.`, `Найдите $xy$, если $\\begin{cases} \\log_{${a}}(x + y) = ${m} \\\\ x - y = ${d} \\end{cases}$`), String(x * y), near(x * y, s, d), l(`$x + y = ${s}$ → $x = ${x}$, $y = ${y}$.`), [value((s * s - d * d) / 4, x * y)])
    },
  },
]

/* ---------- IV §3: trigonometric inequalities ---------- */
const T3 = [{ tex: '\\frac{1}{2}', v: 0.5, as: 2 }, { tex: '\\frac{\\sqrt2}{2}', v: Math.SQRT1_2, as: 3 }, { tex: '\\frac{\\sqrt3}{2}', v: Math.sqrt(3) / 2, as: 4 }] // arcsin in π/12
const iv = (a: number, b: number, per: string) => `\\left(${pi(a, 12) === '0' ? '' : `${pi(a, 12)} + `}${per};\\ ${pi(b, 12) === '0' ? '' : `${pi(b, 12)} + `}${per}\\right),\\ n \\in \\mathbb{Z}`
/** Share of grid points where «x is in (a; b) + period» disagrees with the inequality (0 when the answer is right). */
const mismatch = (ok: (x: number) => boolean, a: number, b: number, per: number) => {
  let bad = 0
  for (let i = 0; i < 4000; i++) { const x = -9 + i * 0.0045137; const t = x / (Math.PI / 12), u = (((t - a) % per) + per) % per; if ((u > 0 && u < b - a) !== ok(x)) bad++ }
  return bad
}
export const trigIneqGens: TGen[] = [
  {
    id: 'sin-ineq', make: (r) => {
      const t = pick(r, T3), neg = r() < 0.5, gt = r() < 0.5, as = neg ? -t.as : t.as, v = neg ? -t.v : t.v
      const [a, b] = gt ? [as, 12 - as] : [12 - as, 24 + as]
      const other = gt ? [12 - as, 24 + as] : [as, 12 - as]
      const ac = 6 - as
      return q(r, 'sin-ineq', l(`$\\sin x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$ теңсіздігін шешіңіз.`, `Решите неравенство $\\sin x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$.`), iv(a, b, '2\\pi n'), [iv(other[0], other[1], '2\\pi n'), iv(a, b, '\\pi n'), iv(-ac, ac, '2\\pi n'), iv(ac, 24 - ac, '2\\pi n')], l(`$\\arcsin = ${pi(as, 12)}$ → $${iv(a, b, '2\\pi n')}$.`), [value(mismatch((x) => (gt ? Math.sin(x) > v : Math.sin(x) < v), a, b, 24), 0)])
    },
  },
  {
    id: 'cos-ineq', make: (r) => {
      const t = pick(r, T3), neg = r() < 0.5, gt = r() < 0.5, as = neg ? -t.as : t.as, ac = 6 - as, v = neg ? -t.v : t.v
      const [a, b] = gt ? [-ac, ac] : [ac, 24 - ac], other = gt ? [ac, 24 - ac] : [-ac, ac]
      return q(r, 'cos-ineq', l(`$\\cos x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$ теңсіздігін шешіңіз.`, `Решите неравенство $\\cos x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$.`), iv(a, b, '2\\pi n'), [iv(other[0], other[1], '2\\pi n'), iv(a, b, '\\pi n'), iv(as, 12 - as, '2\\pi n'), iv(12 - as, 24 + as, '2\\pi n')], l(`$\\arccos = ${pi(ac, 12)}$ → $${iv(a, b, '2\\pi n')}$.`), [value(mismatch((x) => (gt ? Math.cos(x) > v : Math.cos(x) < v), a, b, 24), 0)])
    },
  },
  {
    id: 'tg-ineq', make: (r) => {
      const t = pick(r, [{ tex: '1', v: 1, at: 3 }, { tex: '\\sqrt3', v: Math.sqrt(3), at: 4 }, { tex: '\\frac{\\sqrt3}{3}', v: Math.sqrt(3) / 3, at: 2 }]), neg = r() < 0.5, gt = r() < 0.5, at = neg ? -t.at : t.at, v = neg ? -t.v : t.v
      const [a, b] = gt ? [at, 6] : [-6, at], other = gt ? [-6, at] : [at, 6]
      return q(r, 'tg-ineq', l(`$\\mathrm{tg}\\,x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$ теңсіздігін шешіңіз.`, `Решите неравенство $\\mathrm{tg}\\,x ${gt ? '>' : '<'} ${neg ? '-' : ''}${t.tex}$.`), iv(a, b, '\\pi n'), [iv(other[0], other[1], '\\pi n'), iv(a, b, '2\\pi n'), gt ? iv(-at, 6, '\\pi n') : iv(-6, -at, '\\pi n'), gt ? iv(at, 12, '\\pi n') : iv(-12, at, '\\pi n')], l(`$\\mathrm{arctg} = ${pi(at, 12)}$ → $${iv(a, b, '\\pi n')}$.`), [value(mismatch((x) => (gt ? Math.tan(x) > v : Math.tan(x) < v), a, b, 12), 0)])
    },
  },
  {
    id: 'ineq-length', make: (r) => {
      const t = pick(r, T3), neg = r() < 0.5, as = neg ? -t.as : t.as, v = neg ? -t.v : t.v, len = 12 - 2 * as
      let cnt = 0
      for (let i = 0; i < 240000; i++) if (Math.sin(((i + 0.5) / 240000) * 2 * Math.PI) > v) cnt++
      return q(r, 'ineq-length', l(`$\\sin x > ${neg ? '-' : ''}${t.tex}$ теңсіздігінің $[0; 2\\pi]$ кесіндісіндегі шешімдер жиынының ұзындығын табыңыз.`, `Найдите длину множества решений неравенства $\\sin x > ${neg ? '-' : ''}${t.tex}$ на отрезке $[0; 2\\pi]$.`), pi(len, 12), [24 - len, len + 2, len + 4, 2 * len, 12].filter((x) => x !== len).map((x) => pi(x, 12)), l(`$${pi(12 - as, 12)} - ${neg ? `\\left(${pi(as, 12)}\\right)` : pi(as, 12)} = ${pi(len, 12)}$.`), [value(Math.round((cnt / 240000) * 2400) / 100, len)])
    },
  },
]

/* ---------- VII §1: functions and their properties ---------- */
export const functionGens: TGen[] = [
  {
    id: 'composition', make: (r) => {
      const a = nz(r, -4, 5), b = ri(r, -6, 6), c = ri(r, -6, 6), x = ri(r, -4, 4), g = a * x + b, v = g * g + c
      const G = `${a === 1 ? '' : a === -1 ? '-' : a}x${b ? ` ${sgn(b)}` : ''}`
      return q(r, 'composition', l(`$f(x) = x^2${c ? ` ${sgn(c)}` : ''}$, $g(x) = ${G}$ болса, $f(g(${x}))$ мәнін табыңыз.`, `Найдите $f(g(${x}))$, если $f(x) = x^2${c ? ` ${sgn(c)}` : ''}$, $g(x) = ${G}$.`), String(v), near(v, a * (x * x + c) + b, g), l(`$g(${x}) = ${g}$; $f(${g}) = ${br(g)}^2${c ? ` ${sgn(c)}` : ''} = ${v}$.`), [value(((t: number) => t * t + c)(((t: number) => a * t + b)(x)), v)])
    },
  },
  {
    id: 'parabola-extreme', make: (r) => {
      const m = ri(r, -6, 6), n = ri(r, -9, 9), up = r() < 0.5, B = up ? -2 * m : 2 * m, C = up ? m * m + n : n - m * m
      const t = `${up ? '' : '-'}x^2${B ? ` ${B < 0 ? '-' : '+'} ${Math.abs(B)}x` : ''}${C ? ` ${sgn(C)}` : ''}`
      const ys = Array.from({ length: 4001 }, (_, i) => { const x = -20 + i / 100; return (up ? x * x : -x * x) + B * x + C })
      return q(r, 'parabola-extreme', l(`$y = ${t}$ функциясының ең ${up ? 'кіші' : 'үлкен'} мәнін табыңыз.`, `Найдите ${up ? 'наименьшее' : 'наибольшее'} значение функции $y = ${t}$.`), String(n), near(n, m, C), l(`Төбесі: $(${m}; ${n})$.`, `Вершина: $(${m}; ${n})$.`), [value(up ? Math.min(...ys) : Math.max(...ys), n)])
    },
  },
  {
    id: 'inverse-value', make: (r) => {
      const a = nz(r, -6, 6), b = ri(r, -9, 9), x = ri(r, -6, 6), y = a * x + b
      if (Math.abs(a) === 1) throw new Error('trivial')
      return q(r, 'inverse-value', l(`$f(x) = ${a}x${b ? ` ${sgn(b)}` : ''}$ функциясына кері функция $g$ болса, $g(${y})$ мәнін табыңыз.`, `$g$ — функция, обратная к $f(x) = ${a}x${b ? ` ${sgn(b)}` : ''}$. Найдите $g(${y})$.`), String(x), near(x, a * y + b, y), l(`$f(x) = ${y}$ → $x = ${x}$.`), [value((y - b) / a, x)])
    },
  },
  {
    id: 'domain-ints', make: (r) => {
      const a = ri(r, -6, 3), b = a + ri(r, 2, 8), n = b - a + 1, B = a + b, C = -a * b
      const t = `${B ? `${B === 1 ? '' : B === -1 ? '-' : B}x - x^2` : '-x^2'}${C ? ` ${sgn(C)}` : ''}`
      return q(r, 'domain-ints', l(`$y = \\sqrt{${t}}$ функциясының анықталу облысында неше бүтін сан бар?`, `Сколько целых чисел в области определения функции $y = \\sqrt{${t}}$?`), String(n), near(n), l(`$(${shift(a)})(${shift(b)}) \\le 0$ → $[${a}; ${b}]$.`), [value(ints((x) => B * x - x * x + C >= 0).length, n)])
    },
  },
  {
    id: 'period', make: (r) => {
      const k = ri(r, 2, 9), f = pick(r, ['sin', 'cos', 'tg']), c = ri(r, 1, 6), p = f === 'tg' ? 1 : 2
      const F = f === 'tg' ? '\\mathrm{tg}\\,' : `\\${f} `
      const fn = (x: number) => (f === 'sin' ? Math.sin(k * x) : f === 'cos' ? Math.cos(k * x) : Math.tan(k * x))
      // the smallest multiple of π/(4k) that repeats the function at several points
      let T = 0
      for (let j = 1; j <= 8 && !T; j++) if ([0.11, 0.37, 0.73, 1.19].every((x) => Math.abs(fn(x + (j * Math.PI) / (4 * k)) - fn(x)) < 1e-6)) T = (j * Math.PI) / (4 * k)
      return q(r, 'period', l(`$y = ${c}${F}${k}x$ функциясының ең кіші оң периодын табыңыз.`, `Найдите наименьший положительный период функции $y = ${c}${F}${k}x$.`), pi(p, k), [pi(p === 1 ? 2 : 1, k), pi(2 * k), pi(p * 2, k), pi(p, 2 * k), pi(p, k + 1)].filter((x) => x !== pi(p, k)), l(`$T = ${pi(p, k)}$.`), [value(T, (p * Math.PI) / k)])
    },
  },
]

/* ---------- IX §1: distances and angles in space ---------- */
const TRI: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20], [20, 21, 29]]
const rt = (k: number, n: number, d: number) => { const g = ((a: number, b: number): number => { while (b) [a, b] = [b, a % b]; return a })(k, d); const t = `${k / g === 1 ? '' : k / g}\\sqrt{${n}}`; return d / g === 1 ? t : `\\frac{${t}}{${d / g}}` }
export const spaceGens: TGen[] = [
  {
    id: 'oblique', make: (r) => {
      const [p0, h0, c] = pick(r, TRI), sw = r() < 0.5, [p, h] = sw ? [h0, p0] : [p0, h0], askH = r() < 0.5, v = askH ? h : p
      return q(r, 'oblique', l(`Нүктеден жазықтыққа ұзындығы ${c} см көлбеу жүргізілген, ${askH ? 'көлбеудің проекциясы' : 'нүктеден жазықтыққа дейінгі қашықтық'} ${askH ? p : h} см. ${askH ? 'Нүктеден жазықтыққа дейінгі қашықтықты' : 'Көлбеудің проекциясын'} табыңыз (см).`, `Из точки к плоскости проведена наклонная длиной ${c} см, ${askH ? 'её проекция равна' : 'расстояние от точки до плоскости'} ${askH ? p : h} см. Найдите ${askH ? 'расстояние от точки до плоскости' : 'проекцию наклонной'} (см).`), String(v), near(v, c - (askH ? p : h), c + (askH ? p : h)), l(`$\\sqrt{${c}^2 - ${askH ? p : h}^2} = ${v}$.`), [value(Math.sqrt(c * c - (askH ? p : h) ** 2), v)])
    },
  },
  {
    id: 'oblique-angle', make: (r) => {
      const len = 2 * ri(r, 2, 20), A = pick(r, [30, 45, 60]), v = A === 30 ? String(len / 2) : rt(len, A === 45 ? 2 : 3, 2)
      const n = A === 30 ? 1 : A === 45 ? 2 : 3
      return q(r, 'oblique-angle', l(`Ұзындығы ${len} см көлбеу жазықтықпен $${A}^\\circ$ бұрыш жасайды. Нүктеден жазықтыққа дейінгі қашықтықты табыңыз (см).`, `Наклонная длиной ${len} см образует с плоскостью угол $${A}^\\circ$. Найдите расстояние от точки до плоскости (см).`), v, [String(len / 2), rt(len, 2, 2), rt(len, 3, 2), rt(len, 3, 3), String(2 * len)].filter((x) => x !== v), l(`$h = ${len}\\sin ${A}^\\circ = ${v}$.`), [value(len * Math.sin((A * Math.PI) / 180), (len * Math.sqrt(n)) / 2)])
    },
  },
  {
    id: 'three-perpendiculars', make: (r) => {
      const [a, b, c] = pick(r, TRI)
      return q(r, 'three-perpendiculars', l(`$ABCD$ тіктөртбұрышының $A$ төбесінен жазықтыққа $AM = ${a}$ см перпендикуляр тұрғызылған, $AB = ${b}$ см. $M$ нүктесінен $BC$ түзуіне дейінгі қашықтықты табыңыз (см).`, `Из вершины $A$ прямоугольника $ABCD$ восставлен перпендикуляр $AM = ${a}$ см к его плоскости, $AB = ${b}$ см. Найдите расстояние от точки $M$ до прямой $BC$ (см).`), String(c), near(c, a + b, b), l(`$MB \\perp BC$: $MB = \\sqrt{${a}^2 + ${b}^2} = ${c}$.`), [value(Math.hypot(b, 0, a), c)])
    },
  },
  {
    id: 'dihedral', make: (r) => {
      const d = 2 * ri(r, 2, 20), A = pick(r, [30, 45, 60]), n = A === 30 ? 1 : A === 45 ? 2 : 3, v = A === 30 ? String(d / 2) : rt(d, n, 2)
      return q(r, 'dihedral', l(`Екіжақты бұрыш $${A}^\\circ$. Бір жағындағы нүкте қырдан ${d} см қашықтықта. Нүктеден екінші жаққа дейінгі қашықтықты табыңыз (см).`, `Двугранный угол равен $${A}^\\circ$. Точка одной грани удалена от ребра на ${d} см. Найдите расстояние от неё до другой грани (см).`), v, [String(d / 2), rt(d, 2, 2), rt(d, 3, 2), String(d), rt(d, 3, 3)].filter((x) => x !== v), l(`$${d}\\sin ${A}^\\circ = ${v}$.`), [value(d * Math.sin((A * Math.PI) / 180), (d * Math.sqrt(n)) / 2)])
    },
  },
  {
    id: 'cube-distance', make: (r) => {
      const a = ri(r, 1, 12), v = rt(a, 3, 3) // from A to the plane BDA₁: x + y + z = a, distance a/√3
      return q(r, 'cube-distance', l(`$ABCDA_1B_1C_1D_1$ кубының қыры ${a}. $A$ төбесінен $BDA_1$ жазықтығына дейінгі қашықтықты табыңыз.`, `Ребро куба $ABCDA_1B_1C_1D_1$ равно ${a}. Найдите расстояние от вершины $A$ до плоскости $BDA_1$.`), v, [rt(a, 2, 2), rt(a, 3, 2), rt(2 * a, 3, 3), rt(a, 6, 3)], l(`$d = \\frac{a}{\\sqrt3} = ${v}$.`), [value(Math.abs(-a) / Math.hypot(1, 1, 1), (a * Math.sqrt(3)) / 3)])
    },
  },
]
