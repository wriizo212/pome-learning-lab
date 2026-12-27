// Text for the newer stations is written once as 'English|Bahasa Melayu'.
// Before the language file is ready the saved choice counts, and Bahasa Melayu when there is none.
export const malay=()=>{const w=globalThis.window;if(!w)return false;if(w.pomeLang)return w.pomeLang()==='ms';try{return (localStorage.getItem('pome-lang')||'ms')==='ms'}catch{return true}};
export const pick=(text,ms=malay())=>{const i=text.indexOf('|');return i<0?text:ms?text.slice(i+1):text.slice(0,i)};
// What Nadia said when a step ended, by voice clip. Shown in the evidence book.
export const comments={
 'settle-10':'Good comparison. The gap shows how much the settled volumes differ, not which sample is safer.|Perbandingan yang baik. Jurang ini menunjukkan beza isi padu enapan, bukan sampel mana lebih selamat.',
 'settle-11':'Notice how the gap changes over time. Try the next pair to test your prediction.|Perhatikan jurang itu berubah mengikut masa. Cuba pasangan seterusnya untuk menguji ramalan anda.',
 'light-7':'We measured how much light passed through. COD needs its own test.|Kita mengukur cahaya yang menembusi sampel. COD memerlukan ujian sendiri.',
 'records-6':'The clearer sample had higher COD. Dissolved material can still add to that result.|Sampel yang lebih jernih mempunyai COD lebih tinggi. Bahan terlarut masih boleh menambah bacaan itu.',
 'records-7':'The clearer sample had lower COD this time. Another pair could show the opposite.|Kali ini sampel yang lebih jernih mempunyai COD lebih rendah. Pasangan lain mungkin sebaliknya.',
 'handover-4':'A good record links each result to the right sample.|Rekod yang baik menghubungkan setiap keputusan dengan sampel yang betul.'
};
export const lines={
 book:[
  "This is your evidence book. It keeps your predictions, your readings and my comments together.|Ini buku bukti anda. Ramalan, bacaan dan ulasan saya disimpan bersama di sini.",
  "You have an unfinished pair. You can carry on from the next test.|Ada satu pasangan yang belum siap. Anda boleh sambung dari ujian seterusnya.",
  "Your book is empty. Start with two samples in the settling lab.|Buku anda masih kosong. Mulakan dengan dua sampel di makmal enapan.",
  "Your practice records are cleared. Any Field Shift tickets are still here.|Rekod latihan sudah dipadam. Tiket Field Shift masih disimpan."
 ],
 tune:[
  "The beam is blocked, so this needle should rest at zero. Where is it resting? Predict what it will do with the control sample.|Cahaya dihalang, jadi jarum sepatutnya berada pada sifar. Di manakah jarum itu? Ramalkan bacaannya dengan sampel kawalan.",
  "Let's load the control. Its label tells us the reading we should get.|Mari masukkan sampel kawalan. Labelnya menunjukkan bacaan yang sepatutnya.",
  "Your prediction was right. A meter that starts away from zero carries that error into every reading.|Ramalan anda betul. Meter yang tidak bermula pada sifar membawa ralat itu ke setiap bacaan.",
  "Not this time. Look at where the needle started. That error is carried into every reading.|Bukan kali ini. Lihat di mana jarum bermula. Ralat itu dibawa ke setiap bacaan.",
  "Turn the knob until the needle points inside the green band.|Pusing tombol sehingga jarum berada dalam jalur hijau.",
  "Not yet. The needle is still outside the green band.|Belum lagi. Jarum masih di luar jalur hijau.",
  "The needle is inside the band. Now let's check it with a different control sample.|Jarum sudah berada dalam jalur. Sekarang kita semak dengan sampel kawalan yang lain.",
  "How far is the needle from the number on this label?|Berapakah jarak jarum daripada nombor pada label ini?",
  "The difference is within two units, so the meter passes this game's check. It says nothing about real water samples.|Bezanya dalam dua unit, jadi meter ini lulus semakan permainan. Ia tidak menerangkan apa-apa tentang sampel air sebenar.",
  "Look at the label and the needle again. Subtract the smaller number from the larger one.|Lihat label dan jarum sekali lagi. Tolak nombor kecil daripada nombor besar.",
  "This one was close enough from the start. We don't adjust a meter that already reads within the band.|Meter ini sudah cukup tepat dari awal. Kita tidak melaras meter yang bacaannya sudah berada dalam jalur."
 ],
 check:[
  "Four records belong to one sample. Scan each one before we trust the result.|Empat rekod ini milik satu sampel. Imbas setiap satu sebelum kita mempercayai keputusannya.",
  "All four are scanned. Does one of them not match? They may also all be fine.|Keempat-empatnya sudah diimbas. Adakah satu yang tidak sepadan? Mungkin juga semuanya betul.",
  "Compare them again. Check the code, the report number, the units and the time.|Bandingkan semula. Semak kod, nombor laporan, unit dan masa.",
  "You found it. What's wrong with this record?|Anda menemuinya. Apakah yang tidak kena dengan rekod ini?",
  "Look at that record again. Compare it with the one next to it.|Lihat rekod itu semula. Bandingkan dengan rekod di sebelahnya.",
  "Everything matches. What should we do with this result?|Semuanya sepadan. Apa yang patut kita buat dengan keputusan ini?",
  "So what should we do with this result?|Jadi, apa yang patut kita buat dengan keputusan ini?",
  "Accepted. The code, units, times and report numbers all agree.|Diterima. Kod, unit, masa dan nombor laporan semuanya sepadan.",
  "I'll ask for a check. The original slips stay as they are, and our note goes beside them.|Saya akan minta semakan. Slip asal tidak diubah, dan nota kita diletakkan di sebelahnya.",
  "Think about what you found. Would you rely on this result?|Fikirkan apa yang anda temui. Adakah anda yakin dengan keputusan ini?"
 ],
 flow:[
  "Read the tag on each card. Which reading was taken before treatment?|Baca tag pada setiap kad. Bacaan manakah yang diambil sebelum rawatan?",
  "Read the tags again. One pipe carries water into the basin, and the other carries it out.|Baca tag itu semula. Satu paip membawa air masuk ke tangki, dan satu lagi membawanya keluar.",
  "Both cards are in place. Can we work out a percentage change from them?|Kedua-dua kad sudah di tempatnya. Bolehkah kita kira peratus perubahannya?",
  "Check the inlet first. We need two readings, and we can't divide by zero.|Semak bacaan masuk dahulu. Kita perlukan dua bacaan, dan kita tidak boleh membahagi dengan sifar.",
  "Subtract the outlet from the inlet. Divide by the inlet, then multiply by one hundred.|Tolak bacaan keluar daripada bacaan masuk. Bahagi dengan bacaan masuk, kemudian darab dengan seratus.",
  "Try again. Always divide by the inlet reading.|Cuba lagi. Bahagi dengan bacaan masuk setiap kali.",
  "Now explain it. Which sentence fits the evidence?|Sekarang terangkan. Ayat manakah yang sepadan dengan bukti?",
  "That goes further than our readings. Say only what these two numbers show.|Itu melebihi bacaan kita. Nyatakan hanya apa yang ditunjukkan oleh dua nombor ini.",
  "Well explained. You kept your conclusion to this process and this test.|Penerangan yang baik. Kesimpulan anda terhad kepada proses dan ujian ini.",
  "The reading went up, so this is an increase. We don't report it as a reduction.|Bacaan meningkat, jadi ini ialah peningkatan. Kita tidak melaporkannya sebagai pengurangan.",
  "Right. One reading is missing, so we ask for it before we calculate.|Betul. Satu bacaan tiada, jadi kita minta bacaan itu sebelum mengira.",
  "Right. We can't divide by an inlet of zero. We report both readings instead.|Betul. Kita tidak boleh membahagi dengan bacaan masuk sifar. Kita laporkan kedua-dua bacaan sahaja.",
  "Exactly. These slips came from two separate samples. Nothing shows that one flowed into the other.|Tepat. Slip ini daripada dua sampel berasingan. Tiada bukti satu mengalir ke dalam yang lain.",
  "Look for proof that both cards come from the same process. A and B are only sample names.|Cari bukti bahawa kedua-dua kad daripada proses yang sama. A dan B hanyalah nama sampel."
 ],
 viva:[
  "Let's talk through what you found. I'll ask about two pairs of samples. Use the record beside me.|Mari kita bincangkan apa yang anda temui. Saya akan bertanya tentang dua pasangan sampel. Gunakan rekod di sebelah saya.",
  "I don't have your finished record for this pair, so I'll use an example. It isn't your result.|Saya belum ada rekod siap anda untuk pasangan ini, jadi saya guna contoh. Ini bukan keputusan anda.",
  "Before you printed the reports, you made a prediction. Did the chemical oxygen demand match it?|Sebelum mencetak laporan, anda membuat ramalan. Adakah bacaan COD sepadan dengannya?",
  "Look at the two reports. Which sample had the lower chemical oxygen demand?|Lihat dua laporan ini. Sampel manakah mempunyai COD lebih rendah?",
  "Sample B let more light through than sample A. How did its chemical oxygen demand compare?|Sampel B membenarkan lebih banyak cahaya menembusinya berbanding sampel A. Bagaimanakah pula CODnya?",
  "Sample C let more light through than sample D. How did its chemical oxygen demand compare?|Sampel C membenarkan lebih banyak cahaya menembusinya berbanding sampel D. Bagaimanakah pula CODnya?",
  "Someone says clear water always has a low chemical oxygen demand. What do A and B tell us?|Seseorang berkata air jernih sentiasa mempunyai COD rendah. Apakah yang ditunjukkan oleh A dan B?",
  "This time the clearer sample also had the lower result. What can we safely conclude?|Kali ini sampel yang lebih jernih juga mempunyai COD lebih rendah. Apakah kesimpulan yang boleh kita buat?",
  "Good. You used the numbers in the record to answer.|Bagus. Anda menggunakan nombor dalam rekod untuk menjawab.",
  "Go back to the record. Find the row for the test I asked about.|Rujuk rekod itu semula. Cari baris untuk ujian yang saya tanya.",
  "Compare only the C O D row. The smaller number is the lower result.|Bandingkan baris COD sahaja. Nombor yang lebih kecil ialah bacaan lebih rendah.",
  "Light and C O D are in separate rows. Read one row at a time.|Cahaya dan COD berada dalam baris berasingan. Baca satu baris pada satu masa.",
  "One pair can support an idea. It can't prove that idea for every sample.|Satu pasangan boleh menyokong sesuatu idea. Ia tidak boleh membuktikannya untuk semua sampel.",
  "Let's mark this one to try again. Here is the answer.|Kita tandakan soalan ini untuk dicuba semula. Ini jawapannya.",
  "You explained your evidence clearly. Keep asking what each test can and can't tell us.|Anda menerangkan bukti dengan jelas. Teruskan bertanya apa yang boleh dan tidak boleh ditunjukkan oleh setiap ujian.",
  "You're getting there. Repeat the experiments on this list, then come back and talk to me again.|Anda semakin baik. Ulang eksperimen dalam senarai ini, kemudian kembali berbincang dengan saya."
 ]
};
// The caption keeps the abbreviation; the voice clip spells it out.
export const caption=text=>text.replace(/C O D/g,'COD');
