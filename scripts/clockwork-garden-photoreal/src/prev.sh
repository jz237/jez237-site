# quick look at shots: prev.sh "s1 s2" step [key=value …]
B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; L="$1"; ST="$2"; shift 2
for s in $L; do "$B" -b --factory-startup --disable-autoexec -noaudio -P film.py -- $s 1 999 $ST scale=33 spp=12 out=prev "$@" 2>&1 | grep -E "Error|error:|line [0-9]+, in|STRETCH|CUT|FRAMES" | sed "s/^/$s /" & done; wait
