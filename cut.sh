set -e
cutart(){
 convert art/$1.png -crop "$2" +repage "${@:4}" -channel A -level 9%,95% +channel -trim +repage -quality 91 public/$3.webp
}
for i in {0..5};do
 x=$((i%2*630)); y=$((i/2*415))
 convert art/land.png -crop 622x404+$((x+4))+$((y+6)) +repage -quality 93 public/l$i.webp
 cutart garden 512x495+$((i%2*512))+$((i/2*500+10)) g$i
 cutart wed 418x627+$((i%3*418))+$((i/3*627)) w$i
done
for i in {0..7};do
 cutart dance 443x443+$((i%4*443))+$((i/4*443)) d$i -bordercolor white -border 2 -fuzz 13% -fill none -draw "alpha 0,0 floodfill"
done
for i in 0 1 2;do cutart pair 1024x510+0+$((i*512)) p$i;done
cutart bird 640x640+0+0 body
cutart bird 610x640+644+0 wing
cutart bird 600x610+0+644 dove
cutart bird 650x610+604+644 cloud
convert public/dove.webp -thumbnail 64x64 public/icon.png
convert brief/references/approved-characters.png -resize '1200x630^' -gravity center -extent 1200x630 public/og.jpg
identify -format '%f %wx%h\n' public/* >docs/inventory.txt
montage public/*.webp -background '#9ba695' -geometry '105x90+1+1' -tile 6x /tmp/m.jpg
cutart rails 1199x380+0+0 rail
cutart rails 1199x245+0+390 lights
cutart rails 1199x305+0+650 branch
cutart rails 1199x305+0+1005 flowers
for f in public/{l?,g?,cloud,rail,lights,branch,flowers}.webp; do convert "$f" -quality 75 "$f";done
for f in public/{wing,body,dove}.webp;do convert "$f" -resize 192 -quality 83 "$f";done
convert art/harbour.png -channel A -level 8%,98% +channel -trim +repage -resize 1440 -quality 79 public/sea.webp
convert public/sea.webp -resize 720 -quality 70 public/bay.webp
