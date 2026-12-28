/* Alat gambar untuk halaman matematika dan statistik */
const MAT={
  /* Bidang grafik: x dan y berisi [nilai kecil, nilai besar], L R T B adalah tepi gambar */
  grafik({x,y,L=46,R=390,T=30,B=258}){
    const X=v=>L+(v-x[0])/(x[1]-x[0])*(R-L),Y=v=>B-(v-y[0])/(y[1]-y[0])*(B-T);
    return{X,Y,L,R,T,B,
      sumbu:(xs,ys,xl='',yl='',fx=v=>koma(v,0),fy=v=>koma(v,0))=>ys.map(v=>`<path d="M${L} ${Y(v)}H${R}" stroke="var(--line)"/><text x="${L-8}" y="${Y(v)+5}" class="e k">${fy(v)}</text>`).join('')+xs.map(v=>`<text x="${X(v)}" y="${B+21}" class="m k">${fx(v)}</text>`).join('')+`<path d="M${L} ${B}H${R}" stroke="var(--ink)" stroke-width="1.5"/>`+(xl?`<text x="${(L+R)/2}" y="${B+43}" class="m k">${xl}</text>`:'')+(yl?`<text x="${L}" y="${T-12}" class="k">${yl}</text>`:''),
      kurva(f,w='aksen',t=3.5,ex=''){
        let d='',buka=false;
        for(let i=0;i<=160;i++){const a=x[0]+(x[1]-x[0])*i/160,b=f(a);if(!(b>=y[0]&&b<=y[1])){buka=false;continue}d+=(buka?'L':'M')+X(a).toFixed(1)+' '+Y(b).toFixed(1);buka=true}
        return `<path d="${d}" fill="none" stroke="var(--${w})" stroke-width="${t}" ${ex}/>`}}},
  /* Tekan atau seret dengan tetikus pada gambar. fn menerima letak menurut viewBox */
  klik(s,fn){const g=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());fn(p.x,p.y)};s.style.cursor='crosshair';s.addEventListener('click',g);return g},
  rata:a=>a.reduce((s,v)=>s+v,0)/a.length,
  sb(a){const m=MAT.rata(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)},
  /* Kuantil dengan interpolasi lurus, sama seperti bawaan NumPy */
  kuantil(a,q){const s=[...a].sort((p,r)=>p-r),i=(s.length-1)*q,k=Math.floor(i);return s[k]+(s[Math.min(k+1,s.length-1)]-s[k])*(i-k)},
  lonceng:(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s))/(s*Math.sqrt(2*Math.PI)),
  /* Peluang normal baku berada di antara -z dan z (Abramowitz dan Stegun 7.1.26) */
  dalam(z){const x=z/Math.SQRT2,t=1/(1+.3275911*x);return 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x)},
  halo:'style="paint-order:stroke;stroke:var(--bg);stroke-width:5px;stroke-linejoin:round"'
};
