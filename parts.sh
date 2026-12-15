#!/usr/bin/env bash
set -e
mkdir -p art/parts
part(){
 read w h < <(identify -format "%w %h\n" public/$1.webp)
 coords=$(echo "$3" |awk -v w=$w -v h=$h '{for(i=1;i<=NF;i+=2)printf "%d,%d ", $i*w/100,$(i+1)*h/100}')
 convert public/$1.webp \( -size ${w}x${h} xc:none -fill white -draw "polygon $coords" \) -compose DstIn -composite art/parts/$2.png
}
part d1 armL '0 0 30 0 39 23 36 34 0 34'
part d1 armR '68 0 100 0 100 34 62 33 59 22'
part d1 coat '31 0 66 0 60 23 63 32 100 33 100 100 0 100 0 34 36 33 38 23'
part p2 hand '31 15 35 15 39 30 49 44 56 37 59 52 48 58 44 58 34 36'
part p2 dabBase '0 0 100 0 100 100 0 100 0 57 49 57 58 51 56 38 49 44 38 30 35 16 31 16 35 36 45 57 0 57'
part p0 lean '47 0 100 0 100 66 59 66 45 45'
part p0 base '0 0 48 0 46 45 60 65 100 65 100 100 0 100'
part w2 palms '100 25 70 25 55 37 56 45 100 47'
part w2 chest '0 0 100 0 100 26 72 26 56 37 58 44 100 46 100 100 0 100'
