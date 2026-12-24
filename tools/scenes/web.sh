# web.sh [suffix] [folder]: graded pictures -> the site's pictures, large and small
cd "$(dirname "$0")"; S=${1--hd}; O=${2:-../..}; put(){ ffmpeg -loglevel error -y -i out/g-$1$S.png -vf scale=$3:-2:flags=lanczos,format=yuv420p -c:v libwebp -quality $4 -compression_level 6 -preset photo $O/scene-$2.webp; }
put loji plant 1536 80 & put loji plant-s 900 76 & put lebar wide 2200 78 & put lebar wide-s 1300 74 & put kru crew 2200 78 & put kru crew-s 1300 74 & put senja dusk-s 900 76 & wait; ls -la $O/scene-*.webp | awk '{s+=$5;print $5,$9}END{print s}'
