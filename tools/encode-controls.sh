#!/bin/bash
# Render in an empty folder adjacent to engineering/ and tools/.
# blender -b -P ../tools/controls.py -- 1440
# blender -b -P ../tools/controls.py -- 1440 motion belt
# blender -b -P ../tools/controls.py -- 1440 motion tiles crank spring switch remote
set -eu
dest=../engineering/ci-
for k in ${STILL-belt remote switch spring crank};do
 ffmpeg -y -loglevel error -i "$k.png" -vf 'format=yuv444p,bilateral=sigmaS=1.6:sigmaR=.09:planes=7,unsharp=5:5:0.35,format=yuv420p' -quality 91 "$dest$k.webp"
 convert "$dest$k.webp" -resize 800x600 -quality 90 "$dest$k-sm.webp"
done
for k in ${MOVIE-belt spring crank switch remote};do
 args=(-framerate 24 -i "$k%04d.png")
 chain='[0:v]'
 if [[ $k != belt ]]; then
  args+=(-framerate 24 -i "$k.png")
  chain='[1:v]loop=loop=35:size=1:start=0,setpts=N/(24*TB)[plate];[plate][0:v]overlay=0:0:shortest=1'
  if [[ $k == remote || $k == switch ]]; then
   args+=(-framerate 24 -i "${k}key%04d.png")
   if [[ $k == remote ]];then xy=760:132;else xy=568:180;fi
   chain+="[body];[body][2:v]overlay=$xy"
  fi
  chain+=','
 fi
 ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${chain}format=yuv420p,gblur=sigma=.8,bilateral=sigmaS=2.3:sigmaR=.14:planes=7,hqdn3d=4:3:4:3,unsharp=5:5:.58,tpad=stop_mode=clone:stop_duration=0.33" -r 24 -c:v libx264 -preset slow -crf 18 -movflags +faststart "$dest$k.mp4"
done
