// Navigasi SPA dan state simulasi tersimpan di browser.
const icons = {
  home:'<path d="m3 10 9-7 9 7v10H6V10"/><path d="M9 20v-7h6v7"/>',
  bill:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  school:'<path d="m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  water:'<path d="M12 2c-3 5-8 9-8 14a8 8 0 0 0 16 0c0-5-5-9-8-14z"/>',
  wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8 15a5 5 0 0 1 8 0"/><circle cx="12" cy="19" r="1"/>',
  event:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5M17 3v5M3 10h18"/>',
  arrow:'<path d="m9 18 6-6-6-6"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-6a3 3 0 0 0 0 6h6"/>'
};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||''}</svg>`;}
const $ = s=>document.querySelector(s);
const money = n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
const pages = [['home','Beranda','home'],['bills','Bayar Tagihan','bill'],['spp','Biaya Kuliah','school'],['topup','Pulsa & Data','phone'],['history','Riwayat','history']];
const services = [
  ['pln','Listrik PLN','Tagihan listrik','bolt','#fdf0cc','#996515'],
  ['pdam','PDAM','Tagihan air','water','#d5ecff','#2865a0'],
  ['internet','Internet','Wi-Fi & broadband','wifi','#e5dcfa','#7053a6'],
  ['event','Seminar / Event','Tiket & pendaftaran','event','#f8dce9','#a14271'],
  ['spp','Biaya Kuliah','Cicilan semester','school','#d5eee3','#26745b'],
  ['topup','Pulsa & Data','Isi ulang ponsel','phone','#d5e9ef','#287285']
];
let state = PaymentLogic.sampleState(sampleTransactions);
try {
  const raw=localStorage.getItem('bayarkita-v1');
  const saved=JSON.parse(raw);
  if(saved && Array.isArray(saved.transactions) && Number.isFinite(saved.balance)) state=saved;
  else if(raw===null) localStorage.setItem('bayarkita-v1',JSON.stringify(state));
} catch(e){ /* Gunakan state awal jika penyimpanan tidak tersedia. */ }
function persist(){try{localStorage.setItem('bayarkita-v1',JSON.stringify(state));}catch(e){toast('Penyimpanan browser tidak tersedia.');}}
let current='home', category='pln', showBalance=true, filter='all', provider=0, topMode='Pulsa', timer, pending=null;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),3200);}
function navigate(page,cat){
  if(!pages.some(p=>p[0]===page)) page='home';
  if(cat) category=cat;
  if(location.hash.slice(1)!==page) location.hash=page;
  render(page);
}
function render(page){
  current=page;
  $('#page-title').textContent=pages.find(p=>p[0]===page)[1];
  $('#navigation').innerHTML=pages.map(([id,label,ic])=>`<button class="nav-item ${id===page?'active':''}" ${id===page?'aria-current="page"':''} data-page="${id}">${icon(ic)}${label}</button>`).join('');
  if(page==='home') home();
  if(page==='bills') billPage();
  if(page==='spp') sppPage();
  if(page==='topup') topupPage();
  if(page==='history') historyPage();
}
function serviceCard([id,label,desc,ic,tint,tone]){
  return `<button class="service" data-service="${id}" style="--tint:${tint};--tone:${tone}"><span class="service-icon">${icon(ic)}</span><span><strong>${label}</strong><small>${desc}</small></span><span class="arrow">${icon('arrow')}</span></button>`;
}
function home(){
  $('#view').innerHTML=`<section class="hero"><div class="hero-copy"><span class="pill">✦ &nbsp; PROMO DEMO · ADMIN Rp0</span><h1>Selamat datang<br>di BayarKita.</h1><p>Kelola tagihan dan isi ulang dalam satu tempat.</p><div class="balance"><strong>${showBalance?money(state.balance):'••••••••'}</strong><button data-action="balance" aria-label="${showBalance?'Sembunyikan':'Tampilkan'} saldo">${icon('eye')}</button></div></div><div class="card-art" aria-hidden="true"><div class="art-chip"></div><span class="art-logo">BK.</span><span class="art-lines">••••  2486</span><span class="art-wave">)))</span></div></section>
  <div class="section-head"><div><h2>Layanan utama</h2><p>Pilih layanan untuk memulai pembayaran.</p></div></div>
  <section class="service-grid" aria-label="Layanan utama">${services.map(serviceCard).join('')}</section>
  <div class="section-head"><div><h2>Aktivitas terbaru</h2><p>Ringkasan transaksi terakhir Anda.</p></div><button class="link" data-page="history">Lihat semua →</button></div>
  <section class="panel">${state.transactions.length?transactionTable(state.transactions.slice(0,3)): `<div class="empty"><span class="service-icon" style="--tint:#d6ede4;--tone:#28745e">${icon('history')}</span><span>Belum ada transaksi. Pembayaran Anda akan muncul di sini.</span></div>`}</section>`;
}
function panelHeading(title,desc){return `<div class="section-head"><div><h2>${title}</h2><p>${desc}</p></div></div>`;}
function billPage(){
  $('#view').innerHTML=panelHeading('Bayar tagihan','Periksa tagihan layanan sebelum memilih metode pembayaran.')+
  `<section class="panel"><h2>Kategori layanan</h2><div class="choice-grid">${services.slice(0,4).map(([id,label])=>`<button class="choice ${category===id?'selected':''}" data-category="${id}">${label}</button>`).join('')}</div>
  <form id="bill-form" class="form-grid"><div><label for="customer">Nomor pelanggan / referensi</label><input id="customer" autocomplete="off" placeholder="${category==='event'?'Contoh SEM202601':'Masukkan nomor pelanggan'}" required><p class="error" id="form-error"></p></div><div><button class="primary">Cek Tagihan</button></div></form>
  <div class="muted-box">Contoh nomor demo: ${bills[category].map(b=>b[0]).join(', ')}</div><div id="bill-result"></div></section>`;
  $('#customer').oninput=()=>{
    const value=$('#customer').value.trim().toUpperCase();
    $('#form-error').textContent=value&&!PaymentLogic.validBillId(value,category)?'Periksa format nomor pelanggan.':'';
    $('#bill-result').innerHTML='';
  };
  $('#bill-form').addEventListener('submit',e=>{
    e.preventDefault(); const id=$('#customer').value.trim().toUpperCase();
    const valid=PaymentLogic.validBillId(id,category);
    if(!valid) return error('Gunakan 8–12 '+(category==='event'?'huruf atau angka.':'angka.'));
    const bill=bills[category].find(b=>b[0]===id);
    if(!bill) return error('Nomor tidak ditemukan dalam data demo.');
    error(''); loading('#bill-result','Memeriksa tagihan...',()=>{
      if(current!=='bills'||!$('#bill-result')) return;
      const [num,name,amount,fine]=bill, key=category+':'+num;
      const paid=isPaid(key);
      $('#bill-result').innerHTML=detailBlock('Detail tagihan',[
        ['Pelanggan',name],['Nomor',num],['Periode','Desember 2026 · Jakarta'],['Tagihan pokok',money(amount)],['Denda',money(fine)],['Total',money(amount+fine)],['Jatuh tempo','25 Desember 2026'],['Status',paid?'Lunas':'Belum lunas']
      ])+`<div class="actions"><button class="primary" id="continue" ${paid?'disabled':''}>Pilih pembayaran</button></div>`;
      $('#continue').onclick=()=>payment({key,label:services.find(s=>s[0]===category)[1],target:num,amount:amount+fine});
    });
  });
}
function error(msg){$('#form-error').textContent=msg; if(msg) toast(msg);}
function loading(target,label,done){const el=$(target);el.innerHTML=`<div class="muted-box"><span class="spinner"></span> ${label}</div>`;setTimeout(done,900);}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function detailBlock(title,rows){return `<div class="detail"><h2>${title}</h2>${rows.map(([k,v])=>`<div class="detail-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>`;}
function isPaid(key){return PaymentLogic.isPaid(state,key);}
function sppPage(){
  $('#view').innerHTML=panelHeading('Biaya kuliah / SPP','Lihat dan pilih cicilan semester yang ingin dibayar.')+
  `<section class="panel"><h2>Cari tagihan mahasiswa</h2><form id="spp-form" class="form-grid"><div><label for="nim">NIM mahasiswa</label><input id="nim" inputmode="numeric" placeholder="12 digit NIM" required><p id="form-error" class="error"></p></div><div><button class="primary">Lihat Tagihan Semester</button></div></form>
  <div class="muted-box">NIM demo: ${Object.keys(students).join(', ')}</div><div id="spp-result"></div></section>
  <section class="panel"><h2>Cari kode tagihan</h2><form id="code-form" class="form-grid"><div><label for="code">Kode tagihan</label><input id="code" inputmode="numeric" placeholder="986248962486438" required><p class="error" id="code-error"></p></div><div><button class="secondary">Cari Kode</button></div></form><div id="code-result"></div><div class="muted-box">Kode demo: 986248962486438 (UTS, semester 20252)</div></section>`;
  $('#nim').oninput=()=>{
    const value=$('#nim').value.trim();
    $('#form-error').textContent=value&&!PaymentLogic.validNim(value)?'NIM harus 12 digit angka.':'';
    $('#spp-result').innerHTML='';
  };
  $('#spp-form').onsubmit=e=>{
    e.preventDefault();const nim=$('#nim').value.trim();
    if(!PaymentLogic.validNim(nim)) return error('NIM harus 12 digit angka.');
    if(!students[nim]) return error('NIM tidak terdaftar dalam data demo.');
    error('');loading('#spp-result','Memuat cicilan...',()=>{if(current==='spp'&&$('#spp-result')) showInstallments(nim);});
  };
  $('#code-form').onsubmit=e=>{
    e.preventDefault();const ok=$('#code').value.trim()==='986248962486438';
    $('#code-error').textContent=ok?'':'Kode tagihan tidak ditemukan.';
    $('#code-result').innerHTML=ok?detailBlock('Detail kode tagihan',[['Kode','986248962486438'],['Tagihan','UTS'],['Semester','20252'],['Status',isPaid('code:986248962486438')?'Lunas':'Belum lunas'],['Jumlah',money(250000)]]):'';
    if(ok&&!isPaid('code:986248962486438')){
      $('#code-result').insertAdjacentHTML('beforeend','<div class="actions"><button class="primary" id="pay-code">Bayar tagihan</button></div>');
      $('#pay-code').onclick=()=>payment({key:'code:986248962486438',label:'Tagihan UTS',target:'986248962486438',amount:250000});
    }
  };
}
function showInstallments(nim){
  const rows=PaymentLogic.installments(nim);
  $('#spp-result').innerHTML=`<div class="detail"><h2>${students[nim]}</h2><p class="subtle">Semester Ganjil 2026/2027</p><div class="table-wrap"><table><thead><tr><th>Pilih</th><th>No</th><th>Deskripsi</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>${rows.map(r=>`<tr><td><input type="checkbox" aria-label="Pilih cicilan ${r.n}" data-installment="${r.n}" ${isPaid(r.key)?'disabled':''}></td><td>${r.n}</td><td>SPP · Cicilan ${r.n}</td><td>${money(r.amount)}</td><td>${isPaid(r.key)?'<span class="badge">Lunas</span>':'Belum lunas'}</td></tr>`).join('')}</tbody></table></div><div class="detail-row"><span>Total pilihan</span><strong id="spp-total">${money(0)}</strong></div><button class="primary" id="pay-spp" disabled>Bayar pilihan</button></div>`;
  const selected=()=>rows.filter(r=>$('[data-installment="'+r.n+'"]').checked);
  $('#spp-result').onchange=()=>{const list=selected();$('#spp-total').textContent=money(PaymentLogic.total(list));$('#pay-spp').disabled=!list.length;};
  $('#pay-spp').onclick=()=>{const list=selected();if(list.length) payment({keys:list.map(r=>r.key),label:'SPP Cicilan '+list.map(r=>r.n).join(', '),target:nim,amount:PaymentLogic.total(list)});};
}
function topupPage(){
  $('#view').innerHTML=panelHeading('Pulsa & paket data','Pilih provider dan nominal untuk nomor tujuan.')+
  `<section class="panel"><h2>Provider</h2><div class="choice-grid">${providers.map((p,i)=>`<button class="choice provider-choice ${i===provider?'selected':''}" data-provider="${i}" aria-pressed="${i===provider}" style="color:${p.color}"><span class="provider-mark" aria-hidden="true">${['T','XL','IM','3','SF','A'][i]}</span>${p.name}</button>`).join('')}</div>
  <h2>Jenis pengisian</h2><div class="tab-row">${['Pulsa','Paket data'].map(m=>`<button class="choice ${m===topMode?'selected':''}" data-mode="${m}">${m}</button>`).join('')}</div>
  <form id="top-form" class="form-grid"><div><label for="phone">Nomor HP</label><input id="phone" inputmode="numeric" placeholder="Contoh 081234567890" required><p class="error" id="form-error"></p></div>
  <div><label for="nominal">Nominal / paket</label><select id="nominal">${(topMode==='Pulsa'?[10000,25000,50000,100000,200000]:[15000,35000,65000]).map((n,i)=>`<option value="${n}">${topMode==='Pulsa'?money(n):['3 GB / 7 hari','10 GB / 30 hari','25 GB / 30 hari'][i]+' · '+money(n)}</option>`).join('')}${topMode==='Pulsa'?'<option value="custom">Nominal lainnya</option>':''}</select></div>
  <div id="custom-wrap" hidden><label for="custom">Nominal custom (Rp)</label><input id="custom" type="number" min="10000" max="500000" step="1000"></div>
  <div><button class="primary">Preview pembayaran</button></div></form></section>`;
  $('#nominal').onchange=()=>{$('#custom-wrap').hidden=$('#nominal').value!=='custom';};
  $('#phone').oninput=()=>{
    const phone=$('#phone').value.trim();
    const detected=providers.findIndex(p=>p.prefix.includes(phone.slice(0,4)));
    $('#form-error').textContent=phone&&!/^08\d{0,11}$/.test(phone)&&phone!=='0'?'Gunakan angka dengan awalan 08.':detected>=0&&detected!==provider?'Nomor terdeteksi sebagai '+providers[detected].name+'. Pilih provider yang sesuai.':'';
  };
  $('#top-form').onsubmit=e=>{
    e.preventDefault(); const phone=$('#phone').value.trim();
    if(!PaymentLogic.validPhone(phone)) return error('Nomor HP harus 10–13 digit dan dimulai dengan 08.');
    if(!PaymentLogic.providerMatches(phone,providers[provider])) return error('Prefix nomor tidak sesuai dengan provider pilihan.');
    const amount=Number($('#nominal').value==='custom'?$('#custom').value:$('#nominal').value);
    if(!PaymentLogic.validAmount(amount)) return error('Nominal custom harus Rp10.000–Rp500.000 dengan kelipatan Rp1.000.');
    error('');
    payment({key:'top:'+Date.now(),label:topMode+' '+providers[provider].name,target:phone,amount});
  };
}
function openModal(html){
  $('#modal-content').innerHTML=html;
  if(!$('#modal').open) $('#modal').showModal();
}
let countdown, processing=false;
function closeModal(){clearInterval(countdown);$('#modal').close();}
function payment(item){
  pending=item;
  openModal(`<h2 id="modal-title">Konfirmasi pembayaran</h2><p class="subtle">Periksa detail dan pilih metode pembayaran simulasi.</p>
  ${detailBlock('Ringkasan',[['Layanan',item.label],['Tujuan',item.target],['Total',money(item.amount)]])}
  <fieldset style="border:0;padding:0;margin:15px 0"><legend><strong>Metode pembayaran</strong></legend>
  ${['Virtual Account','QRIS','Teller / Kasir'].map((m,i)=>`<label class="method"><input type="radio" name="method" value="${m}"> ${m}</label>`).join('')}</fieldset>
  <div id="method-info"></div><p class="error" id="pay-error"></p>
  <div class="actions"><button class="primary" id="pay-now">Bayar Sekarang</button><button class="secondary" data-action="close">Batal</button></div>`);
  let selected='',expires=0;
  const va='8808'+String(Date.now()).slice(-10);
  document.querySelectorAll('[name="method"]').forEach(el=>el.onchange=()=>{
    selected=el.value;clearInterval(countdown);expires=0;$('#pay-error').textContent='';
    const info=$('#method-info');
    if(selected==='Virtual Account') info.innerHTML=`<div class="muted-box"><strong>VA simulasi · ${va}</strong><br>Di aplikasi bank simulasi BCA, BNI, atau Mandiri, pilih Transfer → Virtual Account, masukkan nomor VA, lalu periksa total.</div>`;
    if(selected==='Teller / Kasir') info.innerHTML=`<div class="muted-box"><strong>Kode bayar BK${va.slice(-6)}</strong><br>Lokasi demo<br>• BayarKita Merdeka, Jl. Merdeka 10, Jakarta<br>• BayarKita Cendana, Jl. Cendana 8, Bandung<br>• BayarKita Melati, Jl. Melati 5, Surabaya</div>`;
    if(selected==='QRIS'){
      expires=Date.now()+300000;
      const qr=QrDisplay.create('BK'+String(Date.now()).slice(-10),item.amount);
      info.innerHTML=`<div class="qr-payment-card">
        <div class="qr-brand"><strong>QR<span>IS</span></strong><span class="qr-demo-label">DEMO</span></div>
        <div class="qr-merchant">BayarKita</div><div class="qr-caption">Scan kode QR demo</div>
        ${qr.svg}
        <div class="qr-amount">${money(item.amount)}</div>
        <div class="qr-caption">Berlaku selama <strong id="clock">05:00</strong></div>
        <p class="qr-disclaimer">Kode berisi teks demo dan tidak dapat menerima pembayaran.</p>
      </div>`;
      countdown=setInterval(()=>{
        const seconds=Math.max(0,Math.ceil((expires-Date.now())/1000));
        const clock=$('#clock');if(clock) clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
        if(!seconds) clearInterval(countdown);
      },1000);
    }
  });
  $('#pay-now').onclick=()=>{
    if(!selected){$('#pay-error').textContent='Pilih metode pembayaran terlebih dahulu.';return;}
    if(expires&&Date.now()>=expires){$('#pay-error').textContent='QRIS kedaluwarsa. Pilih metode lain lalu QRIS kembali.';return;}
    const keys=item.keys||[item.key];
    if(keys.some(isPaid)){$('#pay-error').textContent='Tagihan sudah lunas.';return;}
    if(state.balance<item.amount){$('#pay-error').textContent='Saldo simulasi tidak mencukupi.';return;}
    clearInterval(countdown);
    $('#modal-content').innerHTML='<h2 id="modal-title">Memproses pembayaran...</h2><p><span class="spinner"></span> Mohon tunggu.</p>';
    // Hindari penutupan modal ketika transaksi sedang diproses.
    processing=true;
    setTimeout(()=>{
      const transaction={id:'BK'+Date.now(),date:new Date().toISOString(),label:item.label,target:item.target,amount:item.amount,method:selected,keys};
      try{
        state=PaymentLogic.applyPayment(state,transaction);persist();processing=false;
        receipt(transaction,true);toast('Pembayaran berhasil.');
      }catch(e){processing=false;closeModal();toast(e.message);}
    },1100);
  };
}
function receipt(t,success=false){
  openModal(`<h2 id="modal-title">${success?'Pembayaran berhasil':'Bukti pembayaran'}</h2>
  <div id="receipt">${detailBlock('Struk BayarKita',[['ID transaksi',t.id],['Tanggal',new Date(t.date).toLocaleString('id-ID')],['Layanan',t.label],['Tujuan',t.target],['Metode',t.method],['Total',money(t.amount)],['Status','Berhasil · Simulasi']])}</div>
  <div class="actions no-print"><button class="primary" data-action="print">Cetak Struk</button><button class="secondary" data-action="close">Tutup</button></div>`);
  if(success) render(current);
}
function transactionTable(list){
  return `<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Layanan</th><th>Jumlah</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map(t=>`<tr><td>${esc(new Date(t.date).toLocaleDateString('id-ID'))}</td><td>${esc(t.label)}</td><td>${money(t.amount)}</td><td><span class="badge">Berhasil</span></td><td><button class="link" data-receipt="${esc(t.id)}">Struk</button></td></tr>`).join('')}</tbody></table></div>`;
}
function historyPage(){
  $('#view').innerHTML=panelHeading('Riwayat transaksi','Lihat dan cetak bukti pembayaran yang tersimpan di browser.')+
  `<section class="panel"><h2>Semua transaksi</h2><div class="actions"><div><label for="filter">Filter layanan</label><select id="filter">${[['all','Semua'],['PLN','Listrik PLN'],['PDAM','PDAM'],['Internet','Internet'],['Seminar','Seminar / Event'],['SPP','Biaya kuliah'],['Pulsa','Pulsa'],['Paket data','Paket data'],['Tagihan UTS','Kode tagihan']].map(([v,l])=>`<option value="${v}" ${v===filter?'selected':''}>${l}</option>`).join('')}</select></div>
  <button class="secondary" data-action="clear" ${state.transactions.length?'':'disabled'}>Hapus riwayat</button>
  ${state.transactions.length?'':'<button class="secondary" data-action="load-sample">Muat data contoh</button>'}</div><div id="history-list"></div></section>`;
  $('#filter').onchange=e=>{filter=e.target.value;historyList();};historyList();
}
function historyList(){
  const list=state.transactions.filter(t=>filter==='all'||t.label.startsWith(filter)||(filter==='PLN'&&t.label==='Listrik PLN'));
  $('#history-list').innerHTML=list.length?transactionTable(list):'<div class="empty">Tidak ada transaksi untuk ditampilkan.</div>';
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.page) navigate(d.page);
  if(d.service){
    if(d.service==='spp'||d.service==='topup') navigate(d.service);
    else navigate('bills',d.service);
  }
  if(d.category){category=d.category;billPage();}
  if(d.provider!==undefined){provider=Number(d.provider);topupPage();}
  if(d.mode){topMode=d.mode;topupPage();}
  if(d.receipt){const t=state.transactions.find(x=>x.id===d.receipt);if(t)receipt(t);}
  if(d.action==='balance'){showBalance=!showBalance;home();}
  if(d.action==='close') closeModal();
  if(d.action==='print') window.print();
  if(d.action==='clear'){
    openModal('<h2 id="modal-title">Hapus riwayat?</h2><p>Riwayat dan status lunas akan dihapus dari browser. Saldo simulasi dikembalikan ke awal.</p><div class="actions"><button class="primary" data-action="confirm-clear">Ya, hapus</button><button class="secondary" data-action="close">Batal</button></div>');
  }
  if(d.action==='confirm-clear'){state={transactions:[],balance:10000000};persist();closeModal();historyPage();toast('Riwayat dihapus.');}
  if(d.action==='load-sample'&&!state.transactions.length){
    state=PaymentLogic.sampleState(sampleTransactions);persist();filter='all';historyPage();toast('Data contoh dimuat.');
  }
});
window.addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pages.some(x=>x[0]===p)&&p!==current)render(p);});
$('#modal').addEventListener('cancel',e=>{if(processing) e.preventDefault();else clearInterval(countdown);});
const initial=location.hash.slice(1);
render(pages.some(p=>p[0]===initial)?initial:'home');
