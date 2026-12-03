import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useCloud } from '../lib/cloud'
import { demoLeft, demoStart, isDemoSession, setDemo } from '../lib/demo'

const CONTACT = (import.meta.env.VITE_SALES_CONTACT as string | undefined) || 'https://wa.me/77067168840'

/**
 * Wraps the page for the shared demo account: a countdown on top, «not in the demo» notes for
 * print/download/copy, and after DEMO_MINUTES the page is replaced by an offer to buy.
 * For every other account it renders the children as they are.
 */
export function DemoGate({ children }: { children: ReactNode }) {
  const { session, signOut } = useCloud()
  const demo = isDemoSession(session)
  const { t } = useTranslation()
  const [start, setStart] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [note, setNote] = useState(false)

  useEffect(() => {
    setDemo(demo)
    if (!demo) return
    setStart(demoStart()); setNow(Date.now())
    const tick = setInterval(() => setNow(Date.now()), 1000)
    let hide: ReturnType<typeof setTimeout> | undefined
    const show = () => { setNote(true); clearTimeout(hide); hide = setTimeout(() => setNote(false), 3500) }
    window.addEventListener('demo:blocked', show)
    return () => { clearInterval(tick); clearTimeout(hide); window.removeEventListener('demo:blocked', show); setDemo(false) }
  }, [demo])

  if (!demo || !start) return <>{children}</>
  const left = demoLeft(start, now)

  if (left === 0) return (
    <div className="demo-end" role="dialog" aria-modal="true" aria-labelledby="demo-end-t">
      <div className="demo-end-card card">
        <div className="demo-end-ic" aria-hidden="true">⏳</div>
        <h2 id="demo-end-t">{t('demo.endTitle')}</h2>
        <p>{t('demo.endText')}</p>
        <a className="btn btn-primary" href={CONTACT} target="_blank" rel="noopener noreferrer">{t('demo.buy')}</a>
        <button className="btn" onClick={() => { signOut() }}>{t('demo.exit')}</button>
      </div>
    </div>
  )

  const s = Math.ceil(left / 1000)
  return (
    <>
      <div className="demo-bar no-print" role="status">
        <span>{t('demo.bar')}</span>
        <b className={s <= 60 ? 'demo-last' : ''}>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</b>
        <a href={CONTACT} target="_blank" rel="noopener noreferrer">{t('demo.buy')}</a>
      </div>
      {children}
      {note && <div className="demo-note" role="alert">🔒 {t('demo.blocked')}</div>}
    </>
  )
}
