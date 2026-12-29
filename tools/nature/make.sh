# Makes the ponds, palms, ground, animals and hills again: bash tools/nature/make.sh. Needs Blender 5.2 and ffmpeg. The result goes to process/models.
cd "$(dirname "$0")"; T=$(cd ..; pwd -W 2>/dev/null || pwd); mkdir -p bake; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; run(){ "$B" -b --factory-startup --python "$@" 2>&1 | grep "OK\|DONE\|GLB\|rror"; }
run leaves.py --; run atlas.py --; run ground.py --; run pano.py --
run bake.py -- nature N; run export.py -- nature bake/nature1.glb N
run bake.py -- pondset C; run bake.py -- pondset D; run export.py -- pondset bake/ponds1.glb C D
cd bake; O=../../../process/models; F="ffmpeg -loglevel error -y"
(for s in 2048:-2k 1024:; do $F -i leaf.png -vf scale=${s%%:*}:${s%%:*}:flags=area -c:v libwebp -pix_fmt yuva420p -quality 84 -compression_level 6 $O/nature1-leaf${s#*:}.webp; done) &
(for s in 2048:-2k 1024:; do z=${s%%:*}; $F -i N-col.png -i N-rm.png -filter_complex "[1]extractplanes=r,lutyuv=y='70+val*185/255',format=gbrp[a];[0]format=gbrp[c];[c][a]blend=all_mode=multiply,scale=$z:$z:flags=area" -c:v libwebp -quality 86 -compression_level 6 $O/nature1-n-col${s#*:}.webp; $F -i N-nor.png -vf scale=$z:$z:flags=area -c:v libwebp -quality $([ $z = 2048 ] && echo 86 || echo 88) -compression_level 6 $O/nature1-n-nor${s#*:}.webp; done) &
(for n in turf estate laterite gravel; do $F -i g-$n.png -c:v libwebp -quality 80 -compression_level 6 $O/nature1-$n-2k.webp; $F -i g-$n.png -vf scale=512:512:flags=area -c:v libwebp -quality 80 -compression_level 6 $O/nature1-$n.webp; done) &
(for s in 1:-2k 2:; do k=${s%%:*}; $F -i pano.png -filter_complex "split=2[a][b];[a]crop=4096:448:0:0[x];[b]crop=4096:448:4096:0[y];[x][y]vstack,scale=iw/$k:ih/$k:flags=area" -c:v libwebp -pix_fmt yuva420p -quality 82 -compression_level 6 $O/nature1-view${s#*:}.webp; done) & wait
node "$T/pack-models.cjs" nature1.glb; cp nature1p.glb $O/; ls -la $O/nature1*
cd ..
cd bake; O=../../../process/models; F="ffmpeg -loglevel error -y"
for a in C D; do l=$(echo $a | tr CD cd); for s in 2048:-2k 1024:; do z=${s%%:*}; for k in col rm nor; do q=84; [ $k = nor ] && q=86; [ $k = rm ] && q=78; $F -i $a-$k.png -vf scale=$z:$z:flags=area -c:v libwebp -quality $q -compression_level 6 $O/ponds1-$l-$k${s#*:}.webp & done; done; done; wait
node "$T/pack-models.cjs" ponds1.glb; cp ponds1p.glb $O/; ls -la $O/ponds1* | awk '{print $5,$9}'
