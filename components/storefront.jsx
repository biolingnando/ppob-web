'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { useRouter } from 'next/navigation'
import { authClient } from '../lib/auth-client'

const fetcher = (url) => fetch(url, { credentials: 'same-origin' }).then(async (response) => {
  if (!response.ok) throw new Error('Gagal memuat data member.')
  return response.json()
})
const rupiah = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(amount || 0))

export default function Storefront({ catalog }) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const { data: memberData, mutate: refreshMember } = useSWR(session?.user ? '/api/member' : null, fetcher)
  const [mode, setMode] = useState('signin')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name: '', username: '', phone: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const groupById = useMemo(() => new Map(catalog.groups.map((group) => [group.id, group])), [catalog.groups])
  const filteredProducts = useMemo(() => catalog.products.filter((product) => {
    const group = groupById.get(product.groupId)
    const matchesCategory = category === 'all' || group?.categoryId === category
    const matchesSearch = `${product.name} ${product.code} ${group?.name ?? ''}`.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  }), [catalog.products, category, groupById, search])

  async function submitAuth(event) {
    event.preventDefault()
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'signup') {
        const result = await authClient.signUp.email({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        })
        if (result.error) throw new Error('Pendaftaran gagal. Periksa data dan coba lagi.')
        const profileResponse = await fetch('/api/member', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: form.username, phone: form.phone }),
        })
        if (!profileResponse.ok) throw new Error('Akun dibuat, tetapi profil belum tersimpan. Masuk lagi untuk melanjutkan.')
      } else {
        const result = await authClient.signIn.email({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        })
        if (result.error) throw new Error('Email atau password tidak valid.')
      }
      await refreshMember()
      router.refresh()
      setMessage(mode === 'signup' ? 'Akun berhasil dibuat.' : 'Berhasil masuk.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Tidak dapat memproses permintaan.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    await authClient.signOut()
    await refreshMember(undefined, { revalidate: false })
    router.refresh()
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand-lockup" href="/" aria-label="PPOBKu beranda">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span><span className="brand-name">PPOBKu</span><span className="brand-caption">Pulsa · Data · PLN · Voucher</span></span>
        </a>
        <span className="topbar-spacer" />
        {isPending ? <span className="account-chip" aria-live="polite">Memeriksa akun…</span> : session?.user ? (
          <span className="account-chip">Masuk sebagai {session.user.name}</span>
        ) : <span className="account-chip">Belanja digital, lebih mudah</span>}
      </header>

      <main className="page-wrap">
        <section className="hero">
          <div>
            <p className="eyebrow">Layanan digital harian</p>
            <h1>Isi ulang penting, beres dalam satu tempat.</h1>
            <p>Pilih pulsa, paket data, token listrik, atau voucher game. Akun member menggunakan login aman dan data tersimpan di server.</p>
          </div>
          <aside className="hero-aside"><strong>Akun pribadi, data terlindungi</strong>Saldo, profil, dan riwayat hanya ditampilkan kepada pemilik akun setelah masuk.</aside>
        </section>

        <div className="content-grid">
          <section className="panel" aria-labelledby="catalog-heading">
            <div className="panel-head">
              <h2 id="catalog-heading">Katalog produk</h2>
              <input className="catalog-search" type="search" aria-label="Cari produk" placeholder="Cari produk atau kode" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <div className="panel-body">
              <div className="filters" role="group" aria-label="Filter kategori">
                <button className="filter-button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>Semua</button>
                {catalog.categories.map((item) => <button key={item.id} className="filter-button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>{item.name}</button>)}
              </div>
              <div className="product-grid" style={{ marginTop: '1rem' }}>
                {filteredProducts.length ? filteredProducts.map((product) => {
                  const group = groupById.get(product.groupId)
                  return <article className="product-card" key={product.id}>
                    <span className="product-group"><span>{group?.name ?? 'Produk'}</span> · <span className="font-mono">{product.code}</span></span>
                    <h3>{product.name}</h3>
                    <span className="product-price">{rupiah(product.normalPrice)}</span>
                    <span className="product-meta">Harga member tersedia setelah masuk</span>
                  </article>
                }) : <p className="empty-state">Produk tidak ditemukan.</p>}
              </div>
            </div>
          </section>

          <aside className="panel auth-card" aria-labelledby="member-heading">
            {session?.user && memberData?.member ? (
              <>
                <div className="panel-head"><h2 id="member-heading">Akun member</h2><button className="button button-quiet" onClick={signOut}>Keluar</button></div>
                <div className="panel-body">
                  <div className="account-summary">
                    <div className="summary-row"><span>Nama</span><strong>{memberData.member.name}</strong></div>
                    <div className="summary-row"><span>Email</span><strong>{memberData.member.email}</strong></div>
                    <div className="summary-row"><span>Username</span><strong>{memberData.member.username}</strong></div>
                    <div className="summary-row"><span>Saldo</span><strong className="balance-value">{rupiah(memberData.member.balance)}</strong></div>
                    <div className="summary-row"><span>VIP</span><strong>{memberData.member.vipTier}</strong></div>
                  </div>
                  <h3 style={{ margin: '1.25rem 0 .4rem', fontSize: '.9rem' }}>Riwayat terbaru</h3>
                  <div className="history-list">
                    {memberData.transactions.length ? memberData.transactions.map((item) => <div className="history-item" key={item.id}>{item.productName || item.kind}<span>{rupiah(item.amount)} · {item.status}</span></div>) : <p className="form-note">Belum ada transaksi tersimpan.</p>}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="auth-tabs" role="tablist" aria-label="Akses member">
                  <button className="auth-tab" role="tab" aria-selected={mode === 'signin'} onClick={() => { setMode('signin'); setMessage('') }}>Masuk</button>
                  <button className="auth-tab" role="tab" aria-selected={mode === 'signup'} onClick={() => { setMode('signup'); setMessage('') }}>Daftar</button>
                </div>
                <div className="panel-body">
                  <h2 id="member-heading" style={{ margin: '0 0 .4rem', fontSize: '1.1rem' }}>{mode === 'signin' ? 'Masuk ke akun member' : 'Buat akun member'}</h2>
                  <p className="form-note" style={{ marginBottom: '1rem' }}>Gunakan akun pribadi. Password disimpan dalam bentuk hash dan tidak dibagikan ke dashboard admin.</p>
                  <form className="auth-form" onSubmit={submitAuth}>
                    {mode === 'signup' && <>
                      <div className="field"><label htmlFor="member-name">Nama</label><input id="member-name" autoComplete="name" required maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
                      <div className="field"><label htmlFor="member-username">Username</label><input id="member-username" autoComplete="username" required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_-]+" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} /></div>
                      <div className="field"><label htmlFor="member-phone">Nomor WhatsApp</label><input id="member-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
                    </>}
                    <div className="field"><label htmlFor="member-email">Email</label><input id="member-email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
                    <div className="field"><label htmlFor="member-password">Password</label><input id="member-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 12 : 1} maxLength={128} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />{mode === 'signup' && <span className="form-note">Minimal 12 karakter.</span>}</div>
                    <button className="button" type="submit" disabled={busy}>{busy ? 'Memproses…' : mode === 'signin' ? 'Masuk' : 'Buat akun'}</button>
                    {message && <p className={message.includes('berhasil') ? 'form-note' : 'form-error'} role="status">{message}</p>}
                  </form>
                </div>
              </>
            )}
          </aside>
        </div>
      </main>
      <footer className="site-footer">PPOBKu · Akun member dan data transaksi dilindungi.</footer>
    </div>
  )
}
