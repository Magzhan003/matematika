/** Lessons of the school calendar plan: every hour is a lesson, the hours of one title are shared among its units. */
import { ktpBlocks, type KtpBlock } from './ktp-data'
import { ktpUnits, type Unit } from './ktp-units'
import { planLessons } from './lessonplan'
import type { L } from './topics'

export type Sub = KtpBlock['sub']
export type KtpLesson = {
  id: string; grade: number; quarter: 1 | 2 | 3 | 4; sub: Sub; tr: KtpBlock['tr']
  /** Number of the lesson in the year plan. */
  n: number
  sec: L; title: L; subTitle?: L; group: number
  /** new: explains the unit; drill: one more hour of it; rev: revision; sor, soch: summative assessment (БЖБ, ТЖБ). */
  kind: 'new' | 'drill' | 'rev' | 'sor' | 'soch'
  goals: [code: string, text: string][]
  unit: string; topic: string; f: string[]; g: string[]; rule?: L
}
const units = new Map<string, Unit>([...planLessons.map((x) => [x.id, x] as const), ...ktpUnits.map((x) => [x.id, x] as const)])
export const unitById = (id: string) => units.get(id)
const uniq = <T,>(a: T[]) => [...new Set(a)]

function build(b: KtpBlock): KtpLesson[] {
  const rows = b.rows.map((r) => { const [q, t, c] = r.split(':'); return { q: Number(q) as 1, t: t === '' ? -1 : parseInt(t), sor: t.endsWith('s'), codes: c ? c.split(' ') : [] } })
  const hours = new Map<number, number>(), seen = new Set<string>()
  rows.forEach((r) => hours.set(r.t, (hours.get(r.t) ?? 0) + 1))
  const at = new Map<number, number>()
  let last = b.titles[0]
  return rows.map((r, i): KtpLesson => {
    const base = { id: `${b.grade}${b.sub}${b.tr}-${i + 1}`, grade: b.grade, quarter: r.q, sub: b.sub, tr: b.tr, n: i + 1, group: r.t, goals: r.codes.map((c): [string, string] => [c, b.goals[c] ?? '']) }
    if (r.t < 0) {
      const u = units.get(last[3].split(' ')[0])!
      const codes = uniq(rows.filter((y) => y.q === r.q && y.t >= 0).flatMap((y) => y.codes)).filter((c) => c.startsWith(`${b.grade}.`))
      return { ...base, goals: codes.map((c): [string, string] => [c, b.goals[c] ?? '']), sec: { kz: b.secs[last[2]][0], ru: b.secs[last[2]][1] }, title: { kz: `${r.q}-тоқсан бойынша жиынтық бағалау`, ru: `Суммативное оценивание за ${r.q} четверть` }, kind: 'soch', unit: u.id, topic: u.topic, f: [], g: [] }
    }
    const t = (last = b.titles[r.t]), list = t[3].split(' ').map((x) => units.get(x)!), n = hours.get(r.t)!, h = at.get(r.t) ?? 0
    at.set(r.t, h + 1)
    // fewer hours than units: a lesson takes several of them
    const us = n >= list.length ? [list[Math.floor((h * list.length) / n)]] : list.slice(Math.floor((h * list.length) / n), Math.floor(((h + 1) * list.length) / n))
    const u = us[0], first = !seen.has(u.id), rev = /қайталау/.test(b.secs[t[2]][0])
    seen.add(u.id)
    const multi = uniq(list.map((x) => x.id)).length > 1
    return {
      ...base, sec: { kz: b.secs[t[2]][0], ru: b.secs[t[2]][1] }, title: { kz: t[0], ru: t[1] },
      subTitle: multi ? { kz: us.map((x) => x.title.kz).join('. '), ru: us.map((x) => x.title.ru).join('. ') } : undefined,
      kind: r.sor ? 'sor' : rev ? 'rev' : first ? 'new' : 'drill', unit: u.id, topic: u.topic,
      f: uniq(us.flatMap((x) => x.f)).slice(0, 3), g: uniq(us.flatMap((x) => x.g)), rule: us.find((x) => x.rule)?.rule,
    }
  })
}
export const ktpCourses = ktpBlocks.map((b) => ({ grade: b.grade, sub: b.sub, tr: b.tr, lessons: build(b) }))
export type Course = (typeof ktpCourses)[number]
export const courseOf = (grade: number, sub: Sub, tr: KtpBlock['tr']) => ktpCourses.find((c) => c.grade === grade && c.sub === sub && c.tr === tr) ?? ktpCourses.find((c) => c.grade === grade && c.sub === sub) ?? ktpCourses.find((c) => c.grade === grade)!
export const courseOfLesson = (x: KtpLesson) => courseOf(x.grade, x.sub, x.tr)
/** The same subject in the grade below: the first lessons of the year warm up on it. */
export const before = (c: Course): Course | undefined => ktpCourses.find((y) => y.grade === c.grade - 1 && (y.sub === c.sub || y.sub === 'math') && y.tr === (c.grade - 1 >= 10 ? c.tr : ''))
