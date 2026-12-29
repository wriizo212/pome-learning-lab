# Makes the plant model and its textures again: bash tools/plant/make.sh [size] ["C D"]. Needs Blender 5.2 and ffmpeg. The result is in tools/plant/bake; copy plant1* to process/models.
cd "$(dirname "$0")"; T=$(cd ..; pwd -W 2>/dev/null || pwd); mkdir -p bake; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
"$B" -b --factory-startup --python export.py -- bake/plant1.glb 2>&1 | grep GLB
for a in ${2:-C D}; do "$B" -b --factory-startup --python bake.py -- $a ${1:-2048} > bake/$a.txt 2>&1; grep "OK\|DONE\|rror" bake/$a.txt; done
cd bake; for a in C D; do l=$(echo $a | tr CD cd); for k in col nor rm; do q=88; [ $k = nor ] && q=92; [ $k$a = norC ] && q=88; [ $k = rm ] && q=82
 ffmpeg -loglevel error -y -i $a-$k.png -c:v libwebp -quality $q -compression_level 6 plant1-$l-$k-2k.webp & ffmpeg -loglevel error -y -i $a-$k.png -vf scale=1024:1024:flags=area -c:v libwebp -quality $q -compression_level 6 plant1-$l-$k.webp; wait; done; done; node "$T/pack-models.cjs" plant1.glb; ls -la *.webp *.glb | awk '{print $5,$9}'
