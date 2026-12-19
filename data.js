// Data demo lokal. Tidak ada koneksi ke penyedia layanan atau bank.
const bills = {
  pln: [
    ['123456789012','Alya Putri',245000,0], ['123456789013','Bima Pratama',318000,12000],
    ['123456789014','Citra Dewi',186500,0], ['123456789015','Dimas Arya',412000,8000],
    ['123456789016','Eka Safitri',275000,0]
  ],
  pdam: [['21000001','Nadia Putri',85000,0],['21000002','Rizky Adi',112000,5000],['21000003','Sari Wulan',97000,0]],
  internet: [['31000001','Fajar Rama',299000,0],['31000002','Intan Sari',349000,10000],['31000003','Putra Aji',259000,0]],
  event: [['SEM202601','Seminar Teknologi',75000,0],['EVT202602','Workshop UI',125000,0],['SEM202603','Seminar Karier',50000,0]]
};
const students = {
  '202310000001':'Alya Putri', '202310000003':'Bima Pratama', '202310000005':'Citra Dewi'
};
const providers = [
  {name:'Telkomsel',prefix:['0811','0812','0813','0821','0822','0823','0852','0853','0851'],color:'#c72f48'},
  {name:'XL Axiata',prefix:['0817','0818','0819','0859','0877','0878'],color:'#3154bd'},
  {name:'Indosat',prefix:['0814','0815','0816','0855','0856','0857','0858'],color:'#e9971c'},
  {name:'Tri',prefix:['0895','0896','0897','0898','0899'],color:'#7544ae'},
  {name:'Smartfren',prefix:['0881','0882','0883','0884','0885','0886','0887','0888','0889'],color:'#b93280'},
  {name:'Axis',prefix:['0831','0832','0833','0838'],color:'#733ab0'}
];
// Riwayat contoh untuk kunjungan pertama. Kunci mengacu pada tagihan di atas.
const sampleTransactions = [
  {id:'BK-DEMO-003',daysAgo:1,label:'Listrik PLN',target:'123456789013',amount:330000,method:'Virtual Account',keys:['pln:123456789013']},
  {id:'BK-DEMO-002',daysAgo:2,label:'Pulsa Telkomsel',target:'081234567890',amount:25000,method:'QRIS',keys:['top:demo-002']},
  {id:'BK-DEMO-001',daysAgo:4,label:'SPP Cicilan 1',target:'202310000003',amount:1250000,method:'Teller / Kasir',keys:['spp:202310000003:1']}
];
if(typeof module!=='undefined' && module.exports) module.exports={bills,students,providers,sampleTransactions};
