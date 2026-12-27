# in.mp4 out.mp4 [start] [end]: slides the follow strip in under the captions; sound copied untouched
A=${3:-3.0}; B=${4:-9.6}; X0=${5:-160}
X="if(lt(t,$A+.35),-900+($X0+900)*(1-pow(1-(t-$A)/.35,3)),if(gt(t,$B-.3),$X0-($X0+900)*pow((t-$B+.3)/.3,2),$X0))"
P="between(t,$A+.8,$A+1.0)+between(t,$A+1.3,$A+1.5)+between(t,$A+3.4,$A+3.6)+between(t,$A+3.9,$A+4.1)"
ffmpeg -y -loglevel error -i "$1" -loop 1 -framerate 30 -t 11 -i $(dirname "$0")/st0.png -loop 1 -framerate 30 -t 11 -i $(dirname "$0")/st1.png -filter_complex "[0:v]setsar=1[v];[v][1:v]overlay=x='$X':y=1586:enable='between(t,$A,$B)*not($P)':eof_action=pass[a];[a][2:v]overlay=x=$X0:y=1586:enable='$P':eof_action=pass,format=yuv420p[o]" -map "[o]" -map 0:a -c:v libx264 -crf 17 -preset medium -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$2"
