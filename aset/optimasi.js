/* Mesin bersama untuk materi optimasi. Semua algoritma MEMAKSIMALKAN f dan bekerja pada berapa pun dimensi.
   Pakai: const K=OPT.buat('GWO',{n,D,lo,hi,f,R,T}); K.maju(); K.g = {x,f} jawaban terbaik; K.B = populasi. */
const OPT=(()=>{
const tinggi=(a,b)=>b.f-a.f;
const LEVY=.6965745;/* sigma untuk beta = 1,5 */
const levy=R=>.01*normal(R)*LEVY/Math.abs(normal(R)||1e-9)**(1/1.5);

const LANGKAH={
/* Pembanding: menebak acak, tanpa belajar */
Acak(K){for(const b of K.B)K.pindah(b,K.acak())},

GA(K){const{R,D,lo,hi,n}=K.o,pil=()=>{let b=K.B[K.i(n)];for(let i=0;i<2;i++){const c=K.B[K.i(n)];if(c.f>b.f)b=c}return b},s=(hi-lo)*.1*(1-.9*K.p()),e=[...K.B].sort(tinggi)[0],elit=[...e.x],ef=e.f;
  const A=K.B.map(()=>{const a=pil().x,b=pil().x;return a.map((v,d)=>{const u=R()*1.5-.25;return v+u*(b[d]-v)+(R()<1/D?normal(R)*s:0)})});
  K.B.forEach((b,i)=>i?K.pindah(b,A[i]):(b.x=elit,b.f=ef))},

PSO(K){const{R,lo,hi}=K.o,m=(hi-lo)*.2;for(const b of K.B){b.v??=b.x.map(()=>0);b.p??=[...b.x];b.pf??=b.f}
  const g=K.B.reduce((a,b)=>b.pf>a.pf?b:a).p.slice();
  for(const b of K.B){b.v=b.v.map((v,d)=>Math.max(-m,Math.min(m,.7*v+1.5*R()*(b.p[d]-b.x[d])+1.5*R()*(g[d]-b.x[d]))));K.pindah(b,b.x.map((v,d)=>v+b.v[d]));if(b.f>b.pf){b.pf=b.f;b.p=[...b.x]}}},

DE(K){const{R,D,n}=K.o,X=K.B.map(b=>b.x);K.B.forEach((b,i)=>{let p,q,r;do p=K.i(n);while(p==i);do q=K.i(n);while(q==i||q==p);do r=K.i(n);while(r==i||r==p||r==q);const j=K.i(D);K.coba(b,b.x.map((v,d)=>d==j||R()<.9?X[p][d]+.6*(X[q][d]-X[r][d]):v))})},

ABC(K){const{R,D}=K.o,m=K.B.length,geser=b=>{let c;do c=K.B[K.i(m)];while(c==b&&m>1);const j=K.i(D),x=[...b.x];x[j]+=(R()*2-1)*(x[j]-c.x[j]);b.mk=K.coba(b,x)?0:(b.mk||0)+1};
  if(K.t%2==0)K.B.forEach(geser);
  else{const mn=Math.min(...K.B.map(b=>b.f)),w=K.B.map(b=>b.f-mn+1e-9),s=w.reduce((a,b)=>a+b);for(let k=0;k<m;k++){let r=R()*s,i=0;while(i<m-1&&(r-=w[i])>0)i++;geser(K.B[i])}
    const c=K.B.reduce((a,b)=>(b.mk||0)>(a.mk||0)?b:a);if(c.mk>m*D){c.mk=0;K.pindah(c,K.acak())}}},

GWO(K){const{R}=K.o,a=2*(1-K.p());K.a=a;K.P=[...(K.P||[]),...K.B.map(b=>({x:[...b.x],f:b.f}))].sort(tinggi).slice(0,3);
  for(const b of K.B)K.pindah(b,b.x.map((v,d)=>K.P.reduce((s,p)=>{const A=2*a*R()-a,C=2*R();return s+p.x[d]-A*Math.abs(C*p.x[d]-v)},0)/3))},

WOA(K){const{R,n}=K.o,t=K.p(),a=2*(1-t),g=[...K.g.x];K.a=a;
  for(const b of K.B){const l=(-2-t)*R()+1;b.m=0;
    K.pindah(b,b.x.map((v,d)=>{if(R()>=.5){b.m++;return Math.abs(g[d]-v)*Math.exp(l)*Math.cos(2*Math.PI*l)+g[d]}const A=2*a*R()-a,C=2*R(),s=Math.abs(A)<1?g[d]:K.B[K.i(n)].x[d];return s-A*Math.abs(C*s-v)}))}},

HHO(K){const{R,D,lo,hi,n}=K.o,E1=2*(1-K.p()),kel=K.g.x.slice(),rt=kel.map((_,d)=>K.B.reduce((s,b)=>s+b.x[d],0)/n);K.E1=E1;
  for(const b of K.B){const E=E1*(R()*2-1),e=Math.abs(E),r=R(),J=2*(1-R());b.E=E;
    if(e>=1){const q=R();if(q>=.5){const s=K.B[K.i(n)].x,r1=R(),r2=R();b.m=0;K.pindah(b,b.x.map((v,d)=>s[d]-r1*Math.abs(s[d]-2*r2*v)))}else{const r3=R(),r4=R();b.m=0;K.pindah(b,b.x.map((v,d)=>kel[d]-rt[d]-r3*(lo+r4*(hi-lo))))}}
    else if(r>=.5&&e>=.5){b.m=1;K.pindah(b,b.x.map((v,d)=>kel[d]-v-E*Math.abs(J*kel[d]-v)))}
    else if(r>=.5){b.m=2;K.pindah(b,b.x.map((v,d)=>kel[d]-E*Math.abs(kel[d]-v)))}
    else{b.m=e>=.5?3:4;const Y=b.x.map((v,d)=>kel[d]-E*Math.abs(J*kel[d]-(e>=.5?v:rt[d])));if(!K.coba(b,Y))K.coba(b,Y.map(y=>y+R()*levy(R)))}}},

/* Tanpa skema penyesuaian ukuran populasi */
KMA(K){const{R,D,lo,hi,n}=K.o,p=K.o.jantan,d=K.o.mlipir??.5,q=Math.max(1,Math.min(n-2,Math.floor(p*n)));K.B.sort(tinggi);
  const J=K.B.slice(0,q),bt=K.B[q],kc=K.B.slice(q+1),L=J.map(b=>({x:[...b.x],f:b.f}));
  const baru=J.map((b,i)=>{const w=b.x.map(()=>0);J.forEach((c,j)=>{if(i==j)return;const tr=L[j].f>L[i].f||R()<.5?1:-1;for(let k=0;k<D;k++)w[k]+=tr*R()*(L[j].x[k]-L[i].x[k])});const x=K.jepit(L[i].x.map((v,k)=>v+w[k]));return{x,f:K.nilai(x)}});
  [...L.map((x,i)=>({...x,i})),...baru.map((x,i)=>({...x,i}))].sort(tinggi).slice(0,q).forEach((z,i)=>{J[i].l=L[z.i].x;J[i].x=z.x;J[i].f=z.f});
  if(R()<.5){const r=bt.x.map(()=>R()),A=[bt.x.map((v,k)=>r[k]*v+(1-r[k])*J[0].x[k]),bt.x.map((v,k)=>r[k]*J[0].x[k]+(1-r[k])*v)].map(x=>({x,f:K.nilai(x)})).sort(tinggi)[0];bt.x=A.x;bt.f=A.f;bt.m=0}
  else{bt.m=1;K.pindah(bt,bt.x.map(v=>v+(2*R()-1)*.1*(hi-lo)))}
  for(const s of kc)K.pindah(s,s.x.map((v,k)=>v+J.reduce((t,j)=>t+(R()<d?R()*(j.x[k]-v):0),0)));
  K.B.forEach((b,i)=>b.peran=i<q?0:i==q?1:2)}
};

function buat(nama,o){
  const{D,lo,hi,R}=o,K={o,t:0,ev:0,g:null,nama};
  K.i=n=>Math.floor(R()*n);
  K.jepit=x=>x.map(v=>Math.max(lo,Math.min(hi,v)));
  K.acak=()=>Array.from({length:D},()=>lo+R()*(hi-lo));
  K.nilai=x=>{const f=o.f(x);K.ev++;if(!K.g||f>K.g.f)K.g={x:[...x],f};return f};
  K.pindah=(b,x)=>{b.x=K.jepit(x);b.f=K.nilai(b.x)};
  K.coba=(b,x)=>{x=K.jepit(x);const f=K.nilai(x);if(f>b.f){b.x=x;b.f=f;return true}return false};
  if(nama=='KMA')o={...o,jantan:o.jantan??Math.min(.5,5/o.n)},K.o=o;/* jantan besar bawaan paling banyak lima */
  K.p=()=>Math.min(1,o.E?K.ev/o.E:K.t/o.T);/* kemajuan 0..1 untuk jadwal yang menurun */
  K.B=Array.from({length:nama=='ABC'?Math.max(2,Math.floor(o.n/2)):o.n},()=>{const x=K.acak();return{x,l:[...x],f:K.nilai(x)}});
  if(nama=='KMA')K.B.sort(tinggi).forEach((b,i)=>{const q=Math.max(1,Math.min(o.n-2,Math.floor(o.jantan*o.n)));b.peran=i<q?0:i==q?1:2});
  K.maju=()=>{for(const b of K.B)b.l=[...b.x];LANGKAH[nama](K);K.t++};
  K.sebar=()=>{const m=K.B[0].x.map((_,d)=>K.B.reduce((s,b)=>s+b.x[d],0)/K.B.length);return K.B.reduce((s,b)=>s+Math.hypot(...b.x.map((v,d)=>v-m[d])),0)/K.B.length};
  return K;
}

/* ---------- Peta dua dimensi, sama dengan peta makanan pada materi PSO. Koordinat -50..50 ---------- */
const PK=[[24,20,.99,11],[-22,16,.78,15],[-12,-28,.7,14],[30,-28,.6,12]];
const peta=([x,y])=>PK.reduce((s,[a,b,t,l])=>s+t*Math.exp(-((x-a)**2+(y-b)**2)/(2*l*l)),0),PUNCAK=peta([24,20]);
let url;
const latar=()=>{if(!url){const n=200,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=Math.floor(Math.min(.999,peta([i/2-50,50-j/2]))*9)/9,k=(j*n+i)*4;d.data[k]=45;d.data[k+1]=105;d.data[k+2]=200;d.data[k+3]=18+v*175}g.putImageData(d,0,0);url=c.toDataURL()}return url};
const X=v=>(v+50)*4,Y=v=>200-v*4;
const silang=([x,y])=>`<g transform="translate(${X(x)} ${Y(y)})" stroke-linecap="round"><path d="M-9-9L9 9M9-9L-9 9" stroke="#152231" stroke-width="8"/><path d="M-9-9L9 9M9-9L-9 9" stroke="var(--sun)" stroke-width="4"/></g>`;
/* rupa(b,i) mengembalikan isi SVG satu individu, digambar di titik 0,0 */
const gambar=(el,K,rupa,akhir)=>{el.innerHTML=`<defs><clipPath id="k${el.id}"><rect width="400" height="400" rx="8"/></clipPath></defs><g clip-path="url(#k${el.id})"><image href="${latar()}" width="400" height="400" preserveAspectRatio="none"/>`+K.B.map(b=>`<path d="M${X(b.l[0])} ${Y(b.l[1])}L${X(b.x[0])} ${Y(b.x[1])}" stroke="var(--ink)" stroke-width="1.500" opacity=".3"/>`).join('')+K.B.map((b,i)=>[b,i]).reverse().map(([b,i])=>`<g transform="translate(${X(b.x[0]).toFixed(1)} ${Y(b.x[1]).toFixed(1)})">${rupa(b,i)}</g>`).join('')+`</g>`+(akhir??silang(K.g.x))};
const arah=b=>Math.hypot(b.x[0]-b.l[0],b.x[1]-b.l[1])<.05?(b.a??0):(b.a=Math.atan2(b.l[1]-b.x[1],b.x[0]-b.l[0])*180/Math.PI);
const dekat=K=>Math.hypot(K.g.x[0]-24,K.g.x[1]-20)<6;
/* Menjalankan K selangkah demi selangkah. Mengembalikan fungsi untuk menghentikannya. */
function jalan(K,n,tiap,jeda=130){let hidup=true;if(calm){while(n--)K.maju();tiap(true)}else{const f=()=>{if(!hidup)return;K.maju();tiap(!--n);if(n)setTimeout(f,jeda)};f()}return()=>{hidup=false}}
const nilai=f=>Math.min(100,pc(f/PUNCAK));
return{buat,levy,peta,PUNCAK,gambar,silang,arah,dekat,jalan,nilai,X,Y,nama:Object.keys(LANGKAH)};
})();
