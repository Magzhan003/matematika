/**
 * Demo account: one shared teacher login that the owner gives to people who want to try the site.
 * It is marked on the server (auth app_metadata «demo»: true, see supabase/005-demo.sql), where it
 * cannot create classes, students or works. Here it gets DEMO_MINUTES of use on this device, and
 * printing, downloads and copying are switched off.
 *
 * The time limit lives in this browser: someone who clears the site data gets another 5 minutes.
 * Screenshots cannot be blocked by any web page.
 */
import type { Session } from '@supabase/supabase-js'

export const DEMO_MINUTES = 5
/** After the demo ends on a device, it stays closed there for this long. */
const LOCK_HOURS = 24
const KEY = 'demo-start'

export const isDemoSession = (s: Session | null | undefined) => s?.user?.app_metadata?.demo === true

let on = false
const realPrint = typeof window !== 'undefined' ? window.print.bind(window) : () => {}

/** Turns demo restrictions on or off for the whole page. */
export function setDemo(v: boolean) {
  if (on === v) return
  on = v
  document.body.classList.toggle('demo', v)
  window.print = v ? () => { blocked() } : realPrint
  if (v) { document.addEventListener('contextmenu', noMenu); document.addEventListener('copy', noCopy); document.addEventListener('keydown', noKeys, true) }
  else { document.removeEventListener('contextmenu', noMenu); document.removeEventListener('copy', noCopy); document.removeEventListener('keydown', noKeys, true) }
}
export const demoOn = () => on

/** Call before any download: true means «stop, this is the demo» (and the page shows why). */
export function blocked(): boolean {
  if (!on) return false
  window.dispatchEvent(new Event('demo:blocked'))
  return true
}

const noMenu = (e: Event) => e.preventDefault()
const noCopy = (e: ClipboardEvent) => {
  const el = e.target as HTMLElement | null
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
  e.preventDefault(); blocked()
}
/** Ctrl/Cmd + P (print) and Ctrl/Cmd + S (save page). */
const noKeys = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopPropagation(); blocked() }
}

const read = () => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 0 } }

/** When the demo started on this device (starts it now if it never did, or the old one is over a day ago). */
export function demoStart(now = Date.now()): number {
  const s = read()
  if (s && now - s < LOCK_HOURS * 3600_000) return s
  try { localStorage.setItem(KEY, String(now)) } catch { /* storage blocked: the timer still runs for this page */ }
  return now
}

/** Milliseconds of demo left (0 when it is over). */
export const demoLeft = (start: number, now = Date.now()) => Math.max(0, start + DEMO_MINUTES * 60_000 - now)
