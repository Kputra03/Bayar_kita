// Fungsi murni yang dipakai antarmuka dan pengujian Node.js.
const PaymentLogic = {
  validBillId(value,category){
    return (category==='event'?/^[A-Z0-9]{8,12}$/:/^\d{8,12}$/).test(value);
  },
  validNim(value){return /^\d{12}$/.test(value);},
  validPhone(value){return /^08\d{8,11}$/.test(value);},
  providerMatches(phone,provider){return !!provider && provider.prefix.includes(phone.slice(0,4));},
  validAmount(amount){return Number.isInteger(amount)&&amount>=10000&&amount<=500000&&amount%1000===0;},
  installments(nim){
    return Array.from({length:7},(_,i)=>({key:'spp:'+nim+':'+(i+1),n:i+1,amount:1250000}));
  },
  total(items){return items.reduce((sum,item)=>sum+item.amount,0);},
  isPaid(state,key){return state.transactions.some(t=>t.keys.includes(key));},
  sampleState(samples,now=Date.now()){
    const transactions=samples.map(({daysAgo,...t})=>({
      ...t,keys:[...t.keys],date:new Date(now-daysAgo*86400000).toISOString()
    }));
    return {transactions,balance:10000000-this.total(transactions)};
  },
  applyPayment(state,transaction){
    if(!Number.isSafeInteger(transaction.amount)||transaction.amount<=0||
      !Array.isArray(transaction.keys)||!transaction.keys.length||
      transaction.keys.some(key=>typeof key!=='string'||!key)||new Set(transaction.keys).size!==transaction.keys.length)
      throw new Error('Detail transaksi tidak valid.');
    if(transaction.keys.some(key=>this.isPaid(state,key)))
      throw new Error('Tagihan sudah lunas.');
    if(state.balance<transaction.amount) throw new Error('Saldo simulasi tidak mencukupi.');
    return {balance:state.balance-transaction.amount,transactions:[transaction,...state.transactions]};
  }
};
if(typeof module!=='undefined' && module.exports) module.exports=PaymentLogic;
