/**
 * Lesson scenario: a 40/45-minute lesson on one topic split into stages with minutes and content
 * (warm-up on the previous topic, recall, new material from the formula cards, practice,
 * a short check in two variants, reflection and homework).
 */
import { curriculum } from '../data/curriculum'
import { formulas, type Formula, type Level } from '../data/formulas'
import { planLessons, type PlanLesson } from '../data/lessonplan'
import { trainerChapters } from '../data/materials/trainer-sets'
import { geometrySections, topicById, type L } from '../data/topics'
import { SG } from './scenario-gens'
import { gens, seeded, type Gen, type Problem, type Rng } from './bank'

export type StageKey = 'org' | 'warmup' | 'recall' | 'new' | 'practice' | 'check' | 'reflect'
/** A task of a lesson; trainer tasks have inline TeX in the text, an answer in words and a written solution. */
export type Item = Problem & { inline?: boolean; answerText?: L; solution?: L }
export type Stage = { key: StageKey; minutes: number; problems?: Item[]; variants?: Item[][]; formulas?: Formula[]; homework?: Item[]; rule?: L; worked?: Item }
export type Scenario = { topic: string; title: L; prevTitle: L | null; grade: number; stages: Stage[]; total: number }

const MINUTES: Record<40 | 45, Record<StageKey, number>> = {
  40: { org: 2, warmup: 5, recall: 4, new: 10, practice: 11, check: 6, reflect: 2 },
  45: { org: 2, warmup: 5, recall: 4, new: 10, practice: 13, check: 8, reflect: 3 },
}

/** The topic studied before `topic` in this grade (or in the grade below), for the warm-up. */
export function previousTopic(topic: string, grade: number): string | null {
  const order = [...(curriculum[grade - 1] ?? []).flat(), ...curriculum[grade].flat()]
  const at = order.lastIndexOf(topic)
  const geo = (id: string) => geometrySections.includes(topicById(id)?.section as never)
  const ok = (id: string) => id !== topic && gens.some((g) => g.topic === id)
  // an algebra lesson warms up on algebra, a geometry lesson on geometry; otherwise any earlier topic
  for (let i = at - 1; i >= 0; i--) if (ok(order[i]) && geo(order[i]) === geo(topic)) return order[i]
  for (let i = at - 1; i >= 0; i--) if (ok(order[i])) return order[i]
  return null
}

const rank = { easy: 0, medium: 1, hard: 2 }
/** `n` problems of the topic, easy first; different numbers each time. */
function take(list: Gen[], n: number, r: Rng, maxLevel = 2): Problem[] {
  const pool = list.filter((g) => rank[g.level] <= maxLevel)
  const src = pool.length ? pool : list
  if (!src.length) return []
  const seen = new Set<string>()
  const out: Problem[] = []
  for (let i = 0; out.length < n && i < n * 8; i++) {
    const g = src[i % src.length]
    const p = g.make(r)
    if (seen.has(p.text.ru + p.tex)) continue
    seen.add(p.text.ru + p.tex); out.push(p)
  }
  return out.sort((a, b) => rank[a.level] - rank[b.level])
}

export function buildScenario(topic: string, grade: number, length: 40 | 45, seed: number): Scenario {
  const r = seeded(seed)
  const own = gens.filter((g) => g.topic === topic)
  const prev = previousTopic(topic, grade)
  const prevGens = prev ? gens.filter((g) => g.topic === prev) : []
  const fs = formulas.filter((f) => f.topic === topic && f.grade <= grade + 1).sort((a, b) => a.grade - b.grade || rank[a.level] - rank[b.level])
  const m = MINUTES[length]
  const stages: Stage[] = [
    { key: 'org', minutes: m.org, formulas: fs.slice(0, 1) },
    { key: 'warmup', minutes: m.warmup, problems: take(prevGens.length ? prevGens : own, 4, r, 0) },
    { key: 'recall', minutes: m.recall, formulas: fs.slice(0, 4) },
    { key: 'new', minutes: m.new, formulas: fs.slice(0, 2) },
    { key: 'practice', minutes: m.practice, problems: take(own, length === 45 ? 6 : 5, r, 1) },
    { key: 'check', minutes: m.check, variants: [take(own, 3, seeded(seed * 7 + 1)), take(own, 3, seeded(seed * 7 + 2))] },
    { key: 'reflect', minutes: m.reflect, homework: take(own, 3, seeded(seed * 7 + 3)) },
  ]
  const name = (id: string): L => topicById(id)?.title ?? { kz: id, ru: id }
  return { topic, title: name(topic), prevTitle: prevGens.length && prev ? name(prev) : null, grade, stages, total: stages.reduce((s, x) => s + x.minutes, 0) }
}

/* ---------- one lesson of the plan ---------- */
const trainer = new Map(trainerChapters.flatMap((c) => c.sections.flatMap((x) => x.gens.map((g) => [g.id, g] as const))))
type Maker = { level: Level; make: (r: Rng) => Item }
/** A task type by its name: `id` — the bank, `s:id` — lesson-only, `t:id` — the ЕНТ trainer. */
export function maker(name: string): Maker | null {
  if (name.startsWith('s:')) return SG[name.slice(2)] ?? null
  if (!name.startsWith('t:')) return gens.find((g) => g.id === name) ?? null
  const t = trainer.get(name.slice(2))
  if (!t) return null
  const make = (r: Rng): Item => {
    for (let k = 0; k < 40; k++) {
      try {
        const q = t.make(r), o = q.opts[q.ans]
        // the options are not shown, so the task must make sense without them
        return { gen: name, topic: '', level: 'medium', text: q.q, tex: '', answer: o.ru, inline: true, answerText: o, solution: q.sol }
      } catch { /* unlucky numbers: try again */ }
    }
    throw new Error(`no task: ${name}`)
  }
  return { level: 'medium', make }
}
function draw(names: string[], n: number, r: Rng, skip = new Set<string>()): Item[] {
  const ms = names.map(maker).filter((m): m is Maker => !!m).sort((a, b) => rank[a.level] - rank[b.level])
  const out: Item[] = []
  for (let i = 0; ms.length && out.length < n && i < n * 60; i++) {
    const p = ms[out.length % ms.length].make(r), key = p.text.ru + p.tex + JSON.stringify(p.visual ?? '')
    if (skip.has(key)) continue
    skip.add(key); out.push(p)
  }
  return out
}
const isGeo = (topic: string) => geometrySections.includes(topicById(topic)?.section as never)
/** The lesson before this one: an algebra lesson warms up on algebra, a geometry lesson on geometry. */
export function previousLesson(x: PlanLesson): PlanLesson | null {
  const before = planLessons.slice(0, planLessons.indexOf(x)).filter((y) => y.grade >= x.grade - 1)
  return before.filter((y) => isGeo(y.topic) === isGeo(x.topic)).at(-1) ?? before.at(-1) ?? null
}
function warm(prev: PlanLesson | null, x: PlanLesson, r: Rng, seen: Set<string>): Item[] {
  const used = new Set(seen), a = draw(prev?.g ?? x.g, 4, r, used)
  for (const g of prev ? studied(prev) : []) { if (a.length >= 4) break; a.push(...draw([g], Math.min(2, 4 - a.length), r, used)) }
  return a
}
/** Task types already studied, nearest first: they fill a lesson whose own type has few different tasks (table values and the like). */
function studied(x: PlanLesson): string[] {
  const before = planLessons.slice(0, planLessons.indexOf(x)).filter((y) => y.grade >= x.grade - 1 && isGeo(y.topic) === isGeo(x.topic)).reverse()
  return [...new Set([...before.filter((y) => y.topic === x.topic), ...before.filter((y) => y.topic !== x.topic)].flatMap((y) => y.g))].filter((g) => !x.g.includes(g))
}
export function buildLesson(x: PlanLesson, length: 40 | 45, seed: number): Scenario {
  const r = seeded(seed), m = MINUTES[length], prev = previousLesson(x), seen = new Set<string>()
  const fs = x.f.map((id) => formulas.find((f) => f.id === id)).filter((f): f is Formula => !!f)
  const spare = studied(x)
  const fill = (n: number, q: Rng) => { const a = draw(x.g, n, q, seen); for (let i = 0; a.length < n && i < spare.length; i++) a.push(...draw([spare[i]], Math.min(2, n - a.length), q, seen)); return a }
  const worked = draw(x.g, 1, r, seen)[0]
  const practice = fill(length === 45 ? 6 : 5, r)
  const prevFs = (prev?.f ?? []).map((id) => formulas.find((f) => f.id === id)).filter((f): f is Formula => !!f)
  const stages: Stage[] = [
    { key: 'org', minutes: m.org },
    { key: 'warmup', minutes: m.warmup, problems: warm(prev, x, r, seen) },
    { key: 'recall', minutes: m.recall, formulas: prevFs.length ? prevFs.slice(0, 2) : prev?.rule ? [] : fs.slice(0, 1), rule: prevFs.length ? undefined : prev?.rule },
    { key: 'new', minutes: m.new, formulas: fs, rule: x.rule, worked },
    { key: 'practice', minutes: m.practice, problems: practice.sort((a, b) => rank[a.level] - rank[b.level]) },
    { key: 'check', minutes: m.check, variants: [fill(3, seeded(seed * 7 + 1)), fill(3, seeded(seed * 7 + 2))] },
    { key: 'reflect', minutes: m.reflect, homework: fill(3, seeded(seed * 7 + 3)) },
  ]
  return { topic: x.topic, title: x.title, prevTitle: prev ? prev.title : null, grade: x.grade, stages, total: stages.reduce((a, b) => a + b.minutes, 0) }
}
