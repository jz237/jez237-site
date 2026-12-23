# survey.sh build | survey.sh PREFIX "cams" [spp] [width]
cd "$(dirname "$0")"; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"
if [ "$1" = build ]; then "$B" -b --factory-startup --disable-autoexec -noaudio -P survey.py -- build 2>&1 | grep -E "Error|rror:|line [0-9]+, in|^    |STAGE|PLACES|CARVED|RADIO|POT|SHELVES|CAN|GEAR"
else "$B" -b ../renders/stage.blend --disable-autoexec -noaudio -P survey.py -- "$@" 2>&1 | grep -E "Error|rror:|line [0-9]+, in"; fi
