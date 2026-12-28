/* Alat bersama untuk materi computer vision: ilustrasi contoh, papan titik, konvolusi, dan foto dari pembaca.
   Gambar abu-abu disimpan sebagai deret angka 0 (hitam) sampai 255 (putih), baris demi baris. */
const VISI=(()=>{
const bentuk=(g,w,d)=>{g.fillStyle=w;g.fill(new Path2D(d))},garis=(g,w,t,d)=>{g.strokeStyle=w;g.lineWidth=t;g.lineCap='round';g.stroke(new Path2D(d))};
const lingkar=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
/* Semua ilustrasi digambar pada bidang 160 × 160 */
const LUKIS={
Kucing(g){
  bentuk(g,'#8cc3d9','M0 0H160V160H0z');bentuk(g,'#5f9c6b','M0 128Q80 112 160 128V160H0z');
  bentuk(g,'#d98a35','M44 160Q40 118 80 116Q120 118 116 160z');
  bentuk(g,'#e59b43','M28 78L34 20L62 42Q80 36 98 42L126 20L132 78Q134 116 80 124Q26 116 28 78z');
  bentuk(g,'#f3c5b0','M39 50L41 32L55 45zM121 50L119 32L105 45z');
  garis(g,'#a85f1c',5,'M80 42V58M68 44V54M92 44V54M31 84H44M129 84H116');
  bentuk(g,'#fdf3e3',lingkar(80,102,16));bentuk(g,'#fff',lingkar(60,76,11)+lingkar(100,76,11));bentuk(g,'#1d2a22',lingkar(61,77,6)+lingkar(99,77,6));
  bentuk(g,'#c2453f','M74 93H86L80 100z');garis(g,'#4a3020',2.5,'M80 100V105M80 105Q74 110 69 106M80 105Q86 110 91 106M58 100L30 95M58 105L32 110M102 100L130 95M102 105L128 110');
},
Rumah(g){
  bentuk(g,'#a9d3ee','M0 0H160V160H0z');bentuk(g,'#f7d774',lingkar(132,28,14));bentuk(g,'#6da35d','M0 126H160V160H0z');
  bentuk(g,'#f4ead8','M34 74H126V136H34z');bentuk(g,'#b8432f','M22 76L80 30L138 76z');bentuk(g,'#7a4a2b','M70 98H92V136H70z');
  bentuk(g,'#3f6f99','M43 86H61V106H43zM100 86H118V106H100z');garis(g,'#fff',2,'M52 86V106M43 96H61M109 86V106M100 96H118');
  garis(g,'#5b3a22',4,'M8 122V148M20 122V148M4 130H26M140 122V148M152 122V148M136 130H156');
},
Papan(g){
  bentuk(g,'#cfd8df','M0 0H160V160H0z');bentuk(g,'#6b7680','M76 108H84V160H76z');bentuk(g,'#1f55b0','M22 22H138V112H22z');
  garis(g,'#fff',4,'M30 30H130V104H30z');bentuk(g,'#fff','M54 86V50H66Q80 50 80 61Q80 72 66 72H61V86zM61 57V65H66Q73 65 73 61Q73 57 66 57zM94 86V50H101V86z');
}};
const kanvas=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d',{willReadFrequently:true})]};
const lukis=(nama,n)=>{const[,g]=kanvas(n);g.scale(n/160,n/160);LUKIS[nama](g);return g.getImageData(0,0,n,n)};
const abu=I=>Float32Array.from({length:I.data.length/4},(_,i)=>.299*I.data[i*4]+.587*I.data[i*4+1]+.114*I.data[i*4+2]);
const pasang=(c,I)=>{c.width=I.width;c.height=I.height;c.getContext('2d').putImageData(I,0,0)};
/* Menampilkan deret angka abu-abu persegi */
const tampil=(c,a)=>{const n=Math.sqrt(a.length),I=new ImageData(n,n);a.forEach((v,i)=>{I.data[i*4]=I.data[i*4+1]=I.data[i*4+2]=v;I.data[i*4+3]=255});pasang(c,I)};
/* Menggeser filter 3 × 3. Titik di luar gambar memakai titik terdekat di tepi */
const konv=(a,F)=>{const n=Math.sqrt(a.length),h=new Float32Array(a.length),j=v=>v<0?0:v>=n?n-1:v;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let k=0;k<9;k++)if(F[k])s+=F[k]*a[j(y+(k/3|0)-1)*n+j(x+k%3-1)];h[y*n+x]=s}return h};
/* Hasil filter yang siap dilihat: dibagi jumlahnya bila lebih dari 1, dan diambil besarnya bila jumlahnya 0 */
const saring=(a,F)=>{const s=F.reduce((x,y)=>x+y,0),b=s>1?s:1;return konv(a,F).map(v=>Math.max(0,Math.min(255,s==0?Math.abs(v):v/b)))};
/* Foto dari pembaca: dipotong persegi di tengah, diolah di perangkat ini saja */
async function foto(berkas,n){const u=URL.createObjectURL(berkas);try{const m=new Image();m.src=u;await m.decode();const s=Math.min(m.naturalWidth,m.naturalHeight),[,g]=kanvas(n);g.fillStyle='#fff';g.fillRect(0,0,n,n);g.imageSmoothingQuality='high';g.drawImage(m,(m.naturalWidth-s)/2,(m.naturalHeight-s)/2,s,s,0,0,n,n);return g.getImageData(0,0,n,n)}finally{URL.revokeObjectURL(u)}}
/* Tombol unggah: <button id> diikuti <input type=file> tanpa id, supaya tidak ikut dipulihkan */
const unggah=(tombol,n,fn)=>{const i=tombol.nextElementSibling;tombol.onclick=()=>i.click();i.onchange=async()=>{const f=i.files[0];i.value='';if(!f)return;try{fn(await foto(f,n))}catch{fn(null)}}};
/* Gambar kecil sebuah filter: merah positif, biru negatif */
const filter=(F,u=54)=>F.map((v,k)=>`<g class="sel" aria-label="baris ${(k/3|0)+1} kolom ${k%3+1}, nilai ${v}"><rect x="${k%3*u}" y="${(k/3|0)*u}" width="${u-3}" height="${u-3}" rx="6" fill="var(--${v>0?'red':v<0?'blue':'line'})"/><text x="${k%3*u+(u-3)/2}" y="${(k/3|0)*u+u*.58}" class="m b" style="font-size:${u*.36}px;${v?'fill:var(--bg)':''}">${String(v).replace('-','−')}</text></g>`).join('');
/* Menangkap goresan jari atau tetikus pada SVG. fn(x,y,awal) memakai koordinat viewBox */
const gores=(e,fn)=>{let on=false;const p=v=>{const q=new DOMPoint(v.clientX,v.clientY).matrixTransform(e.getScreenCTM().inverse());return[q.x,q.y]};e.style.touchAction='none';e.onpointerdown=v=>{v.preventDefault();on=true;try{e.setPointerCapture(v.pointerId)}catch{}fn(...p(v),true)};e.onpointermove=v=>{if(on)fn(...p(v),false)};e.onpointerup=e.onpointercancel=()=>on=false};
/* Gambar berwarna w × h titik. fn(i) memberi [merah, hijau, biru] */
const warnai=(e,w,h,fn)=>{e.width=w;e.height=h;const g=e.getContext('2d'),d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const c=fn(i);for(let k=0;k<3;k++)d.data[i*4+k]=c[k];d.data[i*4+3]=255}g.putImageData(d,0,0)};
/* Regresi logistik kecil. X: deret fitur setiap contoh, y: 0 atau 1. Mengembalikan bobot dan fungsi peluang */
const belajar=(X,y,{langkah=200,laju=.05,l2=0,seimbang=false}={})=>{
  const m=X.length,d=X[0].length,w=new Float64Array(d+1),M=new Float64Array(d+1),V=new Float64Array(d+1),n1=y.reduce((a,b)=>a+b,0),b1=seimbang&&n1&&n1<m?m/2/n1:1,b0=seimbang&&n1&&n1<m?m/2/(m-n1):1,z=x=>{let s=w[d];for(let k=0;k<d;k++)s+=w[k]*x[k];return s};
  for(let t=1;t<=langkah;t++){const G=new Float64Array(d+1);for(let i=0;i<m;i++){const x=X[i],e=(1/(1+Math.exp(-z(x)))-y[i])*(y[i]?b1:b0)/m;for(let k=0;k<d;k++)G[k]+=e*x[k];G[d]+=e}
    for(let k=0;k<=d;k++){const g=G[k]+(k<d?l2*w[k]:0);M[k]=.9*M[k]+.1*g;V[k]=.999*V[k]+.001*g*g;w[k]-=laju*(M[k]/(1-.9**t))/(Math.sqrt(V[k]/(1-.999**t))+1e-8)}}
  return{w,p:x=>1/(1+Math.exp(-z(x)))}};
return{warnai,belajar,lukis,abu,pasang,tampil,konv,saring,unggah,filter,gores,nama:Object.keys(LUKIS)};
})();
