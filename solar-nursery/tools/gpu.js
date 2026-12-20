// Basis Universal, Apache-2.0. Transcode the embedded KTX2 mip chains once.
const basis=await BASIS({wasmBinary:await (await fetch(ASSET.basis)).arrayBuffer()});
basis.initializeBasis();
const formats=renderer.extensions.has('EXT_texture_compression_bptc')?[6,THREE.RGBA_BPTC_Format]:
 renderer.extensions.has('WEBGL_compressed_texture_astc')?[10,THREE.RGBA_ASTC_4x4_Format]:
 renderer.extensions.has('WEBGL_compressed_texture_etc')?[0,THREE.RGB_ETC2_Format]:
 renderer.extensions.has('WEBGL_compressed_texture_s3tc')?[2,THREE.RGB_S3TC_DXT1_Format]:[13,null];
const gpuFiles=new Set(Object.keys(MANIFEST).filter(k=>MANIFEST[k].path.endsWith('.ktx2')).map(k=>ASSET[k]));
const loadImage=photoLoader.load.bind(photoLoader);
photoLoader.load=function(url,done,progress,fail){
 if(!gpuFiles.has(url))return loadImage(url,done,progress,fail);
 assetManager.itemStart(url);
 fetch(url).then(r=>r.arrayBuffer()).then(buffer=>{
  const file=new basis.KTX2File(new Uint8Array(buffer));
  try{
   if(!file.isValid()||!file.startTranscoding())throw Error('Invalid KTX2');
   const [code,format]=formats,levels=[];
   for(let i=0;i<file.getLevels();i++){
    const data=new Uint8Array(file.getImageTranscodedSizeInBytes(i,0,0,code));
    if(!file.transcodeImage(data,i,0,0,code,0,-1,-1))throw Error('KTX2 decode failed');
    levels.push({data,width:Math.max(1,file.getWidth()>>i),height:Math.max(1,file.getHeight()>>i)});
   }
   const {width,height,data}=levels[0];
   const texture=format?new THREE.CompressedTexture(levels,width,height,format):new THREE.DataTexture(data,width,height);
   if(!format)texture.mipmaps=levels;
   texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
   texture.needsUpdate=true;done(texture);
  }finally{file.close();file.delete()}
 }).catch(e=>{console.error(e);assetManager.itemError(url);fail?.(e)}).finally(()=>assetManager.itemEnd(url));
};
