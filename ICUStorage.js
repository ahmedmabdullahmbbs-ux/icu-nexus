/* ICU Nexus IndexedDB storage bridge: preserves the existing synchronous app API. */
(function(){
 const DB='ICUNexusDB', STORE='app', KEY='ICU_PATIENTS';
 let cache=null, db=null, writeQueue=Promise.resolve();
 function openDB(){return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
  req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
 })}
 function read(key){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const r=tx.objectStore(STORE).get(key);r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error)})}
 function write(key,val){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(val,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
 const nativeGet=Storage.prototype.getItem, nativeSet=Storage.prototype.setItem, nativeRemove=Storage.prototype.removeItem;
 window.ICUStorageReady=openDB().then(async d=>{
  db=d;
  let old=nativeGet.call(localStorage,KEY);
  cache=await read(KEY);
  if(cache===null && old){cache=old; await write(KEY,cache);}
  if(cache!==null && old!==null) nativeRemove.call(localStorage,KEY);
  return true;
 }).catch(err=>{console.error('ICU IndexedDB initialization failed',err);cache=nativeGet.call(localStorage,KEY);return false});
 Storage.prototype.getItem=function(k){if(this===localStorage && k===KEY)return cache;return nativeGet.call(this,k)};
 Storage.prototype.setItem=function(k,v){
  if(this===localStorage && k===KEY){
   cache=String(v);
   if(db) {writeQueue=writeQueue.then(()=>write(KEY,cache)).catch(e=>{console.error('ICU patient save failed',e);window.dispatchEvent(new CustomEvent('icu-storage-error',{detail:e}))});}
   else {try{nativeSet.call(this,k,cache)}catch(e){console.error(e)}}
   return;
  }
  return nativeSet.call(this,k,v);
 };
 Storage.prototype.removeItem=function(k){if(this===localStorage && k===KEY){cache=null;if(db)writeQueue=writeQueue.then(()=>new Promise((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(KEY);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)}));return;}return nativeRemove.call(this,k)};

 // Independent A/B/C shift records per patient per calendar day.
 window.ICUShift = {
  active:()=>localStorage.getItem('ICU_CURRENT_SHIFT') || 'A',
  setActive:(shift)=>{if(!['A','B','C'].includes(shift))shift='A';localStorage.setItem('ICU_CURRENT_SHIFT',shift);},
  get:(patient,dayIndex,shift,create=true)=>{
   if(!patient || !patient.dailyRecords || !patient.dailyRecords[dayIndex]) return null;
   const day=patient.dailyRecords[dayIndex];
   if(!day.shifts) day.shifts={};
   // One-time migration: preserve all existing legacy data as Morning (A).
   if(!day.shifts.A){
    const legacy={}; Object.keys(day).forEach(k=>{if(k!=='shifts')legacy[k]=day[k]});
    day.shifts.A=JSON.parse(JSON.stringify(legacy));
   }
   shift=shift||window.ICUShift.active();
   if(!day.shifts[shift] && create){
    const source=shift==='B'?(day.shifts.A||null):(shift==='C'?(day.shifts.B||day.shifts.A||null):null);
    if(source) day.shifts[shift]=JSON.parse(JSON.stringify(source));
    else day.shifts[shift]=JSON.parse(JSON.stringify(day.shifts.A));
    day.shifts[shift].shift=shift;
    day.shifts[shift]._shiftMeta={copiedFrom:shift==='B'?'A':(day.shifts.B?'B':'A'),copiedAt:new Date().toISOString(),needsObservationConfirmation:true};
   }
   return day.shifts[shift]||null;
  },
  set:(patient,dayIndex,shift,record)=>{
   if(!patient || !patient.dailyRecords || !patient.dailyRecords[dayIndex]) return false;
   const day=patient.dailyRecords[dayIndex];
   if(!day.shifts) day.shifts={};
   if(!day.shifts.A){
    const legacy={}; Object.keys(day).forEach(k=>{if(k!=='shifts')legacy[k]=day[k]});
    day.shifts.A=JSON.parse(JSON.stringify(legacy));
   }
   day.shifts[shift||window.ICUShift.active()]=record;
   return true;
  },
  current:(patient,dayIndex)=>window.ICUShift.get(patient,dayIndex,window.ICUShift.active(),true)
 };

 // Shared ICUHub API for standalone module pages. The dashboard replaces this with
 // its richer in-memory implementation when index.html initializes.
 if(!window.ICUHub){
  const readPatients=()=>{try{return JSON.parse(cache||'[]')}catch(e){console.error('Invalid ICU patient data',e);return []}};
  window.ICUHub={
   getPatients:()=>readPatients(),
   getOrders:()=>{try{return JSON.parse(localStorage.getItem('ICU_ORDERS')||'[]')}catch(e){return []}},
   getCurrentPatientId:()=>localStorage.getItem('ICU_CURRENT_PATIENT'),
   getCurrentDayIndex:()=>parseInt(localStorage.getItem('ICU_CURRENT_DAY')||'0',10)||0,
   getCurrentPatient:()=>{const id=localStorage.getItem('ICU_CURRENT_PATIENT');return readPatients().find(p=>p.id===id)||null},
   getCurrentDaily:()=>{const p=window.ICUHub.getCurrentPatient();return window.ICUShift.current(p,window.ICUHub.getCurrentDayIndex())},
   setCurrentPatientDay:(pid,day)=>{localStorage.setItem('ICU_CURRENT_PATIENT',pid);localStorage.setItem('ICU_CURRENT_DAY',day)},
   updateData:(patients,orders)=>{if(patients)localStorage.setItem(KEY,JSON.stringify(patients));if(orders)localStorage.setItem('ICU_ORDERS',JSON.stringify(orders))},
   saveGlobal:()=>{},
   getMasterTests:()=>[],
   addMasterTest:()=>{},
   getPharmacyMedsForCurrentDay:()=>{const d=window.ICUHub.getCurrentDaily();return d?(d.pharmacyMeds||(d.pharmacyMeds=[])):[]},
   setPharmacyMedsForCurrentDay:(meds)=>{const d=window.ICUHub.getCurrentDaily();if(d){d.pharmacyMeds=meds||[];window.ICUHub.updateData(readPatients())}},
   addPharmacyMed:(med)=>{const d=window.ICUHub.getCurrentDaily();if(d){if(!d.pharmacyMeds)d.pharmacyMeds=[];d.pharmacyMeds.push(med);window.ICUHub.updateData(readPatients())}}
  };
 }
 window.ICUStorageFlush=()=>writeQueue;
 window.addEventListener('pagehide',()=>{ /* writes are queued and committed by IndexedDB */ });
})();
