// QR standar untuk teks demo. Payload ini tidak berisi instruksi pembayaran.
const QrDisplay = {
  create(reference,amount){
    const factory=typeof qrcode==='function'?qrcode:require('./vendor/qrcode.js');
    const payload='BAYARKITA DEMO | '+reference+' | IDR '+amount;
    const qr=factory(0,'M');
    qr.addData(payload,'Byte');
    qr.make();
    const size=qr.getModuleCount(),quiet=4;
    let path='';
    for(let row=0;row<size;row++){
      for(let col=0;col<size;col++){
        if(qr.isDark(row,col)) path+='M'+(col+quiet)+' '+(row+quiet)+'h1v1h-1z';
      }
    }
    const side=size+quiet*2;
    const svg=`<svg class="payment-qr" viewBox="0 0 ${side} ${side}" role="img" aria-label="Kode QR teks demo BayarKita" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
    return {payload,size,svg};
  }
};
if(typeof module!=='undefined' && module.exports) module.exports=QrDisplay;
