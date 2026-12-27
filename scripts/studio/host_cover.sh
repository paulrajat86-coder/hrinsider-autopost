# reel src.mp4 cover.jpg outname : holds the cover ~1-1.7 s so a whole second sits well inside it; prints the thumbnail offset
S="$2"; C="$3"; O=/home/user/r/media/$4.mp4; mkdir -p /home/user/r/media
D=$(ffprobe -v error -show_entries stream=duration -select_streams v -of csv=p=0 "$S")
read N H < <(python3 -c "
import math
d=$D; n=math.ceil(d+.35); h=max(1.0,n+.45-d); h=math.ceil(h*30)/30; print(n,round(h,4))")
ffmpeg -y -loglevel error -i "$S" -loop 1 -framerate 30 -t $H -i "$C" -f lavfi -t $H -i anullsrc=r=48000:cl=stereo -filter_complex "[1:v]scale=1080:1920:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p,fps=30[c];[0:v]setsar=1,fps=30[v];[0:a]aresample=48000,aformat=channel_layouts=stereo[a];[v][a][c][2:a]concat=n=2:v=1:a=1[o][p]" -map "[o]" -map "[p]" -c:v libx264 -crf 18 -preset medium -force_key_frames "$D,$N" -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart $O || exit 1
echo "$1 content $D hold $H offset ${N}000 out $(ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $O | tr '\n' ' ') $(stat -c %s $O)"
