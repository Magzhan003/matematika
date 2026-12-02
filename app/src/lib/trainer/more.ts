/**
 * More ЕНТ task types: numbers and logic, combinatorics and statistics, complex numbers, parameters, functions,
 * math literacy (operations, ciphers, counting figures, tables). Kinds of tasks that ЕНТ preparation books have;
 * the statements, numbers and wording are our own.
 */
import { frac, gcd, l, pick, q, ri, shuffle, value, type Rng, type TGen } from './kit'

const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1))
const C = (n: number, k: number) => fact(n) / fact(k) / fact(n - k)
const lcm = (a: number, b: number) => (a * b) / gcd(a, b)
const nums = (v: number, xs: number[]) => [...new Set(xs.filter((x) => x !== v && Number.isInteger(x)))].map(String)
const near = (v: number) => [v + 1, v - 1, v + 2, v * 2, v - 2, v + 3]
const g = (id: string, make: (r: Rng) => ReturnType<TGen['make']>): TGen => ({ id, make })
const t = (kz: string, ru: string) => l(kz, ru)

/* ---------- numbers ---------- */
export const numberGens: TGen[] = [
  g('digits-max', (r) => {
    const p = ri(r, 2, 9), s = ri(r, 2, 9), v = p * 9 + s * 8 > p * 8 + s * 9 ? p * 9 + s * 8 : p * 8 + s * 9
    if (p === s) throw new Error('same')
    return q(r, 'digits-max', t(`$a$ мен $b$ — әртүрлі цифрлар. $${p}a + ${s}b$ өрнегінің ең үлкен мәнін табыңыз.`, `$a$ и $b$ — различные цифры. Найдите наибольшее значение выражения $${p}a + ${s}b$.`), String(v), nums(v, [9 * (p + s), p * 9 + s * 9 - 1, Math.min(p * 9 + s * 8, p * 8 + s * 9), v - 1]),
      t(`Үлкен коэффициентке 9, екіншісіне 8 қоямыз: $${v}$.`, `Большему коэффициенту ставим 9, другому 8: $${v}$.`), [value(Math.max(p * 9 + s * 8, p * 8 + s * 9), v)])
  }),
  g('consec-sum', (r) => {
    const k = pick(r, [3, 4, 5]), a = ri(r, 8, 60), ev = r() < .4, step = ev ? 2 : 1, first = ev ? 2 * a : a, S = Array.from({ length: k }, (_, i) => first + i * step).reduce((x, y) => x + y), big = first + (k - 1) * step
    return q(r, 'consec-sum', t(`${k} қатар келген ${ev ? 'жұп ' : ''}натурал санның қосындысы ${S}. Ең үлкенін табыңыз.`, `Сумма ${k} последовательных ${ev ? 'чётных ' : ''}натуральных чисел равна ${S}. Найдите наибольшее из них.`), String(big), nums(big, [first, big + step, S / k, big - step]),
      t(`Ортасы: $${S} : ${k} = ${S / k}$, сандар $${first}, \\ldots, ${big}$.`, `Среднее: $${S} : ${k} = ${S / k}$, числа $${first}, \\ldots, ${big}$.`), [value(first * k + (step * k * (k - 1)) / 2, S)])
  }),
  g('last-digit', (r) => {
    const a = pick(r, [2, 3, 7, 8, 12, 13, 17, 18, 22, 27]), n = ri(r, 21, 99), cyc = [1, 2, 3, 4].map((i) => (a % 10) ** i % 10), v = cyc[(n - 1) % 4]
    return q(r, 'last-digit', t(`$${a}^{${n}}$ саны қандай цифрмен аяқталады?`, `Какой цифрой оканчивается число $${a}^{${n}}$?`), String(v), nums(v, [...new Set([...cyc, 1, 5, 9, 0])]),
      t(`Соңғы цифрлар 4 қадам сайын қайталанады: ${cyc.join(', ')}. $${n} = 4 \\cdot ${Math.floor((n - 1) / 4)} + ${((n - 1) % 4) + 1}$ → ${v}.`, `Последние цифры повторяются через 4: ${cyc.join(', ')}. $${n} = 4 \\cdot ${Math.floor((n - 1) / 4)} + ${((n - 1) % 4) + 1}$ → ${v}.`), [value(Number(BigInt(a) ** BigInt(n) % 10n), v)])
  }),
  g('lcm-word', (r) => {
    const [a, b] = pick(r, [[12, 18], [15, 20], [8, 12], [10, 15], [6, 9], [14, 21], [16, 24], [20, 30], [9, 12]]), m = lcm(a, b), h = ri(r, 8, 10)
    return q(r, 'lcm-word', t(`Бір автобус әр ${a} минут сайын, екіншісі әр ${b} минут сайын аялдамадан шығады. Сағат ${h}:00-де екеуі бірге шықты. Келесі жолы олар бірге неше минуттан кейін шығады?`, `Один автобус отходит от остановки каждые ${a} минут, другой каждые ${b} минут. В ${h}:00 они отошли вместе. Через сколько минут они снова отойдут вместе?`),
      String(m), nums(m, [a * b, a + b, gcd(a, b), m / 2, m + a]), t(`ЕКОЕ$(${a}; ${b}) = ${m}$.`, `НОК$(${a}; ${b}) = ${m}$.`), [value(lcm(a, b), m)])
  }),
  g('gcd-word', (r) => {
    const k = pick(r, [6, 8, 9, 12, 14, 15, 18]), a = k * pick(r, [2, 3, 5]), b = k * pick(r, [7, 4, 11]), d = gcd(a, b)
    return q(r, 'gcd-word', t(`${a} алма мен ${b} алмұрттан бірдей сыйлықтар жасау керек (бәрі қалдықсыз). Ең көп дегенде неше сыйлық шығады?`, `Из ${a} яблок и ${b} груш нужно составить одинаковые подарки (всё без остатка). Какое наибольшее число подарков получится?`),
      String(d), nums(d, [d / 2, d * 2, a + b, gcd(a, b) + 1, Math.min(a, b)]), t(`ЕҮОБ$(${a}; ${b}) = ${d}$.`, `НОД$(${a}; ${b}) = ${d}$.`), [value(d, gcd(a, b))])
  }),
  g('divisors', (r) => {
    const [a, b, c] = [pick(r, [1, 2, 3, 4]), pick(r, [0, 1, 2]), pick(r, [0, 1, 1, 2])], n = 2 ** a * 3 ** b * 5 ** c, v = (a + 1) * (b + 1) * (c + 1)
    let k = 0; for (let i = 1; i <= n; i++) if (n % i === 0) k++
    return q(r, 'divisors', t(`${n} санының неше натурал бөлгіші бар?`, `Сколько натуральных делителей у числа ${n}?`), String(v), nums(v, [v - 1, v + 1, v - 2, a + b + c, v * 2]),
      t(`$${n} = 2^{${a}}${b ? ` \\cdot 3^{${b}}` : ''}${c ? ` \\cdot 5^{${c}}` : ''}$ → $${[a, b, c].filter((x, i) => x || i === 0).map((x) => x + 1).join(' \\cdot ')} = ${v}$.`, `$${n} = 2^{${a}}${b ? ` \\cdot 3^{${b}}` : ''}${c ? ` \\cdot 5^{${c}}` : ''}$ → $${[a, b, c].filter((x, i) => x || i === 0).map((x) => x + 1).join(' \\cdot ')} = ${v}$.`), [value(k, v)])
  }),
  g('workers', (r) => {
    const a = ri(r, 3, 8), d = pick(r, [6, 8, 10, 12, 15, 18, 20, 24]), b = a * ri(r, 2, 3)
    if ((a * d) % b) throw new Error('whole')
    const v = (a * d) / b
    return q(r, 'workers', t(`${a} жұмысшы жұмысты ${d} күнде бітіреді. Сондай ${b} жұмысшы неше күнде бітіреді?`, `${a} рабочих выполняют работу за ${d} дней. За сколько дней её выполнят ${b} таких же рабочих?`), String(v), nums(v, [(d * b) / a, d - (b - a), d / 2, v + 1]),
      t(`Кері пропорционал: $\\frac{${a} \\cdot ${d}}{${b}} = ${v}$.`, `Обратная пропорциональность: $\\frac{${a} \\cdot ${d}}{${b}} = ${v}$.`), [value((a * d) / b, v)])
  }),
  g('map-scale', (r) => {
    const s = pick(r, [10000, 25000, 50000, 100000, 200000, 500000]), cm = ri(r, 2, 15), km = (s * cm) / 100000
    return q(r, 'map-scale', t(`Картаның масштабы $1 : ${s.toLocaleString('ru').replace(/\s/g, '\\,')}$. Картадағы ${cm} см жердегі неше километрге сәйкес?`, `Масштаб карты $1 : ${s.toLocaleString('ru').replace(/\s/g, '\\,')}$. Скольким километрам на местности соответствуют ${cm} см на карте?`),
      l(`${String(km).replace('.', ',')} км`), [km * 10, km / 10, km * 100, cm * s].filter((x) => x !== km).map((x) => l(`${String(Number(x.toFixed(4))).replace('.', ',')} км`)),
      t(`$${cm} \\cdot ${s} = ${cm * s}$ см $= ${String(km).replace('.', '{,}')}$ км.`, `$${cm} \\cdot ${s} = ${cm * s}$ см $= ${String(km).replace('.', '{,}')}$ км.`), [value(cm * s / 100000, km)])
  }),
]

/* ---------- combinatorics, probability, statistics ---------- */
const WORDS: [string, string][] = [['АНАНАС', 'АНАНАС'], ['КАРТА', 'КАРТА'], ['МАМА', 'МАМА'], ['БАЛАЛАР', 'БАЛАЛАР'], ['ТОТ', 'ТОТ'], ['КОЛОКОЛ', 'КОЛОКОЛ'], ['АЛМА', 'АЛМА'], ['ҚАЛА', 'ГОРА']]
export const countGens: TGen[] = [
  g('factorial', (r) => {
    const n = ri(r, 6, 12), k = ri(r, 2, 3), v = fact(n) / fact(n - k)
    return q(r, 'factorial', t(`Өрнектің мәнін табыңыз: $\\frac{${n}!}{${n - k}!}$`, `Найдите значение выражения $\\frac{${n}!}{${n - k}!}$`), String(v), nums(v, [n * k, v / k, n ** k, v + n]),
      t(`$${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')} = ${v}$.`, `$${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')} = ${v}$.`), [value(fact(n) / fact(n - k), v)])
  }),
  g('anagram', (r) => {
    const [kz, ru] = pick(r, WORDS), w = r() < .5 ? kz : ru, cnt = [...w].reduce<Record<string, number>>((a, c) => ((a[c] = (a[c] ?? 0) + 1), a), {}), v = fact(w.length) / Object.values(cnt).reduce((a, c) => a * fact(c), 1)
    return q(r, 'anagram', t(`«${w}» сөзінің әріптерін ауыстырып, неше түрлі әріптер тізбегін (мағынасыз да) құрауға болады?`, `Сколько различных последовательностей букв (в том числе бессмысленных) можно составить, переставляя буквы слова «${w}»?`), String(v), nums(v, [fact(w.length), v * 2, v / 2, fact(w.length - 1), v + w.length, v - 1]),
      t(`$\\frac{${w.length}!}{${Object.values(cnt).filter((c) => c > 1).map((c) => `${c}!`).join(' \\cdot ') || '1'}} = ${v}$.`, `$\\frac{${w.length}!}{${Object.values(cnt).filter((c) => c > 1).map((c) => `${c}!`).join(' \\cdot ') || '1'}} = ${v}$.`), [value(v, fact(w.length) / Object.values(cnt).reduce((a, c) => a * fact(c), 1))])
  }),
  g('handshake', (r) => {
    const n = ri(r, 5, 25), m = r() < .5, v = m ? C(n, 2) : n * (n - 1)
    return q(r, 'handshake', m ? t(`Кездесуге ${n} адам келді, әрқайсысы қалғандарымен бір реттен қол алысты. Барлығы неше рет қол алысу болды?`, `На встречу пришли ${n} человек, каждый пожал руку каждому один раз. Сколько было рукопожатий?`) : t(`Турнирге ${n} команда қатысты, әр екеуі бір-бірімен екі рет (үйде және қонақта) ойнады. Барлығы неше ойын болды?`, `В турнире ${n} команд, каждые две сыграли между собой дважды (дома и в гостях). Сколько всего игр?`),
      String(v), nums(v, [n * n, m ? n * (n - 1) : C(n, 2), v + n, v - 1]), t(m ? `$C_{${n}}^2 = \\frac{${n} \\cdot ${n - 1}}{2} = ${v}$.` : `$${n} \\cdot ${n - 1} = ${v}$.`, m ? `$C_{${n}}^2 = \\frac{${n} \\cdot ${n - 1}}{2} = ${v}$.` : `$${n} \\cdot ${n - 1} = ${v}$.`), [value(m ? (n * (n - 1)) / 2 : n * (n - 1), v)])
  }),
  g('dice-sum', (r) => {
    const s = ri(r, 3, 11); let k = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) k++
    const v = frac(k, 36)
    return q(r, 'dice-sum', t(`Екі ойын сүйегі лақтырылды. Түскен ұпайлар қосындысының ${s}-ке тең болу ықтималдығын табыңыз.`, `Бросили две игральные кости. Найдите вероятность того, что сумма очков равна ${s}.`), v, [frac(k, 6), frac(k + 1, 36), frac(1, 12 - Math.abs(7 - s)), frac(s, 36), frac(k, 12)].filter((x) => x !== v),
      t(`Барлығы 36 жағдай, қолайлысы ${k}: $\\frac{${k}}{36}$.`, `Всего 36 исходов, благоприятных ${k}: $\\frac{${k}}{36}$.`), [value(k / 36, k / 36)])
  }),
  g('two-draws', (r) => {
    const a = ri(r, 2, 7), b = ri(r, 2, 7), n = a + b, v = frac(a * (a - 1), n * (n - 1))
    return q(r, 'two-draws', t(`Қорапта ${a} ақ және ${b} қара шар бар. Қайтармай екі шар алынды. Екеуі де ақ болу ықтималдығы:`, `В коробке белых шаров: ${a}, чёрных: ${b}. Не возвращая, вынули два шара. Вероятность того, что оба белые:`), v, [frac(a * a, n * n), frac(a, n), frac(2 * a, n * (n - 1)), frac((a - 1) * b, n * (n - 1)), frac(C(a, 2), n)].filter((x) => x !== v),
      t(`$\\frac{${a}}{${n}} \\cdot \\frac{${a - 1}}{${n - 1}} = ${v}$.`, `$\\frac{${a}}{${n}} \\cdot \\frac{${a - 1}}{${n - 1}} = ${v}$.`), [value((a * (a - 1)) / (n * (n - 1)), (C(a, 2)) / C(n, 2))])
  }),
  g('dirichlet', (r) => {
    const k = ri(r, 2, 5), m = ri(r, 2, 4), v = k * (m - 1) + 1
    return q(r, 'dirichlet', t(`Қапшықта ${k} түсті шарлар көп. Бір түсті ${m} шар міндетті түрде болуы үшін қарамай ең кемі неше шар алу керек?`, `В мешке много шаров ${k} цветов. Какое наименьшее число шаров надо взять не глядя, чтобы среди них наверняка было ${m} шара одного цвета?`), String(v), nums(v, [k * m, k * m + 1, v - 1, k + m]),
      t(`Ең нашар жағдай: әр түстен ${m - 1} шар, барлығы ${k * (m - 1)}; тағы біреуі: ${v}.`, `Худший случай: по ${m - 1} шара каждого цвета, всего ${k * (m - 1)}; ещё один: ${v}.`), [value(k * (m - 1) + 1, v)])
  }),
  g('mean-missing', (r) => {
    const n = ri(r, 4, 6), xs = Array.from({ length: n - 1 }, () => ri(r, 2, 20)), m = ri(r, 6, 16), x = m * n - xs.reduce((a, b) => a + b)
    if (x < 1 || x > 40) throw new Error('range')
    return q(r, 'mean-missing', t(`${n} санның арифметикалық ортасы ${m}. Олардың ${n - 1}-уі: ${xs.join('; ')}. Қалған санды табыңыз.`, `Среднее арифметическое ${n} чисел равно ${m}. ${n - 1} из них: ${xs.join('; ')}. Найдите оставшееся число.`), String(x), nums(x, near(x).concat([m])),
      t(`$${m} \\cdot ${n} - (${xs.join(' + ')}) = ${x}$.`, `$${m} \\cdot ${n} - (${xs.join(' + ')}) = ${x}$.`), [value((xs.reduce((a, b) => a + b) + x) / n, m)])
  }),
  g('median-mode', (r) => {
    const n = pick(r, [6, 7, 8]), xs = Array.from({ length: n }, () => ri(r, 1, 12)), s = [...xs].sort((a, b) => a - b), med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2
    const c = s.reduce<Record<number, number>>((a, x) => ((a[x] = (a[x] ?? 0) + 1), a), {}), top = Math.max(...Object.values(c)), modes = Object.keys(c).filter((k) => c[+k] === top)
    const m = r() < .5 && modes.length === 1 && top > 1
    const v = m ? Number(modes[0]) : med, sv = String(v).replace('.', ',')
    return q(r, 'median-mode', m ? t(`Қатардың модасын табыңыз: ${xs.join('; ')}`, `Найдите моду ряда: ${xs.join('; ')}`) : t(`Қатардың медианасын табыңыз: ${xs.join('; ')}`, `Найдите медиану ряда: ${xs.join('; ')}`), l(sv),
      [med, s[0], s[n - 1], xs.reduce((a, b) => a + b) / n, s[n - 1] - s[0], v + 1].filter((x) => x !== v).map((x) => l(String(Number(x.toFixed(2))).replace('.', ','))),
      t(`Ретпен: ${s.join('; ')}.`, `По порядку: ${s.join('; ')}.`), [value(v, m ? Number(modes[0]) : med)])
  }),
  g('expect', (r) => {
    const x = [ri(r, -3, 1), ri(r, 2, 5), ri(r, 6, 9)], a = ri(r, 1, 5), b = ri(r, 1, 8 - a), p = [a / 10, b / 10, (10 - a - b) / 10], v = Number(x.reduce((s, y, i) => s + y * p[i], 0).toFixed(4))
    const d = (z: number) => String(Number(z.toFixed(4))).replace('.', '{,}')
    return q(r, 'expect', t(`Кездейсоқ шаманың үлестірім заңы: $X$: ${x.join('; ')}, $P$: ${p.map((z) => String(z).replace('.', ',')).join('; ')}. $M(X)$ табыңыз.`, `Закон распределения: $X$: ${x.join('; ')}, $P$: ${p.map((z) => String(z).replace('.', ',')).join('; ')}. Найдите $M(X)$.`), d(v),
      [x.reduce((s, y) => s + y, 0) / 3, v + 1, v - .5, v * 2, x[2] * p[2]].filter((z) => Math.abs(z - v) > 1e-9).map(d), t(`$${x.map((y, i) => `${y < 0 ? `(${y})` : y} \\cdot ${d(p[i])}`).join(' + ')} = ${d(v)}$.`, `$${x.map((y, i) => `${y < 0 ? `(${y})` : y} \\cdot ${d(p[i])}`).join(' + ')} = ${d(v)}$.`), [value(x.reduce((s, y, i) => s + y * p[i], 0), v)])
  }),
]

/* ---------- complex numbers ---------- */
const cx = (a: number, b: number) => `${a || (b ? '' : '0')}${b === 0 ? '' : a ? (b < 0 ? ' - ' : ' + ') : b < 0 ? '-' : ''}${b === 0 ? '' : Math.abs(b) === 1 ? 'i' : `${Math.abs(b)}i`}`
export const complexGens: TGen[] = [
  g('i-power', (r) => {
    const n = ri(r, 10, 2030), k = ri(r, 2, 9), opts = [`${k}`, `${k}i`, `-${k}`, `-${k}i`], right = opts[n % 4]
    return q(r, 'i-power', t(`Есептеңіз: $${k}i^{${n}}$`, `Вычислите: $${k}i^{${n}}$`), right, [...opts.filter((x) => x !== right), `${k * n}`],
      t(`$${n} = 4 \\cdot ${Math.floor(n / 4)} + ${n % 4}$, сондықтан $i^{${n}} = i^{${n % 4}}$.`, `$${n} = 4 \\cdot ${Math.floor(n / 4)} + ${n % 4}$, поэтому $i^{${n}} = i^{${n % 4}}$.`), [value(Math.round(Math.cos((n * Math.PI) / 2)) + 2 * Math.round(Math.sin((n * Math.PI) / 2)), [1, 2, -1, -2][n % 4])])
  }),
  g('cx-mod', (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25], [9, 12, 15], [12, 16, 20]]), sa = pick(r, [1, -1]), sb = pick(r, [1, -1])
    return q(r, 'cx-mod', t(`$z = ${cx(sa * a, sb * b)}$ санының модулін табыңыз.`, `Найдите модуль числа $z = ${cx(sa * a, sb * b)}$.`), String(c), nums(c, [a + b, c * c, Math.abs(a - b), c + 1]),
      t(`$|z| = \\sqrt{${a * a} + ${b * b}} = ${c}$.`, `$|z| = \\sqrt{${a * a} + ${b * b}} = ${c}$.`), [value(Math.hypot(a, b), c)])
  }),
  g('cx-mul', (r) => {
    const a = ri(r, -5, 5), b = nz(r, -5, 5), c = ri(r, -5, 5), d = nz(r, -5, 5), re = a * c - b * d, im = a * d + b * c, m = r() < .5, v = m ? re : im
    return q(r, 'cx-mul', m ? t(`$(${cx(a, b)})(${cx(c, d)})$ көбейтіндісінің нақты бөлігін табыңыз.`, `Найдите действительную часть произведения $(${cx(a, b)})(${cx(c, d)})$.`) : t(`$(${cx(a, b)})(${cx(c, d)})$ көбейтіндісінің жорамал бөлігін табыңыз.`, `Найдите мнимую часть произведения $(${cx(a, b)})(${cx(c, d)})$.`),
      String(v), nums(v, [a * c + b * d, a * c, a * d - b * c, m ? im : re, v + 2]), t(`$(${cx(a, b)})(${cx(c, d)}) = ${cx(re, im)}$, мұнда $i^2 = -1$.`, `$(${cx(a, b)})(${cx(c, d)}) = ${cx(re, im)}$, здесь $i^2 = -1$.`), [value(v, m ? a * c - b * d : a * d + b * c)])
  }),
  g('cx-equal', (r) => {
    const x = nz(r, -6, 6), s = ri(r, 2, 4), Y = nz(r, -5, 5), y = -(s - 1) * Y, k = ri(r, 2, 4), v = x + Y
    return q(r, 'cx-equal', t(`$${k}x + (y ${y < 0 ? '+' : '-'} ${Math.abs(y)})i = ${k * x} + ${s}yi$ теңдігі орындалса, $x + y$ мәнін табыңыз.`, `Найдите $x + y$, если $${k}x + (y ${y < 0 ? '+' : '-'} ${Math.abs(y)})i = ${k * x} + ${s}yi$.`),
      String(v), nums(v, [x - Y, x + y, x, k * x + Y, v + 1]), t(`Нақты бөліктер: $x = ${x}$. Жорамал бөліктер: $y - (${y}) = ${s}y$, $y = ${Y}$.`, `Действительные части: $x = ${x}$. Мнимые части: $y - (${y}) = ${s}y$, $y = ${Y}$.`), [value(Y - y, s * Y)])
  }),
  g('cx-roots', (r) => {
    const a = ri(r, -6, 6), b = ri(r, 1, 6), p = -2 * a, c = a * a + b * b
    return q(r, 'cx-roots', t(`$x^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)}x + ${c} = 0$ теңдеуінің түбірлері:`.replace('+ 0x ', ''), `Корни уравнения $x^2 ${p < 0 ? '-' : '+'} ${Math.abs(p)}x + ${c} = 0$:`.replace('+ 0x ', '')),
      `${a ? `${a} ` : ''}\\pm ${b === 1 ? '' : b}i`, [`${a ? `${-a} ` : ''}\\pm ${b === 1 ? '' : b}i`, `${a ? `${a} ` : ''}\\pm ${b * 2}i`, `${a ? `${a} ` : ''}\\pm ${b + 1}i`, `\\pm ${Math.abs(a) + b}`],
      t(`$D = ${p * p} - ${4 * c} = ${-4 * b * b}$, $x = \\frac{${-p} \\pm ${2 * b}i}{2}$.`, `$D = ${p * p} - ${4 * c} = ${-4 * b * b}$, $x = \\frac{${-p} \\pm ${2 * b}i}{2}$.`), [value(p * p - 4 * c, -4 * b * b)])
  }),
]

/* ---------- parameters ---------- */
export const paramGens: TGen[] = [
  g('lin-param', (r) => {
    const k = ri(r, 2, 7), b = ri(r, 1, 9), c = nz(r, -9, 9)
    return q(r, 'lin-param', t(`$a$-ның қандай мәнінде $(a - ${k})x = ${b}$ теңдеуінің шешімі болмайды?`, `При каком $a$ уравнение $(a - ${k})x = ${b}$ не имеет решений?`), String(k), nums(k, [-k, b, k + b, 0, c]),
      t(`$a - ${k} = 0$ болғанда $0 \\cdot x = ${b}$ — шешімі жоқ.`, `При $a - ${k} = 0$: $0 \\cdot x = ${b}$ — решений нет.`), [value(k, k)])
  }),
  g('quad-param', (r) => {
    const m = ri(r, 1, 9) * pick(r, [1, -1]), c = m * m
    return q(r, 'quad-param', t(`$x^2 + px + ${c} = 0$ теңдеуінің бір ғана түбірі болатын $p$-ның оң мәнін табыңыз.`, `Найдите положительное значение $p$, при котором уравнение $x^2 + px + ${c} = 0$ имеет единственный корень.`), String(2 * Math.abs(m)), nums(2 * Math.abs(m), [c, Math.abs(m), 4 * Math.abs(m), 2 * c, Math.abs(m) + 2]),
      t(`$D = p^2 - ${4 * c} = 0$, $p = ${2 * Math.abs(m)}$.`, `$D = p^2 - ${4 * c} = 0$, $p = ${2 * Math.abs(m)}$.`), [value((2 * Math.abs(m)) ** 2 - 4 * c, 0)])
  }),
  g('vieta-sq', (r) => {
    const x1 = nz(r, -7, 7), x2 = nz(r, -7, 7), s = x1 + x2, p = x1 * x2, v = s * s - 2 * p
    return q(r, 'vieta-sq', t(`$x^2 ${s > 0 ? '-' : '+'} ${Math.abs(s)}x ${p < 0 ? '-' : '+'} ${Math.abs(p)} = 0$ теңдеуінің түбірлері $x_1$, $x_2$. $x_1^2 + x_2^2$ табыңыз.`.replace(/[+-] 0x /, ''), `Корни уравнения $x^2 ${s > 0 ? '-' : '+'} ${Math.abs(s)}x ${p < 0 ? '-' : '+'} ${Math.abs(p)} = 0$ — $x_1$, $x_2$. Найдите $x_1^2 + x_2^2$.`.replace(/[+-] 0x /, '')),
      String(v), nums(v, [s * s + 2 * p, s * s, s * s - p, v + 2, 2 * p]), t(`$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = ${s * s} - ${2 * p < 0 ? `(${2 * p})` : 2 * p} = ${v}$.`, `$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = ${s * s} - ${2 * p < 0 ? `(${2 * p})` : 2 * p} = ${v}$.`), [value(x1 * x1 + x2 * x2, v)])
  }),
  g('ineq-param', (r) => {
    const a = ri(r, 1, 9), m = r() < .5
    return q(r, 'ineq-param', m ? t(`$m$-нің қандай ең кіші бүтін мәнінде $x^2 + ${2 * a}x + m > 0$ теңсіздігі барлық $x$ үшін орындалады?`, `При каком наименьшем целом $m$ неравенство $x^2 + ${2 * a}x + m > 0$ верно при всех $x$?`) : t(`$m$-нің қандай ең үлкен бүтін мәнінде $x^2 + ${2 * a}x + m = 0$ теңдеуінің екі түбірі бар?`, `При каком наибольшем целом $m$ уравнение $x^2 + ${2 * a}x + m = 0$ имеет два корня?`),
      String(m ? a * a + 1 : a * a - 1), nums(m ? a * a + 1 : a * a - 1, [a * a, 2 * a, a * a + 2, a * a - 2, 4 * a * a]), t(`$D = ${4 * a * a} - 4m$; ${m ? `$D < 0$, $m > ${a * a}$` : `$D > 0$, $m < ${a * a}$`}.`, `$D = ${4 * a * a} - 4m$; ${m ? `$D < 0$, $m > ${a * a}$` : `$D > 0$, $m < ${a * a}$`}.`), [value(m ? a * a + 1 : a * a - 1, m ? a * a + 1 : a * a - 1)])
  }),
]
function nz(r: Rng, a: number, b: number) { let x = 0; while (!x) x = ri(r, a, b); return x }

/* ---------- functions ---------- */
export const fnMoreGens: TGen[] = [
  g('arcsin-domain', (r) => {
    const k = ri(r, 2, 6), b = ri(r, -6, 6), lo = b - k, hi = b + k, f = pick(r, ['\\arcsin', '\\arccos'])
    return q(r, 'arcsin-domain', t(`$y = ${f}\\frac{x ${b > 0 ? '-' : '+'} ${Math.abs(b)}}{${k}}$ функциясының анықталу облысы:`.replace(/x [+-] 0/, 'x'), `Область определения функции $y = ${f}\\frac{x ${b > 0 ? '-' : '+'} ${Math.abs(b)}}{${k}}$:`.replace(/x [+-] 0/, 'x')),
      `[${lo};\\ ${hi}]`, [`[${-k};\\ ${k}]`, `(${lo};\\ ${hi})`, `[${lo - b};\\ ${hi + b}]`, `[-1;\\ 1]`, `[${lo + 1};\\ ${hi - 1}]`], t(`$-1 \\le \\frac{x - (${b})}{${k}} \\le 1$, $${lo} \\le x \\le ${hi}$.`, `$-1 \\le \\frac{x - (${b})}{${k}} \\le 1$, $${lo} \\le x \\le ${hi}$.`), [value(hi - lo, 2 * k)])
  }),
  g('table-comp', (r) => {
    const a = ri(r, 2, 3), b = ri(r, -2, 3), c = ri(r, 1, 2), d = ri(r, 0, 3), x = ri(r, 0, 3), f = (u: number) => a * u + b, h = (u: number) => c * u + d, v = f(h(x))
    const xs = Array.from({ length: 9 }, (_, i) => i)
    if (h(x) > 8 || h(x) < 0) throw new Error('out of table')
    return q(r, 'table-comp', t(`Функциялар кестемен берілген. $f(g(${x}))$ табыңыз. $x$: ${xs.join(', ')}; $f(x)$: ${xs.map(f).join(', ')}; $g(x)$: ${xs.map(h).join(', ')}.`, `Функции заданы таблицей. Найдите $f(g(${x}))$. $x$: ${xs.join(', ')}; $f(x)$: ${xs.map(f).join(', ')}; $g(x)$: ${xs.map(h).join(', ')}.`),
      String(v), nums(v, [h(f(x)), f(x), h(x), v + a, f(x) + h(x)]), t(`$g(${x}) = ${h(x)}$, $f(${h(x)}) = ${v}$.`, `$g(${x}) = ${h(x)}$, $f(${h(x)}) = ${v}$.`), [value(v, a * (c * x + d) + b)])
  }),
  g('inverse-fn', (r) => {
    const k = ri(r, 2, 6), b = nz(r, -9, 9), y = ri(r, -5, 9) * k + b, v = (y - b) / k
    return q(r, 'inverse-fn', t(`$f(x) = ${k}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. Кері функцияның $f^{-1}(${y})$ мәнін табыңыз.`, `$f(x) = ${k}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$. Найдите значение обратной функции $f^{-1}(${y})$.`), String(v), nums(v, [k * y + b, (y + b) / k, y / k, v + 1, v - 1, -v]),
      t(`$f^{-1}(x) = \\frac{x - (${b})}{${k}}$, $f^{-1}(${y}) = ${v}$.`, `$f^{-1}(x) = \\frac{x - (${b})}{${k}}$, $f^{-1}(${y}) = ${v}$.`), [value(k * v + b, y)])
  }),
  g('even-odd-fn', (r) => {
    const cases: [string, number][] = [['x^4 - 3x^2', 0], ['x^3 + 2x', 1], ['x^2 + x', 2], ['\\cos 2x + x^2', 0], ['\\sin x \\cdot x^2', 1], ['|x| + 5', 0], ['x^5 - x', 1], ['x^3 + 1', 2], ['\\frac{x}{x^2 + 1}', 1], ['2^x', 2]], [f, k] = pick(r, cases), N = [t('жұп', 'чётная'), t('тақ', 'нечётная'), t('жұп та, тақ та емес', 'ни чётная, ни нечётная'), t('периодты', 'периодическая')]
    return q(r, 'even-odd-fn', t(`$f(x) = ${f}$ функциясы:`, `Функция $f(x) = ${f}$:`), N[k], N.filter((_, i) => i !== k), t('$f(-x)$-ті $f(x)$-пен салыстырамыз.', 'Сравниваем $f(-x)$ с $f(x)$.'), [value(k, k)])
  }),
]

/* ---------- trig in a right triangle ---------- */
export const rightTrigGens: TGen[] = [
  g('right-ratio', (r) => {
    const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), m = ri(r, 0, 2)
    const ex = [[`\\sin\\alpha \\cdot \\operatorname{tg}\\beta`, frac(a * b, c * a), (a / c) * (b / a)], [`\\cos\\alpha + \\sin\\beta`, frac(2 * b, c), (2 * b) / c], [`\\operatorname{tg}\\alpha \\cdot \\operatorname{ctg}\\beta`, frac(a * a, b * b), (a / b) * (a / b)]][m] as [string, string, number]
    return q(r, 'right-ratio', t(`$ABC$ тікбұрышты үшбұрышында ($\\angle C = 90^\\circ$) $BC = ${a}$, $AC = ${b}$, $\\angle A = \\alpha$, $\\angle B = \\beta$. $${ex[0]}$ мәнін табыңыз.`, `В прямоугольном треугольнике $ABC$ ($\\angle C = 90^\\circ$) $BC = ${a}$, $AC = ${b}$, $\\angle A = \\alpha$, $\\angle B = \\beta$. Найдите $${ex[0]}$.`),
      ex[1], [frac(a, c), frac(b, c), frac(a, b), frac(b, a), frac(c, a)].filter((x) => x !== ex[1]), t(`$AB = \\sqrt{${a * a} + ${b * b}} = ${c}$.`, `$AB = \\sqrt{${a * a} + ${b * b}} = ${c}$.`), [value(Math.hypot(a, b), c)])
  }),
  g('deg-rad', (r) => {
    const d = pick(r, [15, 18, 20, 36, 45, 54, 72, 75, 108, 135, 150, 210, 225, 240, 300, 330]), g2 = gcd(d, 180), p = d / g2, qq = 180 / g2
    const rad = (a: number, b: number) => { const h = gcd(a, b), x = a / h, y = b / h; return y === 1 ? `${x === 1 ? '' : x}\\pi` : `\\frac{${x === 1 ? '' : x}\\pi}{${y}}` }
    const tex = rad(p, qq)
    return q(r, 'deg-rad', t(`${d}° бұрышты радианмен өрнектеңіз.`, `Выразите угол ${d}° в радианах.`), tex, [rad(qq, p), rad(p, 2 * qq), rad(p + 1, qq), rad(2 * p, qq), rad(p, qq + 1)].filter((x) => x !== tex),
      t(`$${d}^\\circ = \\frac{${d}\\pi}{180} = ${tex}$.`, `$${d}^\\circ = \\frac{${d}\\pi}{180} = ${tex}$.`), [value(p / qq, d / 180)])
  }),
]

/* ---------- math literacy: operations, time zones, ciphers, figures, tables ---------- */
const word = (r: Rng) => pick(r, ['ТАРАҚ', 'ҚАЛАМ', 'САРАЙ', 'БАЛЫҚ', 'ТАСТАР', 'ҚАЗАҚ', 'АЛТАЙ', 'САМАЛ'])
export const literacyGens: TGen[] = [
  g('custom-op', (r) => {
    const p = ri(r, 2, 4), a = ri(r, 1, 9), s = ri(r, 2, 5), b = ri(r, 1, 12), x = ri(r, 2, 15), y1 = p * x + a, y2 = s * y1 - b
    return q(r, 'custom-op', t(`Жаңа амалдар: $\\sigma$ — санды ${p}-ке көбейтіп, ${a}-ді қосу; $\\lambda$ — санды ${s}-ке көбейтіп, ${b}-ні азайту. ${x} санына алдымен $\\sigma$, сосын $\\lambda$ қолданылды. Нәтиже неге тең?`, `Новые операции: $\\sigma$ — умножить число на ${p} и прибавить ${a}; $\\lambda$ — умножить на ${s} и вычесть ${b}. К числу ${x} применили сначала $\\sigma$, затем $\\lambda$. Чему равен результат?`),
      String(y2), nums(y2, [p * (s * x - b) + a, y1, y2 + b, s * x - b, y2 - s]), t(`$\\sigma: ${p} \\cdot ${x} + ${a} = ${y1}$; $\\lambda: ${s} \\cdot ${y1} - ${b} = ${y2}$.`, `$\\sigma: ${p} \\cdot ${x} + ${a} = ${y1}$; $\\lambda: ${s} \\cdot ${y1} - ${b} = ${y2}$.`), [value(s * (p * x + a) - b, y2)])
  }),
  g('custom-op-back', (r) => {
    const p = ri(r, 2, 4), a = ri(r, 1, 9), s = ri(r, 2, 5), b = ri(r, 1, 12), x = ri(r, 2, 15), y = s * (p * x + a) - b
    return q(r, 'custom-op-back', t(`$\\sigma$ — санды ${p}-ке көбейтіп, ${a}-ді қосу; $\\lambda$ — санды ${s}-ке көбейтіп, ${b}-ні азайту. Ізделген санға $\\sigma$, сосын $\\lambda$ қолданғанда ${y} шықты. Ізделген санды табыңыз.`, `$\\sigma$ — умножить число на ${p} и прибавить ${a}; $\\lambda$ — умножить на ${s} и вычесть ${b}. К искомому числу применили $\\sigma$, затем $\\lambda$ и получили ${y}. Найдите искомое число.`),
      String(x), nums(x, [x + 1, x - 1, (y + b) / s, x * 2, x + 2]), t(`Кері қадамдар: $(${y} + ${b}) : ${s} = ${p * x + a}$; $(${p * x + a} - ${a}) : ${p} = ${x}$.`, `Обратные шаги: $(${y} + ${b}) : ${s} = ${p * x + a}$; $(${p * x + a} - ${a}) : ${p} = ${x}$.`), [value(s * (p * x + a) - b, y)])
  }),
  g('time-zone', (r) => {
    const cities: [string, string, number, string][] = [['Лондон', 'Лондон', 0, 'Лондонда'], ['Мәскеу', 'Москва', 3, 'Мәскеуде'], ['Астана', 'Астана', 5, 'Астанада'], ['Пекин', 'Пекин', 8, 'Пекинде'], ['Токио', 'Токио', 9, 'Токиода'], ['Нью-Йорк', 'Нью-Йорк', -5, 'Нью-Йоркте'], ['Дубай', 'Дубай', 4, 'Дубайда']]
    const [A, B] = shuffle(r, cities).slice(0, 2), h = ri(r, 0, 23), m = pick(r, [0, 10, 15, 30, 45]), x = ((h - A[2] + B[2]) % 24 + 24) % 24, hh = (u: number) => `${String(u).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    return q(r, 'time-zone', t(`Уақыт белдеуі: ${A[0]} — UTC${A[2] >= 0 ? '+' : ''}${A[2]}, ${B[0]} — UTC${B[2] >= 0 ? '+' : ''}${B[2]}. ${A[3]} сағат ${hh(h)} болғанда ${B[3]} сағат неше?`, `Часовые пояса: ${A[1]} — UTC${A[2] >= 0 ? '+' : ''}${A[2]}, ${B[1]} — UTC${B[2] >= 0 ? '+' : ''}${B[2]}. Когда в городе ${A[1]} ${hh(h)}, сколько времени в городе ${B[1]}?`),
      l(hh(x)), [((h + A[2] - B[2]) % 24 + 24) % 24, (x + 1) % 24, (x + 23) % 24, h].filter((u) => u !== x).map((u) => l(hh(u))), t(`Айырма: ${B[2] - A[2]} сағ → ${hh(x)}.`, `Разница: ${B[2] - A[2]} ч → ${hh(x)}.`), [value(((h - A[2] + B[2]) % 24 + 24) % 24, x)])
  }),
  g('cipher', (r) => {
    const w = word(r), letters = [...new Set(w)], digits = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, letters.length), code = (s: string) => [...s].map((c) => digits[letters.indexOf(c)]).join('')
    const parts = [w.slice(0, 3), w.slice(2)], other = shuffle(r, letters).join('').slice(0, 4)
    const right = code(w), wrongs = [code([...w].reverse().join('')), code(other), right.slice(0, -1) + ((Number(right.slice(-1)) % 9) + 1), right[1] + right[0] + right.slice(2)]
    return q(r, 'cipher', t(`Әр әріп бір цифрмен шифрланған: ${parts.map((p) => `${p} = ${code(p)}`).join(', ')}. «${w}» сөзінің шифры қандай?`, `Каждая буква заменена цифрой: ${parts.map((p) => `${p} = ${code(p)}`).join(', ')}. Каков шифр слова «${w}»?`),
      l(right), wrongs.filter((x) => x !== right).map((x) => l(x)), t('Әр әріптің цифрын бөліктерден аламыз.', 'Цифру каждой буквы берём из частей.'), [value(right.length, w.length)])
  }),
  g('star-rule', (r) => {
    const m = ri(r, 0, 3), rule = [(a: number, b: number) => a * b + a, (a: number, b: number) => a * a - b, (a: number, b: number) => (a + b) * 2, (a: number, b: number) => a ** b][m]
    const ps = Array.from({ length: 4 }, () => [ri(r, 2, m === 3 ? 4 : 9), ri(r, 1, m === 3 ? 3 : 9)])
    const [a, b] = ps[3], v = rule(a, b)
    return q(r, 'star-rule', t(`Заңдылықты тауып, «?» орнына санды қойыңыз: ${ps.slice(0, 3).map(([x, y]) => `$${x} \\star ${y} = ${rule(x, y)}$`).join('; ')}; $${a} \\star ${b} = ?$`, `Найдите закономерность и число вместо «?»: ${ps.slice(0, 3).map(([x, y]) => `$${x} \\star ${y} = ${rule(x, y)}$`).join('; ')}; $${a} \\star ${b} = ?$`),
      String(v), nums(v, [a * b, a + b, v + a, v - b, a * a + b]), t(['$a \\star b = ab + a$', '$a \\star b = a^2 - b$', '$a \\star b = 2(a + b)$', '$a \\star b = a^b$'][m] + '.', ['$a \\star b = ab + a$', '$a \\star b = a^2 - b$', '$a \\star b = 2(a + b)$', '$a \\star b = a^b$'][m] + '.'), [value(rule(a, b), v)])
  }),
  g('count-triangles', (r) => {
    const n = ri(r, 2, 7), v = ((n + 1) * (n + 2)) / 2
    return q(r, 'count-triangles', t(`Үшбұрыштың бір төбесінен қарсы қабырғаға ${n} кесінді жүргізілді. Суретте барлығы неше үшбұрыш бар?`, `Из одной вершины треугольника к противоположной стороне провели ${n} отрезка. Сколько всего треугольников на рисунке?`), String(v), nums(v, [n + 1, 2 * n + 1, v - 1, (n + 1) ** 2]),
      t(`Табанда ${n + 2} нүкте, кез келген екеуі бір үшбұрыш береді: $C_{${n + 2}}^2 = ${v}$.`, `На основании ${n + 2} точек, любые две дают треугольник: $C_{${n + 2}}^2 = ${v}$.`), [value(C(n + 2, 2), v)])
  }),
  g('count-rects', (r) => {
    const a = ri(r, 2, 5), b = ri(r, 2, 6), sq = r() < .5
    let v = 0; for (let k = 1; k <= Math.min(a, b); k++) v += (a - k + 1) * (b - k + 1)
    const rect = C(a + 1, 2) * C(b + 1, 2), ans = sq ? v : rect
    return q(r, 'count-rects', sq ? t(`${a} × ${b} тор көзді тіктөртбұрышта барлығы неше квадрат бар (барлық өлшемдегі)?`, `Сколько всего квадратов (всех размеров) в клетчатом прямоугольнике ${a} × ${b}?`) : t(`${a} × ${b} тор көзді тіктөртбұрышта барлығы неше тіктөртбұрыш бар (квадраттарды қоса)?`, `Сколько всего прямоугольников (включая квадраты) в клетчатом прямоугольнике ${a} × ${b}?`),
      String(ans), nums(ans, [a * b, sq ? rect : v, ans + a, a * b + 1, ans - 1]), t(sq ? `Өлшемі бойынша: ${Array.from({ length: Math.min(a, b) }, (_, i) => (a - i) * (b - i)).join(' + ')} = ${v}.` : `$C_{${a + 1}}^2 \\cdot C_{${b + 1}}^2 = ${C(a + 1, 2)} \\cdot ${C(b + 1, 2)} = ${rect}$.`, sq ? `По размерам: ${Array.from({ length: Math.min(a, b) }, (_, i) => (a - i) * (b - i)).join(' + ')} = ${v}.` : `$C_{${a + 1}}^2 \\cdot C_{${b + 1}}^2 = ${C(a + 1, 2)} \\cdot ${C(b + 1, 2)} = ${rect}$.`), [value(ans, sq ? v : rect)])
  }),
  g('table-gap', (r) => {
    const k = ri(r, 2, 9), b = nz(r, -6, 8), x = [ri(r, 1, 4), ri(r, 5, 8), ri(r, 9, 12)], y = x.map((u) => k * u + b), hide = ri(r, 1, 2)
    return q(r, 'table-gap', t(`Кестеде әр жолдағы $y$ саны $x$-тен бір ереже бойынша шығады: ${x.map((u, i) => `$x = ${u}$ → $y = ${i === hide ? '?' : y[i]}$`).join('; ')}. «?» орнындағы сан:`, `В таблице $y$ получается из $x$ по одному правилу: ${x.map((u, i) => `$x = ${u}$ → $y = ${i === hide ? '?' : y[i]}$`).join('; ')}. Число вместо «?»:`),
      String(y[hide]), nums(y[hide], [y[hide] + k, y[hide] - k, x[hide] * k, y[hide] + 1]), t(`Ереже: $y = ${k}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$.`, `Правило: $y = ${k}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$.`), [value(k * x[hide] + b, y[hide])])
  }),
  g('figure-seq', (r) => {
    const a = ri(r, 3, 6), d = ri(r, 2, 5), n = ri(r, 7, 15), v = a + (n - 1) * d
    return q(r, 'figure-seq', t(`1-суретте ${a} сіріңке, әр келесі суретте ${d} сіріңке артық. ${n}-суретте неше сіріңке болады?`, `На 1-м рисунке спичек: ${a}, на каждом следующем на ${d} больше. Сколько спичек на ${n}-м рисунке?`), String(v), nums(v, [a + n * d, v - d, a * n, n * d]),
      t(`$a_{${n}} = ${a} + ${n - 1} \\cdot ${d} = ${v}$.`, `$a_{${n}} = ${a} + ${n - 1} \\cdot ${d} = ${v}$.`), [value(a + (n - 1) * d, v)])
  }),
  g('net-cube', (r) => {
    const n = ri(r, 3, 9), m = ri(r, 0, 2), v = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2)][m]
    return q(r, 'net-cube', [t(`Қыры ${n} см текшенің беті боялып, қыры 1 см кішкене текшелерге кесілді. Бірде-бір жағы боялмаған текшелер нешеу?`, `Куб с ребром ${n} см покрасили снаружи и разрезали на кубики с ребром 1 см. Сколько кубиков совсем не окрашено?`), t(`Қыры ${n} см текшенің беті боялып, қыры 1 см текшелерге кесілді. Дәл бір жағы боялған текшелер нешеу?`, `Куб с ребром ${n} см покрасили снаружи и разрезали на кубики с ребром 1 см. У скольких кубиков окрашена ровно одна грань?`), t(`Қыры ${n} см текшенің беті боялып, қыры 1 см текшелерге кесілді. Дәл екі жағы боялған текшелер нешеу?`, `Куб с ребром ${n} см покрасили снаружи и разрезали на кубики с ребром 1 см. У скольких кубиков окрашены ровно две грани?`)][m],
      String(v), nums(v, [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8, n ** 3 - (n - 2) ** 3].filter((x) => x > 0)), t(['Ішкі текше: $(n - 2)^3$.', 'Әр жақтың ортасы: $6(n - 2)^2$.', 'Әр қырдың ортасы: $12(n - 2)$.'][m], ['Внутренний куб: $(n - 2)^3$.', 'Середины граней: $6(n - 2)^2$.', 'Середины рёбер: $12(n - 2)$.'][m]), [value(v, [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2)][m])])
  }),
]

