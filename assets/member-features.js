/* Member registration, profile, referral, and VIP enhancements for the static demo app. */
(()=>{
  const $=id=>document.getElementById(id);
  const digits=value=>String(value||'').replace(/\D/g,'');
  const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalizePhone=value=>{let n=digits(value);if(n.startsWith('0'))n='62'+n.slice(1);return n;};
  const makeCode=()=>('REF'+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3)).toUpperCase();
  const addMonths=(date,months)=>{const d=new Date(date);const day=d.getDate();d.setMonth(d.getMonth()+months);if(d.getDate()<day)d.setDate(0);return d;};
  function getDB(){return loadDB();}
  function memberByReferral(db,code){return db.users.find(u=>String(u.referralCode||'').toUpperCase()===String(code||'').toUpperCase());}
  function referralUrl(user){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('ref',user.referralCode);return url.href;}
  function eligibleVip(user){if(!user||!['silver','gold','king'].includes(user.vip))return false;if(user.vip==='king')return !!user.kingPermanent;return !!user.vipExpiresAt&&Date.parse(user.vipExpiresAt)>Date.now();}
  function awardReferralFor(memberId){
    const db=getDB();const member=db.users.find(u=>u.id===memberId);if(!member||member.referralRewarded||!member.referredBy)return;
    const funded=db.transactions.filter(t=>t.userId===member.id&&t.jenis==='topup'&&t.status==='sukses').reduce((n,t)=>n+(Number(t.nominal)||0),0);
    if(funded<50000||!eligibleVip(member))return;
    const inviter=db.users.find(u=>u.id===member.referredBy);if(!inviter){member.referralRewarded=true;saveDB(db);return;}
    inviter.saldo=(Number(inviter.saldo)||0)+5000;member.referralRewarded=true;member.referralRewardedAt=nowISO();
    addTrx(db,{userId:inviter.id,username:inviter.username,jenis:'referral_bonus',produkNama:'Bonus referral: '+member.nama,tujuan:member.username,nominal:5000,status:'sukses',ket:'Syarat terpenuhi: topup terverifikasi ≥ Rp 50.000 dan VIP Silver aktif atau lebih tinggi'});
    saveDB(db);
    if(typeof toast==='function')toast('Bonus referral Rp 5.000 diberikan kepada pengundang 🎉');
  }
  function installPasswordField(inputId,label){
    const input=$(inputId);if(!input||input.dataset.eyeReady)return;input.dataset.eyeReady='1';
    const wrap=document.createElement('div');wrap.className='password-wrap';input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
    const eye=document.createElement('button');eye.type='button';eye.className='password-eye';eye.setAttribute('aria-label','Tampilkan '+label);eye.textContent='👁';
    eye.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';eye.setAttribute('aria-label',(show?'Sembunyikan ':'Tampilkan ')+label);eye.textContent=show?'🙈':'👁';});wrap.appendChild(eye);
  }
  function setupAuth(){
    const fields=$('regFields');if(!fields)return;
    fields.innerHTML='<label for="aName">Nama</label><input id="aName" autocomplete="name" placeholder="Nama lengkap"/><label for="aPhone">Nomor HP</label><input id="aPhone" autocomplete="tel" inputmode="tel" placeholder="08xxxxxxxxxx"/><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="email" placeholder="nama@email.com"/><label for="aPassConfirm">Ulangi password</label><input id="aPassConfirm" type="password" autocomplete="new-password" placeholder="Ulangi password"/><div id="passMatch" class="muted" aria-live="polite"></div>';
    const oldSet=window.setAuthMode;
    window.setAuthMode=function(mode){if(oldSet)oldSet(mode);const isReg=mode==='register';const lab=document.querySelector('label[for="aUser"]')||$('aUser')?.previousElementSibling;if(lab)lab.textContent=isReg?'Username (otomatis dari nomor HP)':'Nomor HP';const u=$('aUser');if(u){u.placeholder=isReg?'Otomatis dibuat dari nomor HP':'08xxxxxxxxxx';u.autocomplete=isReg?'username':'tel';u.inputMode=isReg?'text':'tel';u.style.display=isReg?'none':'';}if(isReg){const name=$('aName');if(name)name.focus();}};
    const oldSubmit=window.submitAuth;
    window.submitAuth=function(){
      const db=getDB(),pass=$('aPass')?.value||'';
      if(window.authMode==='register'){
        const name=$('aName')?.value.trim()||'',phone=$('aPhone')?.value.trim()||'',email=$('aEmail')?.value.trim().toLowerCase()||'',confirm=$('aPassConfirm')?.value||'';
        const normalized=normalizePhone(phone);if(!name||!phone||!email||!pass||!confirm)return toast('Lengkapi nama, nomor HP, email, dan password');
        if(normalized.length<10||normalized.length>15)return toast('Nomor HP tidak valid');
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast('Format email tidak valid');
        if(pass.length<8)return toast('Password minimal 8 karakter');if(pass!==confirm)return toast('Password dan ulangi password tidak sama');
        if(db.users.some(u=>normalizePhone(u.phone||u.wa)===normalized))return toast('Nomor HP sudah terdaftar');if(db.users.some(u=>(u.email||'').toLowerCase()===email))return toast('Email sudah terdaftar');
        let username=digits(phone);if(db.users.some(u=>u.username===username))username='62'+normalized;
        const code=makeCode(),refCode=new URLSearchParams(location.search).get('ref'),referrer=refCode?memberByReferral(db,refCode):null;
        const user={id:uid('U'),username,password:pass,nama,phone,wa:phone,email,saldo:0,vip:'biasa',kingPermanent:false,vipExpiresAt:null,referralCode:code,referredBy:referrer?referrer.id:null,referralRewarded:false,createdAt:nowISO()};
        db.users.push(user);saveDB(db);setSession(username);closeModal('mAuth');if(typeof refresh==='function')refresh();toast('Pendaftaran berhasil. Selamat datang, '+name+'!');return;
      }
      const phone=normalizePhone($('aUser')?.value||'');if(!phone||!pass)return toast('Masukkan nomor HP dan password');
      const user=db.users.find(u=>normalizePhone(u.phone||u.wa)===phone&&u.password===pass);
      if(!user)return toast('Nomor HP atau password salah');setSession(user.username);closeModal('mAuth');if(typeof refresh==='function')refresh();toast('Selamat datang, '+(user.nama||user.username)+'!');
    };
    const setOld=window.setAuthMode;setOld(window.authMode||'login');
    installPasswordField('aPass','password');installPasswordField('aPassConfirm','ulangi password');
    $('aPassConfirm')?.addEventListener('input',()=>{const out=$('passMatch');if(out){const match=$('aPass').value===$('aPassConfirm').value;out.textContent=$('aPassConfirm').value?(match?'✓ Password cocok':'✗ Password belum cocok'):'';out.style.color=match?'#15803d':'#b91c1c';}});
  }
  function renderProfile(){
    const db=getDB(),me=currentUser(db),box=$('akunBox');if(!box)return;
    if(!me){box.innerHTML='<div class="muted">Belum masuk. <a href="#" onclick="openAuth();return false">Masuk di sini</a></div>';return;}
    const link=referralUrl(me),qr='https://api.qrserver.com/v1/create-qr-code/?size=180x180&data='+encodeURIComponent(link);
    const expiry=me.vip==='king'?'Permanen':(me.vipExpiresAt?new Date(me.vipExpiresAt).toLocaleDateString('id-ID'):'Belum aktif');
    box.innerHTML='<div class="kv"><span>Nama</span><b>'+esc(me.nama||me.username)+'</b></div><div class="kv"><span>Nomor HP</span><b>'+esc(me.phone||me.wa||'-')+'</b></div><div class="kv"><span>Email</span><b>'+esc(me.email||'-')+'</b></div><div class="kv"><span>Username</span><b>'+esc(me.username)+'</b></div><div class="kv"><span>Saldo</span><b>'+rupiah(me.saldo)+'</b></div><div class="kv"><span>Status VIP</span><b>'+esc(String(me.vip||'biasa').toUpperCase())+' • '+esc(expiry)+'</b></div><section class="referral-panel"><h3>🎁 Ajak teman & dapatkan bonus</h3><p class="muted">Teman yang mendaftar melalui kode ini perlu melakukan topup terverifikasi minimal Rp 50.000 dan mengaktifkan VIP Silver atau lebih tinggi. Setelah kedua syarat terpenuhi, saldo bonus Rp 5.000 diberikan satu kali.</p><div class="kv"><span>Kode referral</span><b>'+esc(me.referralCode)+'</b></div><input id="refLink" readonly value="'+esc(link)+'" aria-label="Link referral"/><div class="referral-actions"><button class="btn btn-primary btn-sm" type="button" onclick="copyReferral()">Salin link</button><button class="btn btn-ghost btn-sm" type="button" onclick="shareReferral()">Bagikan</button></div><img class="referral-qr" src="'+esc(qr)+'" alt="QR kode referral" loading="lazy"/><div class="muted">Pindai QR untuk membuka link pendaftaran dengan kode referral.</div></section>';
  }
  window.copyReferral=()=>{const input=$('refLink');if(!input)return;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(input.value).then(()=>toast('Link referral disalin')).catch(()=>{input.select();document.execCommand('copy');toast('Link referral disalin');});else{input.select();document.execCommand('copy');toast('Link referral disalin');}};
  window.shareReferral=()=>{const me=currentUser(getDB());if(!me)return;const data={title:'Ajak bergabung',text:'Daftar PPOB dengan kode referral saya: '+me.referralCode,url:referralUrl(me)};if(navigator.share)navigator.share(data).catch(()=>{});else window.copyReferral();};
  function installProfile(){const old=window.renderAkun;window.renderAkun=function(){if(old)old();renderProfile();};}
  function installVip(){
    window.buyVIP=function(k){
      const db=getDB(),me=currentUser(db),config=db.vipConfig[k];if(!me)return needLogin();if(!config||k==='biasa')return;
      if(me.vip==='king'&&me.kingPermanent)return toast('Kamu sudah KiNg Permanent 👑');
      if(me.vip==='gold'&&k==='silver')return toast('VIP tidak dapat diturunkan');
      if(Number(me.saldo)<Number(config.biaya))return toast('Saldo kurang untuk '+config.nama+'. Topup dulu.');
      const now=new Date();let expiry=null;if(k==='silver')expiry=addMonths(me.vip==='silver'&&me.vipExpiresAt&&Date.parse(me.vipExpiresAt)>Date.now()?me.vipExpiresAt:now,3);if(k==='gold')expiry=addMonths(me.vip==='gold'&&me.vipExpiresAt&&Date.parse(me.vipExpiresAt)>Date.now()?me.vipExpiresAt:now,6);
      me.saldo-=Number(config.biaya);me.vip=k;me.kingPermanent=k==='king';me.vipExpiresAt=expiry?expiry.toISOString():null;
      addTrx(db,{userId:me.id,username:me.username,jenis:'upgrade_vip',produkNama:'Upgrade '+config.nama,tujuan:config.nama,nominal:Number(config.biaya),status:'sukses',ket:k==='king'?'Permanen seumur hidup':('Berlaku sampai '+expiry.toLocaleDateString('id-ID'))});saveDB(db);awardReferralFor(me.id);if(typeof refresh==='function')refresh();toast('Selamat! Kamu sekarang '+config.nama+' 🎉');
    };
  }
  function installAdmin(){
    if(typeof window.renderMember==='function')window.renderMember=function(){const db=getDB(),q=($('mSearch')?.value||'').toLowerCase();const rows=db.users.filter(u=>[u.username,u.nama,u.phone,u.email,u.referralCode].join(' ').toLowerCase().includes(q));const target=$('memberRows');if(!target)return;target.innerHTML=rows.map(u=>'<tr><td><b>'+esc(u.nama||u.username)+'</b><br>'+esc(u.username)+'<br><span class="muted">'+esc(u.email||'-')+' • '+esc(u.phone||u.wa||'-')+'</span><br><span class="muted">Daftar: '+esc(fmtDate(u.createdAt))+'</span></td><td>'+esc(u.phone||u.wa||'-')+'</td><td><b>'+rupiah(u.saldo)+'</b></td><td>'+esc(String(u.vip||'biasa').toUpperCase())+(u.vip==='king'?' • permanen':u.vipExpiresAt?' • '+esc(new Date(u.vipExpiresAt).toLocaleDateString('id-ID')):'')+'</td><td><small>Kode: '+esc(u.referralCode||'-')+'<br>Pengundang: '+esc(db.users.find(x=>x.id===u.referredBy)?.username||'-')+'<br>Bonus: '+(u.referralRewarded?'sudah':'belum')+'</small><br><button class="btn btn-ghost btn-sm" onclick="editSaldo(\''+esc(u.id)+'\',1)">± Saldo</button> <button class="btn btn-ghost btn-sm" onclick="setVIP(\''+esc(u.id)+'\',prompt(\'VIP: biasa/silver/gold/king\',\''+esc(u.vip||'biasa')+'\'))">VIP</button> <button class="btn btn-red btn-sm" onclick="delUser(\''+esc(u.id)+'\')">Hapus</button></td></tr>').join('');};
    const oldVerify=window.verify;if(oldVerify)window.verify=function(id,ok){oldVerify(id,ok);if(!ok)return;const db=getDB(),tx=db.transactions.find(t=>t.id===id);if(tx&&tx.jenis==='topup'&&tx.status==='sukses')awardReferralFor(tx.userId||db.users.find(u=>u.username===tx.username)?.id);};
  }
  function styles(){const s=document.createElement('style');s.textContent='.password-wrap{position:relative;display:flex;align-items:center}.password-wrap input{padding-right:54px}.password-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;cursor:pointer;font-size:19px;padding:8px}.referral-panel{margin-top:16px;padding:14px;border:1px solid #e0e7ff;background:#f8f7ff;border-radius:14px}.referral-panel h3{margin-bottom:8px}.referral-actions{display:flex;gap:8px;margin:6px 0 12px}.referral-qr{display:block;width:180px;height:180px;object-fit:contain;background:white;padding:8px;border-radius:12px;margin:12px auto}.referral-panel .muted{text-align:left}';document.head.appendChild(s);}
  function init(){if(!window.loadDB||!$('mAuth'))return;styles();setupAuth();installProfile();installVip();installAdmin();if(typeof window.renderAkun==='function')window.renderAkun();if(typeof window.renderMember==='function'&&$('memberRows'))window.renderMember();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
