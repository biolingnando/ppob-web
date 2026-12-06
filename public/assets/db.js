/* Shared DB layer - localStorage, dipakai member + admin. Siap diganti ke API/Vercel KV nanti */
const DB_KEY = 'ppob_db_v1';
const rupiah = n => 'Rp ' + Number(n||0).toLocaleString('id-ID');
const uid = p => (p||'ID') + Date.now().toString(36).toUpperCase() + Math.floor(Math.random()*999);
const nowISO = () => new Date().toISOString();
const fmtDate = iso => { try{ return new Date(iso).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) }catch(e){ return iso } };
function priceFor(p, vip){
  if(vip==='king') return p.hargaKing; if(vip==='gold') return p.hargaGold;
  if(vip==='silver') return p.hargaSilver; return p.hargaBiasa;
}
function seedDB(){
  const categories = [
    {id:'c-pulsa', nama:'Pulsa', icon:'📱'},
    {id:'c-data', nama:'Paket Data', icon:'🌐'},
    {id:'c-pln', nama:'Token Listrik', icon:'⚡'},
    {id:'c-game', nama:'Game & Voucher', icon:'🎮'},
  ];
  const groups = [
    {id:'g-tsel', categoryId:'c-pulsa', nama:'Telkomsel'},
    {id:'g-xl', categoryId:'c-pulsa', nama:'XL / Axis'},
    {id:'g-tri', categoryId:'c-pulsa', nama:'Tri / Indosat'},
    {id:'g-data-t', categoryId:'c-data', nama:'Data Telkomsel'},
    {id:'g-data-x', categoryId:'c-data', nama:'Data XL / Axis'},
    {id:'g-pln', categoryId:'c-pln', nama:'PLN Prabayar'},
    {id:'g-mlbb', categoryId:'c-game', nama:'Mobile Legends (MLBB)'},
    {id:'g-ff', categoryId:'c-game', nama:'Free Fire'},
    {id:'g-voc', categoryId:'c-game', nama:'Voucher Game'},
  ];
  const P = (groupId,kode,nama,dasar,biasa,stok,tipe,discS=0.02,discG=0.05,discK=0.10)=>({
    id:'p-'+kode.toLowerCase(), groupId, kode, nama, hargaDasar:dasar,
    hargaBiasa:biasa, hargaSilver:Math.round(biasa*(1-discS)), hargaGold:Math.round(biasa*(1-discG)), hargaKing:Math.round(biasa*(1-discK)),
    stok, tipe, desc: nama
  });
  const products = [
    P('g-tsel','TSEL5','Pulsa Telkomsel 5rb',6000,7000,500,'pulsa'),
    P('g-tsel','TSEL10','Pulsa Telkomsel 10rb',11000,12000,500,'pulsa'),
    P('g-tsel','TSEL25','Pulsa Telkomsel 25rb',25500,27000,300,'pulsa'),
    P('g-tsel','TSEL50','Pulsa Telkomsel 50rb',50500,52000,200,'pulsa'),
    P('g-tsel','TSEL100','Pulsa Telkomsel 100rb',99500,102000,150,'pulsa'),
    P('g-xl','XL10','Pulsa XL 10rb',11000,12000,400,'pulsa'),
    P('g-xl','XL25','Pulsa XL 25rb',25000,26500,300,'pulsa'),
    P('g-tri','TRI10','Pulsa Tri 10rb',10500,11500,400,'pulsa'),
    P('g-data-t','DTSEL3','Data Telkomsel 3GB/30hr',32000,35000,200,'data'),
    P('g-data-t','DTSEL10','Data Telkomsel 12GB/30hr',95000,99000,150,'data'),
    P('g-data-x','DXL5','Data XL 8GB/30hr',55000,59000,150,'data'),
    P('g-pln','PLN20','Token PLN 20rb',22000,23000,999,'pln'),
    P('g-pln','PLN50','Token PLN 50rb',52000,53000,999,'pln'),
    P('g-pln','PLN100','Token PLN 100rb',102000,103500,999,'pln'),
    P('g-mlbb','ML3','MLBB 3 Diamonds',2500,4000,999,'game'),
    P('g-mlbb','ML86','MLBB 86 Diamonds',19500,22000,500,'game'),
    P('g-mlbb','ML172','MLBB 172 Diamonds',39000,42000,400,'game'),
    P('g-mlbb','ML344','MLBB 344 Diamonds',78000,82000,300,'game'),
    P('g-mlbb','MLTW','MLBB Twilight Pass',125000,132000,100,'game'),
    P('g-ff','FF50','Free Fire 50 Diamonds',7500,10000,500,'game'),
    P('g-ff','FF140','Free Fire 140 Diamonds',19500,22000,400,'game'),
    P('g-ff','FF355','Free Fire 355 Diamonds',49000,53000,300,'game'),
    P('g-ff','FF720','Free Fire 720 Diamonds',98000,104000,200,'game'),
    P('g-voc','VGC10','Voucher Google Play 10rb',12000,13500,200,'game'),
    P('g-voc','VPSN','Voucher PSN $10',155000,165000,50,'game'),
  ];
  const db = {
    v:1,
    users:[
      {id:'u-demo', username:'demo', password:'demo123', nama:'Demo Member', email:'demo@example.com', wa:'0812000000', phone:'0812000000', saldo:100000, vip:'biasa', kingPermanent:false, referralCode:'DEMO1200', referralRewarded:false, createdAt:nowISO()},
      {id:'u-sultan', username:'sultan', password:'sultan123', nama:'Sultan Member', email:'sultan@example.com', wa:'0812111111', phone:'0812111111', saldo:500000, vip:'gold', kingPermanent:false, referralCode:'SULTAN1111', referralRewarded:false, createdAt:nowISO()},
    ],
    categories, groups, products,
    rekenings:[
      {id:'r-dana', bank:'DANA', nomor:'082100000001', atasNama:'ADMIN PPOB'},
      {id:'r-bca', bank:'BCA', nomor:'8210000001', atasNama:'ADMIN PPOB'},
      {id:'r-qris', bank:'QRIS', nomor:'QRIS-PPOB-001', atasNama:'ADMIN PPOB'},
    ],
    transactions:[],
    vipConfig:{
      biasa:{nama:'Biasa', diskon:'Harga normal', biaya:0, durasi:'Selamanya'},
      silver:{nama:'Silver', diskon:'Hemat ±2%', biaya:50000, durasi:'3 bulan'},
      gold:{nama:'Gold', diskon:'Hemat ±5%', biaya:150000, durasi:'6 bulan'},
      king:{nama:'KiNg 👑 PERMANENT', diskon:'Hemat ±10% selamanya', biaya:250000, durasi:'Permanen / seumur hidup'},
    },
    admin:{username:'admin', password:'admin123'}
  };
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  return db;
}
function migrateDB(db){
  db.users=db.users||[]; db.transactions=db.transactions||[];
  db.vipConfig=db.vipConfig||{};
  Object.assign(db.vipConfig,{silver:{nama:'Silver',diskon:'Hemat ±2%',biaya:50000,durasi:'3 bulan'},gold:{nama:'Gold',diskon:'Hemat ±5%',biaya:150000,durasi:'6 bulan'},king:{nama:'KiNg 👑 PERMANENT',diskon:'Hemat ±10% selamanya',biaya:250000,durasi:'Permanen / seumur hidup'}});
  db.users.forEach(u=>{
    u.nama=u.nama||u.name||u.username; u.phone=u.phone||u.wa||''; u.wa=u.wa||u.phone; u.email=u.email||'';
    u.referralCode=u.referralCode||('PPOB'+String(u.id||uid('R')).replace(/[^a-z0-9]/gi,'').slice(-8).toUpperCase());
    if(u.referralRewarded===undefined)u.referralRewarded=false;
    if((u.vip==='silver'||u.vip==='gold')&&u.vipExpiresAt&&Date.parse(u.vipExpiresAt)<=Date.now()){u.vip='biasa';u.vipExpiresAt=null;}
  });
  return db;
}
function loadDB(){ try{ const raw=localStorage.getItem(DB_KEY); if(!raw) return seedDB(); const db=JSON.parse(raw); if(!db.v) return seedDB(); return migrateDB(db); }catch(e){ return seedDB(); } }
function saveDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function getSession(){ return localStorage.getItem('ppob_session')||null; }
function setSession(username){ username?localStorage.setItem('ppob_session',username):localStorage.removeItem('ppob_session'); }
function currentUser(db){ const u=getSession(); if(!u) return null; return db.users.find(x=>x.username===u)||null; }
function addTrx(db, t){ db.transactions.unshift(Object.assign({id:uid('TRX'), createdAt:nowISO()}, t)); }
function genSN(){ const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<16;i++){ s+=c[Math.floor(Math.random()*c.length)]; if((i+1)%4===0&&i<15)s+='-'; } return s; }
function genToken20(){ let s=''; for(let i=0;i<20;i++) s+=Math.floor(Math.random()*10); return s.replace(/(\d{4})(?=\d)/g,'$1 '); }
/* Load progressive member features after the inline app scripts have defined their handlers. */
document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('script');s.src='assets/member-features.js';document.head.appendChild(s);},{once:true});
