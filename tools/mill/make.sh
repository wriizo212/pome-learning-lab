# Makes the palm oil mill again: bash tools/mill/make.sh. Needs Blender 5.2 and ffmpeg. The result goes to process/models.
# The shared scripts of tools/nature are used; geo.py here also turns surfaces outward when their outline was given from top to bottom.
cd "$(dirname "$0")"; T=$(cd ..; pwd -W 2>/dev/null || pwd); O=$(cd ../../process/models; pwd); W=$(mktemp -d); cp ../nature/*.py "$W"; cp *.py "$W"; cd "$W"; mkdir -p bake
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "OK\|DONE\|GLB\|rror"; }
for a in C D E; do run bake.py -- millset $a 2048 & done; run export.py -- millset bake/mill1.glb C D E & wait
F="ffmpeg -loglevel error -y"
for a in C D E; do l=$(echo $a | tr CDE cde); for s in 2048:-2k 1024:; do z=${s%%:*}; for k in col rm nor; do q=84; [ $k = nor ] && q=86; [ $k = rm ] && q=78; $F -i bake/$a-$k.png -vf scale=$z:$z:flags=area -c:v libwebp -quality $q -compression_level 6 "$O/mill1-$l-$k${s#*:}.webp" & done; done; done; wait
node "$T/pack-models.cjs" bake/mill1.glb; cp bake/mill1p.glb "$O/"; ls -la "$O"/mill1* | awk '{print $5,$9}'
