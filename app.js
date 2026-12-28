/* RCELL.NET — frontend GitHub Pages */
const SCRIPT_URL = RCELL_CONFIG.SCRIPT_URL;
const ADMIN_WA = RCELL_CONFIG.ADMIN_WA;
const DEMO_PELANGGAN = [
  { nama:'Budi Santoso', whatsapp:'081234567890', wilayah:'Bogor Barat', paket:'Paket Keluarga', harga:'Rp 175.000', status:'Aktif' },
  { nama:'Siti Aminah', whatsapp:'085711223344', wilayah:'Ciomas', paket:'Paket Hemat', harga:'Rp 120.000', status:'Lunas' },
  { nama:'Rizky Pratama', whatsapp:'089655443322', wilayah:'Bogor Barat', paket:'Paket Bisnis / Gamers', harga:'Rp 250.000', status:'Pending' }
];
function isScriptConfigured(){ return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(SCRIPT_URL); }
function apiCall(action, payload={}) {
  return new Promise((resolve,reject)=>{
    if(!isScriptConfigured()) return reject(new Error('URL Google Apps Script belum dikonfigurasi.'));
    const callback='rcell_cb_'+Date.now()+'_'+Math.floor(Math.random()*100000);
    const params=new URLSearchParams({action, payload:JSON.stringify(payload), callback});
    const script=document.createElement('script');
    const timer=setTimeout(()=>finish(new Error('Server tidak merespons. Periksa URL deployment Apps Script.')),20000);
    function finish(err,data){ clearTimeout(timer); delete window[callback]; script.remove(); err?reject(err):resolve(data); }
    window[callback]=(data)=>finish(null,data);
    script.onerror=()=>finish(new Error('Tidak dapat terhubung ke Google Apps Script.'));
    script.src=SCRIPT_URL+'?'+params.toString();
    document.head.appendChild(script);
  });
}
function showFeedback(el, ok, title, detail, waUrl){
  el.className='mt-5 p-4 rounded-xl border text-sm fade-in '+(ok?'border-emerald-500/40 bg-emerald-500/10 text-emerald-200':'border-red-500/40 bg-red-500/10 text-red-300');
  el.textContent='';
  const strong=document.createElement('p'); strong.className='font-bold'; strong.textContent=title; el.appendChild(strong);
  const p=document.createElement('p'); p.className='text-xs mt-1'; p.textContent=detail; el.appendChild(p);
  if(waUrl){ const a=document.createElement('a'); a.href=waUrl; a.target='_blank'; a.rel='noopener'; a.className='inline-flex mt-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-4 py-2.5 rounded-lg'; a.textContent='Lanjutkan ke WhatsApp Admin'; el.appendChild(a); }
}
function waLink(message){ return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`; }
document.addEventListener('DOMContentLoaded',()=>{
  if(window.lucide) lucide.createIcons();
  switchTab('daftar');
  if(!isScriptConfigured()) document.getElementById('demoNotice')?.classList.remove('hidden');
  document.getElementById('mobileMenuBtn')?.addEventListener('click',()=>document.getElementById('mobileMenu').classList.toggle('hidden'));
  document.getElementById('formDaftar').addEventListener('submit',submitDaftar);
  document.getElementById('formTagihan').addEventListener('submit',cekTagihan);
  document.getElementById('formGangguan').addEventListener('submit',submitGangguan);
});
function closeMobileMenu(){ document.getElementById('mobileMenu').classList.add('hidden'); }
function switchTab(tabName){
  ['daftar','tagihan','gangguan'].forEach(t=>{
    const panel=document.getElementById(`tabPanel-${t}`), btn=document.getElementById(`tabBtn-${t}`);
    if(t===tabName){ panel.classList.remove('hidden'); btn.className='tab-btn flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition bg-emerald-500 text-black shadow-md shadow-emerald-500/20'; }
    else { panel.classList.add('hidden'); btn.className='tab-btn flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-semibold transition text-gray-400 hover:text-emerald-400 hover:bg-emerald-500/10'; }
  }); if(window.lucide) lucide.createIcons();
}
function openServiceTab(tabName){ switchTab(tabName); document.getElementById('layanan').scrollIntoView({behavior:'smooth'}); }
function pilihPaket(nama,harga){ const s=document.getElementById('daftarPaket'); s.value=`${nama}|${harga}`; openServiceTab('daftar'); s.classList.add('ring-2','ring-emerald-400'); setTimeout(()=>s.classList.remove('ring-2','ring-emerald-400'),1400); }
async function submitDaftar(e){
 e.preventDefault(); const form=e.currentTarget, btn=document.getElementById('btnDaftar'), fb=document.getElementById('feedbackDaftar');
 const [paket,harga]=document.getElementById('daftarPaket').value.split('|');
 const data={nama:document.getElementById('daftarNama').value.trim(),whatsapp:document.getElementById('daftarWa').value.trim(),wilayah:document.getElementById('daftarWilayah').value,alamat:document.getElementById('daftarAlamat').value.trim(),paket,harga};
 const wa=waLink(['Halo Admin RCELL.NET JINOM BOGOR,','Saya ingin Daftar Pasang Baru:',`Nama: ${data.nama}`,`No WA: ${data.whatsapp}`,`Wilayah: ${data.wilayah}`,`Alamat: ${data.alamat}`,`Paket: ${data.paket} (${data.harga}/bln)`].join('\n'));
 btn.disabled=true; btn.textContent='Menyimpan pendaftaran...'; fb.classList.add('hidden');
 try { const result=await apiCall('daftar',data); if(result.status!=='success') throw new Error(result.message||'Pendaftaran gagal disimpan.'); showFeedback(fb,true,'Pendaftaran berhasil tersimpan!','Data Anda sudah masuk ke sistem RCELL.NET. Silakan lanjutkan konfirmasi melalui WhatsApp.',wa); form.reset(); }
 catch(err){ showFeedback(fb,false,'Pendaftaran belum dapat dikonfirmasi.',err.message+' Silakan coba kembali atau hubungi Admin melalui WhatsApp.',wa); }
 finally{ btn.disabled=false; btn.innerHTML='<i data-lucide="send" class="w-4 h-4"></i><span>Kirim Pendaftaran &amp; Konfirmasi WA</span>'; if(window.lucide)lucide.createIcons(); }
}
function getStatusBadge(status){ const s=String(status||'').toLowerCase(); const cls=(s.includes('lunas')||s.includes('aktif'))?'bg-emerald-500/15 text-emerald-400 border-emerald-500/40':s.includes('pending')?'bg-amber-500/15 text-amber-300 border-amber-500/40':'bg-gray-700/40 text-gray-300 border-gray-600'; return `<span class="inline-flex items-center gap-1 ${cls} border text-xs font-bold px-2.5 py-1 rounded-full">${escapeHtml(status||'Terdaftar')}</span>`; }
function escapeHtml(v){ return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function cekTagihan(e){
 e.preventDefault(); const q=document.getElementById('tagihanQuery').value.trim(), btn=document.getElementById('btnTagihan'), box=document.getElementById('hasilTagihan');
 if(!q)return; btn.disabled=true; btn.textContent='Mencari...'; box.innerHTML='<p class="text-sm text-gray-400 text-center py-4">Memeriksa data pelanggan...</p>';
 try{
  let rows;
  if(isScriptConfigured()){ const r=await apiCall('cek',{whatsapp:q}); if(r.status!=='success')throw new Error(r.message||'Pencarian gagal.'); rows=r.data||[]; }
  else rows=DEMO_PELANGGAN.filter(x=>x.whatsapp.replace(/\D/g,'')===q.replace(/\D/g,''));
  if(!rows.length){ box.innerHTML='<div class="p-5 rounded-xl border border-emerald-900/60 bg-[#080B09] text-center"><p class="text-sm font-semibold text-white">Data tidak ditemukan</p><p class="text-xs text-gray-400 mt-1">Pastikan nomor WhatsApp yang dimasukkan sama dengan nomor saat pendaftaran.</p></div>'; return; }
  box.innerHTML=rows.map(x=>`<div class="p-4 sm:p-5 rounded-xl border border-emerald-900/70 bg-[#080B09] flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div class="space-y-1"><div class="flex flex-wrap items-center gap-2"><h5 class="text-base font-bold text-white">${escapeHtml(x.nama)}</h5>${getStatusBadge(x.status)}</div><p class="text-xs text-gray-400">Wilayah: <span class="text-gray-200">${escapeHtml(x.wilayah||'-')}</span></p></div><div class="sm:text-right border-t sm:border-t-0 border-emerald-900/40 pt-3 sm:pt-0"><p class="text-xs text-gray-400">${escapeHtml(x.paket||'-')}</p><p class="text-lg font-extrabold text-emerald-400">${escapeHtml(x.harga||'-')}<span class="text-xs font-normal text-gray-400">/bln</span></p></div></div>`).join('');
 }catch(err){ box.innerHTML=`<div class="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-300 text-center">${escapeHtml(err.message)}</div>`; }
 finally{btn.disabled=false;btn.innerHTML='<i data-lucide="search" class="w-4 h-4"></i><span>Cek Data</span>';if(window.lucide)lucide.createIcons();}
}
async function submitGangguan(e){
 e.preventDefault(); const form=e.currentTarget,btn=document.getElementById('btnGangguan'),fb=document.getElementById('feedbackGangguan');
 const data={nama:document.getElementById('gangguanNama').value.trim(),whatsapp:document.getElementById('gangguanWa').value.trim(),wilayah:document.getElementById('gangguanWilayah').value,jenis_gangguan:document.getElementById('gangguanJenis').value,keterangan:document.getElementById('gangguanKet').value.trim()||'-'};
 const wa=waLink(['Halo Teknisi RCELL.NET JINOM BOGOR,','Saya ingin Lapor Gangguan:',`Nama: ${data.nama}`,`No WA: ${data.whatsapp}`,`Wilayah: ${data.wilayah}`,`Jenis Gangguan: ${data.jenis_gangguan}`,`Keterangan: ${data.keterangan}`].join('\n'));
 btn.disabled=true;btn.textContent='Mengirim laporan...';fb.classList.add('hidden');
 try{const r=await apiCall('gangguan',data);if(r.status!=='success')throw new Error(r.message||'Laporan gagal disimpan.');showFeedback(fb,true,'Laporan gangguan berhasil tersimpan.','Silakan lanjutkan ke WhatsApp agar teknisi dapat menindaklanjuti.',wa);form.reset();}
 catch(err){showFeedback(fb,false,'Laporan belum dapat dikonfirmasi.',err.message+' Silakan hubungi teknisi melalui WhatsApp.',wa);}
 finally{btn.disabled=false;btn.innerHTML='<i data-lucide="alert-circle" class="w-4 h-4"></i><span>Kirim Laporan &amp; Hubungi Teknisi</span>';if(window.lucide)lucide.createIcons();}
}
