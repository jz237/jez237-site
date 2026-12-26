#!/bin/bash
# three launches at once: title, first half, second half
cd "$(dirname "$0")/.."
X="$*"
(node tools/shot.mjs aerial --cam title --at 0 --out ps-title $X | grep -v powerPref) & (node tools/shot.mjs aerial --at ${A:-1,3,8.4,14,17} --out ps-a $X | grep -v powerPref) & (node tools/shot.mjs aerial --at ${B:-22.6,26,34,39.6,42.8,50} --out ps-b $X | grep -v powerPref) & wait
