cd "$(dirname "$0")"
V="-c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -g 60 -keyint_min 30 -bf 3 -refs 4 -aq-mode 3 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
one(){ # name height kbit audio
 local s=""; [ $2 = 720 ] && s="-vf scale=1280:720:flags=lanczos"
 ffmpeg -loglevel error -y -r 30 -i out/all.h264 $s $V -b:v $3k -maxrate $(($3*2))k -bufsize $(($3*4))k -pass 1 -passlogfile out/l$2 -an -f null NUL
 ffmpeg -loglevel error -y -r 30 -i out/all.h264 -i audio/mix.wav -map 0:v -map 1:a $s $V -b:v $3k -maxrate $(($3*2))k -bufsize $(($3*4))k -pass 2 -passlogfile out/l$2 -c:a aac -b:a $4k -ar 48000 -movflags +faststart -shortest out/$1; }
one start-1080.mp4 1080 2100 160 & one start-720.mp4 720 850 128 & wait
ls -la out/start-*.mp4; for f in out/start-*.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,color_space -of csv=p=0 $f; done
