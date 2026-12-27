/*
 The meeting at the mill: three people ask one question each about the learner's choice.
 Every reply is something a learner might say. Only the first one answers the question that was
 asked; the page mixes the order. Numbers come from the learner's own run, or from the class model.
 Text is 'English|Bahasa Melayu'. {residual} {gas} {water} are filled in by meeting.mjs.
*/
export const PEOPLE=[
 {id:'manager',name:'Mill manager|Pengurus kilang',about:'Money, staff and energy|Wang, pekerja dan tenaga'},
 {id:'resident',name:'Person who lives by the river|Penduduk tepi sungai',about:'Fish and clean water|Ikan dan air bersih'},
 {id:'engineer',name:'Engineer|Jurutera',about:'What can go wrong|Apa yang boleh gagal'}
];
const RIVER='What will reach our river?|Apa yang akan sampai ke sungai kami?',RISK='What problem is still there, and what must be ready first?|Masalah apa yang masih ada, dan apa yang mesti disediakan dahulu?';
const water=['In our model the COD falls from {cod} to {residual} mg/L. We must still test the water.|Dalam model kami, COD turun daripada {cod} kepada {residual} mg/L. Air tetap mesti diuji.','Thank you. Now I know what is in the water, and that you will test it.|Terima kasih. Sekarang saya tahu apa yang ada dalam air itu, dan anda akan mengujinya.'];
export const TALK=[
 {manager:{ask:'Why should I keep the ponds?|Mengapa saya perlu kekalkan kolam?',a:[
   ['They cost less to start and are simple to run. Your staff can do it.|Kos permulaannya lebih rendah dan ia mudah dikendalikan. Pekerja anda mampu melakukannya.','That fits my budget and my staff. Write it down.|Itu sesuai dengan bajet dan pekerja saya. Catatkan.'],
   ['The ponds will make electricity, so the mill will save money every month.|Kolam akan menjana elektrik, jadi kilang dapat berjimat setiap bulan.','An open pond has no cover, so no gas is caught. I get no electricity from it.|Kolam terbuka tiada penutup, jadi tiada gas ditangkap. Saya tidak mendapat elektrik daripadanya.'],
   ['The ponds need only a little land, so there is room for a new building.|Kolam memerlukan sedikit tanah sahaja, jadi ada ruang untuk bangunan baharu.','It is the other way round. Ponds need a lot of land.|Sebaliknya. Kolam memerlukan tanah yang luas.']]},
  resident:{ask:RIVER,a:[water,
   ['Nothing at all. The water will be pure, so there is no need to test it.|Tiada apa-apa. Air akan menjadi tulen, jadi tidak perlu diuji.','No plant takes everything out. How much waste is left?|Tiada loji yang membuang semuanya. Berapa banyak sisa yang tinggal?'],
   ['The ponds do not cost much, so the mill can keep all of its workers.|Kos kolam tidak tinggi, jadi kilang boleh mengekalkan semua pekerjanya.','That may be true, but it is about money. I asked about the river.|Mungkin benar, tetapi itu tentang wang. Saya bertanya tentang sungai.']]},
  engineer:{ask:RISK,a:[
   ['Methane still escapes. First, set a date to upgrade the ponds.|Metana masih terlepas. Pertama, tetapkan tarikh untuk menaik taraf kolam.','A real problem and a clear first step. Good.|Masalah yang sebenar dan langkah pertama yang jelas. Bagus.'],
   ['No problem is left, because the ponds have worked for years.|Tiada lagi masalah, kerana kolam sudah berfungsi bertahun-tahun.','The ponds have no cover. What happens to the gas from the bacteria?|Kolam tiada penutup. Apa yang berlaku kepada gas daripada bakteria?'],
   ['The engine needs more biogas. First, feed the ponds more.|Enjin memerlukan lebih banyak biogas. Pertama, tambah suapan kolam.','The ponds have no engine. Think about your own choice.|Kolam tiada enjin. Fikirkan pilihan anda sendiri.']]}},
 {manager:{ask:'Why is this the right plan for my mill?|Mengapa ini rancangan yang sesuai untuk kilang saya?',a:[
   ['It can catch {gas} m³ of methane a day for energy, and it can be built in stages.|Ia boleh menangkap {gas} m³ metana sehari untuk tenaga, dan boleh dibina berperingkat.','I need energy, and I can only pay in stages. That answers my question.|Saya perlukan tenaga, dan hanya mampu membayar berperingkat. Itu menjawab soalan saya.'],
   ['It is the cheapest one to start, so you can pay for all of it this year.|Ia paling murah untuk dimulakan, jadi anda boleh membayar semuanya tahun ini.','Ponds cost less to start. Tell me what I gain if I pay more.|Kolam lebih murah untuk dimulakan. Beritahu saya apa yang saya dapat jika membayar lebih.'],
   ['The mill can use all its water again, so it needs nothing from the river.|Kilang boleh menggunakan semula semua airnya, jadi tidak perlu air sungai.','That needs extra filters. They are part of integrated recovery, not of this plan.|Itu memerlukan penapis tambahan. Ia sebahagian daripada pemulihan bersepadu, bukan rancangan ini.']]},
  resident:{ask:RIVER,a:[water,
   ['The gas is caught and used for energy, so the water must be clean.|Gas sudah ditangkap dan diguna untuk tenaga, jadi air mesti bersih.','Catching gas does not show that the water is clean. What is in the water?|Menangkap gas tidak membuktikan air itu bersih. Apa yang ada dalam air?'],
   ['The closed tank smells less than open ponds, so your village will be happier.|Tangki tertutup kurang berbau berbanding kolam terbuka, jadi kampung anda lebih selesa.','I am glad about the smell, but I asked about the river.|Saya gembira tentang bau itu, tetapi saya bertanya tentang sungai.']]},
  engineer:{ask:RISK,a:[
   ['Bacteria need steady feeding. First, train the operators in gas safety.|Bakteria memerlukan suapan yang stabil. Pertama, latih pengendali tentang keselamatan gas.','Yes. Without trained staff the bacteria can die. Good condition.|Ya. Tanpa pekerja terlatih, bakteria boleh mati. Syarat yang baik.'],
   ['Nothing. The tank is closed, so it runs by itself.|Tiada. Tangki itu tertutup, jadi ia berjalan sendiri.','The bacteria are living things. Somebody has to look after them.|Bakteria ialah benda hidup. Seseorang mesti menjaganya.'],
   ['It needs more land than the ponds. First, buy the land.|Ia memerlukan lebih banyak tanah daripada kolam. Pertama, beli tanah.','The tank stands on a small area. Look for a problem that is really there.|Tangki itu menggunakan kawasan yang kecil. Cari masalah yang benar-benar ada.']]}},
 {manager:{ask:'It costs the most. What do I get for my money?|Kosnya paling tinggi. Apa yang saya dapat dengan wang saya?',a:[
   ['Energy, compost and {water} m³ of water a day to use again, if somebody needs them.|Tenaga, kompos dan {water} m³ air sehari untuk diguna semula, jika ada yang memerlukannya.','Three products, but only if they have users. That is honest.|Tiga hasil, tetapi hanya jika ada penggunanya. Itu jawapan yang jujur.'],
   ['It is the simplest one to run, so you can start with the staff you have.|Ia paling mudah dikendalikan, jadi anda boleh bermula dengan pekerja sedia ada.','It has the most machines. It needs skilled staff.|Ia mempunyai mesin paling banyak. Ia memerlukan pekerja mahir.'],
   ['You will make more palm oil from the same number of bunches.|Anda akan menghasilkan lebih banyak minyak sawit daripada bilangan tandan yang sama.','This plant treats the wastewater. It does not make palm oil.|Loji ini merawat air sisa. Ia tidak menghasilkan minyak sawit.']]},
  resident:{ask:RIVER,a:[water,
   ['All the waste disappears, so nothing is left to reach the river.|Semua sisa hilang, jadi tiada apa-apa yang sampai ke sungai.','Waste does not vanish. It turns into gas, solids and cleaner water. How clean?|Sisa tidak lenyap. Ia menjadi gas, pepejal dan air yang lebih bersih. Sebersih mana?'],
   ['The compost feeds the oil palms, so the plantation buys less fertiliser.|Kompos menyuburkan pokok sawit, jadi ladang membeli kurang baja.','That is good for the plantation, but I asked about the river.|Itu baik untuk ladang, tetapi saya bertanya tentang sungai.']]},
  engineer:{ask:RISK,a:[
   ['It costs a lot and needs skilled staff. First, find users for the water and compost.|Kosnya tinggi dan ia perlu pekerja mahir. Pertama, cari pengguna untuk air dan kompos.','Exactly. The brief says there is no sure user yet.|Tepat. Taklimat menyatakan belum ada pengguna yang pasti.'],
   ['Nothing. It has the most machines, and more machines mean fewer problems.|Tiada. Mesinnya paling banyak, dan lebih banyak mesin bermakna kurang masalah.','More machines need more care, not less.|Lebih banyak mesin memerlukan lebih banyak penjagaan.'],
   ['Methane escapes from the open ponds. First, put a cover on them.|Metana terlepas dari kolam terbuka. Pertama, pasang penutup padanya.','Your plan has a closed tank. Look for its own problem.|Rancangan anda mempunyai tangki tertutup. Cari masalahnya sendiri.']]}}
];
// Mixed in a fixed way, so that the right reply is not always in the same place.
export const mixed=(way,who)=>{const k=(way*2+who)%3;return[0,1,2].map(i=>(i+k)%3)};
