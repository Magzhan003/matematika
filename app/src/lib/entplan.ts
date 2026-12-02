/**
 * ЕНТ preparation plan by days. Every lesson of the course is in the plan, however long the period is:
 * the lessons that are not done yet are shared among the study days evenly, weak topics first and never
 * before their prerequisites. A mock exam every 7th day, literacy once a week, the last study days revise
 * the topics with mistakes, then a full mock and a day of rest.
 */
import { formulas } from '../data/formulas'
import { geometrySections, topicById, topics } from '../data/topics'
import { gens } from './bank'
import { masteryOf, prereqs, topicGrade, type Status } from './mastery'

export type DayKind = 'study' | 'review' | 'mock' | 'full' | 'rest'
/** `lessons` — lesson ids of the day; `topics` — topics to practise (with their lessons first). */
export type PlanDay = { n: number; date: string; kind: DayKind; topics: string[]; lessons?: string[] }
export type Plan = { created: string; exam: string; days: PlanDay[]; done: number[] }

type Store = Parameters<typeof masteryOf>[1]
const weight: Record<Status, number> = { weak: 0, unknown: 1, learning: 2, mastered: 3 }
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayIso = () => iso(new Date())
export function addDays(dateIso: string, k: number) { const d = new Date(`${dateIso}T12:00:00`); d.setDate(d.getDate() + k); return iso(d) }
export function daysBetween(a: string, b: string) { return Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86400000) }

const rank = { easy: 0, medium: 1, hard: 2 }
/** Topics of the course: every topic that has lessons or tasks (math literacy is a separate test). */
const courseTopics = () => topics.map((t) => t.id).filter((id) => id !== 'literacy' && (gens.some((g) => g.topic === id) || formulas.some((f) => f.topic === id)))
/** Lessons of a topic in the order to learn them. */
export const lessonsOfTopic = (id: string) => formulas.filter((f) => f.topic === id).sort((a, b) => a.grade - b.grade || rank[a.level] - rank[b.level]).map((f) => f.id)
export const lessonTopic = (lesson: string) => formulas.find((f) => f.id === lesson)?.topic ?? ''

/** Topics in the order to study: weakest first, but never before their prerequisites. */
export function topicOrder(store: Store): string[] {
  const ids = courseTopics()
  const score = (id: string) => weight[masteryOf(topicById(id)!, store).status] * 100 + topicGrade(id)
  const sorted = [...ids].sort((a, b) => score(a) - score(b))
  const out: string[] = []
  const visit = (id: string, path: Set<string>) => {
    if (out.includes(id) || path.has(id) || !ids.includes(id)) return
    path.add(id)
    for (const p of prereqs[id] ?? []) visit(p, path)
    out.push(id)
  }
  for (const id of sorted) visit(id, new Set())
  return out
}

/** Which days are what: study days carry the lessons. */
function kinds(total: number): DayKind[] {
  const k: DayKind[] = []
  for (let n = 1; n <= total; n++) k.push(n === total ? 'rest' : n === total - 1 && total >= 6 ? 'full' : n % 7 === 0 ? 'mock' : 'study')
  // two days before the full mock revise the topics with mistakes, when there is time for it
  const study = k.map((x, i) => (x === 'study' ? i : -1)).filter((i) => i >= 0)
  if (study.length >= 12) for (const i of study.slice(-2)) k[i] = 'review'
  return k
}

/** What the plan will be for a period: lessons to learn, study days and the pace. */
export function planSize(exam: string, store: Store & { lessonsDone: string[] }, start = todayIso()) {
  const total = Math.max(3, daysBetween(start, exam)), k = kinds(total)
  const all = courseTopics().flatMap(lessonsOfTopic), left = all.filter((id) => !store.lessonsDone.includes(id))
  // a topic with no lessons left takes a place of its own
  const items = left.length + courseTopics().filter((t) => lessonsOfTopic(t).every((id) => store.lessonsDone.includes(id))).length
  const study = k.filter((x) => x === 'study').length
  return { total, study, lessons: all.length, left: left.length, perDay: study ? Math.ceil(items / study) : items }
}

export function buildPlan(exam: string, store: Store & { lessonsDone: string[] }, start = todayIso()): Plan {
  const total = Math.max(3, daysBetween(start, exam)), k = kinds(total)
  const order = topicOrder(store)
  const isGeo = (id: string) => geometrySections.includes(topicById(id)!.section)
  // algebra and geometry by turns, so that a day is not all one subject
  const alg = order.filter((id) => !isGeo(id)), geo = order.filter(isGeo), mixed: string[] = []
  for (let i = 0; i < Math.max(alg.length, geo.length); i++) { if (alg[i]) mixed.push(alg[i]); if (geo[i]) mixed.push(geo[i]) }
  // every lesson not done yet; a topic with no lessons left is one practice item
  const items = mixed.flatMap((t): [string, string | null][] => { const ls = lessonsOfTopic(t).filter((id) => !store.lessonsDone.includes(id)); return ls.length ? ls.map((l): [string, string | null] => [t, l]) : [[t, null]] })
  const studyIdx = k.map((x, i) => (x === 'study' ? i : -1)).filter((i) => i >= 0), S = studyIdx.length
  const weak = order.filter((id) => weight[masteryOf(topicById(id)!, store).status] < 3)
  const days: PlanDay[] = k.map((kind, i) => ({ n: i + 1, date: addDays(start, i), kind, topics: [] }))
  studyIdx.forEach((di, s) => {
    const part = items.slice(Math.floor((s * items.length) / S), Math.floor(((s + 1) * items.length) / S))
    const d = days[di]
    d.lessons = part.map(([, l]) => l).filter((l): l is string => !!l)
    d.topics = [...new Set(part.map(([t]) => t))]
    // a long period leaves days without new lessons: they practise weak topics
    if (!d.topics.length) d.topics = [weak[s % Math.max(1, weak.length)] ?? order[s % order.length]]
    if ((di + 1) % 7 === 3) d.topics.push('literacy')
  })
  days.filter((d) => d.kind === 'review').forEach((d, j) => { d.topics = (weak.length ? weak : order).filter((_, i) => i % 2 === j % 2).slice(0, 4) })
  return { created: start, exam, days, done: [] }
}

/** A study day is done when it is ticked or all its lessons are finished. */
export const dayDone = (p: Plan, d: PlanDay, lessonsDone: string[]) => p.done.includes(d.n) || (!!d.lessons?.length && d.lessons.every((l) => lessonsDone.includes(l)))

const KEY = 'ent-plan'
export function loadPlan(): Plan | null { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null } }
export function savePlan(p: Plan | null) { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY) } catch { /* storage blocked */ } }
