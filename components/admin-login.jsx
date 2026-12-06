'use client'

import { useState } from 'react'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.error || 'Email atau password tidak valid.')
      }
      window.location.reload()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Tidak dapat masuk.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-page admin-login-layout">
      <section className="panel admin-login-card" aria-labelledby="admin-heading">
        <div className="brand-lockup" style={{ marginBottom: '1.5rem' }}><span className="brand-mark" aria-hidden="true">P</span><span><span className="brand-name">PPOBKu</span><span className="brand-caption">Akses administrator</span></span></div>
        <h1 id="admin-heading">Masuk admin</h1>
        <p>Halaman ini hanya untuk administrator yang terdaftar.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="field"><label htmlFor="admin-email">Email admin</label><input id="admin-email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          <button className="button" type="submit" disabled={busy}>{busy ? 'Memverifikasi…' : 'Masuk ke dashboard'}</button>
          {message && <p className="form-error" role="alert">{message}</p>}
        </form>
        <p className="form-note" style={{ marginTop: '1rem' }}>Akun admin tidak dibuat melalui pendaftaran member.</p>
      </section>
    </main>
  )
}
