export NODE_PATH=/opt/node22/lib/node_modules
r(){ d=$1; shift; s=$(date +%s); node fr2.js /home/user/hrinsider-autopost/scripts/studio/work/baarish/f/$d "$@"; echo "$d $(( $(date +%s)-s ))s"; }
# out page stage t0 t1 frames width only camFrom camTo
(r s0 steps2.html 0 20 20.93 28 1080 '' 30 30
r s1 steps2.html 1 20 22.63 79 1080 '' 30 30
r s2 steps2.html 2 20 22.0 60 1080 '' 30 30
r s3 steps2.html 3 20 23.2 96 1080 '' 30 30
r weak oweak.html 7 3 6.4 102 1080
r cov steps2.html 7 40 40.1 2 1080 '' 31 31) &
(r hook steps2.html 7 20 23.2 96 1080 '' 24.5 35
r s4 steps2.html 4 20 22.5 75 1080 '' 30 30
r s5 steps2.html 5 20 22.1 63 1080 '' 30 30
r s6 steps2.html 6 20 22.3 69 1080 '' 30 30
r s7 steps2.html 7 20 21.8 54 1080 '' 30 42
r split steps2.html 7 30 32.7 81 1080 '' 32 40
r end steps2.html 7 40 44.6 138 1080 '' 36 45) &
wait; echo ALLDONE
