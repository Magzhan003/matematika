/**
 * Lesson scenario: a 40/45-minute lesson on one topic split into stages with minutes and content
 * (warm-up on the previous topic, recall, new material from the formula cards, practice,
 * a short check in two variants, reflection and homework).
 */
import { curriculum } from '../data/curriculum'
import { formulas, type Formula, type Level } from '../data/formulas'
import { before, courseOfLesson, type KtpLesson } from '../data/ktp'
import { planLessons, type PlanLesson } from '../data/lessonplan'
import { trainerChapters } from '../data/materials/trainer-sets'
import { geometrySections, topicById, type L } from '../data/topics'
import { SG } from './scenario-gens'
import './scenario-gens-ktp'
import './scenario-gens-ktp2'
import { gens, seeded, type Gen, type Problem, type Rng } from './bank'

export type StageKey = 'org' | 'warmup' | 'recall' | 'new' | 'practice' | 'check' | 'reflect'
/** A task of a lesson; trainer tasks have inline TeX in the text, an answer in words and a written solution. */
export type Item = Problem & { inline?: boolean; answerText?: L; solution?: L }
export type StageLabel = StageKey | 'example' | 'sor' | 'soch'
/** `label` renames the stage: one more hour has an example instead of new material, a summative lesson has БЖБ or ТЖБ. */
export type Stage = { key: StageKey; label?: StageLabel; minutes: number; problems?: Item[]; variants?: Item[][]; formulas?: Formula[]; homework?: Item[]; rule?: L; worked?: Item }
export type Scenario = { lesson?: KtpLesson; topic: string; title: L; prevTitle: L | null; grade: number; stages: Stage[]; total: number }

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
  let shift = 0, miss = 0      // a type that has run out of new tasks gives way to the next one
  for (let i = 0; ms.length && out.length < n && i < n * 60; i++) {
    const p = ms[(out.length + shift) % ms.length].make(r), key = p.text.ru + p.tex + JSON.stringify(p.visual ?? '')
    if (skip.has(key)) { if (++miss % 15 === 0) shift++; continue }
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

/* ---------- one lesson of the school calendar plan ---------- */
const MIN_KTP: Record<'drill' | 'sor' | 'soch', Record<40 | 45, number[]>> = {
  drill: { 40: [2, 5, 4, 5, 16, 6, 2], 45: [2, 5, 4, 6, 17, 8, 3] },
  sor: { 40: [2, 4, 4, 8, 20, 2], 45: [2, 5, 4, 11, 20, 3] },
  soch: { 40: [2, 36, 2], 45: [2, 40, 3] },
}
export function buildKtp(x: KtpLesson, length: 40 | 45, seed: number): Scenario {
  const r = seeded(seed), course = courseOfLesson(x), all = course.lessons, at = all.indexOf(x)
  const earlier = [...(before(course)?.lessons ?? []), ...all.slice(0, at)].filter((y) => y.kind !== 'soch')
  const seen = new Set<string>()
  // own task types first; when they run out, the nearest lessons studied before
  const spare = [...new Set(earlier.slice().reverse().flatMap((y) => y.g))]
  const fill = (g: string[], n: number, q: Rng) => { const a = draw(g, n, q, seen); for (let i = 0; a.length < n && i < spare.length; i++) if (!g.includes(spare[i])) a.push(...draw([spare[i]], Math.min(2, n - a.length), q, seen)); for (let i = at; a.length < n && i < all.length; i++) a.push(...draw(all[i].g, n - a.length, q, seen)); return a }
  const prev = earlier.at(-1) ?? null, prevUnit = earlier.slice().reverse().find((y) => y.unit !== x.unit) ?? prev
  const cards = (f: string[]) => f.map((id) => formulas.find((y) => y.id === id)).filter((y): y is Formula => !!y)
  const sorted = (a: Item[]) => a.sort((p, q) => rank[p.level] - rank[q.level])
  const stages: Stage[] = [], add = (key: StageKey, minutes: number, rest: Partial<Stage> = {}) => stages.push({ key, minutes, ...rest })
  const variants = (g: string[], n: number) => [fill(g, n, seeded(seed * 7 + 1)), fill(g, n, seeded(seed * 7 + 2))].map(sorted)
  const own = cards(x.f), home = (g: string[]) => fill(g, 3, seeded(seed * 7 + 3))
  const warmup = () => draw(prev?.g ?? x.g, 4, r, new Set(seen))
  const warm4 = () => { const a = warmup(); return a.length >= 4 ? a : [...a, ...fill(prev?.g ?? x.g, 4 - a.length, r)] }
  const taught = (from: number) => [...new Set(all.slice(from, at + 1).filter((y) => y.kind !== 'soch').flatMap((y) => y.g))]
  if (x.kind === 'soch') {
    const m = MIN_KTP.soch[length], g = taught(all.findIndex((y) => y.quarter === x.quarter)), n = Math.min(8, Math.max(6, g.length))
    // one task of every type of the quarter, evenly
    const list = g.length > n ? Array.from({ length: n }, (_, i) => g[Math.floor((i * g.length) / n)]) : g
    add('org', m[0]); add('check', m[1], { label: 'soch', variants: variants(list, n) }); add('reflect', m[2], { homework: home(g) })
  } else if (x.kind === 'sor') {
    const m = MIN_KTP.sor[length], lastSor = all.slice(0, at).map((y) => y.kind === 'sor' || y.kind === 'soch').lastIndexOf(true), g = taught(lastSor + 1)
    const warmUp = warm4()
    add('org', m[0]); add('warmup', m[1], { problems: warmUp }); add('recall', m[2], { formulas: own.slice(0, 2), rule: own.length ? undefined : x.rule })
    add('practice', m[3], { problems: sorted(fill(x.g, 3, r)) }); add('check', m[4], { label: 'sor', variants: variants(g.slice(-5), 5) }); add('reflect', m[5], { homework: home(x.g) })
  } else if (x.kind === 'new') {
    const m = MINUTES[length], warmUp = warm4(), pf = cards(prevUnit?.f ?? []), worked = draw(x.g.slice(0, 1), 1, r, seen)[0] ?? draw(x.g, 1, r, seen)[0]
    add('org', m.org); add('warmup', m.warmup, { problems: warmUp })
    add('recall', m.recall, { formulas: pf.slice(0, 2), rule: pf.length ? undefined : prevUnit?.rule })
    add('new', m.new, { formulas: own, rule: x.rule, worked })
    add('practice', m.practice, { problems: sorted(fill(x.g, length === 45 ? 6 : 5, r)) }); add('check', m.check, { variants: variants(x.g, 3) }); add('reflect', m.reflect, { homework: home(x.g) })
  } else {
    const m = MIN_KTP.drill[length], warmUp = warm4(), worked = draw(x.g.slice().reverse(), 1, r, seen)[0]
    add('org', m[0]); add('warmup', m[1], { problems: warmUp })
    add('recall', m[2], { formulas: own, rule: x.rule }); add('new', m[3], { label: 'example', formulas: [], worked })
    add('practice', m[4], { problems: sorted(fill(x.g, length === 45 ? 8 : 7, r)) }); add('check', m[5], { variants: variants(x.g, 3) }); add('reflect', m[6], { homework: home(x.g) })
  }
  return { lesson: x, topic: x.topic, title: x.title, prevTitle: prev && x.kind !== 'soch' ? prev.title : null, grade: x.grade, stages, total: stages.reduce((a, b) => a + b.minutes, 0) }
}
