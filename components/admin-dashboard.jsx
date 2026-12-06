'use client'

import useSWR from 'swr'

const fetcher = async (url) => {
  const response = await fetch(url, { credentials: 'same-origin' })
  if (!response.ok) throw new Error(response.status === 401 ? 'Sesi admin berakhir.' : 'Data admin tidak dapat dimuat.')
  return response.json()
}
const rupiah = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(amount || 0))
const dateText = (value) => value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value)) : '—'

export default function AdminDashboard() {
  const { data, error, isLoading, mutate } = useSWR('/api/admin/data', fetcher, { refreshInterval: 30000 })

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
    window.location.reload()
  }

  return (
    <main className="admin-page">
      <div className="admin-wrap">
        <header className="admin-header">
          <div className="admin-title"><p className="eyebrow">Ruang privat</p><h1>Dashboard admin</h1><p>Data member hanya dapat dibaca dengan sesi administrator yang valid.</p></div>
          <button className="button button-quiet" onClick={logout}>Keluar</button>
        </header>
        {error ? <section className="panel panel-body" role="alert"><p className="form-error">{error.message}</p><button className="button button-quiet" onClick={() => mutate()}>Coba lagi</button></section> : isLoading || !data ? <section className="panel panel-body" aria-live="polite">Memuat data privat…</section> : <>
          <section className="admin-stats" aria-label="Ringkasan data">
            <div className="panel stat-card"><span className="stat-label">Akun member</span><strong className="stat-value">{data.summary.members}</strong></div>
            <div className="panel stat-card"><span className="stat-label">Produk katalog</span><strong className="stat-value">{data.summary.products}</strong></div>
            <div className="panel stat-card"><span className="stat-label">Transaksi</span><strong className="stat-value">{data.summary.transactions}</strong></div>
          </section>
          <section className="panel" style={{ marginBottom: '1rem' }}>
            <div className="panel-head"><h2>Member</h2><span className="form-note">Maksimal 100 akun terbaru · tanpa password atau token</span></div>
            <div className="admin-table-wrap">
              <table className="admin-table"><thead><tr><th>Nama / username</th><th>Email</th><th>WhatsApp</th><th>Saldo</th><th>VIP</th><th>Terdaftar</th></tr></thead><tbody>
                {data.members.length ? data.members.map((member) => <tr key={member.id}><td>{member.name}<br /><span className="form-note">{member.username || 'profil belum dibuat'}</span></td><td>{member.email}</td><td>{member.phone || '—'}</td><td>{rupiah(member.balance)}</td><td>{member.vipTier || 'biasa'}</td><td>{dateText(member.createdAt)}</td></tr>) : <tr><td colSpan="6">Belum ada member.</td></tr>}
              </tbody></table>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Transaksi terbaru</h2><span className="form-note">Data diambil dari database, bukan browser member</span></div>
            <div className="admin-table-wrap">
              <table className="admin-table"><thead><tr><th>Username</th><th>Jenis</th><th>Produk</th><th>Nominal</th><th>Status</th><th>Tanggal</th></tr></thead><tbody>
                {data.transactions.length ? data.transactions.map((transaction) => <tr key={transaction.id}><td>{transaction.username}</td><td>{transaction.kind}</td><td>{transaction.productName || '—'}</td><td>{rupiah(transaction.amount)}</td><td>{transaction.status}</td><td>{dateText(transaction.createdAt)}</td></tr>) : <tr><td colSpan="6">Belum ada transaksi.</td></tr>}
              </tbody></table>
            </div>
          </section>
        </>}
      </div>
    </main>
  )
}
