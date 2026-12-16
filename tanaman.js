// Data & gambar 22 tanaman Siklus. Dipakai tanamankuPage.html dan detailTanamanPage.html.
// DATA CONTOH: u=umur (hari), max=umur panen, s=kesehatan %, w=air %, y=perkiraan hasil.
const T=Object.fromEntries(`
bawang_merah|Bawang Merah|umbi|40|75|92|66|0,6–1 kg/m²|#F6EDF6
bawang_daun|Bawang Daun|daun|50|75|89|62|1 kg/m²|#EAF5E4
bayam|Bayam|daun|22|30|95|70|0,1–0,25 kg/m²|#E8F5E6
buncis|Buncis|buah|38|55|90|61|1,5 kg/m²|#EEF6DF
caisim|Caisim|daun|24|48|93|68|0,8 kg/m²|#F4F6DC
pakcoy|Pakcoy|daun|30|48|96|72|0,8 kg/m²|#E6F4EC
kacang_panjang|Kacang Panjang|buah|45|90|88|59|0,3–0,6 kg/m²|#EAF3E2
kangkung|Kangkung|daun|18|90|97|78|1–1,6 kg/m²|#E3F3E8
labu_siam|Labu Siam|buah|70|80|91|64|0,8–1 kg/m²|#EFF5DA
lobak|Lobak|umbi|36|60|87|57|1,5–2 kg/m²|#F1F3EC
oyong|Oyong|buah|28|43|90|60|4–5 kg/m²|#F7F4D8
pare|Pare|buah|30|45|82|55|3,5–4 kg/m²|#ECF5DC
sawi|Sawi|daun|26|75|94|69|0,8 kg/m²|#F1F6E3
selada|Selada|daun|35|75|88|71|1,5 kg/m²|#E8F5E6
seledri|Seledri|daun|55|75|86|63|0,5 kg/m²|#E5F3E5
terung|Terung|buah|58|90|92|65|1–3 kg/m²|#F0E9F7
mentimun|Mentimun|buah|30|32|93|67|2 kg/m²|#E6F4E2
tomat|Tomat|buah|62|90|94|64|1–1,5 kg/m²|#FCEBE8
cabai|Cabai|buah|70|95|78|42|0,3–0,7 kg/m²|#FAE7E5
jahe|Jahe|rimpang|150|240|91|58|1–2,5 kg/m²|#F8F0DC
kunyit|Kunyit|rimpang|180|300|95|61|1,5–2 kg/m²|#FCEFD6
kencur|Kencur|rimpang|120|255|84|47|1,2–1,5 kg/m²|#F3EDE2
`.trim().split('\n').map(r=>{const[k,n,j,u,max,s,w,y,bg]=r.split('|');return[k,{n,j,u:+u,max:+max,s:+s,w:+w,y,bg}]}));

const FASE={buah:['Benih','Tunas','Daun','Berbuah','Panen'],daun:['Benih','Tunas','Daun','Rimbun','Panen'],umbi:['Benih','Tunas','Daun','Umbi','Panen'],rimpang:['Bibit','Tunas','Daun','Rimpang','Panen']};
const faseKe=p=>p<.12?0:p<.3?1:p<.62?2:p<1?3:4;
const tipFase=(t,f)=>['Jaga media tetap lembap, jangan sampai tergenang.','Beri sinar matahari pagi yang cukup.','Cek bagian bawah daun untuk mencari hama.',
{buah:'Siram teratur dan topang batang atau sulur bila mulai berat.',daun:'Jaga tanah tetap lembap dan lindungi dari panas terik.',umbi:'Jaga tanah tetap gembur dan jangan terlalu basah supaya umbi tidak busuk.',rimpang:'Timbun pangkal batang dengan tanah dan pastikan air tidak menggenang.'}[t.j],
{buah:'Panen pagi hari dengan alat yang bersih.',daun:'Panen pagi hari selagi daun masih segar.',umbi:'Kurangi penyiraman, lalu cabut saat daun mulai rebah atau menguning.',rimpang:'Gali hati-hati setelah daun menguning dan mengering.'}[t.j]][f];

const gambarTanaman=(()=>{
const A='#1F6248',B='#2E7D5B',C='#3F9470',D='#5EBE97',M='#8FCB6B';
const g=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f=(d,c,tr='')=>`<path d="${d}" fill="${c}"${tr&&` transform="${tr}"`}/>`;
const bulat=(x,y,rx,ry,c,a=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
// daun lonjong: pangkal (x,y), arah a, panjang l, lebar relatif r
const daun=(x,y,a,l,c,r=.45)=>f(`M0 0Q${l*.45} ${-l*r} ${l} 0Q${l*.45} ${l*r} 0 0z`,c,`translate(${x} ${y}) rotate(${a})`)+`<path d="M2 0H${l*.75}" stroke="#ffffff55" stroke-width="1.2" transform="translate(${x} ${y}) rotate(${a})"/>`;
const ujung=(x,y,a,l)=>[x+Math.cos(a*Math.PI/180)*l,y+Math.sin(a*Math.PI/180)*l];
// daun bertangkai, arah a dari pangkal
const tangkai=(a,len,cT,wT,l,c,r)=>{const[x,y]=ujung(150,216,a,len),cx=150+(x-150)*.3,cy=216+(y-216)*.7,b=Math.atan2(y-cy,x-cx)*180/Math.PI;return g(`M150 216Q${cx} ${cy} ${x} ${y}`,cT,wT)+daun(x,y,b,l,c,r)};
const kipas=(n,lebar)=>Array.from({length:n},(_,i)=>-90+(i-(n-1)/2)*lebar/(n-1)).sort((a,b)=>Math.abs(b+90)-Math.abs(a+90));
const warna=i=>[B,C,D][(i%3+3)%3];

// ---- daun detail: dua sisi beda nada, urat daun, bentuk khas tiap jenis ----
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
// lebar tepi daun terhadap posisi (t=0 pangkal, t=1 ujung)
const EV={bayam:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9),
caisim:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,1.7)),.6)*(1+.1*Math.sin(t*42)*t),
pakcoy:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,1.35)),.65),
kangkung:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.7)),1.15)};
const daunX=(x,y,a,l,c,jenis,r=.45,urat=3,rusuk='#ffffff99',rw=1.4,kilap=0)=>{
const w=l*r,E=EV[jenis],P=[];for(let i=0;i<=30;i++){const t=i/30;P.push(`L${(l*t).toFixed(1)} ${(-w*E(t)).toFixed(1)}`)}
const pre=jenis==='kangkung'?`L${-l*.12} ${-w*.42}L${l*.04} ${-w*.6}`:'';
const half=`M0 0${pre}${P.join('')}z`,gelap=mix(c,'#0F3D2A',.4);
let v='';for(let k=1;k<=urat;k++){const t=.1+.7*k/(urat+1),t2=Math.min(t+.16,.97);v+=`M${l*t} 0Q${l*(t+.06)} ${-w*E(t2)*.45} ${l*t2} ${-w*E(t2)*.8}`}
const sisi=cc=>`<path d="${half}" fill="${cc}" stroke="${gelap}" stroke-width=".7" stroke-linejoin="round"/><path d="${v}" fill="none" stroke="${rusuk}" stroke-width="${rw*.55}" stroke-linecap="round" opacity=".85"/>`;
return`<g transform="translate(${x} ${y}) rotate(${a})">${sisi(mix(c,'#FFFFFF',.12))}<g transform="scale(1 -1)">${sisi(mix(c,'#0F3D2A',.16))}</g><path d="M0 0H${l*.94}" stroke="${rusuk}" stroke-width="${rw}" stroke-linecap="round"/>`+(kilap?`<ellipse cx="${l*.55}" cy="${-w*.4}" rx="${l*.16}" ry="${w*.1}" fill="#fff" opacity=".3" transform="rotate(-6 ${l*.55} ${-w*.4})"/>`:'')+'</g>'};
// tangkai melengkung, helai daun menyambung searah ujung tangkai
const tangkaiX=(a,len,cT,wT,...p)=>{const[x,y]=ujung(150,216,a,len),cx=150+(x-150)*.3,cy=216+(y-216)*.7,b=Math.atan2(y-cy,x-cx)*180/Math.PI;return g(`M150 216Q${cx} ${cy} ${x} ${y}`,cT,wT)+g(`M150 216Q${cx} ${cy} ${x} ${y}`,mix(cT,'#FFFFFF',.35),wT*.3)+daunX(x,y,b,...p)};
// anak daun seledri: tiga cuping bergerigi
const anak=(x,y,a,s,c)=>{const L=[[s*.62,0,s*.46,s*.3,0],[s*.42,-s*.3,s*.32,s*.2,-38],[s*.42,s*.3,s*.32,s*.2,38]],gl=mix(c,'#0F3D2A',.3);
return`<g transform="translate(${x} ${y}) rotate(${a})"><g transform="translate(0 1.3)">${L.map(([u,v,rx,ry,r])=>bulat(u,v,rx,ry,gl,r)).join('')}</g>`+L.map(([u,v,rx,ry,r])=>bulat(u,v,rx,ry,c,r)).join('')+[[1.08,0],[.82,-.3],[.82,.3]].map(([u,v])=>bulat(s*u,s*v,s*.1,s*.1,c)).join('')+g(`M0 0H${s*.95}M${s*.2} 0L${s*.55} ${-s*.36}M${s*.2} 0L${s*.55} ${s*.36}`,'#ffffff88',s*.06+.5)+'</g>'};
// ---- sayuran daun ----
const bayam=q=>kipas(7,120).map((a,i)=>tangkaiX(a,22+q*(i*9+22),'#7FB069',4,24+q*26,warna(i),'bayam',.5,3)).join('');
const kangkung=q=>kipas(7,100).map((a,i)=>{const L=34+q*(50+(i%3)*8),[x,y]=ujung(150,219,a,L);let o=g(`M150 219L${x} ${y}`,'#9CCB7A',4)+g(`M150 219L${x} ${y}`,'#CFE8B5',1.2);const l=14+q*18;[[.38,a-58],[.68,a+58],[1,a]].forEach(([t,an],n)=>{const[u,v]=ujung(150,219,a,L*t);o+=daunX(u,v,an,t<1?l:l*1.2,warna(i+n),'kangkung',.3,3,'#ffffff88',1)});return o}).join('');
const caisim=q=>kipas(7,115).map((a,i)=>tangkaiX(a,22+q*(22+i*6),'#CBE3A0',7,24+q*26,i%2?M:C,'caisim',.48,4,'#F1F7DD',2.4)).join('')+(q>.95?g('M150 170V86','#A9CE7B',4)+g('M150 104l-12-10M150 96l12-10M150 88v-10','#A9CE7B',2.5)+[[138,93],[162,85],[150,77]].map(([x,y])=>bulat(x,y,5.5,5.5,'#F2CB3D')+bulat(x-1.5,y-1.5,1.8,1.8,'#FFF2A8')).join(''):'');
const pakcoy=q=>kipas(6,124).map((a,i)=>{const k=1-.18*Math.abs(a+90)/62,L=(30+q*34)*k,R=(9+q*11)*k,[x,y]=ujung(150,218,a,L),px=-Math.sin(a*Math.PI/180),py=Math.cos(a*Math.PI/180);return f(`M${150+px*8} ${218+py*8}L${x+px*6} ${y+py*6}L${x-px*6} ${y-py*6}L${150-px*8} ${218-py*8}z`,'#EEF6DC')+g(`M150 218L${x} ${y}`,'#D5E6BC',1.5)+daunX(x,y,a,R*2.4,i%2?B:C,'pakcoy',.42,5,'#EEF6DC',2.2,1)}).join('');
const sawi=q=>{const hh=['#9CCB6B','#86BF5E','#B0D985'];return kipas(7,116).map((a,i)=>{const k=1-.25*Math.abs(a+90)/58,l=(34+q*78)*k,[u,v]=ujung(150,220,a,l*.3);return daun(150,220,a,l,hh[i%3],.46)+g(`M150 220L${u} ${v}`,'#E8F2D2',6+q*3)}).join('')};
const selada=q=>[[-168,'#3F9A63'],[-12,'#3F9A63'],[-145,'#58B170'],[-35,'#58B170'],[-118,'#7CC77A'],[-62,'#7CC77A'],[-90,'#A3DB86']].map(([a,c],i)=>{const l=34+q*(i<2?52:i<6?62:52),w=12+q*17;return f(`M0 0Q${l*.2} ${-w} ${l*.45} ${-w*.7}Q${l*.6} ${-w*1.25} ${l*.75} ${-w*.6}Q${l*1.05} ${-w*.7} ${l} 0Q${l*1.08} ${w*.7} ${l*.75} ${w*.6}Q${l*.6} ${w*1.25} ${l*.45} ${w*.7}Q${l*.2} ${w} 0 0z`,c,`translate(150 216) rotate(${a})`)+g(`M150 216L${ujung(150,216,a,l*.7).join(' ')}`,'#DDF0C2',2)}).join('');
const seledri=q=>kipas(7,76).map((a,i)=>{const L=40+q*(56+(i%3)*10),[x,y]=ujung(150,219,a,L),[m,n]=ujung(150,219,a,L*.66),s=10+q*14;return g(`M150 219L${x} ${y}`,'#A8D08D',5+q*2)+g(`M150 219L${x} ${y}`,'#6FA35A',1.2)+g(`M150 219L${x} ${y}`,'#C5E3AB',.8)+anak(m,n,a-55,s*.8,warna(i))+anak(m,n,a+55,s*.8,warna(i+1))+[a-38,a,a+38].map((b,j)=>anak(x,y,b,s,warna(i+j))).join('')}).join('');
const bawangDaun=q=>kipas(7,48).map((a,i)=>{const[x,y]=ujung(150,220,a,45+q*(80+i*9)),m=ujung(150,220,a,22+q*30);return g(`M150 220Q${150+(x-150)*.35} ${(220+y)/2} ${x} ${y}`,warna(i),6+q*3)+g(`M150 220L${m.join(' ')}`,'#F1F6E4',9+q*3)}).join('');

// ---- umbi ----
const bawangMerah=(q,p)=>{let o=kipas(8,70).map((a,i)=>{const[x,y]=ujung(150,220,a,30+q*(60+i*7));return g(`M150 220Q${150+(x-150)*.3} ${(220+y)/2} ${x+(a+90)*.35} ${y}`,warna(i),3+q*3)}).join('');
if(p>.45){const r=7+q*11;o+=[-1.5,1.5,0].map(i=>{const x=150+i*r,y=228+(i?0:5);return f(`M${x} ${y-r*1.35}C${x+r*1.5} ${y-r*.4} ${x+r*.9} ${y+r} ${x} ${y+r}C${x-r*.9} ${y+r} ${x-r*1.5} ${y-r*.4} ${x} ${y-r*1.35}z`,i?'#9C3F6E':'#B4517F')+g(`M${x} ${y-r}Q${x+r*.5} ${y} ${x} ${y+r*.7}`,'#E3A9C4',1.5)+g(`M${x} ${y+r}l-4 8m4-8l3 7`,'#E8D6AA',1.5)}).join('')}return o};
const lobak=(q,p)=>{const w=5+q*17,h=12+q*40;return f(`M${150-w} 216Q150 ${205-w*.3} ${150+w} 216Q${150+w*.9} ${216+h*.8} 150 ${216+h}Q${150-w*.9} ${216+h*.8} ${150-w} 216z`,'#FBFAF3')+g(`M${150-w*.6} 228h${w*.5}M${150+w*.2} 240h${w*.4}M150 ${216+h}v8`,'#D9D3BC',2)+kipas(6,104).map((a,i)=>tangkai(a,14+q*(24+i*4),'#B8D99A',4,22+q*26,warna(i),.42)).join('')};

// ---- rimpang ----
const rimpang=(q,p,c,c2)=>{if(p<.45)return'';const s=.45+q*.6;return `<g transform="translate(150 240) scale(${s})">`+[[0,0,24,13,0],[-28,4,17,10,20],[27,3,18,11,-18],[-10,13,9,12,25],[16,14,9,13,-25],[-43,-1,8,7,0],[43,-3,9,7,0]].map(([x,y,a,b,r])=>bulat(x,y,a,b,c,r)).join('')+g('M-6-10q-3 10 2 20M-30-3q-2 7 1 13M24-6q4 8 1 17',c2,2)+'</g>'};
const jahe=(q,p)=>[-2,2,-1,1,0].map(i=>{const bx=150+i*6,tx=150+i*(12+q*9),t=216-(26+q*(92-Math.abs(i)*16));let o=g(`M${bx} 218L${tx} ${t}`,'#6FA35A',4);for(let d=1;d<=5;d++){const u=d/5.2,x=bx+(tx-bx)*u,y=218+(t-218)*u;o+=daun(x,y,(d+i)%2?-38:-142,16+q*(14+(1-u)*10),warna(d+i),.2)}return o+daun(tx,t,-90,16+q*14,C,.2)}).join('')+rimpang(q,p,'#E3C68D','#B8955A');
const kunyit=(q,p)=>{const y0=216-q*14;return g(`M150 222L150 ${y0}`,'#9CC47A',9+q*4)+kipas(5,84).map((a,i)=>{const[x,y]=ujung(150,y0,a,16+q*(22+i*6));return g(`M150 ${y0}L${x} ${y}`,'#7FAE5E',5)+daun(x,y,a,40+q*(46+i*6),warna(i),.26)}).join('')+rimpang(q,p,'#E8922E','#B4651A')};
const kencur=(q,p)=>[[-175,-1],[-5,-1],[-145,0],[-35,0],[-108,1],[-72,1]].map(([a],i)=>daun(150,218,a,34+q*46,warna(i+1),.62)).join('')+(q>.6?[[-8,205],[10,208]].map(([x,y])=>[0,90,180,270].map(r=>bulat(150+x,y,3,6,'#fff',r)).join('')+bulat(150+x,y,3,3,'#A77BC0')).join(''):'')+rimpang(q,p,'#A47C55','#F1E6D2');

// ---- buah: semak ----
const semak=(q,p,jenis)=>{const h=35+q*140,top=216-h,n=3+Math.floor(q*4);let o=(p>.45?g(`M122 218V${top+25}`,'#B99A6B',5):'')+g(`M150 218V${top}`,B,4+q*3);
for(let i=0;i<n;i++){const y=216-h*(i+1)/(n+.6),L=i%2,l=28+q*24;o+=g(`M150 ${y+6}L${L?125:175} ${y-4}`,B,2.5)+daun(L?128:172,y-4,L?-165:-15,l,warna(i),jenis==='terung'?.55:jenis==='cabai'?.3:.42)}
o+=daun(150,top+4,-90,20+q*14,D);
if(p>.55)[[-1,.34],[1,.5],[-1,.7],[1,.8]].forEach(([a,hh],i)=>{const y=216-h*hh,x=150+a*(24+i*2),m=p<.62?.6:1;o+=g(`M150 ${y-16}Q${x} ${y-22} ${x} ${y-8}`,'#174D38',3)+`<g transform="translate(${x} ${y-8}) scale(${m})">`+(
jenis==='tomat'?bulat(0,11,13,11.5,'#E0594A')+bulat(-4,7,3,2.5,'#ffffff77'):
jenis==='cabai'?f(`M-6 1Q0-3 6 1Q8 22 ${a*11} 38Q-7 24-6 1z`,'#C93F34')+g('M-2 6Q-2 18 2 24','#ffffff55',2):
f(`M-6 1Q0-3 6 1C8 14 ${15+a*5} 28 ${a*7} 41C${-12+a*5} 46-14 20-6 1z`,'#6B3F8E')+g('M-5 14Q-8 27-2 33','#ffffff55',2.5))+f('M-9 3L-4-4H4L9 3L3 1L0 7L-3 1z',B)+'</g>'});
return o};

// ---- buah: merambat di ajir ----
const polong={
buncis:a=>g(`M0 0Q${a*9} 17 ${a*3} 34`,'#6FA83E',6)+g(`M0 16Q${a*14} 30 ${a*12} 46`,'#86BD4F',6),
kacang:a=>g(`M0 0C${a*6} 30 ${-a*5} 52 ${a*3} 88`,'#5E9E3C',4.5)+g(`M2 0C${a*16} 28 ${a*6} 50 ${a*14} 76`,'#7BB650',4.5),
timun:a=>`<g transform="rotate(${-a*10})">`+bulat(0,24,9,24,'#3E8E4A')+g('M-3 8v30M3 12v26','#A9D88A',1.5)+bulat(0,49,3,3,'#F2CB3D')+'</g>',
oyong:a=>`<g transform="rotate(${-a*8})">`+f('M-3 0H3C5 20 11 34 9 50Q0 62-9 50C-11 34-5 20-3 0z','#5B9B45')+g('M0 4V54M-3 16Q-6 34-5 52M3 16Q6 34 5 52','#2F6B30',1.5)+'</g>',
pare:a=>`<g transform="rotate(${-a*10})">`+f('M0 0C15 14 14 36 0 54C-14 36-15 14 0 0z','#9CC93F')+[[-4,14],[4,18],[0,24],[-6,28],[6,30],[-2,36],[4,41],[-3,45],[1,10]].map(([x,y])=>bulat(x,y,2.8,3.6,'#C3DF6C')).join('')+'</g>',
labu:a=>f('M-4 0H4C6 10 19 17 18 31Q16 45 7 43Q0 40-7 43Q-16 45-18 31C-19 17-6 10-4 0z','#B5D879')+g('M0 40Q-3 27 0 8M-8 36Q-11 27-7 20M8 36Q11 27 7 20','#86AE52',1.8)};
const ajir=g('M92 218V34M208 218V34M84 52H216M88 112H212','#C2A478',5)+g('M150 218V46','#D9C29A',3);
const MERAMBAT=['buncis','kacang_panjang','mentimun','oyong','pare','labu_siam'];
const bunga=(x,y,c)=>[0,72,144,216,288].map(r=>`<ellipse cx="${x}" cy="${y-5}" rx="3" ry="5.5" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')+bulat(x,y,3,3,'#E79B2A');
// Semua daun, bunga, dan buah digantung dari titik yang benar-benar ada di sulur (simpul & lengkung sulur)
const rambat=(q,p,jenis)=>{const h=45+q*118,top=216-h,labar=jenis!=='buncis'&&jenis!=='kacang';let o=ajir;
let d='M150 218';for(let i=1;i<=6;i++){const y=218-h*i/6;d+=`Q${150+(i%2?-48:48)} ${y+h/12} 150 ${y}`}o+=g(d,B,3+q*2);
const nodeY=i=>218-h*i/6,midP=i=>[150+(i%2?-24:24),nodeY(i)+h/12];
for(let i=1;i<=6;i++){const y=nodeY(i),s=i%2?-1:1,r=7+q*(labar?12:7),c=warna(i);
if(labar){const cx=150+s*(r*1.3+4),cy=y-r*.3;o+=g(`M150 ${y}L${cx} ${cy}`,B,2.5)+`<g transform="translate(${cx} ${cy}) scale(${r/14})">`+f('M0-14L6-6L16-6L11 3L14 13L3 9L0 14L-3 9L-14 13L-11 3L-16-6L-6-6z',c)+g('M0 9V-8M0 2L-8-3M0 2L8-3','#ffffff55',1.3)+'</g>'}
else{o+=g(`M150 ${y}L${150+s*6} ${y-2}`,B,2.5)+daun(150+s*6,y-2,s<0?-150:-30,r*2.4,c,.48)}}
o+=g(`M150 ${top+2}q14-12 6-18q-8-2-4 7`,D,2);
if(p>.48&&p<.75)[1,3,5].forEach(i=>{const[mx,my]=midP(i),s=i%2?-1:1;o+=g(`M${mx} ${my}L${mx+s*3} ${my-6}`,'#174D38',2)+bunga(mx+s*3,my-8,labar?'#F7D23E':'#F4EEFF')});
if(p>.62){const m=.55+Math.min((p-.62)/.38,1)*.45,pj=jenis==='kacang'?90:56;let n=0;for(let i=6;i>=1&&n<3;i--){const[mx,my]=midP(i);if(my+6+pj*m>214)continue;n++;const s=i%2?-1:1;o+=g(`M${mx} ${my}L${mx} ${my+6}`,'#174D38',3)+`<g transform="translate(${mx} ${my+5}) scale(${m})">`+polong[jenis](s)+'</g>'}}
return o};
const G={bayam,kangkung,caisim,pakcoy,sawi,selada,seledri,bawang_daun:bawangDaun,bawang_merah:bawangMerah,lobak,jahe,kunyit,kencur,
tomat:(q,p)=>semak(q,p,'tomat'),cabai:(q,p)=>semak(q,p,'cabai'),terung:(q,p)=>semak(q,p,'terung'),
buncis:(q,p)=>rambat(q,p,'buncis'),kacang_panjang:(q,p)=>rambat(q,p,'kacang'),mentimun:(q,p)=>rambat(q,p,'timun'),oyong:(q,p)=>rambat(q,p,'oyong'),pare:(q,p)=>rambat(q,p,'pare'),labu_siam:(q,p)=>rambat(q,p,'labu')};

return(k,p)=>{const q=Math.min(p,1),akar=T[k].j==='umbi'||T[k].j==='rimpang';
const tanah='<circle cx="150" cy="150" r="115" fill="#fff" opacity=".5"/><path d="M50 222Q150 204 250 222V276Q250 290 236 290H64Q50 290 50 276z" fill="#8B6A50"/>'+g('M51 222Q150 205 249 222','#A88265',6)+(akar?'':g('M150 218v36m0-20l-16 14m16-4l15 13','#E8D6AA',2));
if(p<.12)return tanah+(MERAMBAT.includes(k)?ajir:'')+bulat(150,216,9,6,'#E8D6AA');
return tanah+G[k](q,p)}})();
