# POME Lab

An interactive 3D lesson about palm oil mill effluent (POME) for Form 2 students in Malaysian secondary schools. Made for SBV60104 Environmental Technology, Part B.

**Open it:** https://wriizo212.github.io/pome-learning-lab/

Every value in the simulator and the laboratory is invented for class. Nothing here is a plant measurement, a legal limit or proof of compliance.

## How to use it

| I want to | Do this |
|---|---|
| Start for the first time | Watch or skip the film, then choose a door: **Learner**, **Teacher** or **Explore**. `index.html?pintu` opens the doors again, and so does **The three doors** in **More ways**. |
| Show learners how to start | Press **Tutorial** at the top, or open `tutorial.html`. A video of two and a half minutes shows the eight steps of a first lesson and stops four times so that learners can try them. `tutorial.html?langkah=card`, `before`, `mission` or `look` opens one practice. Practice is not kept. |
| Learn how to follow a class | Open `tutorial.html?guru`, or press **Watch the teacher tutorial** on the teacher's page. The video shows eight steps, from making a class to the closing reflection. `guru.html?latihan=make`, `add`, `help` or `reflect` opens one practice with an invented class. Practice is not kept. |
| Learn on your own | Behind **Learner**, press **On my own** and follow the four steps: problem, prediction, lab, result. **Go to the simulator** leaves the steps at any time. The simulator starts with a few choices; **Show all tools** opens the rest. **Easy path** in the top bar opens the steps again. |
| Teach the 40-minute lesson | Press **Start the 40-minute lesson**. The bar keeps the time and gives the quiz before and after. |
| Give a demonstration | Press **Lecturer demo**, or open `?demo=5`, `?demo=8` or `?demo=10`. Nothing done in a demo is saved to a learner. |
| Visit the laboratory | Choose UASB, then **Visit 3D lab**, or open `#lab`. Stations 07 to 14 are inside. |
| Run it with a whole class | Open `guru.html` and make a class. Learners open the link or `kelas.html` with the class code, get a number and an animal, and end with their own result. You see skills, objectives, graphs and groups. **See an example class** shows invented data. Results come in as a file or a short code, or by themselves on the same computer. Nothing is sent to the internet. |
| Play a game with the whole class | Open `permainan.html` on the projector, or **Game for the class** in **More ways**. Choose two to six teams and five or nine rounds. Teams talk, hold up a card (printed, or `kad.html` on a phone), and the teacher taps what they show. Right answers clean one 3D river. Being fast gives nothing. The game asks other questions than the six tasks before and after the lesson. |
| Make your own activity | Open `bina.html`, or the **Activities** tab on the teacher's page. Choose from 18 questions, 6 card sets, 3 mill decisions and the 3D missions, or write your own questions. Set a level and a time limit, then share a link or a QR code. Learners open it on `aktiviti.html`, finish with a result code, and the teacher scans it. The questions travel inside the link and the results stay on the teacher's device, so nothing is sent to a server. The same activity can be played as the class game or printed as a worksheet with answers. |
| Try it with 3 to 5 learners | Open `trial.html#guru`. It has the guide, the observer sheet, the printed forms and the summary. Learners use `trial.html` and a number, not a name. |
| Play | Open **Mill Arcade**. It has three jobs and five games. |
| Collect the work | Press **Learning record**, then print it or save it as PDF or JSON. The JSON file has a learner number, not a name. |
| Work without internet | Visit once with internet. **What works without internet**, at the bottom of the page, shows what is saved and can also save the voices. |

If the picture is slow on a laptop with two graphics chips, open Windows **Settings > System > Display > Graphics**, add the browser and choose **High performance**.

## Cara guna (BM)

- **Tunjuk cara mula kepada murid:** tekan **Tutorial** di bahagian atas, atau buka `tutorial.html`. Video dua setengah minit menunjukkan lapan langkah pelajaran pertama dan berhenti empat kali supaya murid boleh mencuba. Latihan tidak disimpan.
- **Belajar cara mengikuti kelas:** buka `tutorial.html?guru`, atau tekan **Tonton tutorial guru** di pusat guru. Video menunjukkan lapan langkah, dari membuat kelas hingga refleksi penutup. Empat latihan menggunakan kelas rekaan dan tidak disimpan.
- **Kali pertama:** ikut empat langkah: masalah, ramalan, makmal, keputusan. **Terus ke simulator** keluar daripada langkah itu bila-bila masa. Simulator bermula dengan beberapa pilihan sahaja; **Tunjuk semua alat** membuka yang lain. **Laluan mudah** membuka langkah itu semula.
- **Mengajar:** tekan **Mula pelajaran 40 minit**.
- **Demonstrasi:** tekan **Demo pensyarah** dan pilih 5, 8 atau 10 minit. Kerja dalam demo tidak disimpan kepada pelajar. Tekan **Semak komputer ini** sebelum membentang, dan cetak kad demo dari tempat yang sama.
- **Rekod:** tekan **Rekod pembelajaran**, kemudian cetak atau simpan sebagai PDF.
- **Tanpa internet:** buka laman sekali dengan internet. Tekan **Apa yang berfungsi tanpa internet** untuk menyemak.

## For whoever edits the site

There is no build step for the pages. Edit the file, change its `?v=` wherever it is linked, then:

```
git add -- <each changed file>
node tools/build-pwa.cjs
git add -- sw.js offline-files.json
node tools/check.cjs
```

`build-pwa.cjs` reads the files that Git will publish, so run `git add` first. Never edit `sw.js` by hand. Unit tests are the `process/*.test.mjs` files; run each one with `node`.

To undo a release, revert its commits. Do not reset or force-push:

```
git revert --no-edit <last good commit>..HEAD
node tools/build-pwa.cjs
```

See [CHANGELOG.md](CHANGELOG.md) for the versions and [LICENSES.md](LICENSES.md) for the sources of code, models, voices and pictures.
