/*
 Bahasa Melayu / English switch for SMK learners.
 Walks the page's text (and placeholders, aria-labels, titles) and swaps every string found
 in the dictionary; a MutationObserver catches text that modules render later. Patterns
 handle strings with numbers. The original English is kept, so switching back is exact.
 The Learning guide is translated by guide-page.mjs. Recorded crew voices are English; their captions follow
 the switch. Longer word lists live in words-lab, words-crew and words-games and arrive through
 window.pomeWords(rows), where {} marks a part that changes. Other modules can call
 window.pomeT(text) and listen for the "pome-lang" event.
*/
import './words-page.mjs?v=lab131';
import {byTouch,onTouch} from './by-touch.mjs?v=lab79';
const TOUCH=onTouch();
const KEY='pome-lang';
let lang;try{lang=localStorage.getItem(KEY)||'ms'}catch{lang='ms'}
const D=new Map(Object.entries({
 // Mill Arcade: page, game cards and controls. The text inside the older games is in words-games.mjs.
 "Three jobs and five games":"Tiga tugas dan lima permainan",
 "Take a job at the mill":"Pilih tugas di kilang",
 "Mill games":"Permainan kilang",
 "Return to simulator":"Kembali ke simulator",
 "Mill scenario":"Saiz kilang",
 "Take charge of a palm oil mill. Survive a storm, build the plant, run the control room, manage the budget and test what you know.":"Uruskan sebuah kilang sawit. Hadapi ribut, bina loji, kendalikan bilik kawalan, urus bajet dan uji pengetahuan anda.",
 "Choose a game":"Pilih permainan",
 "Choose a job":"Pilih tugas",
 "Mill grounds":"Kawasan kilang",
 "Drag to orbit · Scroll to zoom · Select a unit":"Seret untuk putar · Skrol untuk zum · Pilih unit",
 "Auto-orbit":"Putar automatik",
 "Stop orbit":"Henti putaran",
 "Pause motion":"Jeda gerakan",
 "Resume motion":"Sambung gerakan",
 "Inspect a unit…":"Lihat satu unit…",
 "Inspect a plant unit":"Lihat unit loji",
 "Select a plant unit to inspect it.":"Pilih unit loji untuk melihatnya.",
 "Gesture controls":"Kawalan gesture",
 "Continue":"Teruskan",
 "View mission record":"Lihat rekod misi",
 "Certificate of participation":"Sijil penyertaan",
 "Participant name (optional)":"Nama peserta (pilihan)",
 "Your name":"Nama anda",
 "Explain your recommendation and one condition the mill must meet.":"Terangkan cadangan anda dan satu syarat yang perlu dipenuhi kilang.",
 "Print / save as PDF":"Cetak / simpan PDF",
 "Play again":"Main semula",
 "POME Rescue":"Misi Menyelamat POME",
 "Storm night: stop the pond overflowing and save the river.":"Malam ribut: halang kolam melimpah dan selamatkan sungai.",
 "Build the Treatment Train":"Bina Turutan Rawatan",
 "Snap the plant together in the right order, then switch it on.":"Pasang loji mengikut urutan yang betul, kemudian hidupkannya.",
 "Biogas Mission":"Misi Biogas",
 "Run the control room and keep the power on.":"Kendalikan bilik kawalan dan pastikan bekalan elektrik berterusan.",
 "POME Manager Challenge":"Cabaran Pengurus POME",
 "Three years, one budget: build the best mill.":"Tiga tahun, satu bajet: bina kilang terbaik.",
 "Quiz Arena":"Arena Kuiz",
 "Beat the clock. Build a combo. Keep your lives.":"Lawan masa. Bina kombo. Kekalkan nyawa.",
 "▶ Start":"▶ Mula",
 // Header and navigation
 'Simulator':'Simulator','Compare':'Bandingkan','Guide':'Panduan','Arcade':'Arcade','Your decision':'Keputusan anda','Learning guide':'Panduan pembelajaran','Play Mill Arcade':'Main Mill Arcade',
 '/ Environmental decision studio':'/ Studio keputusan alam sekitar',
 // Hero
 'Palm oil effluent':'Efluen kilang','treatment lab':'kelapa sawit',
 'Test three treatment pathways for a Malaysian mill and trace what happens to its water, biogas and sludge.':'Uji tiga cara merawat sisa kilang sawit di Malaysia dan jejaki apa yang berlaku kepada air, biogas dan enap cemarnya.',
 'Our 3D model of the treatment plant':'Model 3D loji rawatan kami',
 // Scenario panel
 'Design your scenario':'Reka senario anda','Mill context':'Saiz kilang','Mill size':'Saiz kilang','Treatment pathway':'Cara rawatan',
 'Choose the mill and the treatment':'Pilih kilang dan cara rawatan','Change one thing at a time':'Ubah satu perkara pada satu masa','Save the result and compare':'Simpan keputusan dan banding','See the result and save it':'Lihat keputusan dan simpan','tasks':'tugasan','See all four numbers':'Lihat empat nombor penuh',
 'Small mill':'Kilang kecil','Medium mill':'Kilang sederhana','Large mill':'Kilang besar',
 'Small mill · constrained investment':'Kilang kecil · bajet terhad','Medium mill · gradual upgrade':'Kilang sederhana · naik taraf berperingkat','Large mill · recovery investment':'Kilang besar · pelaburan pemulihan',
 '💰 Small budget':'💰 Bajet kecil','🗺️ Land available':'🗺️ Ada tanah lapang','👷 Few trained staff':'👷 Sedikit pekerja terlatih','💰 Budget in stages':'💰 Bajet berperingkat','⚡ Needs energy on site':'⚡ Perlu tenaga di kilang','👷 Some trained staff':'👷 Ada pekerja terlatih','💰 Big budget':'💰 Bajet besar','👷 Skilled engineers':'👷 Jurutera mahir','💧 Can use recovered water':'💧 Boleh guna air kitar semula',
 'Limited investment and staff. Land availability and effluent performance still need assessment.':'Bajet dan pekerja terhad. Tanah dan mutu air buangan masih perlu dinilai.',
 'Staged investment, on-site energy demand and moderate operating capacity.':'Pelaburan berperingkat, perlukan tenaga di kilang dan kemampuan operasi sederhana.',
 'Long-term investment and skilled staff, with potential demand for recovered resources.':'Pelaburan jangka panjang dan pekerja mahir, dengan permintaan untuk sumber yang dipulihkan.',
 'Conventional ponds':'Kolam konvensional','Pollution control':'Kawal pencemaran','UASB + aerobic treatment':'UASB + rawatan aerobik','Pollution control + biogas':'Kawal pencemaran + biogas','Integrated recovery':'Pemulihan bersepadu','Energy + water + nutrients':'Tenaga + air + nutrien',
 '💰 Cheap · 🗺️ Lots of land · 💨 Methane escapes':'💰 Murah · 🗺️ Tanah luas · 💨 Metana terlepas','💰💰 Medium · ⚡ Biogas power · 👷 Trained staff':'💰💰 Sederhana · ⚡ Tenaga biogas · 👷 Pekerja terlatih','💰💰💰 Costly · ⚡ Power · 💧 Water reuse · 🌱 Fertiliser':'💰💰💰 Mahal · ⚡ Tenaga · 💧 Guna semula air · 🌱 Baja',
 'POME flow':'Aliran POME','Influent COD':'COD masuk','Methane capture':'Tangkapan metana','Water reuse fraction':'Pecahan guna semula air',
 'How much POME the mill sends out each day. A bigger mill makes more.':'Berapa banyak POME yang dikeluarkan kilang setiap hari. Kilang besar menghasilkan lebih banyak.',
 'COD shows how dirty the water is: how much oxygen it would take to break the waste down. Higher = dirtier.':'COD menunjukkan betapa kotornya air: berapa banyak oksigen diperlukan untuk mengurai sisa. Lebih tinggi = lebih kotor.',
 'Of the biogas the bacteria make, how much the cover catches. The rest escapes as methane, a strong greenhouse gas.':'Daripada biogas yang dihasilkan bakteria, berapa banyak yang ditangkap oleh penutup. Selebihnya terlepas sebagai metana, gas rumah hijau yang kuat.',
 'How much treated water is cleaned further and used again in the mill instead of taking river water.':'Berapa banyak air terawat yang dibersihkan lagi dan diguna semula di kilang, bukannya mengambil air sungai.',
 'Weaker than usual raw POME':'Lebih lemah daripada POME mentah biasa','Typical raw POME: very strong':'POME mentah biasa: sangat kuat','Extremely strong POME':'POME yang amat kuat',
 'Ponds have no cover, so there is nothing to catch.':'Kolam tiada penutup, jadi tiada apa yang dapat ditangkap.','Pick UASB or Integrated recovery to capture methane.':'Pilih UASB atau Pemulihan bersepadu untuk menangkap metana.',
 'Reuse needs membrane polishing.':'Guna semula air perlukan penapisan membran.','Only Integrated recovery can reuse water.':'Hanya Pemulihan bersepadu boleh guna semula air.',
 '🧪 Water leaving':'🧪 Air keluar','🔥 Methane caught':'🔥 Metana ditangkap','💧 Water reused':'💧 Air diguna semula','mg/L COD':'mg/L COD','m³/day':'m³/hari',
 'Run 1':'Larian 1','Run 2':'Larian 2','Run 3':'Larian 3',
 'Keep everything as it is and save. This is your starting point.':'Biarkan semua seperti asal dan simpan. Ini titik permulaan anda.',
 'Change only Influent COD (dirtier or cleaner POME), then save. What happens to the water leaving the plant?':'Ubah COD masuk sahaja (POME lebih kotor atau lebih bersih), kemudian simpan. Apa jadi kepada air yang keluar dari loji?',
 'Now change only the treatment pathway, then save. Which one recovers the most?':'Sekarang ubah cara rawatan sahaja, kemudian simpan. Yang mana paling banyak memulihkan sumber?',
 '↺ Reset':'↺ Set semula','Save run':'Simpan larian','Three runs saved!':'Tiga larian disimpan!','Open the':'Buka tab','tab and explain each difference.':'dan terangkan setiap perbezaan.','Now write your conclusion below.':'Sekarang tulis kesimpulan di bawah.',
 // Process model and results
 'Interact':'Buat','Use':'Guna','Drop':'Letak','Run':'Lari','Jump':'Lompat','Molecule key':'Petunjuk molekul','Jobs':'Tugasan',
 'Interactive process model':'Model proses interaktif','Select a treatment stage':'Pilih peringkat rawatan','Trace the journey of POME':'Jejaki perjalanan POME',
 'Click any plant component to explore its purpose, outputs and operational limitations. This is a conceptual process model, not an engineering layout.':'Klik mana-mana bahagian loji untuk melihat fungsi, hasil dan hadnya. Ini model konsep, bukan pelan kejuruteraan.',
 'Organic load entering':'Beban organik masuk','Illustrative residual COD':'COD baki (anggaran)','mg/L · not a compliance result':'mg/L · bukan keputusan pematuhan','Captured methane potential':'Potensi metana ditangkap','m³/day · illustrative yield':'m³/hari · hasil anggaran','Potential water substitution':'Potensi air diganti','m³/day · quality dependent':'m³/hari · bergantung pada mutu',
 'Educational model: fixed illustrative removal and yield assumptions. No prediction of actual plant performance or legal compliance.':'Model pendidikan: guna andaian tetap untuk penyingkiran dan hasil. Bukan ramalan prestasi loji sebenar atau pematuhan undang-undang.',
 'Save scenario for comparison':'Simpan senario untuk dibandingkan','Reset inputs':'Set semula input',
 // 3D controls (labels outside the canvas)
 'Inspect':'Lihat','Plant overview':'Gambaran loji','Pond overview':'Gambaran kolam','Cutaway':'Keratan','Pause flow':'Jeda aliran','Resume flow':'Sambung aliran','Molecules':'Molekul','Reset view':'Set semula pandangan','Quality':'Kualiti',
 '▶ Play as a worker':'▶ Main sebagai pekerja','■ Stop playing':'■ Berhenti main','Stop playing':'Berhenti main','Play as a worker':'Main sebagai pekerja','Sound off':'Bunyi tutup','Sound on':'Bunyi buka','Camera view':'Pandangan kamera','Orbit model':'Orbit model','First person':'Orang pertama','Third person':'Orang ketiga','Play as':'Main sebagai','Fullscreen':'Skrin penuh','Task tags':'Label tugas','Movement & gestures':'Pergerakan & gerak isyarat','Start gesture camera':'Mula kamera gerak isyarat',
 '🌧️ Storm test':'🌧️ Ujian ribut','CH₄ bubbles':'Gelembung CH₄','Conventional ponds · open to the air':'Kolam konvensional · terbuka kepada udara',
 // Compare
 'Evaluate the trade-offs':'Nilai kebaikan dan keburukan','Different mills.':'Kilang berbeza.','Different decisions.':'Keputusan berbeza.',
 'Lower initial investment and simpler operation. Larger land demand, odour and overflow risks, and uncontrolled methane can remain.':'Kos awal lebih rendah dan operasi lebih mudah. Tetapi perlukan tanah luas, ada risiko bau dan limpahan, dan metana tidak terkawal.',
 'Question:':'Soalan:','How would you demonstrate adequate treatment and manage remaining emissions?':'Bagaimana anda membuktikan rawatan mencukupi dan mengurus pelepasan yang tinggal?',
 'UASB + biogas':'UASB + biogas','Compact anaerobic treatment with gas recovery and aerobic post-treatment. Requires suitable pretreatment, stable loading and trained operators.':'Rawatan anaerobik yang padat dengan pemulihan gas dan rawatan aerobik selepasnya. Perlukan prarawatan yang sesuai, beban stabil dan operator terlatih.',
 'What happens if gas capture or the biological process performs poorly?':'Apa berlaku jika tangkapan gas atau proses biologi tidak berfungsi dengan baik?',
 'Adds water polishing and planned sludge recovery. Requires investment, energy, maintenance and quality checks for each recovered product.':'Menambah penapisan air dan pemulihan enap cemar. Perlukan pelaburan, tenaga, penyelenggaraan dan semakan mutu bagi setiap hasil.',
 'Are there practical users for the recovered water, energy and nutrients?':'Adakah sesiapa yang benar-benar akan menggunakan air, tenaga dan nutrien yang dipulihkan?',
 'Your saved experiments':'Eksperimen yang disimpan','Scenario / pathway':'Senario / cara rawatan','Flow':'Aliran','Residual COD':'COD baki','Methane':'Metana','Water reuse':'Guna semula air',
 'Save scenarios in the simulator to compare your experiments.':'Simpan senario dalam simulator untuk membandingkan eksperimen anda.','Export learning record':'Eksport rekod pembelajaran','Clear comparisons':'Kosongkan perbandingan',
 // Decision tab
 'Apply your judgement':'Gunakan pertimbangan anda','Make the call.':'Buat keputusan.','Defend the conditions.':'Pertahankan syaratnya.','The mill manager’s brief':'Taklimat pengurus kilang',
 'A medium-sized Malaysian mill can fund a staged upgrade. It has demand for on-site energy but limited specialist staff. There is no confirmed use for reclaimed water or compost.':'Sebuah kilang sederhana di Malaysia mampu membiayai naik taraf secara berperingkat. Kilang perlukan tenaga tetapi kurang pekerja pakar. Belum ada pengguna yang pasti untuk air kitar semula atau kompos.',
 'Recommend a pathway and identify what must be in place before implementation.':'Cadangkan satu cara rawatan dan nyatakan apa yang mesti disediakan sebelum ia dilaksanakan.',
 'Keep conventional ponds':'Kekalkan kolam konvensional','Stage a UASB + biogas upgrade':'Naik taraf berperingkat kepada UASB + biogas','Install full integrated recovery':'Pasang pemulihan bersepadu sepenuhnya',
 'Your evidence-based recommendation':'Cadangan anda berdasarkan bukti','Use two comparison criteria, one limitation and one implementation condition. More than one answer can be defensible.':'Gunakan dua sebab perbandingan, satu kelemahan dan satu syarat pelaksanaan. Lebih daripada satu jawapan boleh diterima.',
 'Check my reasoning structure':'Semak struktur hujah saya','This checks structure only; it does not grade scientific accuracy or use AI.':'Ini hanya menyemak struktur; ia tidak menilai ketepatan sains dan tidak menggunakan AI.',
 'I recommend… because… The main limitation is… Implementation should require…':'Saya cadangkan… kerana… Kelemahan utamanya ialah… Sebelum dilaksanakan, kilang perlu…',
 'Check your understanding':'Semak kefahaman anda','1. Why is high BOD a concern in receiving water?':'1. Mengapa BOD yang tinggi membimbangkan dalam air sungai?',
 'It can increase microbial oxygen demand.':'Ia boleh meningkatkan keperluan oksigen oleh mikrob.','It guarantees nutrients have been removed.':'Ia menjamin nutrien telah dibuang.','It means the water is suitable for reuse.':'Ia bermaksud air sesuai diguna semula.',
 '2. Does captured biogas prove that final effluent meets discharge requirements?':'2. Adakah biogas yang ditangkap membuktikan air buangan akhir memenuhi had pelepasan?',
 'Yes, gas capture is sufficient.':'Ya, tangkapan gas sudah mencukupi.','No, final effluent needs applicable quality assessment.':'Tidak, air buangan akhir perlu diuji mutunya.',
 '3. What is necessary before reusing sludge as a soil amendment?':'3. Apa yang perlu dilakukan sebelum enap cemar diguna semula sebagai baja tanah?',
 'Assume all organic sludge is safe.':'Anggap semua enap cemar organik selamat.','Verify treatment, quality and suitability for the intended use.':'Pastikan rawatan, mutu dan kesesuaiannya untuk kegunaan itu.','Reveal feedback':'Tunjuk maklum balas',
 // Briefing (Start here)
 'Start here · mission briefing':'Mula di sini · taklimat misi','POME: wastewater problem or useful resource?':'POME: masalah air sisa atau sumber berguna?','Hide briefing ▴':'Sembunyi taklimat ▴','Open briefing ▾':'Buka taklimat ▾',
 'The problem':'Masalahnya','The big question':'Soalan besar','The solution':'Penyelesaiannya','Your mission':'Misi anda','← Back':'← Kembali','Start the simulator ↓':'Mula simulator ↓','See it in 3D →':'Lihat dalam 3D →',
 'Next: The big question →':'Seterusnya: Soalan besar →','Next: The solution →':'Seterusnya: Penyelesaiannya →','Next: Your mission →':'Seterusnya: Misi anda →',
 'What is POME, and why is it a problem?':'Apakah POME, dan mengapa ia menjadi masalah?','POME (palm oil mill effluent) is the dirty wastewater left after palm oil is made.':'POME (efluen kilang kelapa sawit) ialah air sisa kotor yang tinggal selepas minyak sawit dihasilkan.',
 'Very hot':'Sangat panas','About 80–90 °C when it leaves the mill':'Kira-kira 80–90 °C semasa keluar dari kilang','Acidic and oily':'Berasid dan berminyak','Full of oil, fibre and rotting plant matter':'Penuh minyak, serat dan bahan tumbuhan yang reput','A lot of it':'Sangat banyak','About 0.6 m³ for every tonne of fruit bunches*':'Kira-kira 0.6 m³ bagi setiap tan tandan buah*',
 'Most mills use open ponds. Tap each card to see what goes wrong:':'Kebanyakan kilang guna kolam terbuka. Tekan setiap kad untuk lihat masalahnya:',
 'Methane escapes':'Metana terlepas','Bad smell':'Bau busuk','Needs lots of land':'Perlukan tanah yang luas','Hard to keep the river safe':'Sukar memastikan sungai selamat',
 'Open ponds let methane (CH₄) bubble into the air. Methane traps much more heat than CO₂, so it speeds up climate change.':'Kolam terbuka membiarkan metana (CH₄) naik ke udara. Metana memerangkap haba jauh lebih banyak daripada CO₂, jadi ia mempercepat perubahan iklim.',
 'Hydrogen sulphide (H₂S) smells like rotten eggs and drifts to nearby homes.':'Hidrogen sulfida (H₂S) berbau seperti telur busuk dan sampai ke rumah berdekatan.',
 'A chain of ponds holds POME for a long time, so it needs a very large area.':'Rangkaian kolam menyimpan POME dalam masa yang lama, jadi ia perlukan kawasan yang sangat luas.',
 'Ponds struggle to meet strict BOD limits, and heavy rain can make them overflow into the river.':'Kolam sukar mencapai had BOD yang ketat, dan hujan lebat boleh menyebabkannya melimpah ke sungai.',
 'Should the mill':'Patutkah kilang','just clean the water':'hanya membersihkan air',', or':', atau','clean it and recover useful things':'membersihkannya dan memulihkan bahan berguna','from it?':'daripadanya?',
 'There is no wrong answer yet. Choose what you think now; you will test it in the simulator.':'Belum ada jawapan salah. Pilih pendapat anda sekarang; anda akan mengujinya dalam simulator.',
 '🧽 Just clean the water':'🧽 Hanya bersihkan air','♻️ Clean it and recover resources':'♻️ Bersihkan dan pulihkan sumber','🤔 It depends on the mill':'🤔 Bergantung pada kilang',
 'The solution: five steps that turn waste into resources':'Penyelesaian: lima langkah menukar sisa menjadi sumber','Tap a step to learn what happens, then see it in the 3D plant.':'Tekan satu langkah untuk mengetahui apa berlaku, kemudian lihat dalam loji 3D.',
 'Clean and cool':'Bersih dan sejukkan','Digest and catch biogas':'Cerna dan tangkap biogas','Make energy':'Jana tenaga','Polish the water':'Gilap air','Turn sludge into fertiliser':'Tukar enap cemar menjadi baja',
 'Oil to sell · heat':'Minyak untuk dijual · haba','Biogas':'Biogas','Electricity · BioCNG':'Elektrik · BioCNG','Water to reuse':'Air untuk diguna semula','Fertiliser':'Baja',
 'Your mission':'Misi anda','Do these five tasks in order. Each button takes you to the right place.':'Buat lima tugasan ini mengikut urutan. Setiap butang membawa anda ke tempat yang betul.',
 'Look at raw POME':'Lihat POME mentah','Open the inlet in 3D and see what comes from the mill.':'Buka bahagian masuk dalam 3D dan lihat apa yang datang dari kilang.','Compare the three ways':'Bandingkan tiga cara','Try Conventional ponds, then UASB + aerobic, then Integrated recovery.':'Cuba Kolam konvensional, kemudian UASB + aerobik, kemudian Pemulihan bersepadu.',
 'Catch the biogas':'Tangkap biogas','Pick Integrated recovery and move the Methane capture slider.':'Pilih Pemulihan bersepadu dan gerakkan gelangsar Tangkapan metana.','Save water':'Jimatkan air','Move the Water reuse slider and watch the result change.':'Gerakkan gelangsar Guna semula air dan lihat keputusan berubah.','Make your decision':'Buat keputusan anda','Answer the mill manager in the Your decision tab.':'Jawab pengurus kilang dalam tab Keputusan anda.',
 '* Sources are in the Learning guide, For teachers: Where the numbers come from.':'* Sumber ada dalam Panduan pembelajaran, Untuk guru: Dari mana nombor ini datang.','Your prediction':'Ramalan anda','back to the palms':'kembali ke pokok sawit',
 'Why it matters: less greenhouse gas, less river water used, energy and fertiliser from waste. With open ponds, a 60 t/h mill may release about 37,000–52,000 t CO₂e a year*.':'Mengapa penting: kurang gas rumah hijau, kurang air sungai digunakan, serta tenaga dan baja daripada sisa. Dengan kolam terbuka, kilang 60 t/j mungkin membebaskan kira-kira 37,000–52,000 t CO₂e setahun*.',
 'Conventional and intermediate scenarios discharge treated water subject to applicable requirements. Integrated recovery can substitute water only where treatment quality matches the intended use.':'Dalam senario konvensional dan pertengahan, air terawat dilepaskan mengikut keperluan yang berkenaan. Pemulihan bersepadu hanya boleh menggantikan air jika mutu rawatan sesuai dengan kegunaannya.',
 // Lesson mode and tests (built by lesson.mjs)
 // Feedback written by the page script
 'Please answer all three questions first.':'Sila jawab ketiga-tiga soalan dahulu.',
 'A defensible interim choice only if treatment adequacy and remaining risks are addressed. Explain why an upgrade is deferred and specify a realistic review or upgrade plan.':'Pilihan sementara yang boleh diterima hanya jika rawatan mencukupi dan risiko yang tinggal diuruskan. Terangkan mengapa naik taraf ditangguhkan dan nyatakan pelan semakan atau naik taraf yang realistik.',
 'A plausible staged choice given energy demand and limited recovery markets. It still requires trained operators, suitable pretreatment, safe gas handling and effluent verification.':'Pilihan berperingkat yang munasabah kerana kilang perlukan tenaga dan pasaran pemulihan masih terhad. Ia tetap perlukan operator terlatih, prarawatan yang sesuai, pengendalian gas yang selamat dan ujian air buangan.',
 'Potentially beneficial, but explain the investment and skills gap. Confirm water and sludge users and quality requirements before assuming recovery benefits.':'Berpotensi memberi manfaat, tetapi terangkan jurang pelaburan dan kemahiran. Pastikan ada pengguna air dan enap cemar serta keperluan mutunya sebelum menganggap ada manfaat pemulihan.',
 'Develop your reasoning further: name your choice, compare two criteria, identify a limitation and state a condition for implementation.':'Kembangkan hujah anda: nyatakan pilihan, bandingkan dua sebab, kenal pasti satu kelemahan dan nyatakan satu syarat pelaksanaan.',
 'Your response is ready for peer review. Check: two evidence-based criteria, one residual risk and one feasible implementation condition. Length alone does not establish accuracy.':'Jawapan anda sedia untuk disemak rakan. Pastikan ada: dua sebab berdasarkan bukti, satu risiko yang tinggal dan satu syarat pelaksanaan yang munasabah. Panjang jawapan tidak menjamin ketepatan.',
 'Pretreatment':'Prarawatan','Anaerobic treatment':'Rawatan anaerobik','Aerobic treatment and polishing':'Rawatan aerobik dan penggilapan','Biogas and energy':'Biogas dan tenaga','Sludge management':'Pengurusan enap cemar','Water destination':'Destinasi air',
 'Investigate':'Siasat','Explore':'Teroka','Experiment':'Eksperimen','Decide':'Putuskan','Reflect':'Refleksi',
 // Toolbars, laboratory shortcuts, crew jobs and the molecule key
 "POME Lab · Three jobs and five games":"POME Lab · Tiga tugas dan lima permainan","kg COD/day":"kg COD/hari","What does this mean?":"Apakah maksudnya?","Zoom in":"Zum masuk","Zoom out":"Zum keluar","Inspect treatment stage":"Lihat peringkat rawatan","Inspect a pond":"Lihat satu kolam","Rendering quality":"Kualiti gambar","Close laboratory activity":"Tutup aktiviti makmal","End conversation":"Tamatkan perbualan",
 "Career missions · Lab · Plant builder":"Misi kerjaya · Makmal · Bina loji",
 "Open tablet ↗":"Buka tablet ↗",
 "Return to plant":"Kembali ke loji",
 "Visit 3D lab":"Lawati makmal 3D",
 "Start at the water quality laboratory (L)":"Mula di makmal kualiti air (L)",
 "M · Microscope":"M · Mikroskop",
 "H · Handover":"H · Serahan",
 "J · Settling":"J · Enapan",
 "K · Light":"K · Cahaya",
 "C · Rotor":"C · Rotor",
 "Ask Nadia":"Tanya Nadia",
 "Walk through the automatic doors  ·  W / ↑":"Masuk melalui pintu automatik  ·  W / ↑",
 "Walk forward · Automatic doors":"Jalan ke depan · Pintu automatik",
 "K · Light bench":"K · Meja cahaya",
 "G · Check ticket":"G · Semak tiket",
 "G · Balance rotor":"G · Imbangkan rotor",
 "J · Read settling column":"J · Baca turus enapan",
 "G · Stop water":"G · Tutup air",
 "G · Run tap":"G · Buka air",
 "G · Examine slides":"G · Periksa slaid",
 "G · Ask Nadia":"G · Tanya Nadia",
 "Inside ponds":"Dalam kolam",
 "Labels":"Label",
 "Follow the POME trail":"Ikut jejak POME",
 "Trail complete":"Jejak selesai",
 "Play":"Main",
 "Talk":"Bual",
 "Controlled by you":"Anda mengawalnya",
 "UASB section · aerobic basin":"Keratan UASB · kolam aerobik",
 "Integrated recovery · UASB, aeration and resource recovery":"Pemulihan bersepadu · UASB, pengudaraan dan pemulihan sumber",
 "Trainee":"Pelatih",
 "Operator":"Operator",
 "Senior operator":"Operator kanan",
 "Plant expert":"Pakar loji",
 "CH₄ methane":"CH₄ metana",
 "biogas fuel":"bahan api biogas",
 "CO₂ carbon dioxide":"CO₂ karbon dioksida",
 "from digestion and respiration":"daripada penguraian dan respirasi",
 "O₂ oxygen":"O₂ oksigen",
 "blown in as air":"ditiup masuk sebagai udara",
 "H₂O water":"H₂O air",
 "most of POME":"sebahagian besar POME",
 "Organic matter (COD)":"Bahan organik (COD)",
 "oil, sugar and protein fragments":"serpihan minyak, gula dan protein",
 "CH₃COO⁻ acetate":"CH₃COO⁻ asetat",
 "volatile fatty acid made in the digester":"asid lemak meruap yang terbentuk dalam pencerna",
 "NH₄⁺ ammonium → NO₃⁻ nitrate":"NH₄⁺ ammonium → NO₃⁻ nitrat",
 "nitrified in the aeration basin":"ditukar oleh bakteria dalam kolam pengudaraan",
 "H₂S hydrogen sulphide":"H₂S hidrogen sulfida",
 "trace gas, corrosive and odorous":"gas surih, menghakis dan berbau",
 "Oil and grease droplet":"Titisan minyak dan gris",
 "Biomass floc or sludge granule":"Flok biojisim atau butiran enap cemar",
 "microbes doing the treatment":"mikrob yang merawat air",
 "Fibre and shell (screenings)":"Gentian dan tempurung (hasil saringan)",
 "Molecules are drawn about 100 million times enlarged. Counts and speeds are illustrative.":"Molekul dilukis kira-kira 100 juta kali lebih besar. Bilangan dan kelajuan hanyalah gambaran.",
 "Shift operator":"Operator syif",
 "Water sampler":"Pengambil sampel air",
 "Instrumentation technician":"Juruteknik instrumen",
 "Pump technician":"Juruteknik pam",
 "Sludge handler":"Pengendali enap cemar",
 "Security guard":"Pengawal keselamatan",
 "Gas safety officer":"Pegawai keselamatan gas",
 "FFB harvester":"Penuai buah sawit",
 "Village angler":"Pemancing kampung"
}));
const ROLE={"Shift operator":"Operator syif","Water sampler":"Pengambil sampel air","Instrumentation technician":"Juruteknik instrumen","Pump technician":"Juruteknik pam","Sludge handler":"Pengendali enap cemar","Security guard":"Pengawal keselamatan","Gas safety officer":"Pegawai keselamatan gas","FFB harvester":"Penuai buah sawit","Village angler":"Pemancing kampung"};
// Strings with numbers.
const P=[
 [new RegExp('^(.+) · ('+Object.keys(ROLE).join('|')+')$'),(m,who,job)=>who+' · '+ROLE[job]],
 [/^Notebook \((\d+)\)$/,'Buku nota ($1)'],[/^POME trail (\d+)\/(\d+)$/,'Jejak POME $1/$2'],[/^(\d+) XP · (\d+) to next$/,'$1 XP · $2 lagi'],[/^Play · (.+)$/,'Main sebagai $1'],[/^Talk · (.+)$/,'Bual dengan $1'],
 [/^≈ ([\d,]+) tanker lorries a day \(if one lorry holds 15 m³\)$/,'≈ $1 lori tangki sehari (jika satu lori memuatkan 15 m³)'],
 [/^(\d+)% of the methane still escapes$/,'$1% metana masih terlepas'],
 [/^(\d+)% of the water is reused instead of discharged$/,'$1% air diguna semula, bukan dibuang'],
 [/^m³\/day · ≈ ([\d,]+) kWh\*$/,'m³/hari · ≈ $1 kWh*'],
 [/^Step (\d) of 4$/,'Langkah $1 daripada 4'],
 [/^([\d,]+) m³\/day$/,'$1 m³/hari'],
 [/^You changed (\d) things \((.*)\)\. Change one at a time so you know what caused the result\.$/,(m,n,list)=>'Anda mengubah '+n+' perkara ('+list.split(', ').map(x=>find(x,1)??x).join(', ')+'). Ubah satu sahaja supaya anda tahu puncanya.'],
 [/^Mission progress:$/,'Kemajuan misi:'],
 [/^(\d)\/3 correct\. High BOD can increase oxygen demand\. Gas recovery does not prove effluent compliance\. Sludge recovery requires treatment, quality checks and suitability for use\. Revisit your answers and try again\.$/,'$1/3 betul. BOD yang tinggi boleh meningkatkan keperluan oksigen. Tangkapan gas tidak membuktikan air buangan mematuhi had. Pemulihan enap cemar perlukan rawatan, semakan mutu dan kesesuaian penggunaan. Semak semula jawapan anda dan cuba lagi.'],
 [/^Scenario (\d+) saved\. Open Compare to review your experiments\.$/,'Senario $1 disimpan. Buka Bandingkan untuk menyemak eksperimen anda.']
];
// icons.js swaps emoji for SVG icons and leaves the words as separate text, so register the words alone too.
const EMO=/(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)|[★☆✓✕]/u;
const bare=new RegExp(EMO.source,'gu'),tidy=s=>s.replace(/[ \u00a0\t]+/g,' ').trim();
function parts(en,ms,use){if(!EMO.test(en))return;const a2=en.split(bare),b2=ms.split(bare);if(a2.length!==b2.length)return;a2.forEach((f,k)=>{const e=tidy(f),m=b2[k].trim();if(e&&m&&/\p{L}/u.test(e))use(e,m)})}
for(const [en,ms] of [...D]){D.set(tidy(en),ms);parts(en,ms,(e,m)=>{if(!D.has(e))D.set(e,m)})}
/* ---------- rows with parts that change ---------- */
const forms=new Map(),loose=[],inner=[],misses=new Set();
const safe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function addForm(en,ms){
 const nested=en.startsWith('~');if(nested)en=en.slice(1);
 const kinds=[...en.matchAll(/\{n?\}/g)].map(m=>m[0]==='{n}');
 const re=new RegExp('^'+en.split(/\{n?\}/).map(safe).reduce((a,b,i)=>a+(kinds[i-1]?'([\\d.,]+)':'([\\s\\S]+?)')+b)+'$','u');
 const form={re,out:ms.split(/\{n?\}/),size:en.replace(/\{n?\}/g,'').length};
 const first=en.match(/^[^\s{]+(?=\s)/)?.[0],list=nested?inner:first?forms.get(first)??(forms.set(first,[]),forms.get(first)):loose;
 // The form with the most fixed words is the closest match.
 list.push(form);list.sort((a,b)=>b.size-a.size)
}
function fill(core,depth,last=false){
 const first=core.match(/^\S+/)?.[0];
 for(const list of last?[inner]:[forms.get(first),loose])if(list)for(const f of list){const m=f.re.exec(core);if(!m)continue;
  return f.out.reduce((a,b,i)=>a+(find(m[i],depth+1)??m[i])+b)}
 return null
}
// Exact words first, then rows with gaps, then each line or segment by itself.
function find(raw,depth=0){
 const core=tidy(raw);if(!core||depth>4||!/\p{L}{2}/u.test(core))return null;
 let hit=D.get(core);
 if(hit===undefined&&misses.has(core))return null;
 if(hit===undefined)for(const [re,rep] of P)if(re.test(core)){hit=core.replace(re,rep);break}
 hit??=fill(core,depth);
 if(hit==null){
  const edge=core.match(/^((?:[+\d]*\d |[^\p{L}\p{N}(“"])+)?([\s\S]+?)(\s*[^\p{L}\p{N}\s.!?…)”"%:]+)?$/u);
  if(edge&&(edge[1]||edge[3])){const mid=find(edge[2],depth+1);if(mid!=null)hit=(edge[1]||'')+mid+(edge[3]||'')}
  if(hit==null)for(const cut of [/(\n)/,/( [·•] )/,/( \/ )/,/( — )/,/( → )/,/(?<=\?)( )/,/(: )/]){const bits=core.split(cut);if(bits.length<3)continue;
   let any=false;const done=bits.map((b,i)=>{if(i%2)return b;const t=find(b,depth+1);if(t==null)return b;any=true;return t});if(any){hit=done.join('');break}}
 }
 if(hit==null&&depth&&core.length<80)hit=fill(core,depth,true);
 // A name in the middle of a sentence starts with a small letter.
 if(hit==null&&/^[a-z]/.test(core)){const up=D.get(core[0].toUpperCase()+core.slice(1));if(up)hit=up[0].toLowerCase()+up.slice(1)}
 if(hit==null){if(misses.size>3000)misses.clear();misses.add(core);return null}
 return hit
}
function translate(text,to){const lead=text.match(/^\s*/)[0],trail=text.match(/\s*$/)[0],core=text.trim();if(!core)return null;
 if(to==='ms'){const hit=find(core);return hit==null?null:lead+hit+trail}
 return null}
const originals=new WeakMap(),written=new WeakMap(),attrOrig=new WeakMap(),ATTRS=['placeholder','aria-label','title'];
const skip=el=>el&&(el.closest?.('script,style,textarea,#learn .panel,[data-noi18n]'));
function apply(root=document.body){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){if(skip(n.parentElement))continue;doText(n)}
 root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(doAttrs);if(root.nodeType===1)doAttrs(root);
}
function doText(n){
 const hand=TOUCH&&n.parentElement?.closest('.play-hud,.learn-hud');
 if(lang==='ms'||hand){const mine=originals.has(n)&&written.get(n)===n.nodeValue,src=mine?originals.get(n):n.nodeValue;let t=lang==='ms'?translate(src,'ms'):src;if(hand)t=byTouch(t??src);if(t!==null&&t!==n.nodeValue){originals.set(n,src);written.set(n,t);n.nodeValue=t}}
 else if(originals.has(n)){const o=originals.get(n);originals.delete(n);written.set(n,o);if(n.nodeValue!==o)n.nodeValue=o}
}
function doAttrs(el){if(!el.getAttribute||el.closest?.('script,style,#learn .panel,[data-noi18n]'))return;let store=attrOrig.get(el);
 for(const a of ATTRS){const v=el.getAttribute(a);if(v==null)continue;
  // store[a] = [the English, what we wrote]. A module may have set a new English value since.
  const own=store?.[a]?.[1]===v;
  if(lang==='ms'){const src=own?store[a][0]:v,t=translate(src,'ms');if(t!==null&&t!==v){store??=(attrOrig.set(el,{}),attrOrig.get(el));store[a]=[src,t];el.setAttribute(a,t)}}
  else if(store?.[a]){const o=store[a][0];delete store[a];if(own)el.setAttribute(a,o)}}}
let busy=false;
const mo=new MutationObserver(list=>{if(busy)return;busy=true;try{for(const m of list){if(m.type==='attributes'){if(attrOrig.get(m.target)?.[m.attributeName]?.[1]!==m.target.getAttribute(m.attributeName))doAttrs(m.target);continue}if(m.type==='characterData'){const n=m.target;if(written.get(n)===n.nodeValue)continue;if(!skip(n.parentElement)){originals.delete(n);doText(n)}}else for(const node of m.addedNodes){if(node.nodeType===3){if(!skip(node.parentElement))doText(node)}else if(node.nodeType===1&&!skip(node))apply(node)}}}finally{busy=false}});
window.pomeWords=rows=>{
 for(const [en,ms] of rows){if(/\{n?\}/.test(en)){addForm(en,ms)}else{const key=tidy(en);if(!D.has(key))D.set(key,ms);parts(en,ms,(e,m)=>{if(!D.has(e))D.set(e,m)})}}
 misses.clear();if(lang==='ms'){busy=true;apply();busy=false}
};
for(const rows of window.pomeWordsWaiting||[])window.pomeWords(rows);
function setLang(next){lang=next;try{localStorage.setItem(KEY,lang)}catch{}document.documentElement.lang=lang==='ms'?'ms':'en';busy=true;apply();busy=false;btn.textContent=lang==='ms'?'EN':'BM';btn.title=lang==='ms'?'Switch to English':'Tukar ke Bahasa Melayu';window.dispatchEvent(new CustomEvent('pome-lang',{detail:lang}))}
window.pomeLang=()=>lang;
window.pomeT=(en,ms)=>lang==='ms'?(ms??translate(en,'ms')?.trim()??en):en;
// Switch button in the header.
const btn=document.createElement('button');btn.className='lang-switch';btn.type='button';btn.onclick=()=>setLang(lang==='ms'?'en':'ms');
const tools=document.createElement('span');tools.className='head-tools';tools.append(btn);document.querySelector('header')?.append(tools);
mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
setLang(lang);
