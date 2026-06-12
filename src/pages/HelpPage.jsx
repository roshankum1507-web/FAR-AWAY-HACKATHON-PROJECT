import { BellRing, ShieldCheck, TimerReset } from 'lucide-react'
import { useState } from 'react'
import AppShell from '../components/AppShell'
import { getPreferences, savePreferences } from '../lib/storage'

const faqs = [
  {
    q: 'How is proctoring handled in this frontend-only app?',
    a: 'Webcam permission, tab-switch detection, blur/focus events, and restricted actions are monitored client-side and saved in localStorage logs.',
  },
  {
    q: 'Is my exam progress auto-saved?',
    a: 'Yes. Answers and flagged questions are auto-saved in localStorage on each interaction.',
  },
  {
    q: 'Can I export my data?',
    a: 'Yes. Use the profile page to export all data as JSON backup and result page to download result PDF.',
  },
  {
    q: 'What if timer reaches zero?',
    a: 'The exam auto-submits and result is generated immediately.',
  },
]

export default function HelpPage() {
  const prefs = getPreferences()
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <AppShell
      title="FAQ & Help"
      theme={prefs.theme}
      onToggleTheme={() => {
        savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })
        window.location.reload()
      }}
    >
      <section className="grid gap-4 md:grid-cols-3">
        <article className="card-3d p-4">
          <ShieldCheck size={18} className="text-cyan-300" />
          <h3 className="mt-2 font-display text-lg text-white">Secure Mode</h3>
          <p className="mt-1 text-sm text-slate-300">Browser restrictions, warning overlays, and local proctor logs.</p>
        </article>

        <article className="card-3d p-4">
          <TimerReset size={18} className="text-cyan-300" />
          <h3 className="mt-2 font-display text-lg text-white">Reliable Timing</h3>
          <p className="mt-1 text-sm text-slate-300">Animated countdown with auto-submit and warning thresholds.</p>
        </article>

        <article className="card-3d p-4">
          <BellRing size={18} className="text-cyan-300" />
          <h3 className="mt-2 font-display text-lg text-white">Notifications</h3>
          <p className="mt-1 text-sm text-slate-300">Activity and reminders are kept in localStorage notifications.</p>
        </article>
      </section>

      <section className="mt-6 card-3d p-4">
        <h3 className="font-display text-2xl text-white">Frequently Asked Questions</h3>
        <div className="mt-4 space-y-3">
          {faqs.map((item, index) => (
            <div key={item.q} className="glass-lite rounded-xl p-3">
              <button
                type="button"
                className="w-full text-left text-white"
                onClick={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
              >
                {item.q}
              </button>
              {openIndex === index ? <p className="mt-2 text-sm text-slate-300">{item.a}</p> : null}
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  )
}
