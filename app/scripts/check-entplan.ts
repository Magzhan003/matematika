/** ЕНТ plan: every lesson exactly once for any period, every topic, an even pace, weak topics first, prerequisites before: npx tsx scripts/check-entplan.ts */
import { formulas } from '../src/data/formulas'
import { topicById, topics } from '../src/data/topics'
import { addDays, buildPlan, planSize, todayIso, topicOrder } from '../src/lib/entplan'
import { prereqs } from '../src/lib/mastery'
let bad = 0
const fail = (m: string) => { bad++; console.log('✗', m) }
const start = todayIso()
const course = new Set(topics.map((t) => t.id).filter((id) => id !== 'literacy'))
const all = formulas.filter((f) => course.has(f.topic)).map((f) => f.id)
const stores = [
  { stats: {}, lessonsDone: [] as string[], diag: null },
  { stats: {}, lessonsDone: all.slice(0, 100), diag: { topics: { fractions: 0.2, quadratic: 0.9, circle: 0.4 } } },
]
for (const store of stores) for (const len of [3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 365]) {
  const exam = addDays(start, len), p = buildPlan(exam, store, start), size = planSize(exam, store, start)
  const got = p.days.flatMap((d) => d.lessons ?? []), want = all.filter((id) => !store.lessonsDone.includes(id))
  if (p.days.length !== Math.max(3, len)) fail(`${len}: ${p.days.length} days`)
  if (got.length !== want.length || new Set(got).size !== got.length) fail(`${len} days: ${got.length} lessons in the plan, ${want.length} to learn, ${new Set(got).size} different`)
  for (const id of want) if (!got.includes(id)) { fail(`${len} days: lesson ${id} is missing`); break }
  const per = p.days.filter((d) => d.kind === 'study').map((d) => d.lessons!.length)
  if (per.length && Math.max(...per) - Math.min(...per) > 4 && Math.min(...per) > 0) fail(`${len} days: uneven ${Math.min(...per)}..${Math.max(...per)}`)
  if (per.length && Math.max(...per) > size.perDay) fail(`${len} days: ${Math.max(...per)} a day, pace says ${size.perDay}`)
  if (p.days.at(-1)!.kind !== 'rest' || (len >= 6 && p.days.at(-2)!.kind !== 'full')) fail(`${len}: end ${p.days.slice(-2).map((d) => d.kind)}`)
  const seen = new Set(p.days.flatMap((d) => d.topics))
  for (const id of topicOrder(store)) if (!seen.has(id) && len >= 5) { fail(`${len} days: topic ${id} is missing`); break }
  if (p.days.some((d) => d.topics.some((t) => !topicById(t)))) fail(`${len}: unknown topic`)
  if (p.days.some((d) => (d.kind === 'study' || d.kind === 'review') && !d.topics.length)) fail(`${len}: a study day without topics`)
  if (store === stores[0]) console.log(`${String(len).padStart(3)} days: ${size.study} study days, ${size.perDay} lessons a day`)
}
for (const store of stores) {
  const order = topicOrder(store)
  for (let i = 0; i < order.length; i++) for (const q of prereqs[order[i]] ?? []) if (order.indexOf(q) > i) fail(`${q} after ${order[i]}`)
}
// weak topics first: a weak topic of the diagnostic comes before a strong one
const o = topicOrder(stores[1])
if (o.indexOf('fractions') > o.indexOf('quadratic')) fail('weak fractions after strong quadratic')
console.log(bad ? `${bad} problems` : `every lesson (${all.length}) is in the plan for any period`)
process.exit(bad ? 1 : 0)
