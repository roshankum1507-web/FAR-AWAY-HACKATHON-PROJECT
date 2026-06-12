import { Download } from 'lucide-react'
import { useState } from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../context/AuthContext'
import { exportAllData, getPreferences, getResults, savePreferences } from '../lib/storage'

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const prefs = getPreferences()
  const results = getResults().filter((item) => item.userId === user.id)

  const [profile, setProfile] = useState({
    name: user.name,
    institution: user.profile?.institution ?? '',
    course: user.profile?.course ?? '',
  })

  const save = () => {
    updateProfile({ name: profile.name, profile: { institution: profile.institution, course: profile.course } })
    alert('Profile updated')
  }

  const backup = () => {
    const content = JSON.stringify(exportAllData(), null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'opes-backup.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell
      title="User Profile"
      theme={prefs.theme}
      onToggleTheme={() => savePreferences({ ...prefs, theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
    >
      <section className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Edit Profile</h3>
          <div className="mt-4 space-y-3">
            <input className="input-field" value={profile.name} onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))} placeholder="Name" />
            <input className="input-field" value={profile.institution} onChange={(event) => setProfile((prev) => ({ ...prev, institution: event.target.value }))} placeholder="Institution" />
            <input className="input-field" value={profile.course} onChange={(event) => setProfile((prev) => ({ ...prev, course: event.target.value }))} placeholder="Course" />

            <div className="flex gap-2">
              <button type="button" className="btn-primary" onClick={save}>Save Profile</button>
              <button type="button" className="btn-ghost" onClick={backup}><Download size={16} /> Export Backup</button>
            </div>
          </div>
        </article>

        <article className="card-3d p-4">
          <h3 className="font-display text-xl text-white">Exam History</h3>
          <div className="mt-4 space-y-2">
            {results.length ? (
              results.map((result) => (
                <div key={result.id} className="glass-lite rounded-xl p-3 text-sm text-slate-200">
                  <p className="text-white">{result.examTitle}</p>
                  <p>{result.percentage}% • {result.passed ? 'Passed' : 'Failed'}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No exam attempts yet.</p>
            )}
          </div>
        </article>
      </section>
    </AppShell>
  )
}
