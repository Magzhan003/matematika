/** Every lesson and every topic of the program gives a full scenario, the answers are recomputed: npx tsx scripts/check-scenario.ts */
import katex from 'katex'
import { all, create } from 'mathjs'
import { curriculum } from '../src/data/curriculum'
import { formulas } from '../src/data/formulas'
import { lessonsOf, planLessons } from '../src/data/lessonplan'
import { ktpCourses } from '../src/data/ktp'
import { ktpUnits } from '../src/data/ktp-units'
import { topicById } from '../src/data/topics'
import { seeded } from '../src/lib/bank'
import { buildKtp, buildLesson, buildScenario, maker, type Item } from '../src/lib/scenario'
import { SG } from '../src/lib/scenario-gens'
const math = create(all, {})
let bad = 0, n = 0, tasks = 0
const seenMsg = new Map<string, number>()
const fail = (m: string) => { bad++; const k = m.split(':').slice(0, 2).join(':').slice(0, 30), c = (seenMsg.get(k) ?? 0) + 1; seenMsg.set(k, c); if (c < 3) console.log('✗', m) }
const tex = (s: string, where: string) => { try { katex.renderToString(s, { throwOnError: true, strict: false }) } catch (e) { fail(`tex ${where}: ${s} — ${String(e).slice(0, 80)}`) } }
const inline = (s: string, where: string) => { const parts = s.split('$'); if (parts.length % 2 === 0) fail(`odd $ ${where}: ${s}`); parts.forEach((x, i) => { if (i % 2) tex(x, where) }) }
const item = (p: Item, where: string) => {
  tasks++
  for (const k of ['kz', 'ru'] as const) { if (!p.text[k]) fail(`no ${k} text ${where}`); if (/undefined|NaN|\[object/.test(p.text[k] + p.tex + p.answer)) fail(`broken ${where}: ${p.text[k]} ${p.tex} = ${p.answer}`); if (p.inline) inline(p.text[k], where); else if (p.text[k].includes('$')) fail(`$ in plain text ${where}`) }
  if (!p.inline) { if (p.tex) tex(p.tex, where); tex(p.answer, where) } else inline(p.answerText!.kz, where)
  for (const s of p.steps ?? []) tex(s, where)
}
// lesson-only task types: the answer against an independent expression, the number shown against it too
for (const [id, g] of Object.entries(SG)) for (let k = 1; k <= 400; k++) {
  const p = g.make(seeded(k * 131)), ck = p.ck
  item(p, `s:${id}`)
  if (!ck) continue
  const v = Number(math.evaluate(ck[0]))
  if (!(Math.abs(v - ck[1]) < 1e-3 * Math.max(1, Math.abs(ck[1])) || Math.abs(v - ck[1]) < 1e-6)) fail(`s:${id}: ${ck[0]} = ${v}, not ${ck[1]}`)
  // a plain number in the answer must be the checked one
  const a = p.answer.replace(/\\[,;]/g, '').replace(/\{,\}/g, '.').replace(/\\ ?\\text\{[^}]*\}(\^\d)?|\^\\circ|\\pi|\\%|^[xy] = |\s/g, '')
  if (/^-?\d+(\.\d+)?$/.test(a) && !['dc-round', 'n-divis'].includes(id) && Math.abs(Number(a) - ck[1]) > 1e-6 && !['sq-between'].includes(id)) fail(`s:${id}: shown ${p.answer}, checked ${ck[1]}`)
}
const ids = new Set<string>()
for (const x of planLessons) {
  if (ids.has(x.id)) fail(`id ${x.id}`); ids.add(x.id)
  if (!topicById(x.topic)) fail(`${x.id}: topic ${x.topic}`)
  for (const f of x.f) if (!formulas.some((y) => y.id === f)) fail(`${x.id}: no formula ${f}`)
  for (const g of x.g) if (!maker(g)) fail(`${x.id}: no task type ${g}`)
  if (!x.f.length && !x.rule) fail(`${x.id} ${x.title.ru}: nothing to explain`)
  if (x.rule) { inline(x.rule.kz, x.id); inline(x.rule.ru, x.id) }
  for (const len of [40, 45] as const) for (const seed of [1001, 2002, 3003, 4711]) {
    const s = buildLesson(x, len, seed), st = Object.fromEntries(s.stages.map((y) => [y.key, y])), w = `${x.id} ${x.title.ru}`; n++
    if (s.total !== len) fail(`${w}: ${s.total} min`)
    if (st.practice.problems!.length < (len === 45 ? 6 : 5)) fail(`${w}: practice ${st.practice.problems!.length}`)
    if (st.warmup.problems!.length < 4) fail(`${w}: warm-up ${st.warmup.problems!.length}`)
    if (st.check.variants!.some((v) => v.length < 3)) fail(`${w}: check ${st.check.variants!.map((v) => v.length)}`)
    if (st.reflect.homework!.length < 3) fail(`${w}: homework ${st.reflect.homework!.length}`)
    if (!st.new.worked) fail(`${w}: no worked example`)
    const own = [st.new.worked!, ...st.practice.problems!, ...st.check.variants!.flat(), ...st.reflect.homework!]
    if (new Set(own.map((p) => p.text.ru + p.tex + JSON.stringify(p.visual ?? ''))).size !== own.length) fail(`${w}: the same task twice`)
    for (const p of [...own, ...st.warmup.problems!]) item(p, w)
  }
}
// the calendar plan: hours as in the document, every lesson is full
for (const x of ktpUnits) {
  if (!topicById(x.topic)) fail(`unit ${x.id}: topic ${x.topic}`)
  for (const f of x.f) if (!formulas.some((y) => y.id === f)) fail(`unit ${x.id}: no formula ${f}`)
  for (const g of x.g) if (!maker(g)) fail(`unit ${x.id}: no task type ${g}`)
  if (!x.f.length && !x.rule) fail(`unit ${x.id}: nothing to explain`)
  if (x.rule) { inline(x.rule.kz, x.id); inline(x.rule.ru, x.id) }
  if (!ktpCourses.some((c) => c.lessons.some((y) => y.g.includes(x.g[0])))) fail(`unit ${x.id}: not used`)
}
const HOURS: Record<string, number> = { '5math': 170, '6math': 170, '7alg': 102, '7geo': 68, '8alg': 102, '8geo': 68, '9alg': 102, '9geo': 68, '10alg': 136, '10geo': 68, '10alghum': 102, '10geohum': 34, '11alg': 136, '11geo': 68, '11alghum': 102, '11geohum': 34 }
let hours = 0
for (const c of ktpCourses) {
  const name = `${c.grade}${c.sub}${c.tr}`; hours += c.lessons.length
  if (c.lessons.length !== HOURS[name]) fail(`${name}: ${c.lessons.length} lessons`)
  for (const x of c.lessons) {
    for (const [code, t] of x.goals) if (!t) fail(`${x.id}: no text of ${code}`)
    if (!x.title.kz || !x.title.ru || /undefined/.test(x.title.kz + x.title.ru)) fail(`${x.id}: title`)
    for (const len of [40, 45] as const) for (const seed of [1001, 4711]) {
      const s = buildKtp(x, len, seed), st = Object.fromEntries(s.stages.map((y) => [y.key, y])), w = `${x.id} ${x.kind} ${x.title.ru}`; n++
      if (s.total !== len) fail(`${w}: ${s.total} min`)
      if (x.kind !== 'soch' && st.warmup.problems!.length < 4) fail(`${w}: warm-up ${st.warmup.problems!.length}`)
      if (x.kind !== 'soch' && st.practice.problems!.length < (x.kind === 'sor' ? 3 : x.kind === 'new' ? 5 : 7)) fail(`${w}: practice ${st.practice.problems!.length}`)
      if (st.check.variants!.some((v) => v.length < (x.kind === 'soch' ? 6 : x.kind === 'sor' ? 5 : 3))) fail(`${w}: check ${st.check.variants!.map((v) => v.length)}`)
      if (st.reflect.homework!.length < 3) fail(`${w}: homework ${st.reflect.homework!.length}`)
      if (st.new && !st.new.worked) fail(`${w}: no worked example`)
      const own = [...(st.new?.worked ? [st.new.worked] : []), ...(st.practice?.problems ?? []), ...st.check.variants!.flat(), ...st.reflect.homework!]
      if (new Set(own.map((p) => p.text.ru + p.tex + JSON.stringify(p.visual ?? ''))).size !== own.length) fail(`${w}: the same task twice`)
      for (const p of [...own, ...(st.warmup?.problems ?? [])]) item(p, w)
    }
  }
}
console.log('calendar plan:', ktpCourses.length, 'courses,', hours, 'lessons')
for (const g of [5, 6, 7, 8, 9, 10, 11]) for (const id of new Set(curriculum[g].flat())) for (const len of [40, 45] as const) {
  const s = buildScenario(id, g, len, 7); n++
  const st = Object.fromEntries(s.stages.map((x) => [x.key, x]))
  if (s.total !== len) fail(`${g} ${id}: ${s.total} min`)
  if (!st.practice.problems!.length) fail(`${g} ${id}: no practice`)
  if (st.check.variants!.some((v) => v.length < 3)) fail(`${g} ${id}: check has ${st.check.variants!.map((v) => v.length)}`)
  if (st.warmup.problems!.length < 3) fail(`${g} ${id}: warm-up ${st.warmup.problems!.length}`)
}
console.log([5, 6, 7, 8, 9, 10, 11].map((g) => `${g}: ${[1, 2, 3, 4].map((q) => lessonsOf(g, q).length).join('+')}`).join(' | '), '=', planLessons.length, 'lessons')
console.log(`${Object.keys(SG).length} lesson-only task types, ${n} scenarios, ${tasks} tasks checked`); console.log(bad ? `${bad} problems found` : 'all scenarios complete'); process.exit(bad ? 1 : 0)
