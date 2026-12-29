# Makes the crew's clothes, heads and gear again: bash tools/crew/make.sh. Needs Blender 5.2 and ffmpeg. The result goes to process/models.
cd "$(dirname "$0")"; T=$(cd ..; pwd -W 2>/dev/null || pwd); mkdir -p bake; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "OK\|GLB\|rror"; }
for n in trousers sleeve vest; do run drape.py -- $n & done; wait
run crewbake.py -- 2048
cd bake; O=../../../process/models; F="ffmpeg -loglevel error -y"
for s in 2048:-2k 1024:; do z=${s%%:*}; for k in col rm nor; do q=74; [ $k = nor ] && q=76; [ $k = rm ] && q=64; $F -i crew-$k.png -vf scale=$z:$z:flags=area -c:v libwebp -quality $q -compression_level 6 $O/crew1-p-$k${s#*:}.webp & done; done; wait; node "$T/pack-models.cjs" crew1.glb; cp crew1p.glb $O/
