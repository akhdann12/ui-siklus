// Data guide 5 tanaman pot: Kementan 2022 (Database Berkebun Pemula). Angka asli per hektare, ditulis apa adanya.
// Konversi per m² di bawah hanyalah hitungan: 1 hektare = 10.000 m².
// "cek" = sel yang ditandai "Perlu dicek" di spreadsheet sumber; tampil sebagai "Sedang diverifikasi" dan tidak dikonversi.
const KEMENTAN={"bawang_merah": {"kel": "Sayuran", "tanah": ["Alluvial", "Andosol", "Latosol"], "tinggi": "Rendah - tinggi", "suhu": "25-32", "ph": "5,5-6,5", "banyak": "Umbi / biji", "benih": "Umbi 1,1-1,5 ton; biji 3-5 kg", "jarak": "10-20 x 10-20", "pop": "250-700", "pk": "10", "urea": "150", "tsp": "250", "kcl": "150", "za": "200", "bumbun": "", "s1": "15", "s2": "30", "hasil": "Umbi", "umur": "50-100 hari", "prod": "6-10", "cek": []}, "cabai": {"kel": "Sayuran", "tanah": ["Andosol"], "tinggi": "Rendah - tinggi", "suhu": "18-27", "ph": "5,0-7,0", "banyak": "Biji", "benih": "250-500 kg", "jarak": "50-60 x 50-70", "pop": "17-22", "pk": "15", "urea": "250", "tsp": "150", "kcl": "75", "za": "", "bumbun": "30-40", "s1": "15", "s2": "30", "hasil": "Buah", "umur": "70-120 hari", "prod": "3-7", "cek": ["benih"]}, "terung": {"kel": "Sayuran", "tanah": ["Andosol", "Alluvial", "Latosol"], "tinggi": "Rendah - tinggi", "suhu": "20-30", "ph": "5,0-6,0", "banyak": "Biji", "benih": "300-500 gr", "jarak": "60 x 70-80", "pop": "21-24", "pk": "", "urea": "300", "tsp": "600", "kcl": "180", "za": "", "bumbun": "45", "s1": "15", "s2": "75", "hasil": "Buah", "umur": "90 hari", "prod": "10-30", "cek": []}, "tomat": {"kel": "Sayuran", "tanah": ["Andosol", "Alluvial", "Latosol"], "tinggi": "200-1.500", "suhu": "20-30", "ph": "5,0-6,0", "banyak": "Biji", "benih": "300-500 gr", "jarak": "40-50 x 50-60", "pop": "21-29", "pk": "20", "urea": "150", "tsp": "100", "kcl": "50", "za": "", "bumbun": "30", "s1": "15", "s2": "30", "hasil": "Buah", "umur": "90 hari", "prod": "10-15", "cek": []}, "kencur": {"kel": "Tanaman obat", "tanah": ["Alluvial", "Andosol", "Grumusol", "Litosol", "Regosol"], "tinggi": "di bawah 1.000", "suhu": "25-30", "ph": "5,0-7,0", "banyak": "Rimpang", "benih": "1-2 ton", "jarak": "15-20 x 25-30", "pop": "60-80", "pk": "15-20", "urea": "300", "tsp": "300", "kcl": "100", "za": "", "bumbun": "1-2 bulan sekali", "s1": "2-3 minggu", "s2": "3-6 minggu", "hasil": "Rimpang", "umur": "8-9 bulan", "prod": "12-15", "cek": []}};
const PANDUAN=KEMENTAN; // nama lama, dipakai beranda

// ---- penyimpanan tanaman yang ditanam user (akun baru = kosong) ----
const KUNCI_TANAM='siklus-tanam';
const ambilTanam=()=>{try{const v=JSON.parse(localStorage.getItem(KUNCI_TANAM));return Array.isArray(v)?v.filter(r=>r&&T[r.k]):[]}catch(e){return[]}};
const simpanTanam=a=>{try{localStorage.setItem(KUNCI_TANAM,JSON.stringify(a))}catch(e){}};
const tglIni=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const umurTanam=(mulai,max)=>Math.min(max,Math.max(1,Math.floor((new Date(tglIni()+'T00:00')-new Date(mulai+'T00:00'))/864e5)+1));
const tglID=s=>new Date(s+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const JENIS={daun:'Sayuran daun',buah:'Sayuran buah',umbi:'Umbi',rimpang:'Rimpang'};

// ---- pembaca angka format Indonesia (titik = ribuan, koma = desimal) ----
const num=s=>parseFloat(String(s).replace(/\./g,'').replace(',','.'));
const rg=s=>{const m=String(s||'').match(/\d[\d.,]*/g);if(!m)return null;const a=m.map(num);return[a[0],a[a.length-1]]};
const rng=s=>rp(s); // teks rentang untuk ditampilkan, mis. "25–32"
const fmt=n=>(+n.toPrecision(4)).toLocaleString('id-ID',{maximumFractionDigits:3});
const fmtR=r=>r[0]===r[1]?fmt(r[0]):fmt(r[0])+'–'+fmt(r[1]);
const kali=(s,f)=>{const r=rg(s);return r?fmtR(r.map(v=>v*f)):null};
const rp=s=>String(s).replace(/(\d)\s*-\s*(\d)/g,'$1–$2').replace(' - ',' – ');
const polos=s=>/^[\d.,\-\s]+$/.test(s);
// benih/bibit: "5-10 kg", "500 gr", "1,0-1,5 ton", "Umbi 1,1-1,5 ton; biji 3-5 kg" -> gram per m²
function benihM2(s){const o=[];for(const p of s.split(';')){const m=p.trim().match(/^([A-Za-z]+\s+)?(\d[\d.,]*(?:\s*-\s*\d[\d.,]*)?)\s*(kg|gr|ton)$/i);if(!m)return null;const f={kg:.1,gr:.0001,ton:100}[m[3].toLowerCase()];o.push((m[1]?m[1].trim().toLowerCase()+' ':'')+kali(m[2],f)+' g')}return o.join('; ')}
// satu pintu untuk semua angka: {ha: tulisan asli per hektare, m2: hitungan per m² (atau null), cek: ditandai perlu dicek}
function ukur(k,f){const K=KEMENTAN[k],s=K[f];if(!s)return null;const cek=K.cek.includes(f);let ha,m2=null;
if(f==='benih'){ha=rp(s);m2=benihM2(s)}
else if(f==='pop'){ha=fmtR(rg(s))+' ribu tanaman';const v=kali(s,.1);m2=v&&v+' tanaman'}
else if(f==='pk'){ha=polos(s)?fmtR(rg(s))+' ton':rp(s);const v=polos(s)&&kali(s,.1);m2=v?v+' kg':null}
else if(f==='prod'){ha=fmtR(rg(s))+' ton';m2=kali(s,.1)+' kg'}
else{ha=(polos(s)?fmtR(rg(s)):rp(s))+' kg';const v=polos(s)&&kali(s,.1);m2=v?v+' g':null}
if(cek)m2=null;return{ha,m2,cek,asli:s}}

// ---- jadwal rawat (pembumbunan & penyiangan), diubah ke "hari ke-" ----
function hst(s){const r=rg(s);if(!s||!r)return null;const u=/minggu/.test(s)?7:/bulan/.test(s)?30:1;return{lo:r[0]*u,hi:r[1]*u,ulang:/sekali/.test(s)}}
function jadwalTanam(k){const K=KEMENTAN[k],E=[];[['Pembumbunan','bumbun'],['Penyiangan I','s1'],['Penyiangan II','s2']].forEach(([n,f])=>{const h=hst(K[f]);if(h&&!h.ulang)E.push({n,f,hari:Math.round((h.lo+h.hi)/2),teks:rp(K[f])+(polos(K[f])?' HST':'')})});return E.sort((a,b)=>a.hari-b.hari)}
const ulangTanam=k=>{const K=KEMENTAN[k];return/sekali/.test(K.bumbun||'')?rp(K.bumbun):null};

// ---- kamus istilah untuk orang awam ----
const GL={
hst:['HST (Hari Setelah Tanam)','Hitungan hari sejak benih atau bibit ditanam. "HST 30" artinya 30 hari setelah ditanam.'],
bumbun:['Pembumbunan (bumbun)','Menimbun pangkal batang dengan tanah di sekitarnya. Gunanya menguatkan tanaman supaya tidak mudah roboh dan melindungi bagian bawah (akar atau umbi).'],
siang:['Penyiangan ("siang")','Mencabut rumput liar (gulma) yang ikut tumbuh di sekitar tanamanmu karena berebut air dan makanan. "Siang I" = penyiangan pertama, "Siang II" = penyiangan kedua.'],
mdpl:['mdpl (meter di atas permukaan laut)','Ukuran ketinggian tempat. Dekat pantai sekitar 0 mdpl dan terasa panas, makin tinggi makin sejuk. Tulisan "Rendah – tinggi" berarti tanaman bisa tumbuh dari dataran rendah sampai pegunungan.'],
ph:['pH tanah','Ukuran keasaman tanah dengan skala 0–14. Di bawah 7 berarti asam, 7 netral, di atas 7 basa. Rentang pH yang tertulis adalah yang paling cocok untuk tanaman ini.'],
hektare:['Hektare (ha)','1 hektare = 10.000 m², kira-kira satu lapangan sepak bola. Data Kementan dihitung per hektare, jadi di aplikasi ini angkanya juga dibagi 10.000 supaya terbaca per 1 m² (sepetak kecil 1 × 1 meter).'],
perbanyakan:['Perbanyakan','Cara mendapatkan tanaman baru. Biji = benih. Umbi = bibit bawang yang berbentuk bulatan. Anakan = tunas samping yang dipisah dari rumpun. Rimpang = batang di dalam tanah (jahe, kunyit, kencur). Stek = potongan batang yang ditanam.'],
benih:['Kebutuhan benih / bibit','Berapa banyak benih atau bibit yang disiapkan. Angka asli dari Kementan untuk satu hektare, dan di sini juga ditampilkan hitungan per m².'],
jarak:['Jarak tanam','Ditulis "a × b" dalam sentimeter. Biasanya angka pertama jarak antar tanaman dalam satu barisan dan angka kedua jarak antar barisan. Satu angka saja berarti jaraknya sama ke segala arah.'],
pop:['Populasi tanaman','Jumlah tanaman dalam satu luasan. "250–700 ribu per hektare" berarti 250.000–700.000 tanaman di tiap hektare. Hitungan per m² adalah angka itu dibagi 10.000.'],
pk:['Pupuk kandang','Kotoran hewan (sapi, kambing, ayam) yang sudah matang dan terurai. Dipakai untuk menyuburkan dan menggemburkan tanah. Satuannya ton per hektare, di sini dihitung juga dalam kilogram per m².'],
urea:['Urea','Pupuk buatan yang kaya nitrogen (N). Nitrogen memacu pertumbuhan batang dan daun yang hijau.'],
tsp:['TSP','Pupuk buatan yang kaya fosfor (P). Fosfor membantu pertumbuhan akar serta pembentukan bunga dan buah.'],
kcl:['KCl (kalium klorida)','Pupuk buatan yang kaya kalium (K). Kalium membantu buah atau umbi terbentuk baik dan tanaman lebih tahan penyakit.'],
za:['ZA (amonium sulfat)','Pupuk buatan sumber nitrogen sekaligus belerang (sulfur). Fungsinya mirip urea.'],
produksi:['Produksi','Perkiraan hasil panen. Ditulis dalam ton per hektare (1 ton = 1.000 kg), dan dihitung juga dalam kilogram per m².'],
polong:['Buah polong','Buah berbentuk panjang yang di dalamnya ada biji berderet, seperti kacang panjang dan buncis.'],
umur:['Umur panen','Berapa lama sejak tanam sampai siap dipanen. Aplikasi memakai nilai tengah dari rentang ini untuk menggambar pertumbuhan tanaman.'],
cek:['Sedang diverifikasi','Angka ini ditandai "perlu dicek" pada data sumber, jadi sebaiknya jangan dijadikan patokan satu-satunya dan tidak dihitung per m².'],
alluvial:['Tanah alluvial (aluvial)','Tanah endapan yang dibawa air sungai. Biasanya subur dan ada di dataran dekat sungai.'],
andosol:['Andosol','Tanah dari abu gunung berapi. Gembur, berwarna gelap, dan umum di daerah pegunungan.'],
latosol:['Latosol','Tanah berwarna merah sampai cokelat kekuningan yang umum di daerah tropis, cukup subur dan gembur.'],
regosol:['Regosol','Tanah muda yang masih berpasir dan longgar, sering berasal dari material gunung berapi atau pasir pantai.'],
grumusol:['Grumusol','Tanah liat berwarna gelap. Lengket saat basah dan retak-retak saat kering.'],
litosol:['Litosol','Tanah dangkal dan berbatu karena lapisan tanahnya tipis.'],
podsolik:['Podsolik Merah Kuning','Tanah berwarna merah-kuning yang cenderung asam dan kurang subur, umum di Sumatra dan Kalimantan.']};
const FUNGSI={pk:'Menyuburkan dan menggemburkan tanah',urea:'Nitrogen (N): memacu daun dan batang',tsp:'Fosfor (P): akar, bunga, dan buah',kcl:'Kalium (K): buah atau umbi dan daya tahan',za:'Nitrogen dan belerang: seperti urea'};
const kunciTanah=n=>{const s=n.toLowerCase();return s.startsWith('podsolik')?'podsolik':s==='aluvial'?'alluvial':s};
