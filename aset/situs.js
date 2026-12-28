/* Alat bersama untuk semua halaman: navigasi, tombol pilihan, kuis, dan fungsi hitung. */
const $=i=>document.getElementById(i);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pc=p=>Math.round(p*100);
const koma=(x,d=2)=>{const s=(+x).toFixed(d);return (+s===0?(0).toFixed(d):s).replace('.',',').replace('-','−')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sig=z=>1/(1+Math.exp(-z));
const softmax=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((x,y)=>x+y,0);return e.map(x=>x/s)};
const kata=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
const cosinus=(a,b)=>{let d=0,p=0,q=0;a.forEach((x,i)=>{d+=x*b[i];p+=x*x;q+=b[i]*b[i]});return p&&q?d/Math.sqrt(p*q):0};

/* Keadaan semua deret pilihan, dipakai saat membuat tautan berbagi */
const PILIHAN={};
/* Deret tombol pilihan. ambil(i) dipanggil saat pilihan berubah dan sekali di awal. */
function pilih(id,label,ambil,awal=0){
  const e=$(id);e.classList.add('row');e.setAttribute('role','group');
  e.innerHTML=label.map(t=>`<button type="button">${t}</button>`).join('');
  const set=i=>{PILIHAN[id].kini=i;[...e.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));ambil(i)};
  [...e.children].forEach((b,i)=>b.onclick=()=>set(i));
  PILIHAN[id]={awal,set,n:label.length};
  set(awal);return set;
}
/* Baris batang: [[label, nilai 0..1, teks, warna?], ...] */
const batang=a=>a.map(([l,v,t,w])=>`<b>${l}</b><div class="tr"><i style="width:${Math.max(0,Math.min(1,v))*100}%${w?`;background:var(--${w})`:''}"></i></div><span>${t}</span>`).join('');
/* Elemen SVG yang bisa ditekan, juga lewat papan ketik */
function tekan(akar,sel,fn){akar.querySelectorAll(sel).forEach((e,i)=>{e.setAttribute('role','button');e.setAttribute('tabindex',0);e.onclick=()=>fn(i);e.onkeydown=v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();fn(i);akar.querySelectorAll(sel)[i]?.focus()}}})}
/* Ujung panah untuk SVG */
const panah=(id,w='ink')=>`<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse" style="overflow:visible"><path d="M-2-1L9 5L-2 11z" fill="var(--${w})"/></marker></defs>`;
/* Orang sederhana untuk ilustrasi */
const orang=(x,y,baju,nama='')=>`<g transform="translate(${x} ${y})"><path d="M-24 66V32q0-16 16-16H8q16 0 16 16v34z" fill="${baju}"/><path d="M8 16q16 0 16 16v34H8z" fill="#0d2238" opacity=".14"/><circle r="19" cy="-2" fill="#c68a5e"/><path d="M-20-2q-2-22 20-22t20 21q-10 0-16-8q-8 9-24 9z" fill="#0d2238"/><circle cx="-6" cy="1" r="2" fill="#0d2238"/><circle cx="7" cy="1" r="2" fill="#0d2238"/>${nama?`<text class="m b" y="86">${nama}</text>`:''}</g>`;

/* Bilangan acak dengan benih tetap, supaya simulasi selalu bisa diulang persis */
const acakan=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const normal=R=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());

/* ---------- Daftar materi. Tambah halaman baru cukup di sini ---------- */
const PETA=[
 ['Basic',[['index.html','Simulasi: AI yang belajar'],['dasar/1-machine-learning.html','Machine learning'],['dasar/2-deep-learning.html','Deep learning'],['dasar/3-evaluasi-model.html','Evaluasi model']]],
 ['Basic: Matematika dan statistik',[['matematika/1-vektor-matriks.html','Vektor dan matriks'],['matematika/2-turunan-gradien.html','Turunan dan gradien'],['matematika/3-peluang.html','Peluang'],['matematika/4-statistik-deskriptif.html','Statistik deskriptif'],['matematika/5-sampel-kesimpulan.html','Dari sampel ke kesimpulan']]],
 ['Advance: NLP',[['nlp/1-pengantar.html','Pengantar NLP'],['nlp/2-representasi-teks.html','Representasi teks'],['nlp/3-word2vec.html','Word2vec'],['nlp/4-model-recurrent.html','Model recurrent'],['nlp/5-transformer.html','Transformer'],['nlp/6-spam-classifier.html','Spam classifier']]],
 ['Advance: LLM',[['llm/1-model-bahasa.html','Model bahasa'],['llm/2-melatih-asisten.html','Melatih asisten'],['llm/3-konteks-rag.html','Konteks dan RAG'],['llm/4-menulis-prompt.html','Menulis prompt'],['llm/5-agen-alat.html','Agen dan alat'],['llm/6-keamanan-evaluasi.html','Keamanan dan evaluasi'],['llm/7-fine-tuning.html','Fine-tuning'],['llm/8-kuantisasi.html','Kuantisasi'],['llm/9-lora-qlora.html','LoRA dan QLoRA']]],
 ['Advance: Computer vision',[['cv/1-gambar-digital.html','Gambar digital'],['cv/2-filter-konvolusi.html','Filter dan konvolusi'],['cv/3-cnn.html','CNN'],['cv/4-deteksi-objek.html','Deteksi objek'],['cv/5-segmentasi.html','Segmentasi'],['cv/6-proyek-penyortir.html','Proyek: penyortir buah']]],
 ['Advance: Optimasi',[['optimasi/1-genetic-algorithm.html','Genetic algorithm'],['optimasi/2-pso.html','Particle swarm (PSO)'],['optimasi/3-gwo.html','Grey wolf (GWO)'],['optimasi/4-hho.html','Harris hawks (HHO)'],['optimasi/5-kma.html','Komodo mlipir (KMA)'],['optimasi/6-adu-metode.html','Metode lain dan adu metode']]]];
/* Untuk siapa tiap kelompok, urut sesuai PETA. Tampil di halaman depan */
const UNTUK=['Mulai di sini. Untuk siapa saja, tanpa bekal matematika atau pemrograman.','Hitungan di balik AI, dijelaskan dari nol lewat simulasi. Boleh dibuka nanti saat diperlukan.','Cara komputer mengolah bahasa. Sebaiknya selesaikan Basic dulu.','Cara kerja model di balik chatbot. Sebaiknya baca bab Transformer dulu.','Cara komputer mengenali gambar. Bisa langsung dimulai setelah Basic.','Mencari jawaban terbaik dengan meniru alam. Tersedia contoh kode Python.'];
const AKAR=document.currentScript.getAttribute('src').replace('aset/situs.js',''),INI=document.body.dataset.hal,RATA=PETA.flatMap(([g,h])=>h.map(([f,t],i)=>({f,t,g,i,n:h.length})));

/* ---------- Kemajuan belajar. Hanya disimpan di peramban pembaca, tanpa akun ---------- */
const KEMAJUAN='simulasi-ai-selesai';
let ingat=[];/* cadangan bila peramban menolak menyimpan */
const selesai=()=>{try{const a=JSON.parse(localStorage.getItem(KEMAJUAN)||'[]');return Array.isArray(a)?a:[]}catch{return ingat}};
function tandai(ya,f=INI){
  ingat=selesai().filter(x=>x!=f);if(ya)ingat.push(f);
  try{localStorage.setItem(KEMAJUAN,JSON.stringify(ingat))}catch{}
  gambarKemajuan();
}
function gambarKemajuan(){
  const s=selesai(),n=RATA.filter(r=>s.includes(r.f)).length,sudah=s.includes(INI);
  document.querySelectorAll('a[data-f]').forEach(a=>{const y=s.includes(a.dataset.f);a.classList.toggle('sudah',y);a.querySelector('.cek').textContent=y?'Selesai':''});
  document.querySelectorAll('.maju-n').forEach(e=>e.textContent=n?`${n} dari ${RATA.length} materi selesai`:'');
  const b=$('tandai');b.textContent=sudah?'Batalkan tanda selesai':'Tandai sudah selesai';b.classList.toggle('main',!sudah);
  $('tandais').textContent=sudah?'Materi ini sudah selesai.':'Sudah paham materi ini?';
  const l=$('lanjutkan');if(l){const r=RATA.find(r=>!s.includes(r.f));l.innerHTML=!n?'':r?`Lanjutkan ke <a href="${AKAR+r.f}">${r.t}</a>`:'Semua materi sudah selesai. Hebat!'}
}
{
  const akar=AKAR,ini=INI,main=document.querySelector('main');
  document.body.insertAdjacentHTML('afterbegin',`<div class="sisi"><div class="kepala"><a class="merek" href="${akar}index.html"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M6 6L20 13L6 20" fill="none" stroke="var(--aksen)" stroke-width="2.500"/><circle cx="6" cy="6" r="4" fill="var(--aksen)"/><circle cx="6" cy="20" r="4" fill="var(--aksen)"/><circle cx="20" cy="13" r="5" fill="var(--aksen)"/></svg>Simulasi AI</a><button id="menu" aria-expanded="false" aria-controls="daftar">Daftar materi</button></div>
  <nav id="daftar" aria-label="Daftar materi"><p class="maju-n"></p>${PETA.map(([g,h])=>`<details${h.some(([f])=>f==ini)?' open':''}><summary><h2>${g}</h2></summary><ol>${h.map(([f,t],i)=>`<li><a href="${akar+f}" data-f="${f}"${f==ini?' aria-current="page"':''}><span>${i+1}</span>${t}<em class="cek"></em></a></li>`).join('')}</ol></details>`).join('')}</nav></div>`);
  /* Di laptop daftar terbuka sejak awal dan pilihan pembaca diingat. Di HP daftar selalu mulai tertutup */
  const lebar=matchMedia('(min-width:1060px)'),SISI='simulasi-ai-daftar',badan=document.body,sisi=document.querySelector('.sisi');
  try{badan.classList.toggle('tanpa-sisi',localStorage.getItem(SISI)=='tutup')}catch{}
  const menu=()=>{const b=lebar.matches?!badan.classList.contains('tanpa-sisi'):sisi.classList.contains('buka');$('menu').setAttribute('aria-expanded',b);$('menu').textContent=b?'Tutup':'Daftar materi'};
  $('menu').onclick=()=>{if(lebar.matches){const t=badan.classList.toggle('tanpa-sisi');try{localStorage.setItem(SISI,t?'tutup':'buka')}catch{}}else sisi.classList.toggle('buka');menu()};
  lebar.addEventListener('change',menu);menu();
  const rata=RATA,k=rata.findIndex(r=>r.f==ini),r=rata[k],mundur=rata[k-1],maju=rata[k+1];
  document.querySelector('h1').insertAdjacentHTML('beforebegin',`<div class="atas"><p class="jejak">${r.g}, bagian ${r.i+1} dari ${r.n}</p><button type="button" id="bagi">Bagikan</button></div><div id="bagis" aria-live="polite"></div>`);
  main.insertAdjacentHTML('beforeend',`<footer class="lanjut"><div class="tandai"><p id="tandais" aria-live="polite"></p><button type="button" id="tandai"></button></div><div class="in">${mundur?`<a href="${akar+mundur.f}"><small>Sebelumnya</small>${mundur.t}</a>`:''}${maju?`<a class="maju" href="${akar+maju.f}"><small>Berikutnya</small>${maju.t}</a>`:''}</div></footer>`);
  $('tandai').onclick=()=>tandai(!selesai().includes(INI));
  /* Peta materi di halaman depan */
  if($('peta-materi'))$('peta-materi').innerHTML=PETA.map(([g,h],i)=>`<div><h3>${g}</h3><p class="note">${UNTUK[i]}</p><ol>${h.map(([f,t])=>`<li><a href="${akar+f}" data-f="${f}">${t}<em class="cek"></em></a></li>`).join('')}</ol></div>`).join('');
  gambarKemajuan();
  addEventListener('pageshow',e=>e.persisted&&gambarKemajuan());
  addEventListener('storage',gambarKemajuan);
}

/* ---------- Tautan berbagi: #nlp-3-word2vec-atur-jw-4 ----------
   Isinya nama halaman, lalu pasangan id dan nilai yang berbeda dari bawaan. Teks yang diketik pembaca sengaja tidak ikut.
   Hanya huruf, angka, dan tanda hubung, karena claude.ai tidak meneruskan bentuk lain. m = minus, p = koma desimal. */
const RUMAH='https://claude.ai/artifact/Gm62LZX44S1yi9cYZ92EUP';/* alamat situs ini di claude.ai */
const DI_CLAUDE=!!window.claude||/claude/.test(location.hostname);
const siput=f=>f.replace('.html','').replace('/','-').replace(/^index$/,'mulai');
const TAMBAHAN={};/* halaman boleh menambah: TAMBAHAN.id={ambil:()=>angka atau null, pasang:angka=>{}} */
function tautan(){
  const a=[];
  for(const [id,t] of Object.entries(TAMBAHAN)){const v=t.ambil();if(v!=null)a.push([id,v])}
  for(const [id,p] of Object.entries(PILIHAN))if(p.kini!=p.awal)a.push([id,p.kini]);
  document.querySelectorAll('input[type=range][id]').forEach(e=>{if(e.value!=e.defaultValue)a.push([e.id,e.value])});
  const h='#'+siput(INI)+(a.length?'-atur-'+a.map(([i,v])=>i+'-'+String(v).replace('-','m').replace('.','p')).join('-'):'');
  return{url:(DI_CLAUDE?RUMAH:location.href.split('#')[0])+h,atur:a.length>0};
}
function bacaTautan(){
  const [nama,isi]=location.hash.slice(1).split('-atur-'),r=RATA.find(r=>siput(r.f)==nama);
  if(!r)return;
  if(r.f!=INI){location.replace(AKAR+r.f+location.hash);return}
  if(!isi)return;
  const t=isi.split('-'),a=[];
  for(let i=0;i+1<t.length;i+=2){const v=t[i+1];if(/^m?\d+(p\d+)?$/.test(v))a.push([t[i],+v.replace('m','-').replace('p','.')])}
  /* Pilihan dulu, karena sebagian pilihan ikut menggeser penggeser */
  for(const [id,v] of a){if(Object.hasOwn(TAMBAHAN,id))TAMBAHAN[id].pasang(v);else if(Object.hasOwn(PILIHAN,id)&&Number.isInteger(v)&&v>=0&&v<PILIHAN[id].n)PILIHAN[id].set(v)}
  for(const [id,v] of a){const e=$(id);if(e?.matches('input[type=range]')){e.value=v;for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))}}
}
addEventListener('hashchange',bacaTautan);
if(INI!='index.html')addEventListener('DOMContentLoaded',bacaTautan);/* halaman depan memanggilnya sendiri */
$('bagi').onclick=async()=>{
  const {url,atur}=tautan(),s=$('bagis'),ikut=atur?' Pengaturan simulasimu ikut terbawa.':'';
  if(!DI_CLAUDE&&navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:document.title,url});return}catch(e){if(e.name=='AbortError')return}}
  try{await navigator.clipboard.writeText(url);s.innerHTML=`<p class="note">Tautan tersalin.${ikut}</p>`}
  catch{s.innerHTML=`<label for="tautan">Salin tautan ini.${ikut}</label><input type="text" id="tautan" readonly>`;$('tautan').value=url;$('tautan').select()}
};

/* ---------- Kuis: [{q, a:[...], b: indeks benar, k: penjelasan, p: [petunjuk untuk tiap pilihan yang salah]}] ---------- */
function kuis(soal){
  const tepat=new Set();
  $('kuis').innerHTML=soal.map((s,i)=>`<fieldset><legend>${s.q}</legend><div class="ops">${s.a.map(t=>`<button type="button">${t}</button>`).join('')}</div><p aria-live="polite" id="k${i}"></p></fieldset>`).join('');
  document.querySelectorAll('#kuis fieldset').forEach((f,i)=>{const bs=[...f.querySelectorAll('button')];bs.forEach((b,j)=>b.onclick=()=>{
    const ok=j==soal[i].b;b.className=ok?'benar':'salah';
    $('k'+i).textContent=ok?'Tepat. '+soal[i].k:`Belum tepat. ${soal[i].p?.[j]||''} Coba lagi.`;
    if(ok){bs.forEach(x=>x.disabled=x!=b);tepat.add(i);if(tepat.size==soal.length)tandai(true)}
  })});
}

/* ---------- Tombol salin untuk contoh kode: <button data-salin="idPre"> ---------- */
document.querySelectorAll('[data-salin]').forEach(b=>b.onclick=async()=>{
  const p=$(b.dataset.salin);let m='Tersalin';
  try{await navigator.clipboard.writeText(p.textContent)}catch{getSelection().selectAllChildren(p);m='Kode dipilih, silakan salin'}
  const t=b.textContent;b.textContent=m;setTimeout(()=>b.textContent=t,2000);
});

/* ---------- Isian tetap ada saat halaman diperbarui ---------- */
if(document.body.dataset.hal!='index.html'){ /* halaman pertama menyimpan keadaannya sendiri */
  const f=()=>[...document.querySelectorAll('input[id]:not([readonly]),textarea[id]')],hot=window.claude?.hot;
  hot?.snapshot?.(()=>({v:f().map(e=>[e.id,e.value])}));
  const isi=d=>d?.v?.forEach(([i,v])=>{const e=$(i);if(e&&e.value!==v){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}});
  hot?.ready?.(d=>document.readyState=='complete'?isi(d):addEventListener('load',()=>isi(d)));
}
/* Font dimuat belakangan supaya halaman tetap cepat di internet lambat */
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Figtree:wght@400..800&display=swap';document.head.append(l)}
