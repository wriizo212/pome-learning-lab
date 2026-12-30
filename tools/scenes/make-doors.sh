# Makes the three entrance pictures again: bash tools/scenes/make-doors.sh. Needs dump/plant and dump/ponds (see make.sh), Blender 5.2, a graphics card and Python with Pillow; about ten minutes.
cd "$(dirname "$0")"; mkdir -p out; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "^OK\|rror"; }
python doors-board.py
for s in murid guru teroka; do run cine.py -- plant $s --doors --w 1360 --spp 110 --tag -hd; done; for s in muridL guruL terokaL; do run cine.py -- plant $s --doors --w 2240 --spp 110 --tag -hd; done
for s in murid guru teroka muridL guruL terokaL; do run grade.py -- --sat 1.12 out/r-$s-hd.png out/g-$s-hd.png; done
python doors-pack.py
