set -eu
mkdir -p assets/gpu
for key in soil_map concrete_map grass_map roadMat_map steel_map cell_map soil_normalMap concrete_normalMap grass_normalMap roadMat_normalMap;do
 src=$(find assets/textures -name "$key.jpg")
 opts="-q 220 -comp_level 2"
 size=1024
 case "$key" in *_normalMap) opts="-uastc -uastc_level 1 -linear";; cell_map) size=2048;; esac
 convert "$src" -resize "${size}x${size}>" -flip -depth 8 PNG24:tmp.png
 "$BASISU" -ktx2 -mipmap $opts -file tmp.png -output_file "assets/gpu/$key.ktx2" > /tmp/encode.log
 rm tmp.png
done
