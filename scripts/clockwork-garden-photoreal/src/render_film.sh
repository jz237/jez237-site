#!/usr/bin/env bash
# Renders the whole film at 1080p, one shot after another. Stop it whenever you like: frames already on disk are skipped next time.
#   bash render_film.sh ["s1 s2 …"] [key=value …]
B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"; cd "$(dirname "$0")"; mkdir -p ../renders/film
L="${1:-s3 s7 s2 s6 s4 s5 s8 s1}"; shift
for s in $L; do "$B" -b --factory-startup --disable-autoexec -noaudio -P film.py -- $s spp=160 nt=.012 "$@" 2>&1 | grep -E --line-buffered "Error|error:|FRAMES|FRAME " | sed -u "s/^/$s /" >> ../renders/film/log.txt; done; echo DONE >> ../renders/film/log.txt
