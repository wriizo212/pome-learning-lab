/*
 The lecturer demonstration, as data: three lengths, what to say, what to show and how each
 part supports the learning outcome. The numbers come from the same rules as stations 08 to
 10. Text is 'English|Bahasa Melayu'. Nothing here is a measured learning result.
*/
import {example,pairs} from './viva-state.mjs?v=lab55';
export {pairs};
export const outcome='Explain why untreated POME harms a river, describe how three treatment systems work, and choose one for a mill with reasons.|Terangkan mengapa POME yang tidak dirawat merosakkan sungai, huraikan cara tiga sistem rawatan berfungsi, dan pilih satu untuk kilang dengan alasan.';
export const parts={
 learners:{title:'Learners and goal|Pelajar dan matlamat',rubric:1,
  say:'Our learners are Form 2 students in an SMK. They know that living things need oxygen, but POME is new to them. In 40 minutes they learn why it harms a river and choose a treatment system with reasons.|Pelajar kami ialah murid Tingkatan 2 di SMK. Mereka tahu benda hidup memerlukan oksigen, tetapi POME masih baharu. Dalam 40 minit mereka belajar mengapa POME merosakkan sungai dan memilih sistem rawatan dengan alasan.',
  show:'Point to the big question on the Start here card.|Tunjuk soalan besar pada kad Mula di sini.'},
 predict:{title:'Predict first|Ramal dahulu',rubric:3,
  say:'Learners commit to an answer before they see any evidence. The lesson brings this answer back when they decide.|Pelajar memilih jawapan sebelum melihat bukti. Jawapan ini dipaparkan semula semasa mereka membuat keputusan.',
  show:'Choose one of the three answers.|Pilih satu daripada tiga jawapan.'},
 mill:{title:'Where POME starts|Di mana POME bermula',rubric:2,
  say:'Before learners treat POME, they see how it is made. Three of the eight stations in a palm oil mill send dirty water to one tank. Learners follow one bunch, work a shift and see that lost oil makes the POME stronger.|Sebelum merawat POME, pelajar melihat cara ia terhasil. Tiga daripada lapan stesen di kilang sawit menghantar air kotor ke satu tangki. Pelajar mengikut satu tandan, membuat satu syif dan melihat bahawa minyak yang terlepas menjadikan POME lebih pekat.',
  show:'Press station 5, then station 8 and choose one pathway.|Tekan stesen 5, kemudian stesen 8 dan pilih satu laluan.'},
 ponds:{title:'The problem: open ponds|Masalah: kolam terbuka',rubric:2,
  say:'Open ponds are simple, but gas leaves the water and the ponds need a lot of land. Learners can see the gas move, which a flat picture cannot show.|Kolam terbuka ringkas, tetapi gas terlepas dari air dan kolam memerlukan tanah yang luas. Pelajar dapat melihat gas bergerak, sesuatu yang tidak dapat ditunjukkan oleh gambar biasa.',
  show:'Drag the model and click one label.|Seret model dan klik satu label.'},
 incident:{title:'Investigate an incident|Siasat satu kejadian',rubric:3,
  say:'The water leaving the last pond is brown. Learners ask a worker, find the place and read a lab slip. A right answer without evidence is sent back.|Air yang keluar dari kolam terakhir berwarna perang. Pelajar bertanya kepada pekerja, mencari tempat dan membaca slip makmal. Jawapan betul tanpa bukti akan dikembalikan.',
  show:'Ask the worker one question.|Tanya pekerja satu soalan.'},
 uasb:{title:'A closed reactor|Reaktor tertutup',rubric:2,
  say:'Water enters at the bottom and rises through a bed of microbes. Hoods collect the gas, so it can run an engine. Learners stop at each step and answer a question.|Air masuk dari bawah dan naik melalui lapisan mikrob. Corong mengumpul gas supaya boleh menggerakkan enjin. Pelajar berhenti pada setiap langkah dan menjawab soalan.',
  show:'Press Next twice in the step-by-step card.|Tekan Seterusnya dua kali pada kad langkah demi langkah.'},
 lab:{title:'What the lab result tells us|Apa yang ditunjukkan keputusan makmal',rubric:3,pair:true,
  say:'Water can look clear and still contain dissolved waste. That is why learners read a COD report before they judge a treatment system.|Air boleh kelihatan jernih tetapi masih mengandungi sisa terlarut. Sebab itu pelajar membaca laporan COD sebelum menilai sistem rawatan.',
  show:'Predict, then print both reports.|Buat ramalan, kemudian cetak kedua-dua laporan.'},
 book:{title:'Evidence of learning|Bukti pembelajaran',rubric:1,pair:true,
  say:'The book keeps the prediction, the wrong tries, the value and its unit. The teacher can see how a learner reached an answer.|Buku ini menyimpan ramalan, cubaan salah, nilai dan unitnya. Guru dapat melihat cara pelajar sampai kepada jawapan.',
  show:'Open the example record.|Buka rekod contoh.'},
 recovery:{title:'Recover water, energy and nutrients|Pulihkan air, tenaga dan nutrien',rubric:2,
  say:'The third system adds units that recover useful things. It also needs more equipment and trained staff, so it is not the best choice for every mill.|Sistem ketiga menambah unit yang memulihkan bahan berguna. Ia juga memerlukan lebih banyak peralatan dan pekerja terlatih, jadi ia bukan pilihan terbaik untuk semua kilang.',
  show:'Follow one trail.|Ikut satu jejak.'},
 decide:{title:'Make a decision|Buat keputusan',rubric:3,
  say:'Learners advise a mill manager. They give two reasons, one problem that remains and one condition. More than one choice can be right.|Pelajar menasihati pengurus kilang. Mereka memberi dua sebab, satu masalah yang masih ada dan satu syarat. Lebih daripada satu pilihan boleh diterima.',
  show:'Choose a pathway and point to the prediction above it.|Pilih satu laluan dan tunjuk ramalan di atasnya.'},
 close:{title:'Summary and limits|Rumusan dan had',rubric:5,
  say:'We chose a 3D model because learners cannot look inside a working tank. The lab values are invented for class. The other figures have their sources in the teacher’s guide. The model cannot prove that learning improved. That needs a trial with real students.|Kami memilih model 3D kerana pelajar tidak dapat melihat bahagian dalam tangki yang sedang beroperasi. Nilai makmal direka untuk kelas. Angka lain mempunyai sumber dalam panduan guru. Model ini tidak membuktikan pembelajaran meningkat. Itu memerlukan percubaan dengan murid sebenar.',
  show:'Read the summary, then invite questions.|Baca rumusan, kemudian jemput soalan.'}
};
export const plans={
 5:[['learners',35],['mill',50],['ponds',35],['uasb',50],['lab',80],['close',50]],
 8:[['learners',45],['predict',30],['mill',60],['ponds',40],['uasb',55],['lab',80],['book',40],['recovery',45],['decide',40],['close',45]],
 10:[['learners',50],['predict',35],['mill',70],['ponds',50],['incident',75],['uasb',65],['lab',90],['book',40],['recovery',45],['decide',40],['close',40]]
};
export const lengths=Object.keys(plans).map(Number);
// The two samples side by side, and the one sentence they support.
export function lesson(i){
 const names=pairs[i]??pairs[0],{values}=example(names),row=k=>({name:names[k],settle:values.settle[k],light:values.light[k],cod:values.cod[k]}),rows=[row(0),row(1)];
 const clear=rows[0].light>rows[1].light?rows[0]:rows[1],other=clear===rows[0]?rows[1]:rows[0],agrees=clear.cod<other.cod;
 return {names,rows,agrees,text:agrees
  ?`${clear.name} looks clearer and its COD is also lower. The other pair shows the opposite, so one pair is not a rule.|${clear.name} kelihatan lebih jernih dan CODnya juga lebih rendah. Pasangan satu lagi menunjukkan sebaliknya, jadi satu pasangan bukan peraturan.`
  :`${clear.name} looks clearer, but its COD is higher (${clear.cod} against ${other.cod} mg O₂/L). We cannot judge treated water by its look.|${clear.name} kelihatan lebih jernih, tetapi CODnya lebih tinggi (${clear.cod} berbanding ${other.cod} mg O₂/L). Kita tidak boleh menilai air terawat dengan melihat sahaja.`}
}
export const links=[
 ['Explain why untreated POME harms a river|Terangkan mengapa POME yang tidak dirawat merosakkan sungai','COD shows how much waste in the water can be oxidised. Microbes use up oxygen in the river while they break such waste down.|COD menunjukkan banyaknya sisa dalam air yang boleh dioksidakan. Mikrob menggunakan oksigen sungai semasa menguraikan sisa seperti ini.'],
 ['Describe how three treatment systems work|Huraikan cara tiga sistem rawatan berfungsi','The 3D models show where the water, gas and sludge go. A reading before and after treatment shows what changed.|Model 3D menunjukkan ke mana air, gas dan enap cemar pergi. Bacaan sebelum dan selepas rawatan menunjukkan apa yang berubah.'],
 ['Choose one for a mill with reasons|Pilih satu untuk kilang dengan alasan','A reason needs a measured number with its unit, and a clear statement of what is still unknown.|Alasan memerlukan nombor yang diukur bersama unitnya, dan kenyataan jelas tentang perkara yang belum diketahui.']
];
