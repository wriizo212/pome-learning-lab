# Makes the cover pictures again: bash tools/scenes/make.sh. Needs Chrome, Node, Blender 5.2, ffmpeg and a graphics card; takes about an hour.
# The page's own 3D worlds are written out as numbers, rebuilt in Blender, drawn by Cycles, graded and packed for the site.
cd "$(dirname "$0")"; mkdir -p dump out; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "^OK\|rror"; }
node dump.cjs plant; node dump.cjs ponds
for s in loji senja pekerja; do run cine.py -- plant $s --w 3840 --spp 144 --tag -hd; done; run cine.py -- ponds kolam --w 3840 --spp 144 --tag -hd
for s in lebar kru; do run cine.py -- plant $s --w 2880 --spp 144 --tag -hd; done
for s in loji senja pekerja kolam lebar kru; do run grade.py -- out/r-$s-hd.png out/g-$s-hd.png; done
bash web.sh
