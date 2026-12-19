const {test}=require('node:test');
const assert=require('node:assert/strict');
const QrDisplay=require('../qr.js');

test('QR demo menggunakan matriks standar dan margin putih',()=>{
  const qr=QrDisplay.create('BK1234567890',245000);
  assert.equal(qr.payload,'BAYARKITA DEMO | BK1234567890 | IDR 245000');
  assert.ok(qr.size>=21 && (qr.size-21)%4===0);
  assert.ok(qr.svg.includes('viewBox="0 0 '+(qr.size+8)+' '+(qr.size+8)+'"'));
  assert.ok(qr.svg.includes('fill="#000"'));
  assert.ok(qr.svg.includes('fill="#fff"'));
});
test('Kode berubah ketika referensi atau nominal berubah',()=>{
  const a=QrDisplay.create('BK111',10000);
  const b=QrDisplay.create('BK222',10000);
  const c=QrDisplay.create('BK111',25000);
  assert.notEqual(a.svg,b.svg);
  assert.notEqual(a.svg,c.svg);
});
