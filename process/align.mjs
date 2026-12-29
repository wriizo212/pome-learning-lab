/*
 How the lesson fits together, in one place: each goal, the tasks that practise it, the
 tasks before and after that check it and the part of Rubric B it answers. The rubric names and marks are
 those in the SBV60104 assignment brief. Text is 'English|Bahasa Melayu'.
*/
export const goals=[
 {id:'harm',goal:'Explain why untreated POME harms a river|Terangkan mengapa POME yang tidak dirawat merosakkan sungai',
  tasks:'Start here card; one shift in the mill; brown water incident; stations 08 to 10|Kad Mula di sini; satu syif di kilang; kejadian air perang; stesen 08 hingga 10',
  shows:'Lab readings with units, and the evidence chosen for the incident|Bacaan makmal dengan unit, dan bukti yang dipilih bagi kejadian',quiz:[0,1],kssm:['2.3.5','5.3.4']},
 {id:'systems',goal:'Describe how three treatment systems work|Huraikan cara tiga sistem rawatan berfungsi',
  tasks:'Follow one bunch in the mill; three 3D models; step by step; resource trails; station 13|Ikut satu tandan di kilang; tiga model 3D; langkah demi langkah; jejak sumber; stesen 13',
  shows:'Answers in the 3D models, and readings before and after treatment|Jawapan dalam model 3D, dan bacaan sebelum dan selepas rawatan',quiz:[2,3],kssm:['5.3.1','5.3.4']},
 {id:'choose',goal:'Choose one system for a mill with reasons|Pilih satu sistem untuk kilang dengan alasan',
  tasks:'Saved runs, my graph and a conclusion; decision for the mill manager; station 14|Larian yang disimpan, graf saya dan kesimpulan; keputusan untuk pengurus kilang; stesen 14',
  shows:'A choice, two reasons, one problem and one condition. The teacher reads this part|Satu pilihan, dua sebab, satu masalah dan satu syarat. Guru membaca bahagian ini',quiz:[4,5],kssm:['2.4.1']}
];
// Form 2 Science learning standards, by number. The wording here is ours, shortened from the English DSKP (2016).
export const kssm={
 '2.3.5':'How a change in an ecosystem affects its living things|Kesan perubahan ekosistem kepada hidupan di dalamnya',
 '2.4.1':'People need a stable ecosystem|Manusia memerlukan ekosistem yang stabil',
 '5.3.1':'Ways to purify water|Kaedah membersihkan air',
 '5.3.4':'Keeping water sustainable, including river pollution|Kelestarian air, termasuk pencemaran sungai'
};
// Name, marks, our own description, the evidence to show and the place that shows it.
export const rubric=[
 ['Alignment of learning outcome, environmental problem and activity|Penjajaran hasil pembelajaran, masalah alam sekitar dan aktiviti',3,'One case from the palm to the river. The table below links every goal to a task and a check.|Satu kes dari pokok sawit hingga ke sungai. Jadual di bawah menghubungkan setiap matlamat dengan tugasan dan semakan.','The goal table and the list of activities on this page|Jadual matlamat dan senarai aktiviti di halaman ini','map'],
 ['Appropriateness and integration of digital technology|Kesesuaian dan integrasi teknologi digital',5,'3D models show the inside of a mill, and gas and flow inside tanks. Learners change one value, see the effect and read it in a graph of their own runs.|Model 3D menunjukkan bahagian dalam kilang, serta gas dan aliran di dalam tangki. Pelajar mengubah satu nilai, melihat kesannya dan membacanya dalam graf larian sendiri.','Change a slider and watch the result; open the ponds or the tank|Ubah satu gelangsar dan lihat hasilnya; buka kolam atau tangki','lab'],
 ['Pedagogical design and learner engagement|Reka bentuk pedagogi dan penglibatan pelajar',5,'Predict, investigate, compare, decide, reflect. Mistakes get a hint and can be corrected.|Ramal, siasat, banding, putuskan, refleksi. Kesilapan diberi petunjuk dan boleh dibetulkan.','The four first steps, and the class results below|Empat langkah pertama, dan keputusan kelas di bawah','easy'],
 ['Functionality and usability of digital artefact|Kefungsian dan kebolehgunaan artifak digital',4,'Works in a browser, on phones and offline after the first visit, in Malay and English.|Berfungsi dalam pelayar, pada telefon dan tanpa internet selepas lawatan pertama, dalam BM dan BI.','The BM and EN button, a phone, and the page with the internet off|Butang BM dan EN, telefon, dan laman tanpa internet','offline'],
 ['Demonstration and design rationale|Demonstrasi dan rasional reka bentuk',3,'Lecturer demo of 5 or 8 minutes, with talking notes and a summary of the limits.|Demo pensyarah 5 atau 8 minit, dengan nota bercakap dan rumusan had.','Lecturer demo, 8 minutes|Demo pensyarah, 8 minit','demo']
];
// How many answers were right for each goal. null when an older record had other questions.
export const byGoal=(answers,quiz)=>Array.isArray(answers)&&answers.length===6&&quiz.length?quiz.filter(i=>answers[i]===true).length:null;
