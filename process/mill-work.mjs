/*
 One shift in the palm oil mill, as data: seven jobs, what a good setting is, and what a poor one does
 to the oil and to the POME. No drawing here, so it can be tested on its own. The amounts are chosen
 for class, for one bunch of 25 kg; only the COD of the oil that escapes is calculated.
 Text is 'English|Bahasa Melayu'.
*/
export const CLEAN=50000,WATER=15,MOST=100000,OIL=5;
// One kg of palm oil needs about 2.9 kg of oxygen (C51H98O6 + 72.5 O2). In 15 litres of POME:
export const codOf=kg=>Math.min(MOST,Math.round((CLEAN+kg*2.9e6/WATER)/1000)*1000);
const clamp=v=>Math.max(0,Math.min(1,v));
// How far a value lies outside its good band, 0 to 1; below is negative.
export const off=(v,[a,b],[lo,hi])=>v<a?-clamp((a-v)/(a-lo)):v>b?clamp((v-b)/(hi-b)):0;
export const BUNCHES=[{gone:4},{gone:0},{gone:3},{gone:0},{gone:5},{gone:2}];
export const PIECES=['shell','kernel','kernel','shell','kernel','shell','shell','kernel'];
export const JOBS=[
 {id:'grade',at:0,kind:'pick',name:'Check the bunches|Semak tandan',
  ask:'A ripe bunch has already dropped a few fruits and shows pale, empty places. Choose the bunches that are not ripe yet.|Tandan yang masak telah menggugurkan beberapa buah dan ada tempat kosong yang pucat. Pilih tandan yang belum masak.',set:'Send them back|Hantar semula',
  judge(v){const wrong=BUNCHES.filter((b,i)=>(b.gone===0)!==v.includes(i)).length;return {right:!wrong,lost:wrong*.15,pome:0,say:wrong?'Some bunches went the wrong way. An unripe bunch holds much less oil, and a ripe one sent back is wasted.|Ada tandan yang tersilap asing. Tandan yang belum masak mengandungi jauh kurang minyak, dan tandan masak yang ditolak menjadi sia-sia.':'Only ripe bunches go in. They hold the most oil.|Hanya tandan masak yang masuk. Tandan ini mengandungi paling banyak minyak.'}}},
 {id:'steam',at:1,kind:'stop',name:'Time the steam|Tetapkan masa stim',band:[75,90],range:[0,130],
  ask:'The bunches need 75 to 90 minutes of steam. Stop the clock and open the door at the right time.|Tandan memerlukan stim selama 75 hingga 90 minit. Hentikan jam dan buka pintu pada masa yang betul.',set:'Open the door|Buka pintu',go:'Let the steam in|Masukkan stim',
  judge(v){const d=off(v,this.band,this.range);return {right:!d,lost:Math.abs(d)*(d<0?.6:.2),pome:d>0?.03+.05*d:0,say:!d?'The fruit is loose and soft, and the oil stays good.|Buah telah longgar dan lembut, dan minyak kekal baik.':d<0?'Too short. Many fruits still hold on to the bunch, and their oil is thrown away with it.|Terlalu singkat. Banyak buah masih melekat pada tandan, dan minyaknya terbuang bersama.':'Too long. The oil gets poorer, and more of it runs out with the condensate into the POME.|Terlalu lama. Mutu minyak merosot, dan lebih banyak minyak keluar bersama air kondensat ke dalam POME.'}}},
 {id:'drum',at:2,kind:'slide',name:'Set the drum speed|Laras kelajuan dram',band:[42,64],range:[0,100],start:12,ends:['Slow|Perlahan','Fast|Laju'],
  ask:'The bunches must be lifted to the top and then fall. Watch them in the drum and find the right speed.|Tandan mesti diangkat ke atas dan kemudian jatuh. Perhatikan tandan di dalam dram dan cari kelajuan yang sesuai.',set:'Keep this speed|Kekalkan kelajuan ini',
  judge(v){const d=off(v,this.band,this.range);return {right:!d,lost:d?.15+.35*Math.abs(d):0,pome:0,say:!d?'Lift, fall, lift, fall. The fruit breaks loose and drops between the bars.|Angkat, jatuh, angkat, jatuh. Buah terlerai lalu jatuh melalui celah bar.':d<0?'Too slow. The bunches only roll at the bottom, so fruit leaves with the empty bunches.|Terlalu perlahan. Tandan hanya bergolek di bawah, jadi buah keluar bersama tandan kosong.':'Too fast. The bunches are pressed against the drum and never fall, so the fruit stays on.|Terlalu laju. Tandan melekat pada dinding dram dan tidak jatuh, jadi buah tidak terlerai.'}}},
 {id:'press',at:3,kind:'steps',name:'Press the mash|Perah lumatan',band:[5,6],range:[1,10],start:2,
  ask:'More pressure squeezes out more oil but cracks more nuts. Find a pressure that keeps both bars low.|Tekanan yang lebih tinggi memerah lebih banyak minyak tetapi memecahkan lebih banyak biji. Cari tekanan yang mengekalkan kedua-dua bar rendah.',set:'Keep this pressure|Kekalkan tekanan ini',
  left:v=>clamp((8-v)/8)**1.7,broken:v=>clamp((v-2.5)/7.5)**1.9,
  judge(v){const d=off(v,this.band,this.range);return {right:!d,lost:d<0?.1+.5*-d:0,pome:0,say:!d?'Little oil stays in the fibre and most nuts stay whole. No setting gives zero of both.|Sedikit sahaja minyak tinggal dalam serat dan kebanyakan biji kekal utuh. Tiada tetapan yang memberi sifar bagi kedua-duanya.':d<0?'Too gentle. Oil stays in the fibre and is burnt in the boiler.|Terlalu lemah. Minyak tertinggal dalam serat dan dibakar di dalam dandang.':'Too hard. Many nuts are crushed, so kernels are lost and bits of shell get into the oil.|Terlalu kuat. Banyak biji hancur, jadi isirong hilang dan serpihan tempurung masuk ke dalam minyak.'}}},
 {id:'skim',at:4,kind:'slide',name:'Skim the oil|Sauk minyak',band:[38,50],range:[0,100],start:86,ends:['Low|Rendah','High|Tinggi'],
  ask:'Oil floats on top of the water. Move the yellow ring to the line where the oil begins, so that all the oil and no water is taken.|Minyak terapung di atas air. Gerakkan gelang kuning ke garisan tempat minyak bermula, supaya semua minyak diambil tanpa air.',set:'Skim here|Sauk di sini',
  judge(v){const d=off(v,this.band,this.range);return {right:!d,lost:d>0?.05+.30*d:0,pome:d>0?.04+.20*d:0,say:!d?'The oil goes to the clean tank and only watery sludge leaves at the bottom.|Minyak masuk ke tangki bersih dan hanya enap cemar berair keluar di bawah.':d>0?'Too high. The oil under the ring leaves with the sludge and ends up in the POME.|Terlalu tinggi. Minyak di bawah gelang keluar bersama enap cemar dan masuk ke dalam POME.':'Too low. Water is taken with the oil, so it must be heated and dried again.|Terlalu rendah. Air terambil bersama minyak, jadi minyak perlu dipanaskan dan dikeringkan semula.'}}},
 {id:'sort',at:5,kind:'sort',name:'Part shell and kernel|Asingkan tempurung dan isirong',need:7,
  ask:'Light kernels are food for the next factory. Heavy, dark shells are fuel. Send each piece to its bin.|Isirong yang ringan diproses di kilang lain. Tempurung yang berat dan gelap ialah bahan api. Hantar setiap satu ke tongnya.',
  judge(v){const right=v>=this.need;return {right,lost:0,pome:0,say:right?'Clean kernels, and dry shell for the boiler.|Isirong bersih, dan tempurung kering untuk dandang.':'Several pieces went to the wrong bin. Kernels that are burnt cannot be sold.|Beberapa ketul masuk ke tong yang salah. Isirong yang terbakar tidak dapat dijual.'}}},
 {id:'fire',at:6,kind:'keep',name:'Keep the steam up|Kekalkan tekanan stim',secs:15,need:.7,band:[45,75],
  ask:'The mill needs steady steam. Add fibre and shell when the needle drops, but do not overfeed. Keep it in the green for 15 seconds.|Kilang memerlukan stim yang stabil. Tambah serat dan tempurung apabila jarum turun, tetapi jangan berlebihan. Kekalkan jarum di kawasan hijau selama 15 saat.',set:'Add fuel|Tambah bahan api',go:'Start|Mula',
  judge(v){const right=v>=this.need;return {right,lost:right?0:.1,pome:right?0:.02,say:right?'Steady steam for the steriliser and the hot tanks, made from the leftovers of the mill.|Stim yang stabil untuk pensteril dan tangki panas, dihasilkan daripada sisa kilang sendiri.':'The steam went up and down. The tanks cooled, so the oil parted less well from the water.|Tekanan stim turun naik. Tangki menjadi sejuk, jadi minyak kurang terpisah daripada air.'}}}
];
// The needle of the boiler: it falls by itself, and every load of fuel lifts it a moment later.
export function boilerStep(s,dt){const come=Math.min(s.fuel,dt*22);s.fuel-=come;s.p=Math.max(0,Math.min(100,s.p+come-dt*(6+s.p*.045)));s.t+=dt;if(s.p>=45&&s.p<=75)s.good+=dt;return s}
export const boilerNew=()=>({p:58,fuel:0,t:0,good:0});
export function total(done){let lost=0,pome=0,right=0;for(const id in done){lost+=done[id].lost;pome+=done[id].pome;right+=done[id].right?1:0}return {oil:Math.max(0,Math.round((OIL-lost)*10)/10),pome,cod:codOf(pome),right,of:JOBS.length}}
// The job that made the POME worst, or else the one that lost the most oil.
export function worst(done){return JOBS.filter(j=>done[j.id]&&!done[j.id].right).sort((a,b)=>done[b.id].pome-done[a.id].pome||done[b.id].lost-done[a.id].lost)[0]||null}
