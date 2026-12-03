set -e
SP=/tmp/claude-0/-home-user-creez-un-dashboard/13ff135d-6771-56b4-9a9c-73bf367d00ba/scratchpad
cd /home/user/creez_un_dashboard/morocco_video/build
ffmpeg -y -loglevel error -framerate 30 -i $SP/${FR:-frames}/%05d.jpg -i ${NARR:-narration.wav} -i ${MUS:-music.wav} -i ${SFXF:-sfx.wav} \
 -filter_complex "[1:a]aresample=48000,volume=1.5,apad,asplit[n][n2];[2:a]volume=0.55[m];[3:a]volume=0.6[s];[m][n2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[n][md][s]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5,atrim=0:${DUR:-72.259}[a]" \
 -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart ../out/${OUT:-morocco_explainer_9x16}.mp4
