/*
 Where every number comes from, the licences and the use of AI, as data. A figure is one of:
 src = read in the source named, calc = our own calculation, own = chosen by us for class. Text is 'English|Bahasa Melayu'.
*/
export const papers={
 mohammad:{short:'Mohammad et al. (2021)',full:'Mohammad, S., Baidurah, S., Kobayashi, T., Ismail, N., & Leh, C. P. (2021). Palm oil mill effluent treatment processes: A review. Processes, 9(5), 739.',url:'https://doi.org/10.3390/pr9050739'},
 poku:{short:'Poku, FAO (2002)',full:'Poku, K. (2002). Small-scale palm oil processing in Africa (FAO Agricultural Services Bulletin 148). Food and Agriculture Organization of the United Nations.',url:'https://www.fao.org/4/y4355e/y4355e00.htm'},
 darus:{short:'Darus et al. (2026)',full:'Darus, N. A., Mohamed, A. F., & Idris, N. D. M. (2026). Biogas recovery from palm oil mill effluent in Malaysia: A review of technology transition, deployment readiness, and sustainability challenges. Biomass, 6(5), 77.',url:'https://doi.org/10.3390/biomass6050077'},
 khadaroo:{short:'Khadaroo et al. (2019)',full:'Khadaroo, S. N. B. A., Poh, P. E., Gouwanda, D., & Grassia, P. (2019). Applicability of various pretreatment techniques to enhance the anaerobic digestion of Palm Oil Mill Effluent (POME): A review. Journal of Environmental Chemical Engineering, 7(5), 103310.',url:'https://doi.org/10.1016/j.jece.2019.103310'},
 devos:{short:'de Vos et al. (2023)',full:'de Vos, R. E., Nurfalah, L., Tenorio, F. A., Lim, Y. L., Monzon, J. P., et al. (2023). Shortening harvest interval, reaping benefits? A study on harvest practices in oil palm smallholder farming systems in Indonesia. Agricultural Systems, 211, 103753.',url:'https://doi.org/10.1016/j.agsy.2023.103753'},
 lim:{short:'Lim & Biswas (2019)',full:'Lim, C. I., & Biswas, W. K. (2019). Sustainability implications of the incorporation of a biogas trapping system into a conventional crude palm oil supply chain. Sustainability, 11(3), 792.',url:'https://doi.org/10.3390/su11030792'},
 epa:{short:'US EPA (2026)',full:'United States Environmental Protection Agency. (2026). Methane emissions.',url:'https://www.epa.gov/ghgemissions/methane-emissions'},
 noaa:{short:'NOAA CAMEO Chemicals',full:'National Oceanic and Atmospheric Administration. (n.d.). CAMEO Chemicals: Methane.',url:'https://cameochemicals.noaa.gov/report?key=CH8823'},
 ad:{short:'anaerobic-digestion.com (2026)',full:'Biogas engines and generators: How they turn biogas into electricity. (2026). anaerobic-digestion.com.',remark:'A general website, not a research paper.|Laman web umum, bukan kertas kajian.',url:'https://anaerobic-digestion.com/biogas-engine-generator-electricity/'}
};
export const kinds={src:'From a source|Daripada sumber',calc:'Our calculation|Kiraan kami',own:'Chosen for class|Dipilih untuk kelas'};
export const figures=[
 {say:'Fruit bunches are cooked with steam at about 140 °C for 75–90 minutes|Tandan buah dimasak dengan stim kira-kira 140 °C selama 75–90 minit',where:'Palm oil mill, station 2|Kilang sawit, stesen 2',kind:'src',by:['mohammad'],note:'In our 3D mill this takes a few seconds, so that a lesson can show it.|Di dalam kilang 3D kami, proses ini mengambil beberapa saat supaya boleh ditunjukkan dalam satu kelas.'},
 {say:'POME is made of three streams: steriliser condensate, clarification sludge and wash water|POME terdiri daripada tiga aliran: air kondensat pensteril, enap cemar penjernihan dan air cucian',where:'Palm oil mill, stations 2, 5, 6 and 8|Kilang sawit, stesen 2, 5, 6 dan 8',kind:'src',by:['mohammad','poku'],note:'Oil is separated at about 90 °C. The order of the machines follows FAO (Poku, 2002).|Minyak dipisahkan pada kira-kira 90 °C. Susunan mesin mengikut FAO (Poku, 2002).'},
 {say:'Raw POME is hot: about 80–90 °C|POME mentah panas: kira-kira 80–90 °C',where:'Start here card, inlet, worker notes|Kad Mula di sini, saluran masuk, nota pekerja',kind:'src',by:['khadaroo','lim'],note:'Reports differ. Khadaroo et al. give 80–90 °C. Lim and Biswas give 60–70 °C.|Laporan berbeza. Khadaroo dkk. memberi 80–90 °C. Lim dan Biswas memberi 60–70 °C.'},
 {say:'0.5–0.75 m³ of POME for each tonne of fruit bunches|0.5–0.75 m³ POME bagi setiap tan tandan buah',where:'Start here card (0.6), worker notes|Kad Mula di sini (0.6), nota pekerja',kind:'src',by:['darus','lim'],note:'Darus et al.: POME is about 50–75% of the bunch mass. Lim and Biswas: 0.7–1.0 m³.|Darus dkk.: POME kira-kira 50–75% daripada jisim tandan. Lim dan Biswas: 0.7–1.0 m³.'},
 {say:'Raw POME: COD about 50,000 mg/L, pH 4.4|POME mentah: COD kira-kira 50,000 mg/L, pH 4.4',where:'Sliders, inlet, sample cards|Gelangsar, saluran masuk, kad sampel',kind:'src',by:['khadaroo','darus','lim'],note:'Khadaroo et al. give a COD of 50,000 mg/L. The reported range is 15,000–100,000 mg/L, with a pH of 4–5.|Khadaroo dkk. memberi COD 50,000 mg/L. Julat yang dilaporkan ialah 15,000–100,000 mg/L, dengan pH 4–5.'},
 {say:'Biogas is about 60–65% methane|Biogas mengandungi kira-kira 60–65% metana',where:'Reactor, engine, quiz|Reaktor, enjin, kuiz',kind:'src',by:['darus'],note:'Reported: 54–65%.|Dilaporkan: 54–65%.'},
 {say:'Digester bacteria work well near 37 °C|Bakteria pencerna bekerja baik pada suhu hampir 37 °C',where:'Heat recovery, games|Pemulihan haba, permainan',kind:'src',by:['khadaroo'],note:'For the bacteria in this kind of tank, the review gives a best temperature of about 35 °C. It also reports a test at 37 °C.|Bagi bakteria dalam tangki jenis ini, ulasan itu memberi suhu terbaik kira-kira 35 °C. Ia juga melaporkan ujian pada 37 °C.'},
 {say:'Methane warms the planet much more than CO₂|Metana memanaskan bumi jauh lebih kuat daripada CO₂',where:'Key words, ponds|Kata kunci, kolam',kind:'src',by:['epa'],note:'28 times as much, for the same mass over 100 years.|28 kali ganda, bagi jisim yang sama dalam 100 tahun.'},
 {say:'A 60 t/h mill with open ponds may release 37,000–52,000 t CO₂e a year|Kilang 60 t/j dengan kolam terbuka mungkin membebaskan 37,000–52,000 t CO₂e setahun',where:'Start here card|Kad Mula di sini',kind:'src',by:['lim'],note:'This is the gas released, not the amount saved. In the same study, trapping the biogas cut the total from about 53,100 to 12,800 t CO₂e.|Ini gas yang dibebaskan, bukan jumlah yang dijimatkan. Dalam kajian yang sama, memerangkap biogas mengurangkan jumlah daripada kira-kira 53,100 kepada 12,800 t CO₂e.'},
 {say:'Methane can explode at 5–15% in air|Metana boleh meletup pada 5–15% dalam udara',where:'Safety cards, quiz|Kad keselamatan, kuiz',kind:'src',by:['noaa'],note:''},
 {say:'H₂S must be removed before the gas engine|H₂S mesti dibuang sebelum enjin gas',where:'Scrubber, games|Penyental, permainan',kind:'src',by:['darus'],note:'It causes corrosion and shortens the life of the equipment.|Ia menyebabkan kakisan dan memendekkan hayat peralatan.'},
 {say:'1 m³ of biogas gives about 1.8–2 kWh of electricity|1 m³ biogas memberi kira-kira 1.8–2 kWh elektrik',where:'Engine, quiz|Enjin, kuiz',kind:'calc',by:['ad'],note:'60% methane × 10 kWh/m³ × an engine that turns 30–33% into electricity. Large new engines can reach about 40%, or 2.4 kWh.|60% metana × 10 kWh/m³ × enjin yang menukar 30–33% kepada elektrik. Enjin besar yang baharu boleh mencapai kira-kira 40%, iaitu 2.4 kWh.'},
 {say:'COD removed: 90%, 95% and 98%, with 70% in the closed tank|COD disingkirkan: 90%, 95% dan 98%, dengan 70% dalam tangki tertutup',where:'Sliders and Compare tab|Gelangsar dan tab Bandingkan',kind:'own',by:['darus'],note:'For comparing the three systems in class. A real UASB is reported to remove 80–90%.|Untuk membandingkan tiga sistem di dalam kelas. UASB sebenar dilaporkan menyingkirkan 80–90%.'},
 {say:'0.25 m³ of methane for each kg of COD removed|0.25 m³ metana bagi setiap kg COD disingkirkan',where:'Methane result|Hasil metana',kind:'own',by:[],note:'Chosen below the highest possible value. By calculation that is 22.4 L ÷ 64 g = 0.35 m³/kg at 0 °C.|Dipilih lebih rendah daripada nilai tertinggi yang mungkin. Mengikut kiraan, nilai itu 22.4 L ÷ 64 g = 0.35 m³/kg pada 0 °C.'},
 {say:'Lab readings, worker readings, prices and scores|Bacaan makmal, bacaan pekerja, harga dan markah',where:'Stations 01–14, games, class data|Stesen 01–14, permainan, data kelas',kind:'own',by:[],note:'Invented for class. They are not plant measurements.|Direka untuk kelas. Ini bukan ukuran loji.'},
 {say:'Legal limits for treated water|Had undang-undang bagi air terawat',where:'Not shown as a number|Tidak dipaparkan sebagai nombor',kind:'src',by:['darus'],note:'Reported BOD limit: 100 mg/L, or 20 mg/L in sensitive areas. Each mill must follow its own licence, so the site does not judge compliance.|Had BOD yang dilaporkan: 100 mg/L, atau 20 mg/L di kawasan sensitif. Setiap kilang mesti mengikut lesennya sendiri, jadi laman ini tidak menilai pematuhan.'},
 {say:'Each palm is visited every 10 to 15 days|Setiap pokok dilawati setiap 10 hingga 15 hari',where:'One line by the harvester|Satu ayat penuai',kind:'src',by:['devos'],note:'Large plantations usually return every 7–10 days. Small farmers often wait longer, so this line sits between the two.|Ladang besar biasanya kembali setiap 7–10 hari. Pekebun kecil sering menunggu lebih lama, jadi ayat ini berada di antara kedua-duanya.'}
];
export const licences=[
 ['three.js, 3D engine|three.js, enjin 3D','MIT','ok'],
 ['MediaPipe, hand and face tracking|MediaPipe, pengesanan tangan dan wajah','Apache 2.0','ok'],
 ['Voices of the workers, the lab and Mira (English)|Suara pekerja, makmal dan Mira (Bahasa Inggeris)','Kokoro, Apache 2.0','ok'],
 ['Voice of Mira (Malay)|Suara Mira (Bahasa Melayu)','Microsoft Edge: no licence for sharing was found|Microsoft Edge: tiada lesen perkongsian ditemui','no'],
 ['3D models, textures, icons and pictures|Model 3D, tekstur, ikon dan gambar','Made for this project. No downloaded models or photos|Dibuat untuk projek ini. Tiada model atau foto dimuat turun','group']
];
export const licenceState={ok:'Clear|Jelas',no:'Not confirmed. Replace it with a recording by a group member|Belum disahkan. Ganti dengan rakaman ahli kumpulan',group:'The group must confirm|Kumpulan perlu sahkan'};
export const ai=[
 ['ChatGPT (OpenAI)','The first version of the site|Versi pertama laman ini'],
 ['Claude Code (Anthropic)','Code, 3D models made with Blender scripts, wording in both languages, tests and the search for sources|Kod, model 3D melalui skrip Blender, ayat dalam dua bahasa, ujian dan carian sumber'],
 ['Kokoro','Synthetic voices of the workers, the lab and Mira in English|Suara sintetik pekerja, makmal dan Mira dalam Bahasa Inggeris'],
 ['Microsoft Edge','Synthetic voice of Mira in Malay|Suara sintetik Mira dalam Bahasa Melayu'],
 ['MediaPipe (Google)','Finds the hand in the camera picture while a learner plays. It runs on the device|Mengesan tangan dalam gambar kamera semasa pelajar bermain. Ia berjalan pada peranti']
];
export const aiNot=[
 'AI does not mark learners. Quizzes use fixed answers, and the teacher reads the written decision.|AI tidak memarkah pelajar. Kuiz menggunakan jawapan tetap, dan guru membaca keputusan bertulis.',
 'No learner data was given to an AI tool. The site sends no answers anywhere.|Tiada data pelajar diberikan kepada alat AI. Laman ini tidak menghantar jawapan ke mana-mana.',
 'No voice copies a real person, and the workers are invented.|Tiada suara meniru orang sebenar, dan semua pekerja ialah watak rekaan.'
];
export const aiGroup=[
 'Read every page in both languages and correct what is wrong|Baca setiap halaman dalam dua bahasa dan betulkan yang salah',
 'Open the sources in the table and check the numbers|Buka sumber dalam jadual dan semak nombornya',
 'Confirm the list of AI tools above, and add any tool that is missing|Sahkan senarai alat AI di atas dan tambah alat yang tertinggal',
 'Replace Mira’s Malay voice before sharing the site beyond the course|Ganti suara Bahasa Melayu Mira sebelum berkongsi laman di luar kursus'
];
