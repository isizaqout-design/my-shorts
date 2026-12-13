#!/bin/bash
# usage: finish.sh <frames_dir> <mix.wav> <out.mp4>  — linear gain to ~-14 LUFS + -1 dBFS limiter, H.264 CRF 17 + AAC, QA
set -e
FR=$1; MIX=$2; OUT=$3
I=$(ffmpeg -hide_banner -i "$MIX" -af loudnorm=I=-14:TP=-1:print_format=json -f null - 2>&1 | grep '"input_i"' | sed 's/[^0-9.-]//g')
G=$(python3 -c "print(round(-14 - float('$I'), 2))")
echo "input ${I} LUFS -> gain ${G} dB"
ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$FR/f%04d.jpg" -i "$MIX" \
  -af "volume=${G}dB,alimiter=limit=0.89:attack=5:release=50:level=false" \
  -c:v libx264 -preset veryfast -crf ${CRF:-17} -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,nb_frames -of compact "$OUT"
echo "--- freeze check (>=0.4 s)"; ffmpeg -hide_banner -i "$OUT" -vf "freezedetect=n=0.002:d=0.4" -map 0:v -f null - 2>&1 | grep -o "freeze_duration: [0-9.]*" || echo "no freezes"
echo "--- black check"; ffmpeg -hide_banner -i "$OUT" -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | grep -o "black_duration:[0-9.]*" || echo "no black frames"
echo "--- loudness"; ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2
ls -la "$OUT"
SZ=$(stat -c %s "$OUT"); if [ $SZ -gt 90000000 ]; then echo "TOO BIG for upload (>90 MB): re-run with CRF=$(( ${CRF:-17} + 6 ))"; fi
