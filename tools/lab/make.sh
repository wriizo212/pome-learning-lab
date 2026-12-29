# Makes the front and the roof of the laboratory again: bash tools/lab/make.sh. Needs Blender 5.2 and ffmpeg. The result goes to process/models.
# The shared scripts of tools/nature are used, with geo.py of tools/mill.
cd "$(dirname "$0")"; T=$(cd ..; pwd -W 2>/dev/null || pwd); O=$(cd ../../process/models; pwd); W=$(mktemp -d); cp ../nature/*.py "$W"; cp ../mill/geo.py labset.py "$W"; cd "$W"; mkdir -p bake
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "OK\|DONE\|GLB\|rror"; }
run bake.py -- labset L 2048 & run export.py -- labset bake/lab1.glb L & wait
for s in 2048:-2k 1024:; do z=${s%%:*}; for k in col rm nor; do q=84; [ $k = nor ] && q=86; [ $k = rm ] && q=78; ffmpeg -loglevel error -y -i bake/L-$k.png -vf scale=$z:$z:flags=area -c:v libwebp -quality $q -compression_level 6 "$O/lab1-l-$k${s#*:}.webp"; done; done
node "$T/pack-models.cjs" bake/lab1.glb; cp bake/lab1p.glb "$O/"; ls -la "$O"/lab1* | awk '{print $5,$9}'
