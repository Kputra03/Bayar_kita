const {test}=require('node:test');
const assert=require('node:assert/strict');
const {bills,students,providers,sampleTransactions}=require('../data.js');
const logic=require('../logic.js');

test('Data tagihan memenuhi jumlah minimum dan memiliki nomor unik',()=>{
  for(const [category,min] of Object.entries({pln:5,pdam:3,internet:3,event:3})){
    const rows=bills[category];
    assert.ok(rows.length>=min);
    assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
    for(const [id,name,amount,fine] of rows){
      assert.ok(logic.validBillId(id,category),id);
      assert.ok(name && amount>0 && fine>=0);
    }
  }
});
test('Validasi nomor pelanggan dan referensi seminar',()=>{
  assert.equal(logic.validBillId('12345678','pln'),true);
  assert.equal(logic.validBillId('123456789012','pln'),true);
  assert.equal(logic.validBillId('1234567','pln'),false);
  assert.equal(logic.validBillId('SEM202601','event'),true);
  assert.equal(logic.validBillId('SEM202601','pln'),false);
});
test('Tiga NIM memiliki tujuh cicilan dengan kunci berbeda',()=>{
  assert.ok(Object.keys(students).length>=3);
  const keys=[];
  for(const nim of Object.keys(students)){
    assert.equal(logic.validNim(nim),true);
    const rows=logic.installments(nim);
    assert.equal(rows.length,7);
    assert.equal(logic.total(rows.slice(0,2)),2500000);
    keys.push(...rows.map(r=>r.key));
  }
  assert.equal(new Set(keys).size,keys.length);
  assert.equal(logic.validNim('123'),false);
  assert.equal(logic.validNim('abcdefghijkl'),false);
});
test('Nomor HP dan prefix cocok dengan provider',()=>{
  assert.equal(providers.length,6);
  const prefixes=providers.flatMap(p=>p.prefix);
  assert.equal(new Set(prefixes).size,prefixes.length);
  for(const provider of providers){
    const phone=provider.prefix[0]+'12345678';
    assert.ok(logic.validPhone(phone));
    assert.ok(logic.providerMatches(phone,provider));
  }
  assert.equal(logic.validPhone('08123'),false);
  assert.equal(logic.validPhone('021234567890'),false);
  assert.equal(logic.providerMatches('081234567890',providers[1]),false);
});
test('Nominal harus dalam rentang dan kelipatan seribu',()=>{
  for(const n of [10000,25000,500000]) assert.ok(logic.validAmount(n));
  for(const n of [0,9999,10500,500001,NaN,10000.5]) assert.equal(logic.validAmount(n),false);
});
test('Riwayat contoh konsisten dengan tagihan dan saldo',()=>{
  const now=Date.UTC(2026,11,19);
  const state=logic.sampleState(sampleTransactions,now);
  assert.equal(state.transactions.length,3);
  assert.equal(state.balance,10000000-logic.total(state.transactions));
  assert.ok(logic.isPaid(state,'pln:123456789013'));
  assert.ok(logic.isPaid(state,'spp:202310000003:1'));
  assert.equal(state.transactions[0].date,new Date(now-86400000).toISOString());
  state.transactions[0].keys.push('extra');
  assert.equal(sampleTransactions[0].keys.length,1);
});
test('Pembayaran mengurangi saldo dan mencegah pembayaran ulang',()=>{
  const initial=logic.sampleState(sampleTransactions);
  const transaction={id:'TEST-1',amount:245000,keys:['pln:123456789012']};
  const next=logic.applyPayment(initial,transaction);
  assert.equal(next.balance,initial.balance-245000);
  assert.equal(next.transactions.length,initial.transactions.length+1);
  assert.equal(initial.transactions.length,3);
  assert.throws(()=>logic.applyPayment(next,transaction),/sudah lunas/);
});
test('Pembayaran menolak saldo kurang dan detail tidak valid',()=>{
  const state={balance:10000,transactions:[]};
  assert.throws(()=>logic.applyPayment(state,{amount:20000,keys:['x']}),/Saldo/);
  assert.throws(()=>logic.applyPayment(state,{amount:-1,keys:['x']}),/tidak valid/);
  assert.throws(()=>logic.applyPayment(state,{amount:1000,keys:[]}),/tidak valid/);
  assert.throws(()=>logic.applyPayment(state,{amount:1000,keys:['x','x']}),/tidak valid/);
});
test('Pembayaran beberapa cicilan menandai semua kunci lunas',()=>{
  const state={balance:10000000,transactions:[]};
  const rows=logic.installments('202310000001').slice(1,3);
  const next=logic.applyPayment(state,{amount:logic.total(rows),keys:rows.map(r=>r.key)});
  assert.ok(rows.every(r=>logic.isPaid(next,r.key)));
  assert.equal(logic.isPaid(next,'spp:202310000001:1'),false);
});
