# ⚡ PPOBKu — Web Penjualan PPOB Saldo Member + Admin Database

Pulsa, Paket Data, Token Listrik, MLBB, Free Fire, Voucher Game.
Semua pembelian memakai **saldo member**. Siap deploy ke **Vercel** (static, tanpa build).

## Fitur Member (`index.html`)
- Daftar / Login member (demo: `demo / demo123`, sultan gold: `sultan / sultan123`)
- Kategori: Pulsa, Paket Data, Token Listrik, Game & Voucher
- Group kategori: Telkomsel, XL/Axis, Tri/Indosat, Data, PLN, MLBB, FF, Voucher
- Produk + harga beda per VIP + stok real-time
- Beli pakai saldo → potong saldo, kurangi stok, dapat SN / token PLN otomatis
- **Saldo**: Topup via rekening admin (pending → verifikasi), **Kirim saldo** antar member instant, **Tarik saldo** (withdraw, pending → admin proses)
- Riwayat pembelian & mutasi + struk SN
- **VIP 4 level**: Biasa (normal) • Silver (±2%) • Gold (±5%) • **KiNg 👑 PERMANENT (±10% selamanya)** — upgrade bayar pakai saldo

## Fitur Admin (`admin.html`, login `admin / admin123`)
- Dashboard: total member, total saldo, omset, pending, stok menipis, transaksi terakhir
- Data member: cari, tambah, edit saldo +/−, set VIP, hapus
- Rekening admin database (CRUD) — tampil otomatis di halaman topup member
- Kategori produk + Group kategori (CRUD)
- Produk + **stok barang & sisa stok** (tambah, edit harga per VIP, set stok, restock, hapus)
- Data pembelian member (search)
- Keuangan: verifikasi Topup/Tarik (✔ terima / ✖ tolak+refund), semua mutasi
- VIP config (biaya upgrade) + ganti password admin + export JSON + reset DB

## Cara Deploy ke Vercel
1. Push folder `ppob-web` ke GitHub.
2. vercel.com → Add New Project → pilih repo → Deploy (tanpa setting).
   - `vercel.json` sudah mengatur routing `/` → `index.html`, `/admin` → `admin.html`.
3. Atau via CLI:
```bash
npm i -g vercel
cd ppob-web
vercel --prod
```

## Catatan Data
- Database memakai `localStorage` (`ppob_db_v1`) agar langsung jalan tanpa backend — data tersimpan rapi per browser, siap dipindah ke API/Vercel KV/Supabase.
- File bersama: `assets/db.js` (seed + helper), `assets/style.css`.
- Untuk produksi dengan Digiflazz/Tripay/Midtrans: ganti `confirmBuy()` dengan POST ke API Route Vercel, dan verifikasi topup dengan webhook.

## Akun Bawaan
| Peran | User | Pass |
|---|---|---|
| Member | demo | demo123 |
| Member Gold | sultan | sultan123 |
| Admin | admin | admin123 |
