window.addEventListener('load',async()=>{
  const results=[],out=document.querySelector('#test-results');
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const check=(condition,label)=>{if(!condition)throw new Error(label);results.push('LULUS '+label);};
  const click=selector=>{
    const el=document.querySelector(selector);
    if(!el) throw new Error('Elemen tidak ditemukan '+selector);
    el.click();
  };
  const submit=selector=>document.querySelector(selector).dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  if(new URLSearchParams(location.search).has('qr')){
    payment({key:'preview:qr',label:'Listrik PLN',target:'123456789012',amount:245000});
    click('[value="QRIS"]');
    out.textContent='Pratinjau QR demo.';
    return;
  }
  try{
    check(state.transactions.length===3,'Riwayat contoh tersedia');
    click('[data-service="pln"]');
    document.querySelector('#customer').value='123456789013';submit('#bill-form');await pause(1100);
    check(document.querySelector('#continue').disabled,'Tagihan lunas tidak dapat dibayar ulang');
    document.querySelector('#customer').value='123456789012';submit('#bill-form');await pause(1100);
    click('#continue');click('#pay-now');
    check(!!document.querySelector('#pay-error').textContent,'Metode pembayaran wajib dipilih');
    click('[value="Virtual Account"]');click('#pay-now');await pause(1300);
    check(document.querySelector('#modal-title').textContent==='Pembayaran berhasil','Pembayaran PLN berhasil');
    click('[data-action="close"]');click('[data-page="spp"]');
    document.querySelector('#nim').value='202310000001';submit('#spp-form');await pause(1100);
    click('[data-installment="1"]');click('[data-installment="2"]');click('#pay-spp');
    click('[value="QRIS"]');check(!!document.querySelector('#clock'),'Hitung mundur QRIS tersedia');
    check(!!document.querySelector('.payment-qr path'),'Kode QR tersedia');
    click('#pay-now');await pause(1300);click('[data-action="close"]');
    click('[data-page="topup"]');document.querySelector('#phone').value='081234567890';submit('#top-form');
    click('[value="Teller / Kasir"]');click('#pay-now');await pause(1300);click('[data-action="close"]');
    click('[data-page="history"]');
    check(document.querySelectorAll('#history-list tbody tr').length===6,'Riwayat memuat transaksi baru');
    check(JSON.parse(localStorage.getItem('bayarkita-v1')).transactions.length===6,'Penyimpanan lokal diperbarui');
    click('[data-action="clear"]');click('[data-action="confirm-clear"]');
    check(state.transactions.length===0,'Hapus riwayat');
    click('[data-action="load-sample"]');
    check(state.transactions.length===3,'Muat ulang data contoh');
  }catch(error){results.push('GAGAL '+error.message);}
  out.textContent=results.join('\n');
});
