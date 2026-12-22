// Coordinates are in the reactor scene. Each stop has a camera, sight line and optional approach points.
// The first sample is the answer. Display order is shuffled once per question.
export const launch=[[-5.6,5.2,9],[0,1.1,0]];
export const samples={
 fibre:'Fibre|Serat',oil:'Oil|Minyak',granule:'Granule|Granul',floc:'Floc|Flok',
 o2:'O₂',ch4:'CH₄',co2:'CO₂',h2o:'H₂O',nh4:'NH₄⁺',no3:'NO₃⁻',acetate:'Acetate|Asetat'
};
export const route=[
 {title:'Inlet • Bar screen|Salur masuk • Jeriji',cam:[-5.08,1.93,2.22],aim:[-4.68,.79,.9],
 extra:['Why is the water brown?|Mengapa air perang?','It carries fine plant matter and coloured compounds from milling. A screen can catch strands but colour may remain even after that.|Air membawa zarah tumbuhan halus dan sebatian berwarna daripada pemprosesan sawit. Walaupun jeriji menahan serat, warna masih boleh kekal.'],
 fly:'There! See that brown stream coming from the mill?|Nampak tak air perang dari kilang tu?',
 say:'Whoa, look at those strands! Palm oil mill effluent, or POME, carries fibres, oil and dissolved waste. The bars catch large pieces. Dissolved material slips through.|Wah, lihat helaian itu! Efluen kilang minyak sawit atau POME membawa serat, minyak dan sisa terlarut. Jeriji menahan bahan besar. Bahan terlarut masih boleh melaluinya.',
 ask:'Which sample gets caught on the bars?|Sampel mana yang tersangkut pada jeriji?',keys:['fibre','oil','h2o'],
 hint:'Look for a solid strand wider than the gaps.|Cari helaian pepejal yang lebih lebar daripada celah jeriji.',
 why:'Exactly! Screening removes coarse solids. Microbes will help with the dissolved waste.|Tepat! Jeriji menyingkirkan pepejal kasar. Mikrob pula membantu menguraikan sisa terlarut.'},
 {title:'UASB • Sludge blanket|UASB • Lapisan enap cemar',cam:[-1.4,1.26,1.19],aim:[-1.4,1.22,-.32],via:[[-3.3,2.45,3],[-1.6,1.75,2.3]],
 extra:['Why does the water rise?|Mengapa air naik?','The inlet feeds water from below. That makes it pass through the microbial blanket, bringing food into contact with the microbes.|Air masuk dari bawah dan melalui lapisan mikrob. Aliran ini membawa bahan makanan kepada mikrob.'],
 fly:'Let’s dive in. See those dark grains below us?|Jom menyelam! Nampak butiran gelap di bawah tu?',
 say:'See the dark grains? In this upflow anaerobic sludge blanket reactor, water rises through clusters of microbes. Without added oxygen, they break organic waste down in stages, forming compounds such as acetate.|Nampak butiran gelap itu? Dalam reaktor UASB, air mengalir naik melalui kelompok mikrob. Tanpa bekalan oksigen, mikrob menguraikan sisa organik secara berperingkat dan membentuk bahan seperti asetat.',
 ask:'Where do these microbes live together?|Di manakah mikrob ini hidup berkelompok?',keys:['granule','acetate','o2'],
 hint:'Find a cluster of cells, bigger than a single molecule.|Cari kelompok sel yang lebih besar daripada satu molekul.',
 why:'Yes! The granules keep microbes in the reactor as water flows up.|Ya! Granul mengekalkan mikrob dalam reaktor semasa air mengalir naik.'},
 {title:'UASB • Gas separator|UASB • Pemisah gas',cam:[-1.4,2.61,1.45],aim:[-1.4,2.78,0],
 extra:['Are all bubbles methane?|Semua gelembung metana?','No! Biogas is a mixture. Here you can see models of methane and carbon dioxide. Black represents carbon, red is oxygen and white is hydrogen.|Tidak! Biogas ialah campuran. Di sini ada model metana dan karbon dioksida. Hitam mewakili karbon, merah oksigen dan putih hidrogen.'],
 fly:'Look up! Follow those bubbles to the gas hood.|Pandang atas! Ikut gelembung tu ke corong gas.',
 say:'Microbes called methanogens can turn acetate into methane and carbon dioxide. The hood collects the rising biogas. Water continues towards aeration, while most granules stay behind.|Mikrob metanogen boleh menukar asetat menjadi metana dan karbon dioksida. Corong mengumpul biogas yang naik. Air menuju ke tangki pengudaraan sementara kebanyakan granul kekal di sini.',
 ask:'Which gas has one carbon and four hydrogens?|Gas mana ada satu karbon dan empat hidrogen?',keys:['ch4','co2','o2'],
 hint:'Carbon is dark. Count four white hydrogen atoms.|Karbon berwarna gelap. Kira empat atom hidrogen putih.',
 why:'Methane! Those four white atoms give us the four in its formula.|Metana! Empat atom putih itu sepadan dengan angka empat dalam formulanya.'},
 {title:'Gas branch • Generator|Cabang gas • Penjana',cam:[.57,1.45,-.77],aim:[-.39,.68,-2.17],via:[[-.65,3.35,2.12],[.69,3.1,.46]],branch:true,
 extra:['Why collect the gas?|Mengapa kumpul gas?','Methane traps heat in the atmosphere. Capturing it for energy can reduce methane released to the air and replace some purchased electricity.|Metana memerangkap haba di atmosfera. Pengumpulan gas untuk tenaga boleh mengurangkan pelepasan metana dan pembelian elektrik.'],
 fly:'Let’s follow the gas pipe. The water takes a different path.|Jom ikut paip gas. Air ikut laluan lain.',
 say:'Hear that? The engine uses methane in the biogas as fuel. It turns a generator to supply electricity to the mill. Burning methane with oxygen produces carbon dioxide and water.|Dengar itu? Enjin menggunakan metana dalam biogas sebagai bahan api. Enjin memutarkan penjana untuk membekalkan elektrik kepada kilang. Pembakaran metana dengan oksigen menghasilkan karbon dioksida dan air.',
 ask:'Scan the carbon-containing exhaust product.|Imbas hasil pembakaran yang mengandungi karbon.',keys:['co2','ch4','h2o'],
 hint:'The fuel has already burned. Look for carbon joined to two oxygen atoms.|Bahan api sudah terbakar. Cari karbon bersama dua atom oksigen.',
 why:'Right, carbon dioxide. Energy recovery still produces emissions.|Betul, karbon dioksida. Pemulihan tenaga masih menghasilkan pelepasan gas.'},
 {title:'Aeration • Diffusers|Pengudaraan • Peresap',cam:[1.7,1.32,2.15],aim:[1.84,.65,.43],via:[[1.2,2.95,.35],[1.67,2.34,2.36]],
 extra:['What if bubbles stop?|Jika gelembung berhenti?','The microbes keep consuming oxygen. If the supply stops, dissolved oxygen can fall and the aerobic breakdown of waste slows down.|Mikrob terus menggunakan oksigen. Jika bekalan terhenti, oksigen terlarut boleh berkurang dan penguraian aerob menjadi perlahan.'],
 fly:'Back to the water. Look at all those bubbles!|Kita kembali ke laluan air. Wah, banyaknya gelembung!',
 say:'Air diffusers supply oxygen. Aerobic microbes use dissolved oxygen to break down remaining organic matter. Some bacteria also convert ammonium into nitrate through nitrification.|Peresap udara membekalkan oksigen. Mikrob aerob menggunakan oksigen terlarut untuk menguraikan baki bahan organik. Sesetengah bakteria juga menukar ammonium kepada nitrat melalui nitrifikasi.',
 ask:'Which molecule do the aerobic microbes need for respiration?|Molekul mana diperlukan untuk respirasi mikrob aerob?',keys:['o2','nh4','no3'],
 hint:'Look for two red oxygen atoms bonded together.|Cari dua atom oksigen merah yang terikat bersama.',
 why:'Oxygen! Compare that with the anaerobic reactor, where no air is supplied.|Oksigen! Bandingkan dengan reaktor anaerob yang tidak dibekalkan udara.'},
 {title:'Solids branch • Drying bed|Cabang pepejal • Tapak pengeringan',cam:[2.81,2.12,-1.26],aim:[3.12,.4,-2.04],via:[[2.7,2.92,1.75],[2.7,2.56,.1]],branch:true,
 extra:['Why dry the sludge?|Mengapa keringkan enap cemar?','Water makes sludge heavy. Draining and drying it reduces the mass that must be transported. Some solids will still remain.|Air menambah berat enap cemar. Saliran dan pengeringan mengurangkan jisim yang perlu diangkut. Pepejal masih berbaki.'],
 fly:'See that sludge? Let’s find out where it goes.|Nampak enap cemar tu? Jom tengok ke mana ia pergi.',
 say:'Clumps of microbes and solids form flocs. Excess sludge goes to this bed. Water drains away or evaporates. The drier solids need quality checks before any use on land.|Gumpalan mikrob dan pepejal membentuk flok. Enap cemar berlebihan dihantar ke sini. Air mengalir keluar atau tersejat. Pepejal yang lebih kering perlu diuji sebelum digunakan di tanah.',
 ask:'Scan a clump of suspended solids.|Imbas gumpalan pepejal terampai.',keys:['floc','h2o','co2'],
 hint:'Find the irregular cluster, rather than a tiny gas or water molecule.|Cari gumpalan tidak sekata yang lebih besar daripada molekul gas atau air.',
 why:'That is a floc. Removing solids helps clarify the water.|Itulah flok. Pengasingan pepejal membantu menjernihkan air.'},
 {title:'Treated water tank|Tangki air terawat',cam:[4.83,1.38,2.11],aim:[4.74,.65,.66],via:[[4.43,2.65,.36],[4.98,1.99,2.28]],
 extra:['What does BOD tell us?|Apa maksud BOD?','BOD measures how much oxygen microbes use to break down biodegradable matter in a sample under test conditions. A high value can signal a risk of oxygen depletion in a river.|BOD mengukur oksigen yang digunakan mikrob untuk menguraikan bahan terbiodegradasi dalam sampel semasa ujian. Nilai tinggi boleh menunjukkan risiko kekurangan oksigen di sungai.'],
 fly:'Here’s the outlet. Remember the colour of the water at the start?|Dah sampai! Ingat lagi warna air masa kita mula tadi?',
 say:'Much clearer! But our eyes cannot measure pollution. Check biochemical oxygen demand, chemical oxygen demand and suspended solids against the requirements for the intended use.|Lebih jernih! Tetapi mata kita tidak boleh mengukur pencemaran. Semak keperluan oksigen biokimia, keperluan oksigen kimia dan pepejal terampai mengikut syarat penggunaan.',
 ask:'Scan the water molecule in this sample.|Imbas molekul air dalam sampel ini.',keys:['h2o','no3','nh4'],
 hint:'Look for one red oxygen and two white hydrogen atoms.|Cari satu oksigen merah dan dua hidrogen putih.',
 why:'Yes! Finding water molecules alone tells us nothing about the concentration of pollutants.|Ya! Kehadiran molekul air sahaja tidak menentukan kepekatan bahan pencemar.'},
 {title:'Recovery • Membranes|Pemulihan • Membran',cam:[7.33,1.78,2.79],aim:[6.85,.55,.12],via:[[5.93,2.57,2.84]],
 extra:['Where do the ions go?|Ke mana ion pergi?','Many ions stay in a smaller, more concentrated stream. A membrane separates materials. It does not make them disappear.|Banyak ion kekal dalam aliran yang lebih kecil dan pekat. Membran mengasingkan bahan. Bahan itu tidak hilang begitu sahaja.'],
 fly:'One more stop! Let’s see how the mill recovers water.|Satu lagi hentian! Jom tengok cara kilang guna semula air.',
 say:'Ultrafiltration retains fine particles. Reverse osmosis can then separate many dissolved ions from water. A concentrated reject stream remains and must be managed.|Ultraturasan menahan zarah halus. Osmosis songsang kemudian boleh mengasingkan banyak ion terlarut daripada air. Aliran pekat yang berbaki perlu diurus.',
 ask:'Scan a dissolved ion the membrane can reject.|Imbas ion terlarut yang boleh disingkirkan membran.',keys:['no3','h2o','fibre'],
 hint:'An ion carries an electric charge. Look for the minus sign.|Ion mempunyai cas elektrik. Cari tanda negatif.',
 why:'Nitrate is a charged ion. Recovered water still needs testing for its intended use.|Nitrat ialah ion bercas. Air yang dipulihkan masih perlu diuji mengikut tujuan penggunaannya.'}
];
export const tests=[
 [['What can pass through the bar screen?|Apa yang boleh melepasi jeriji?','Dissolved waste|Sisa terlarut','Large shells|Tempurung besar','Thick branches|Dahan tebal'],
 ['The bars caught the fibres. Why treat the water further?|Jeriji menahan serat. Mengapa air masih perlu dirawat?','Dissolved waste remains|Sisa terlarut masih ada','The bars add oil|Jeriji menambah minyak','Screening creates methane|Penapisan menghasilkan metana']],
 [['Where is methane formed?|Di mana metana terbentuk?','Anaerobic reactor|Reaktor anaerob','Air diffusers|Peresap udara','Bar screen|Jeriji'],
 ['Which pairing fits the two tanks?|Padanan mana tepat untuk dua tangki ini?','UASB produces biogas, aeration supplies O₂|UASB menghasilkan biogas, pengudaraan membekalkan O₂','Both need air pumps|Kedua-duanya memerlukan pam udara','Both produce methane|Kedua-duanya menghasilkan metana']],
 [['How do we judge treated water quality?|Bagaimana menilai kualiti air terawat?','Test a sample|Uji sampel','Check colour alone|Lihat warna sahaja','Count bubbles|Kira gelembung'],
 ['The outlet looks clear. What should the mill do before reuse?|Air keluar nampak jernih. Apa perlu dibuat sebelum guna semula?','Verify results against reuse criteria|Semak keputusan mengikut syarat guna semula','Approve it by sight|Luluskan berdasarkan rupa','Use generator output as proof|Rujuk kuasa penjana sebagai bukti']]
];
// Mira's other lines. Recorded in English only; Malay uses a voice stored on the device or captions.
export const extraLines={
 lost:'Looks like we are drifting away, captain. Face the beacon and fly straight, or let me take the controls.|Nampaknya kita makin jauh, kapten. Hadap ke gelang dan terbang lurus, atau biar saya yang pandu.',
 told0:'Screens only catch large pieces. Dissolved waste passes through, so microbes must treat it next.|Jeriji hanya menahan bahan besar. Sisa terlarut melepasinya, jadi mikrob perlu merawatnya kemudian.',
 told1:'The UASB has no air, so its microbes make biogas. Aeration adds oxygen for a different group of microbes.|UASB tidak dibekalkan udara, jadi mikrobnya menghasilkan biogas. Pengudaraan membekalkan oksigen kepada kumpulan mikrob lain.',
 told2:'Clear water can still carry dissolved pollutants. Only test results, compared with the reuse criteria, can tell.|Air jernih masih boleh membawa bahan pencemar terlarut. Hanya keputusan ujian yang dibandingkan dengan syarat guna semula dapat menentukannya.',
 micro:'Captain, micro mode is on! Follow the glowing drops, match each symbol to its model, and explain one change. Pick any checkpoint to start.|Kapten, mod mikro dihidupkan! Ikut titisan bercahaya, padankan simbol dengan model dan terangkan satu perubahan. Pilih mana-mana pusat semakan untuk mula.',
 fact0:'H₂O. Two hydrogen atoms share one oxygen. Most of POME is water, and the water carries everything else.|H₂O. Dua atom hidrogen berkongsi satu oksigen. Sebahagian besar POME ialah air, dan air membawa bahan lain bersamanya.',
 fact1:'Acetate has two carbon atoms. The minus sign shows one negative charge. Microbes make it from larger waste molecules.|Asetat mempunyai dua atom karbon. Tanda tolak menunjukkan satu cas negatif. Mikrob menghasilkannya daripada molekul sisa yang lebih besar.',
 fact2:'One C and four H. Methane is the part of biogas that burns as fuel.|Satu C dan empat H. Metana ialah bahagian biogas yang terbakar sebagai bahan api.',
 fact3:'Two O atoms joined together. Air bubbles bring oxygen in, and it dissolves in the water.|Dua atom O bergabung. Gelembung udara membawa oksigen masuk, lalu ia larut dalam air.',
 fact4:'One N, three O and a minus sign. Nitrate can stay in clear water, so we still need a test.|Satu N, tiga O dan tanda tolak. Nitrat boleh kekal dalam air jernih, jadi ujian masih diperlukan.',
 change1:'Well explained! Without air, microbes change acetate into methane and carbon dioxide.|Penerangan yang baik! Tanpa udara, mikrob menukar asetat kepada metana dan karbon dioksida.',
 change3:'Well explained! With oxygen, bacteria change ammonium into nitrate. We call it nitrification.|Penerangan yang baik! Dengan oksigen, bakteria menukar ammonium kepada nitrat. Proses ini dipanggil nitrifikasi.',
 microdone:'Journey complete! You followed the water from the inlet to the treated tank.|Perjalanan selesai! Kapten sudah mengikut aliran air dari salur masuk hingga tangki air terawat.'
};
export const recorded=key=>key in extraLines?['en']:['en','ms'];
// The station that explains each quiz topic, by route index.
export const recapStop=[0,1,6];
