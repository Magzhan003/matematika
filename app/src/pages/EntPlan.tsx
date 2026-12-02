import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { trainerForTopic } from '../data/materials'
import { formulas } from '../data/formulas'
import { topicById } from '../data/topics'
import type { Lang } from '../i18n'
import { addDays, buildPlan, dayDone, daysBetween, lessonTopic, loadPlan, planSize, savePlan, todayIso, type Plan, type PlanDay } from '../lib/entplan'
import { useStore } from '../lib/store'

const icon = { study: '📘', review: '🔁', mock: '⏱', full: '🏁', rest: '🌿' } as const
const lessonTitle = (id: string, lang: Lang) => formulas.find((f) => f.id === id)?.title[lang] ?? id
/** About 7 minutes a lesson: the explanation, the example and a couple of tasks. */
const MIN_PER_LESSON = 7

/** ЕНТ preparation by days: every lesson of the course is in the plan, the day's lessons tick themselves when done. */
export function EntPlan() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.language === 'kz' ? 'kz' : 'ru') as Lang
  const store = useStore()
  const { lessonsDone } = store
  const [plan, setPlan] = useState<Plan | null>(loadPlan)
  const [exam, setExam] = useState(() => addDays(todayIso(), 60))
  const today = todayIso()
  const update = (p: Plan | null) => { setPlan(p); savePlan(p) }
  const make = (date: string) => update(buildPlan(date, store))
  const toggle = (n: number) => plan && update({ ...plan, done: plan.done.includes(n) ? plan.done.filter((x) => x !== n) : [...plan.done, n] })

  const DayContent = ({ d }: { d: PlanDay }) => {
    const byTopic = d.topics.map((tp) => ({ tp, ls: (d.lessons ?? []).filter((l) => lessonTopic(l) === tp) }))
    return (
      <div className="ep-day-body">
        {(d.kind === 'study' || d.kind === 'review') && byTopic.map(({ tp, ls }) => {
          const tr = trainerForTopic(tp)[0]
          return (
            <div key={tp} className="ep-topic">
              <div className="ep-topic-head">
                <b>{topicById(tp)?.title[lang]}</b>
                <span className="chips">
                  <Link className="chip" to={`/practice/${tp}`}>✏️ {t('ep.practice')}</Link>
                  {tr && <Link className="chip" to={`/materials?m=${tr.id}`}>🎯 {t('ep.trainer')}</Link>}
                </span>
              </div>
              {ls.length > 0 && (
                <ol className="ep-lessons">
                  {ls.map((l) => <li key={l} className={lessonsDone.includes(l) ? 'done' : ''}><Link to={`/lesson/${l}`}>{lessonsDone.includes(l) ? '✓ ' : ''}{lessonTitle(l, lang)}</Link></li>)}
                </ol>
              )}
            </div>
          )
        })}
        {(d.kind === 'mock' || d.kind === 'full') && (
          <>
            <p style={{ margin: 0 }}>{t(d.kind === 'mock' ? 'ep.mockText' : 'ep.fullText')}</p>
            <div><Link className="chip" to="/ent#mock">{icon[d.kind]} {t('ep.toEnt')}</Link></div>
          </>
        )}
        {d.kind === 'rest' && <p style={{ margin: 0 }}>{t('ep.restText')}</p>}
      </div>
    )
  }

  if (!plan) {
    const size = planSize(exam, store), n = size.total, heavy = size.perDay > 12
    return (
      <div className="page" style={{ display: 'grid', gap: 14 }}>
        <h1 style={{ margin: 0 }}>{t('ep.title')}</h1>
        <p className="muted" style={{ margin: 0 }}>{t('ep.intro')}</p>
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <label style={{ display: 'grid', gap: 4, maxWidth: 260 }}>
            <span className="muted small">{t('ep.examDate')}</span>
            <input className="input" type="date" value={exam} min={addDays(today, 3)} onChange={(e) => e.target.value && setExam(e.target.value)} />
          </label>
          <div className="chips">
            {[30, 60, 90, 180].map((k) => <button key={k} className={`chip ${n === k ? 'on' : ''}`} onClick={() => setExam(addDays(today, k))}>{t('ep.inDays', { n: k })}</button>)}
          </div>
          <div className={`ep-pace ${heavy ? 'heavy' : ''}`}>
            <div><b>{t('ep.paceLessons', { left: size.left, all: size.lessons })}</b></div>
            <div>{t('ep.paceDays', { n, study: size.study })}</div>
            <div className="ep-pace-big">{t('ep.pacePerDay', { n: size.perDay, min: Math.round((size.perDay * MIN_PER_LESSON) / 5) * 5 })}</div>
            {heavy && <div>⚠️ {t('ep.heavy')}</div>}
          </div>
          {!store.diag && <p className="small" style={{ margin: 0 }}>💡 {t('ep.diagHint')} <Link to="/diagnostic">{t('nav.diagnostic')}</Link></p>}
          <div><button className="btn btn-primary" onClick={() => make(exam)} disabled={n < 3}>{t('ep.make', { n })}</button></div>
        </div>
      </div>
    )
  }

  const old = !plan.days.some((d) => d.lessons)
  const idx = Math.max(0, Math.min(plan.days.length - 1, daysBetween(plan.days[0].date, today)))
  const cur = plan.days[idx]
  const before = daysBetween(plan.days[0].date, today) < 0
  const inPlan = plan.days.flatMap((d) => d.lessons ?? []), learned = inPlan.filter((l) => lessonsDone.includes(l)).length
  const behind = plan.days.filter((d) => d.date < today).flatMap((d) => d.lessons ?? []).filter((l) => !lessonsDone.includes(l)).length
  const done = plan.days.filter((d) => dayDone(plan, d, lessonsDone)).length
  const rebuild = () => update(buildPlan(plan.exam, store))
  return (
    <div className="page" style={{ display: 'grid', gap: 14 }}>
      <h1 style={{ margin: 0 }}>{t('ep.title')}</h1>
      {old && <div className="card ep-warn">{t('ep.oldPlan')} <button className="btn btn-sm btn-primary" onClick={rebuild}>{t('ep.rebuild')}</button></div>}
      <div className="card ep-progress">
        <div><b>{t('ep.progressLessons', { done: learned, total: inPlan.length })}</b> · {t('ep.progress', { done, total: plan.days.length })} · {t('ep.left', { n: Math.max(0, daysBetween(today, plan.exam)) })}</div>
        <div className="ep-bar"><i style={{ width: `${inPlan.length ? (learned / inPlan.length) * 100 : (done / plan.days.length) * 100}%` }} /></div>
        {behind > 0 && <div className="ep-behind">⚠️ {t('ep.behind', { n: behind })} <button className="btn btn-sm" onClick={rebuild}>{t('ep.spread')}</button></div>}
      </div>
      {!before && (
        <section className={`card ep-today ${dayDone(plan, cur, lessonsDone) ? 'done' : ''}`}>
          <div className="ep-head">
            <h2 style={{ margin: 0 }}>{icon[cur.kind]} {cur.date === today ? t('ep.today') : cur.date} · {t('ep.day', { n: cur.n })}</h2>
            <label className="chip"><input type="checkbox" checked={dayDone(plan, cur, lessonsDone)} onChange={() => toggle(cur.n)} /> {t('ep.done')}</label>
          </div>
          <p className="muted small" style={{ margin: 0 }}>{t(`ep.kinds.${cur.kind}`)}{cur.lessons?.length ? ` · ${t('ep.todayLessons', { n: cur.lessons.length, min: Math.round((cur.lessons.length * MIN_PER_LESSON) / 5) * 5 })}` : ''}</p>
          <DayContent d={cur} />
        </section>
      )}
      <section>
        <h2 style={{ fontSize: 18 }}>{t('ep.calendar')}</h2>
        <p className="muted small" style={{ marginTop: 0 }}>{t('ep.calHint')}</p>
        <div className="ep-cal">
          {plan.days.map((d) => {
            const ok = dayDone(plan, d, lessonsDone)
            return (
              <details key={d.n} className={`ep-cell ${d.kind} ${ok ? 'done' : d.date < today ? 'missed' : ''} ${d.date === today ? 'now' : ''}`}>
                <summary>
                  <span className="ep-n">{d.n}</span>
                  <span className="ep-date">{d.date.slice(8)}.{d.date.slice(5, 7)}</span>
                  <span className="ep-ic">{ok ? '✓' : icon[d.kind]}</span>
                  {!!d.lessons?.length && <span className="ep-cnt">{d.lessons.filter((l) => lessonsDone.includes(l)).length}/{d.lessons.length}</span>}
                </summary>
                <div className="ep-pop">
                  <div className="muted small">{t(`ep.kinds.${d.kind}`)}</div>
                  <DayContent d={d} />
                  <label className="chip"><input type="checkbox" checked={ok} onChange={() => toggle(d.n)} /> {t('ep.done')}</label>
                </div>
              </details>
            )
          })}
        </div>
      </section>
      <div className="chips">
        <button className="chip" onClick={() => { if (confirm(t('ep.resetAsk'))) update(null) }}>↺ {t('ep.reset')}</button>
        <button className="chip" onClick={rebuild} title={t('ep.rebuildHint')}>🔄 {t('ep.rebuild')}</button>
      </div>
    </div>
  )
}
