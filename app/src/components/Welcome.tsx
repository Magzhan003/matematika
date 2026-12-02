import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { errKey, updateMyName, useCloud } from '../lib/cloud'
import { addDays, buildPlan, savePlan, todayIso } from '../lib/entplan'
import { useStore } from '../lib/store'

/**
 * First sign-in of a student account without a name (sold directly, not made by a teacher):
 * name, class and (for 9–11) the ЕНТ date. Then a plan to the exam, or the diagnostic.
 */
export function Welcome() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { profile, refreshProfile } = useCloud()
  const store = useStore()
  const [name, setName] = useState(''), [grade, setGrade] = useState<number | null>(null)
  const [exam, setExam] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (!profile) return null
  const min = addDays(todayIso(), 3), ent = grade !== null && grade >= 9

  const go = async () => {
    const v = name.trim()
    if (v.length < 2) { setErr('wel.nameEmpty'); return }
    if (exam && exam < min) { setErr('wel.dateSoon'); return }
    setBusy(true); setErr('')
    try {
      await updateMyName(profile.id, v)
      store.setName(v)
      if (ent && exam) { savePlan(buildPlan(exam, store)); nav('/ent-plan') } else nav(grade ? '/diagnostic' : '/lessons')
      await refreshProfile()
    } catch (e) { setErr(errKey(e)); setBusy(false) }
  }

  return (
    <div className="wel-back" role="dialog" aria-modal="true" aria-labelledby="wel-title">
      <form className="wel card" onSubmit={(e) => { e.preventDefault(); go() }}>
        <div style={{ fontSize: 40, lineHeight: 1 }}>👋</div>
        <h2 id="wel-title" style={{ margin: 0 }}>{t('wel.title')}</h2>
        <p className="muted" style={{ margin: 0 }}>{t('wel.lead')}</p>

        <label className="wel-f">
          <b>{t('wel.name')}</b>
          <input className="input" value={name} onChange={(e) => { setName(e.target.value); setErr('') }} maxLength={80} autoFocus autoComplete="name" placeholder={t('wel.namePh')} />
        </label>

        <div className="wel-f">
          <b>{t('wel.grade')}</b>
          <div className="chips">
            {[5, 6, 7, 8, 9, 10, 11].map((g) => (
              <button type="button" key={g} className={`chip ${grade === g ? 'on' : ''}`} aria-pressed={grade === g} onClick={() => setGrade(grade === g ? null : g)}>{t('grade.n', { n: g })}</button>
            ))}
          </div>
        </div>

        {ent && (
          <label className="wel-f">
            <b>{t('wel.exam')}</b>
            <input className="input" type="date" value={exam} min={min} onChange={(e) => setExam(e.target.value)} />
            <span className="muted small">{t('wel.examHint')}</span>
          </label>
        )}

        {err && <p className="login-err" style={{ margin: 0 }}>{t(err)}</p>}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? '⏳' : ent && exam ? t('wel.goPlan') : grade ? t('wel.goDiag') : t('wel.goLessons')}
        </button>
      </form>
    </div>
  )
}
