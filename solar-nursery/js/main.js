// Agrivoltaic Solar Nursery walkthrough - application module.
// Extracted from solar_nursery_walkthrough.html; see README.md for structure.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import {preloadAssets} from './preload.js';
import MANIFEST from './asset-manifest.js';
// Download every model, texture and geometry file in parallel before the scene is
// built; the loading bar follows the bytes actually received (0-70 %).
const {url:ASSET,json:GEO}=await preloadAssets(MANIFEST,new URL('../',import.meta.url));
document.querySelector('#settingsToggle').onclick=()=>{document.body.classList.remove('clean');document.body.classList.toggle('settings');document.exitPointerLock?.()};document.querySelector('#closeSettings').onclick=()=>document.body.classList.remove('settings');document.querySelector('#cleanToggle').onclick=()=>{document.body.classList.toggle('clean');document.body.classList.remove('settings');document.querySelector('#cleanToggle').textContent=document.body.classList.contains('clean')?'Show controls':'Immersive'};document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('settings','clean');void 0}});

// Shared soil/compost maps (loaded once, cloned per material).
const asset_0=ASSET.soil_map;
const asset_1=ASSET.soil_normalMap;
const asset_2=ASSET.soil_roughnessMap;
const viewport=document.querySelector('#viewport'),prompt=document.querySelector('#prompt'),crosshair=document.querySelector('#crosshair'),status=document.querySelector('#status'),measurePanel=document.querySelector('#measurePanel');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb9cbd0);scene.fog=new THREE.Fog(0xb9cbd0,145,330);
const camera=new THREE.PerspectiveCamera(65,1,.1,600);camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;viewport.prepend(renderer.domElement);
let renderDirty=true;function requestRender(){renderDirty=true;}
function invalidateShadows(){renderer.shadowMap.needsUpdate=true;requestRender();}
const ambient=new THREE.HemisphereLight(0xe7f0f0,0x64604b,1.55);scene.add(ambient);
const sun=new THREE.DirectionalLight(0xfff1d9,2.15);sun.position.set(-45,85,35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
// Procedural photographic surface maps: irregular color/noise rather than flat game-like materials.
function noiseTexture(base,spots,count=18000,size=1024){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,size,size);for(let i=0;i<count;i++){const r=spots[0]+Math.random()*spots[1],a=.025+Math.random()*.12;x.globalAlpha=a;x.fillStyle=Math.random()>.5?spots[2]:spots[3];x.beginPath();x.arc(Math.random()*size,Math.random()*size,r,0,Math.PI*2);x.fill()}x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const grassMap=noiseTexture('#697d4e',[.4,3,'#b2a36b','#263f2d'],24000),dirtMap=noiseTexture('#8b8068',[.5,5,'#b9a987','#514838'],18000),roadMap=noiseTexture('#77766e',[.3,2,'#b2aea0','#343a38'],22000),panelMap=noiseTexture('#142f43',[.2,1.3,'#78909a','#071a2b'],10000);
const grass= new THREE.MeshStandardMaterial({map:grassMap,bumpMap:grassMap,bumpScale:.09,color:0xffffff,roughness:1}),grass2=mat(0x78845a),soil=new THREE.MeshStandardMaterial({map:dirtMap,bumpMap:dirtMap,bumpScale:.07,roughness:1}),steel=mat(0x626966,.83,.48),steelLight=mat(0x9da29c,.72,.38),dark=mat(0x142c3c,.5,.35),cell=new THREE.MeshStandardMaterial({map:panelMap,color:0x9bb0bd,roughness:.72,metalness:.12}),roadMat=new THREE.MeshStandardMaterial({map:roadMap,bumpMap:roadMap,bumpScale:.06,roughness:1}),concrete=mat(0x85847b,.95),white=mat(0xe7e3d7),blue=mat(0x397ca0);
const geometryCache=new Map();
function cachedGeometry(C,...args){const key=C.name+':'+args.join(',');let g=geometryCache.get(key);if(!g){g=new C(...args);geometryCache.set(key,g);}return g;}
function box(w,h,d,material,x,y,z,cast=true){const m=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
function beam(a,b,r,material=steel){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const m=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,v.length(),8),material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=true;scene.add(m);return m}
let metricUnits=false;function unitText(t){return metricUnits?t.replace(/(\d+(?:\.\d+)?)\s*ft²/g,(_,n)=>(Number(n)*.09290304).toFixed(3)+' m²').replace(/(\d+(?:\.\d+)?)\s*ft\b/g,(_,n)=>(Number(n)*.3048).toFixed(2)+' m').replace(/(\d+(?:\.\d+)?)\s*in\b/g,(_,n)=>(Number(n)*2.54).toFixed(1)+' cm'):t;}let solidLabels=true;const labelBackground=()=>solidLabels?'#26343b':'#26343b99';const labelTextures=new Map();function textSprite(text,color='#ffffff',bg='#12232bdd'){if(text!=='Climate estimate'&&labelTextures.has(text))return new THREE.Sprite(new THREE.SpriteMaterial({map:labelTextures.get(text),depthTest:true,depthWrite:false,transparent:true,alphaTest:.02,toneMapped:false}));const c=document.createElement('canvas');c.width=512;c.height=100;const x=c.getContext('2d');x.fillStyle=bg;x.beginPath();x.roundRect(4,4,504,92,16);x.fill();x.font='bold 30px Arial, sans-serif';x.textAlign='center';x.fillStyle=color;x.fillText(unitText(text),256,64,490);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.userData.labelText=text;if(text!=='Climate estimate')labelTextures.set(text,tex);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:true,depthWrite:false,transparent:true,alphaTest:.02,toneMapped:false}));s.scale.set(12,2.35,1);return s}
// Public-domain photographic PBR textures; procedural fallback if unavailable.
const assetManager=new THREE.LoadingManager();let assetsFinished=false,assetErrors=0;const loadStage=document.getElementById('loadStage'),loadBar=document.getElementById('loadBar');assetManager.onStart=()=>{assetsFinished=false;};assetManager.onProgress=(url,n,total)=>{loadBar.value=Math.max(loadBar.value,70+15*n/total);loadStage.textContent=`Decoding models and textures… ${n}/${total}`;};assetManager.onError=()=>{assetErrors++;};assetManager.onLoad=()=>{assetsFinished=true;};const photoLoader=new THREE.TextureLoader(assetManager);photoLoader.setCrossOrigin('anonymous');

var BASIS = (function() {
  var _scriptDir = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : undefined;
  if (typeof __filename !== 'undefined') _scriptDir = _scriptDir || __filename;
  return (
function(BASIS) {
  BASIS = BASIS || {};

var Module=typeof BASIS!=="undefined"?BASIS:{};var readyPromiseResolve,readyPromiseReject;Module["ready"]=new Promise(function(resolve,reject){readyPromiseResolve=resolve;readyPromiseReject=reject});var moduleOverrides={};var key;for(key in Module){if(Module.hasOwnProperty(key)){moduleOverrides[key]=Module[key]}}var arguments_=[];var thisProgram="./this.program";var quit_=function(status,toThrow){throw toThrow};var ENVIRONMENT_IS_WEB=false;var ENVIRONMENT_IS_WORKER=false;var ENVIRONMENT_IS_NODE=false;var ENVIRONMENT_IS_SHELL=false;ENVIRONMENT_IS_WEB=typeof window==="object";ENVIRONMENT_IS_WORKER=typeof importScripts==="function";ENVIRONMENT_IS_NODE=typeof process==="object"&&typeof process.versions==="object"&&typeof process.versions.node==="string";ENVIRONMENT_IS_SHELL=!ENVIRONMENT_IS_WEB&&!ENVIRONMENT_IS_NODE&&!ENVIRONMENT_IS_WORKER;var scriptDirectory="";function locateFile(path){if(Module["locateFile"]){return Module["locateFile"](path,scriptDirectory)}return scriptDirectory+path}var read_,readAsync,readBinary,setWindowTitle;var nodeFS;var nodePath;if(ENVIRONMENT_IS_NODE){if(ENVIRONMENT_IS_WORKER){scriptDirectory=require("path").dirname(scriptDirectory)+"/"}else{scriptDirectory=__dirname+"/"}read_=function shell_read(filename,binary){if(!nodeFS)nodeFS=require("fs");if(!nodePath)nodePath=require("path");filename=nodePath["normalize"](filename);return nodeFS["readFileSync"](filename,binary?null:"utf8")};readBinary=function readBinary(filename){var ret=read_(filename,true);if(!ret.buffer){ret=new Uint8Array(ret)}assert(ret.buffer);return ret};if(process["argv"].length>1){thisProgram=process["argv"][1].replace(/\\/g,"/")}arguments_=process["argv"].slice(2);process["on"]("uncaughtException",function(ex){if(!(ex instanceof ExitStatus)){throw ex}});process["on"]("unhandledRejection",abort);quit_=function(status){process["exit"](status)};Module["inspect"]=function(){return"[Emscripten Module object]"}}else if(ENVIRONMENT_IS_SHELL){if(typeof read!="undefined"){read_=function shell_read(f){return read(f)}}readBinary=function readBinary(f){var data;if(typeof readbuffer==="function"){return new Uint8Array(readbuffer(f))}data=read(f,"binary");assert(typeof data==="object");return data};if(typeof scriptArgs!="undefined"){arguments_=scriptArgs}else if(typeof arguments!="undefined"){arguments_=arguments}if(typeof quit==="function"){quit_=function(status){quit(status)}}if(typeof print!=="undefined"){if(typeof console==="undefined")console={};console.log=print;console.warn=console.error=typeof printErr!=="undefined"?printErr:print}}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){if(ENVIRONMENT_IS_WORKER){scriptDirectory=self.location.href}else if(typeof document!=="undefined"&&document.currentScript){scriptDirectory=document.currentScript.src}if(_scriptDir){scriptDirectory=_scriptDir}if(scriptDirectory.indexOf("blob:")!==0){scriptDirectory=scriptDirectory.substr(0,scriptDirectory.lastIndexOf("/")+1)}else{scriptDirectory=""}{read_=function shell_read(url){var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.send(null);return xhr.responseText};if(ENVIRONMENT_IS_WORKER){readBinary=function readBinary(url){var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.responseType="arraybuffer";xhr.send(null);return new Uint8Array(xhr.response)}}readAsync=function readAsync(url,onload,onerror){var xhr=new XMLHttpRequest;xhr.open("GET",url,true);xhr.responseType="arraybuffer";xhr.onload=function xhr_onload(){if(xhr.status==200||xhr.status==0&&xhr.response){onload(xhr.response);return}onerror()};xhr.onerror=onerror;xhr.send(null)}}setWindowTitle=function(title){document.title=title}}else{}var out=Module["print"]||console.log.bind(console);var err=Module["printErr"]||console.warn.bind(console);for(key in moduleOverrides){if(moduleOverrides.hasOwnProperty(key)){Module[key]=moduleOverrides[key]}}moduleOverrides=null;if(Module["arguments"])arguments_=Module["arguments"];if(Module["thisProgram"])thisProgram=Module["thisProgram"];if(Module["quit"])quit_=Module["quit"];var tempRet0=0;var setTempRet0=function(value){tempRet0=value};var wasmBinary;if(Module["wasmBinary"])wasmBinary=Module["wasmBinary"];var noExitRuntime;if(Module["noExitRuntime"])noExitRuntime=Module["noExitRuntime"];if(typeof WebAssembly!=="object"){abort("no native wasm support detected")}var wasmMemory;var ABORT=false;var EXITSTATUS;function assert(condition,text){if(!condition){abort("Assertion failed: "+text)}}var UTF8Decoder=typeof TextDecoder!=="undefined"?new TextDecoder("utf8"):undefined;function UTF8ArrayToString(heap,idx,maxBytesToRead){var endIdx=idx+maxBytesToRead;var endPtr=idx;while(heap[endPtr]&&!(endPtr>=endIdx))++endPtr;if(endPtr-idx>16&&heap.subarray&&UTF8Decoder){return UTF8Decoder.decode(heap.subarray(idx,endPtr))}else{var str="";while(idx<endPtr){var u0=heap[idx++];if(!(u0&128)){str+=String.fromCharCode(u0);continue}var u1=heap[idx++]&63;if((u0&224)==192){str+=String.fromCharCode((u0&31)<<6|u1);continue}var u2=heap[idx++]&63;if((u0&240)==224){u0=(u0&15)<<12|u1<<6|u2}else{u0=(u0&7)<<18|u1<<12|u2<<6|heap[idx++]&63}if(u0<65536){str+=String.fromCharCode(u0)}else{var ch=u0-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}}}return str}function UTF8ToString(ptr,maxBytesToRead){return ptr?UTF8ArrayToString(HEAPU8,ptr,maxBytesToRead):""}function stringToUTF8Array(str,heap,outIdx,maxBytesToWrite){if(!(maxBytesToWrite>0))return 0;var startIdx=outIdx;var endIdx=outIdx+maxBytesToWrite-1;for(var i=0;i<str.length;++i){var u=str.charCodeAt(i);if(u>=55296&&u<=57343){var u1=str.charCodeAt(++i);u=65536+((u&1023)<<10)|u1&1023}if(u<=127){if(outIdx>=endIdx)break;heap[outIdx++]=u}else if(u<=2047){if(outIdx+1>=endIdx)break;heap[outIdx++]=192|u>>6;heap[outIdx++]=128|u&63}else if(u<=65535){if(outIdx+2>=endIdx)break;heap[outIdx++]=224|u>>12;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63}else{if(outIdx+3>=endIdx)break;heap[outIdx++]=240|u>>18;heap[outIdx++]=128|u>>12&63;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63}}heap[outIdx]=0;return outIdx-startIdx}function stringToUTF8(str,outPtr,maxBytesToWrite){return stringToUTF8Array(str,HEAPU8,outPtr,maxBytesToWrite)}function lengthBytesUTF8(str){var len=0;for(var i=0;i<str.length;++i){var u=str.charCodeAt(i);if(u>=55296&&u<=57343)u=65536+((u&1023)<<10)|str.charCodeAt(++i)&1023;if(u<=127)++len;else if(u<=2047)len+=2;else if(u<=65535)len+=3;else len+=4}return len}var UTF16Decoder=typeof TextDecoder!=="undefined"?new TextDecoder("utf-16le"):undefined;function UTF16ToString(ptr,maxBytesToRead){var endPtr=ptr;var idx=endPtr>>1;var maxIdx=idx+maxBytesToRead/2;while(!(idx>=maxIdx)&&HEAPU16[idx])++idx;endPtr=idx<<1;if(endPtr-ptr>32&&UTF16Decoder){return UTF16Decoder.decode(HEAPU8.subarray(ptr,endPtr))}else{var str="";for(var i=0;!(i>=maxBytesToRead/2);++i){var codeUnit=HEAP16[ptr+i*2>>1];if(codeUnit==0)break;str+=String.fromCharCode(codeUnit)}return str}}function stringToUTF16(str,outPtr,maxBytesToWrite){if(maxBytesToWrite===undefined){maxBytesToWrite=2147483647}if(maxBytesToWrite<2)return 0;maxBytesToWrite-=2;var startPtr=outPtr;var numCharsToWrite=maxBytesToWrite<str.length*2?maxBytesToWrite/2:str.length;for(var i=0;i<numCharsToWrite;++i){var codeUnit=str.charCodeAt(i);HEAP16[outPtr>>1]=codeUnit;outPtr+=2}HEAP16[outPtr>>1]=0;return outPtr-startPtr}function lengthBytesUTF16(str){return str.length*2}function UTF32ToString(ptr,maxBytesToRead){var i=0;var str="";while(!(i>=maxBytesToRead/4)){var utf32=HEAP32[ptr+i*4>>2];if(utf32==0)break;++i;if(utf32>=65536){var ch=utf32-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}else{str+=String.fromCharCode(utf32)}}return str}function stringToUTF32(str,outPtr,maxBytesToWrite){if(maxBytesToWrite===undefined){maxBytesToWrite=2147483647}if(maxBytesToWrite<4)return 0;var startPtr=outPtr;var endPtr=startPtr+maxBytesToWrite-4;for(var i=0;i<str.length;++i){var codeUnit=str.charCodeAt(i);if(codeUnit>=55296&&codeUnit<=57343){var trailSurrogate=str.charCodeAt(++i);codeUnit=65536+((codeUnit&1023)<<10)|trailSurrogate&1023}HEAP32[outPtr>>2]=codeUnit;outPtr+=4;if(outPtr+4>endPtr)break}HEAP32[outPtr>>2]=0;return outPtr-startPtr}function lengthBytesUTF32(str){var len=0;for(var i=0;i<str.length;++i){var codeUnit=str.charCodeAt(i);if(codeUnit>=55296&&codeUnit<=57343)++i;len+=4}return len}function alignUp(x,multiple){if(x%multiple>0){x+=multiple-x%multiple}return x}var buffer,HEAP8,HEAPU8,HEAP16,HEAPU16,HEAP32,HEAPU32,HEAPF32,HEAPF64;function updateGlobalBufferAndViews(buf){buffer=buf;Module["HEAP8"]=HEAP8=new Int8Array(buf);Module["HEAP16"]=HEAP16=new Int16Array(buf);Module["HEAP32"]=HEAP32=new Int32Array(buf);Module["HEAPU8"]=HEAPU8=new Uint8Array(buf);Module["HEAPU16"]=HEAPU16=new Uint16Array(buf);Module["HEAPU32"]=HEAPU32=new Uint32Array(buf);Module["HEAPF32"]=HEAPF32=new Float32Array(buf);Module["HEAPF64"]=HEAPF64=new Float64Array(buf)}var INITIAL_MEMORY=Module["INITIAL_MEMORY"]||16777216;var wasmTable;var __ATPRERUN__=[];var __ATINIT__=[];var __ATMAIN__=[];var __ATPOSTRUN__=[];var runtimeInitialized=false;function preRun(){if(Module["preRun"]){if(typeof Module["preRun"]=="function")Module["preRun"]=[Module["preRun"]];while(Module["preRun"].length){addOnPreRun(Module["preRun"].shift())}}callRuntimeCallbacks(__ATPRERUN__)}function initRuntime(){runtimeInitialized=true;callRuntimeCallbacks(__ATINIT__)}function preMain(){callRuntimeCallbacks(__ATMAIN__)}function postRun(){if(Module["postRun"]){if(typeof Module["postRun"]=="function")Module["postRun"]=[Module["postRun"]];while(Module["postRun"].length){addOnPostRun(Module["postRun"].shift())}}callRuntimeCallbacks(__ATPOSTRUN__)}function addOnPreRun(cb){__ATPRERUN__.unshift(cb)}function addOnPostRun(cb){__ATPOSTRUN__.unshift(cb)}var runDependencies=0;var runDependencyWatcher=null;var dependenciesFulfilled=null;function addRunDependency(id){runDependencies++;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}}function removeRunDependency(id){runDependencies--;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}if(runDependencies==0){if(runDependencyWatcher!==null){clearInterval(runDependencyWatcher);runDependencyWatcher=null}if(dependenciesFulfilled){var callback=dependenciesFulfilled;dependenciesFulfilled=null;callback()}}}Module["preloadedImages"]={};Module["preloadedAudios"]={};function abort(what){if(Module["onAbort"]){Module["onAbort"](what)}what+="";err(what);ABORT=true;EXITSTATUS=1;what="abort("+what+"). Build with -s ASSERTIONS=1 for more info.";var e=new WebAssembly.RuntimeError(what);readyPromiseReject(e);throw e}function hasPrefix(str,prefix){return String.prototype.startsWith?str.startsWith(prefix):str.indexOf(prefix)===0}var dataURIPrefix="data:application/octet-stream;base64,";function isDataURI(filename){return hasPrefix(filename,dataURIPrefix)}var fileURIPrefix="file://";function isFileURI(filename){return hasPrefix(filename,fileURIPrefix)}var wasmBinaryFile="basis_transcoder.wasm";if(!isDataURI(wasmBinaryFile)){wasmBinaryFile=locateFile(wasmBinaryFile)}function getBinary(){try{if(wasmBinary){return new Uint8Array(wasmBinary)}if(readBinary){return readBinary(wasmBinaryFile)}else{throw"both async and sync fetching of the wasm failed"}}catch(err){abort(err)}}function getBinaryPromise(){if(!wasmBinary&&(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER)&&typeof fetch==="function"&&!isFileURI(wasmBinaryFile)){return fetch(wasmBinaryFile,{credentials:"same-origin"}).then(function(response){if(!response["ok"]){throw"failed to load wasm binary file at '"+wasmBinaryFile+"'"}return response["arrayBuffer"]()}).catch(function(){return getBinary()})}return Promise.resolve().then(getBinary)}function createWasm(){var info={"a":asmLibraryArg};function receiveInstance(instance,module){var exports=instance.exports;Module["asm"]=exports;wasmMemory=Module["asm"]["K"];updateGlobalBufferAndViews(wasmMemory.buffer);wasmTable=Module["asm"]["L"];removeRunDependency("wasm-instantiate")}addRunDependency("wasm-instantiate");function receiveInstantiatedSource(output){receiveInstance(output["instance"])}function instantiateArrayBuffer(receiver){return getBinaryPromise().then(function(binary){return WebAssembly.instantiate(binary,info)}).then(receiver,function(reason){err("failed to asynchronously prepare wasm: "+reason);abort(reason)})}function instantiateAsync(){if(!wasmBinary&&typeof WebAssembly.instantiateStreaming==="function"&&!isDataURI(wasmBinaryFile)&&!isFileURI(wasmBinaryFile)&&typeof fetch==="function"){return fetch(wasmBinaryFile,{credentials:"same-origin"}).then(function(response){var result=WebAssembly.instantiateStreaming(response,info);return result.then(receiveInstantiatedSource,function(reason){err("wasm streaming compile failed: "+reason);err("falling back to ArrayBuffer instantiation");return instantiateArrayBuffer(receiveInstantiatedSource)})})}else{return instantiateArrayBuffer(receiveInstantiatedSource)}}if(Module["instantiateWasm"]){try{var exports=Module["instantiateWasm"](info,receiveInstance);return exports}catch(e){err("Module.instantiateWasm callback failed with error: "+e);return false}}instantiateAsync().catch(readyPromiseReject);return{}}function callRuntimeCallbacks(callbacks){while(callbacks.length>0){var callback=callbacks.shift();if(typeof callback=="function"){callback(Module);continue}var func=callback.func;if(typeof func==="number"){if(callback.arg===undefined){wasmTable.get(func)()}else{wasmTable.get(func)(callback.arg)}}else{func(callback.arg===undefined?null:callback.arg)}}}var structRegistrations={};function runDestructors(destructors){while(destructors.length){var ptr=destructors.pop();var del=destructors.pop();del(ptr)}}function simpleReadValueFromPointer(pointer){return this["fromWireType"](HEAPU32[pointer>>2])}var awaitingDependencies={};var registeredTypes={};var typeDependencies={};var char_0=48;var char_9=57;function makeLegalFunctionName(name){if(undefined===name){return"_unknown"}name=name.replace(/[^a-zA-Z0-9_]/g,"$");var f=name.charCodeAt(0);if(f>=char_0&&f<=char_9){return"_"+name}else{return name}}function createNamedFunction(name,body){name=makeLegalFunctionName(name);return new Function("body","return function "+name+"() {\n"+'    "use strict";'+"    return body.apply(this, arguments);\n"+"};\n")(body)}function extendError(baseErrorType,errorName){var errorClass=createNamedFunction(errorName,function(message){this.name=errorName;this.message=message;var stack=new Error(message).stack;if(stack!==undefined){this.stack=this.toString()+"\n"+stack.replace(/^Error(:[^\n]*)?\n/,"")}});errorClass.prototype=Object.create(baseErrorType.prototype);errorClass.prototype.constructor=errorClass;errorClass.prototype.toString=function(){if(this.message===undefined){return this.name}else{return this.name+": "+this.message}};return errorClass}var InternalError=undefined;function throwInternalError(message){throw new InternalError(message)}function whenDependentTypesAreResolved(myTypes,dependentTypes,getTypeConverters){myTypes.forEach(function(type){typeDependencies[type]=dependentTypes});function onComplete(typeConverters){var myTypeConverters=getTypeConverters(typeConverters);if(myTypeConverters.length!==myTypes.length){throwInternalError("Mismatched type converter count")}for(var i=0;i<myTypes.length;++i){registerType(myTypes[i],myTypeConverters[i])}}var typeConverters=new Array(dependentTypes.length);var unregisteredTypes=[];var registered=0;dependentTypes.forEach(function(dt,i){if(registeredTypes.hasOwnProperty(dt)){typeConverters[i]=registeredTypes[dt]}else{unregisteredTypes.push(dt);if(!awaitingDependencies.hasOwnProperty(dt)){awaitingDependencies[dt]=[]}awaitingDependencies[dt].push(function(){typeConverters[i]=registeredTypes[dt];++registered;if(registered===unregisteredTypes.length){onComplete(typeConverters)}})}});if(0===unregisteredTypes.length){onComplete(typeConverters)}}function __embind_finalize_value_object(structType){var reg=structRegistrations[structType];delete structRegistrations[structType];var rawConstructor=reg.rawConstructor;var rawDestructor=reg.rawDestructor;var fieldRecords=reg.fields;var fieldTypes=fieldRecords.map(function(field){return field.getterReturnType}).concat(fieldRecords.map(function(field){return field.setterArgumentType}));whenDependentTypesAreResolved([structType],fieldTypes,function(fieldTypes){var fields={};fieldRecords.forEach(function(field,i){var fieldName=field.fieldName;var getterReturnType=fieldTypes[i];var getter=field.getter;var getterContext=field.getterContext;var setterArgumentType=fieldTypes[i+fieldRecords.length];var setter=field.setter;var setterContext=field.setterContext;fields[fieldName]={read:function(ptr){return getterReturnType["fromWireType"](getter(getterContext,ptr))},write:function(ptr,o){var destructors=[];setter(setterContext,ptr,setterArgumentType["toWireType"](destructors,o));runDestructors(destructors)}}});return[{name:reg.name,"fromWireType":function(ptr){var rv={};for(var i in fields){rv[i]=fields[i].read(ptr)}rawDestructor(ptr);return rv},"toWireType":function(destructors,o){for(var fieldName in fields){if(!(fieldName in o)){throw new TypeError('Missing field:  "'+fieldName+'"')}}var ptr=rawConstructor();for(fieldName in fields){fields[fieldName].write(ptr,o[fieldName])}if(destructors!==null){destructors.push(rawDestructor,ptr)}return ptr},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:rawDestructor}]})}function getShiftFromSize(size){switch(size){case 1:return 0;case 2:return 1;case 4:return 2;case 8:return 3;default:throw new TypeError("Unknown type size: "+size)}}function embind_init_charCodes(){var codes=new Array(256);for(var i=0;i<256;++i){codes[i]=String.fromCharCode(i)}embind_charCodes=codes}var embind_charCodes=undefined;function readLatin1String(ptr){var ret="";var c=ptr;while(HEAPU8[c]){ret+=embind_charCodes[HEAPU8[c++]]}return ret}var BindingError=undefined;function throwBindingError(message){throw new BindingError(message)}function registerType(rawType,registeredInstance,options){options=options||{};if(!("argPackAdvance"in registeredInstance)){throw new TypeError("registerType registeredInstance requires argPackAdvance")}var name=registeredInstance.name;if(!rawType){throwBindingError('type "'+name+'" must have a positive integer typeid pointer')}if(registeredTypes.hasOwnProperty(rawType)){if(options.ignoreDuplicateRegistrations){return}else{throwBindingError("Cannot register type '"+name+"' twice")}}registeredTypes[rawType]=registeredInstance;delete typeDependencies[rawType];if(awaitingDependencies.hasOwnProperty(rawType)){var callbacks=awaitingDependencies[rawType];delete awaitingDependencies[rawType];callbacks.forEach(function(cb){cb()})}}function __embind_register_bool(rawType,name,size,trueValue,falseValue){var shift=getShiftFromSize(size);name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(wt){return!!wt},"toWireType":function(destructors,o){return o?trueValue:falseValue},"argPackAdvance":8,"readValueFromPointer":function(pointer){var heap;if(size===1){heap=HEAP8}else if(size===2){heap=HEAP16}else if(size===4){heap=HEAP32}else{throw new TypeError("Unknown boolean type size: "+name)}return this["fromWireType"](heap[pointer>>shift])},destructorFunction:null})}function ClassHandle_isAliasOf(other){if(!(this instanceof ClassHandle)){return false}if(!(other instanceof ClassHandle)){return false}var leftClass=this.$$.ptrType.registeredClass;var left=this.$$.ptr;var rightClass=other.$$.ptrType.registeredClass;var right=other.$$.ptr;while(leftClass.baseClass){left=leftClass.upcast(left);leftClass=leftClass.baseClass}while(rightClass.baseClass){right=rightClass.upcast(right);rightClass=rightClass.baseClass}return leftClass===rightClass&&left===right}function shallowCopyInternalPointer(o){return{count:o.count,deleteScheduled:o.deleteScheduled,preservePointerOnDelete:o.preservePointerOnDelete,ptr:o.ptr,ptrType:o.ptrType,smartPtr:o.smartPtr,smartPtrType:o.smartPtrType}}function throwInstanceAlreadyDeleted(obj){function getInstanceTypeName(handle){return handle.$$.ptrType.registeredClass.name}throwBindingError(getInstanceTypeName(obj)+" instance already deleted")}var finalizationGroup=false;function detachFinalizer(handle){}function runDestructor($$){if($$.smartPtr){$$.smartPtrType.rawDestructor($$.smartPtr)}else{$$.ptrType.registeredClass.rawDestructor($$.ptr)}}function releaseClassHandle($$){$$.count.value-=1;var toDelete=0===$$.count.value;if(toDelete){runDestructor($$)}}function attachFinalizer(handle){if("undefined"===typeof FinalizationGroup){attachFinalizer=function(handle){return handle};return handle}finalizationGroup=new FinalizationGroup(function(iter){for(var result=iter.next();!result.done;result=iter.next()){var $$=result.value;if(!$$.ptr){console.warn("object already deleted: "+$$.ptr)}else{releaseClassHandle($$)}}});attachFinalizer=function(handle){finalizationGroup.register(handle,handle.$$,handle.$$);return handle};detachFinalizer=function(handle){finalizationGroup.unregister(handle.$$)};return attachFinalizer(handle)}function ClassHandle_clone(){if(!this.$$.ptr){throwInstanceAlreadyDeleted(this)}if(this.$$.preservePointerOnDelete){this.$$.count.value+=1;return this}else{var clone=attachFinalizer(Object.create(Object.getPrototypeOf(this),{$$:{value:shallowCopyInternalPointer(this.$$)}}));clone.$$.count.value+=1;clone.$$.deleteScheduled=false;return clone}}function ClassHandle_delete(){if(!this.$$.ptr){throwInstanceAlreadyDeleted(this)}if(this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete){throwBindingError("Object already scheduled for deletion")}detachFinalizer(this);releaseClassHandle(this.$$);if(!this.$$.preservePointerOnDelete){this.$$.smartPtr=undefined;this.$$.ptr=undefined}}function ClassHandle_isDeleted(){return!this.$$.ptr}var delayFunction=undefined;var deletionQueue=[];function flushPendingDeletes(){while(deletionQueue.length){var obj=deletionQueue.pop();obj.$$.deleteScheduled=false;obj["delete"]()}}function ClassHandle_deleteLater(){if(!this.$$.ptr){throwInstanceAlreadyDeleted(this)}if(this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete){throwBindingError("Object already scheduled for deletion")}deletionQueue.push(this);if(deletionQueue.length===1&&delayFunction){delayFunction(flushPendingDeletes)}this.$$.deleteScheduled=true;return this}function init_ClassHandle(){ClassHandle.prototype["isAliasOf"]=ClassHandle_isAliasOf;ClassHandle.prototype["clone"]=ClassHandle_clone;ClassHandle.prototype["delete"]=ClassHandle_delete;ClassHandle.prototype["isDeleted"]=ClassHandle_isDeleted;ClassHandle.prototype["deleteLater"]=ClassHandle_deleteLater}function ClassHandle(){}var registeredPointers={};function ensureOverloadTable(proto,methodName,humanName){if(undefined===proto[methodName].overloadTable){var prevFunc=proto[methodName];proto[methodName]=function(){if(!proto[methodName].overloadTable.hasOwnProperty(arguments.length)){throwBindingError("Function '"+humanName+"' called with an invalid number of arguments ("+arguments.length+") - expects one of ("+proto[methodName].overloadTable+")!")}return proto[methodName].overloadTable[arguments.length].apply(this,arguments)};proto[methodName].overloadTable=[];proto[methodName].overloadTable[prevFunc.argCount]=prevFunc}}function exposePublicSymbol(name,value,numArguments){if(Module.hasOwnProperty(name)){if(undefined===numArguments||undefined!==Module[name].overloadTable&&undefined!==Module[name].overloadTable[numArguments]){throwBindingError("Cannot register public name '"+name+"' twice")}ensureOverloadTable(Module,name,name);if(Module.hasOwnProperty(numArguments)){throwBindingError("Cannot register multiple overloads of a function with the same number of arguments ("+numArguments+")!")}Module[name].overloadTable[numArguments]=value}else{Module[name]=value;if(undefined!==numArguments){Module[name].numArguments=numArguments}}}function RegisteredClass(name,constructor,instancePrototype,rawDestructor,baseClass,getActualType,upcast,downcast){this.name=name;this.constructor=constructor;this.instancePrototype=instancePrototype;this.rawDestructor=rawDestructor;this.baseClass=baseClass;this.getActualType=getActualType;this.upcast=upcast;this.downcast=downcast;this.pureVirtualFunctions=[]}function upcastPointer(ptr,ptrClass,desiredClass){while(ptrClass!==desiredClass){if(!ptrClass.upcast){throwBindingError("Expected null or instance of "+desiredClass.name+", got an instance of "+ptrClass.name)}ptr=ptrClass.upcast(ptr);ptrClass=ptrClass.baseClass}return ptr}function constNoSmartPtrRawPointerToWireType(destructors,handle){if(handle===null){if(this.isReference){throwBindingError("null is not a valid "+this.name)}return 0}if(!handle.$$){throwBindingError('Cannot pass "'+_embind_repr(handle)+'" as a '+this.name)}if(!handle.$$.ptr){throwBindingError("Cannot pass deleted object as a pointer of type "+this.name)}var handleClass=handle.$$.ptrType.registeredClass;var ptr=upcastPointer(handle.$$.ptr,handleClass,this.registeredClass);return ptr}function genericPointerToWireType(destructors,handle){var ptr;if(handle===null){if(this.isReference){throwBindingError("null is not a valid "+this.name)}if(this.isSmartPointer){ptr=this.rawConstructor();if(destructors!==null){destructors.push(this.rawDestructor,ptr)}return ptr}else{return 0}}if(!handle.$$){throwBindingError('Cannot pass "'+_embind_repr(handle)+'" as a '+this.name)}if(!handle.$$.ptr){throwBindingError("Cannot pass deleted object as a pointer of type "+this.name)}if(!this.isConst&&handle.$$.ptrType.isConst){throwBindingError("Cannot convert argument of type "+(handle.$$.smartPtrType?handle.$$.smartPtrType.name:handle.$$.ptrType.name)+" to parameter type "+this.name)}var handleClass=handle.$$.ptrType.registeredClass;ptr=upcastPointer(handle.$$.ptr,handleClass,this.registeredClass);if(this.isSmartPointer){if(undefined===handle.$$.smartPtr){throwBindingError("Passing raw pointer to smart pointer is illegal")}switch(this.sharingPolicy){case 0:if(handle.$$.smartPtrType===this){ptr=handle.$$.smartPtr}else{throwBindingError("Cannot convert argument of type "+(handle.$$.smartPtrType?handle.$$.smartPtrType.name:handle.$$.ptrType.name)+" to parameter type "+this.name)}break;case 1:ptr=handle.$$.smartPtr;break;case 2:if(handle.$$.smartPtrType===this){ptr=handle.$$.smartPtr}else{var clonedHandle=handle["clone"]();ptr=this.rawShare(ptr,__emval_register(function(){clonedHandle["delete"]()}));if(destructors!==null){destructors.push(this.rawDestructor,ptr)}}break;default:throwBindingError("Unsupporting sharing policy")}}return ptr}function nonConstNoSmartPtrRawPointerToWireType(destructors,handle){if(handle===null){if(this.isReference){throwBindingError("null is not a valid "+this.name)}return 0}if(!handle.$$){throwBindingError('Cannot pass "'+_embind_repr(handle)+'" as a '+this.name)}if(!handle.$$.ptr){throwBindingError("Cannot pass deleted object as a pointer of type "+this.name)}if(handle.$$.ptrType.isConst){throwBindingError("Cannot convert argument of type "+handle.$$.ptrType.name+" to parameter type "+this.name)}var handleClass=handle.$$.ptrType.registeredClass;var ptr=upcastPointer(handle.$$.ptr,handleClass,this.registeredClass);return ptr}function RegisteredPointer_getPointee(ptr){if(this.rawGetPointee){ptr=this.rawGetPointee(ptr)}return ptr}function RegisteredPointer_destructor(ptr){if(this.rawDestructor){this.rawDestructor(ptr)}}function RegisteredPointer_deleteObject(handle){if(handle!==null){handle["delete"]()}}function downcastPointer(ptr,ptrClass,desiredClass){if(ptrClass===desiredClass){return ptr}if(undefined===desiredClass.baseClass){return null}var rv=downcastPointer(ptr,ptrClass,desiredClass.baseClass);if(rv===null){return null}return desiredClass.downcast(rv)}function getInheritedInstanceCount(){return Object.keys(registeredInstances).length}function getLiveInheritedInstances(){var rv=[];for(var k in registeredInstances){if(registeredInstances.hasOwnProperty(k)){rv.push(registeredInstances[k])}}return rv}function setDelayFunction(fn){delayFunction=fn;if(deletionQueue.length&&delayFunction){delayFunction(flushPendingDeletes)}}function init_embind(){Module["getInheritedInstanceCount"]=getInheritedInstanceCount;Module["getLiveInheritedInstances"]=getLiveInheritedInstances;Module["flushPendingDeletes"]=flushPendingDeletes;Module["setDelayFunction"]=setDelayFunction}var registeredInstances={};function getBasestPointer(class_,ptr){if(ptr===undefined){throwBindingError("ptr should not be undefined")}while(class_.baseClass){ptr=class_.upcast(ptr);class_=class_.baseClass}return ptr}function getInheritedInstance(class_,ptr){ptr=getBasestPointer(class_,ptr);return registeredInstances[ptr]}function makeClassHandle(prototype,record){if(!record.ptrType||!record.ptr){throwInternalError("makeClassHandle requires ptr and ptrType")}var hasSmartPtrType=!!record.smartPtrType;var hasSmartPtr=!!record.smartPtr;if(hasSmartPtrType!==hasSmartPtr){throwInternalError("Both smartPtrType and smartPtr must be specified")}record.count={value:1};return attachFinalizer(Object.create(prototype,{$$:{value:record}}))}function RegisteredPointer_fromWireType(ptr){var rawPointer=this.getPointee(ptr);if(!rawPointer){this.destructor(ptr);return null}var registeredInstance=getInheritedInstance(this.registeredClass,rawPointer);if(undefined!==registeredInstance){if(0===registeredInstance.$$.count.value){registeredInstance.$$.ptr=rawPointer;registeredInstance.$$.smartPtr=ptr;return registeredInstance["clone"]()}else{var rv=registeredInstance["clone"]();this.destructor(ptr);return rv}}function makeDefaultHandle(){if(this.isSmartPointer){return makeClassHandle(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:rawPointer,smartPtrType:this,smartPtr:ptr})}else{return makeClassHandle(this.registeredClass.instancePrototype,{ptrType:this,ptr:ptr})}}var actualType=this.registeredClass.getActualType(rawPointer);var registeredPointerRecord=registeredPointers[actualType];if(!registeredPointerRecord){return makeDefaultHandle.call(this)}var toType;if(this.isConst){toType=registeredPointerRecord.constPointerType}else{toType=registeredPointerRecord.pointerType}var dp=downcastPointer(rawPointer,this.registeredClass,toType.registeredClass);if(dp===null){return makeDefaultHandle.call(this)}if(this.isSmartPointer){return makeClassHandle(toType.registeredClass.instancePrototype,{ptrType:toType,ptr:dp,smartPtrType:this,smartPtr:ptr})}else{return makeClassHandle(toType.registeredClass.instancePrototype,{ptrType:toType,ptr:dp})}}function init_RegisteredPointer(){RegisteredPointer.prototype.getPointee=RegisteredPointer_getPointee;RegisteredPointer.prototype.destructor=RegisteredPointer_destructor;RegisteredPointer.prototype["argPackAdvance"]=8;RegisteredPointer.prototype["readValueFromPointer"]=simpleReadValueFromPointer;RegisteredPointer.prototype["deleteObject"]=RegisteredPointer_deleteObject;RegisteredPointer.prototype["fromWireType"]=RegisteredPointer_fromWireType}function RegisteredPointer(name,registeredClass,isReference,isConst,isSmartPointer,pointeeType,sharingPolicy,rawGetPointee,rawConstructor,rawShare,rawDestructor){this.name=name;this.registeredClass=registeredClass;this.isReference=isReference;this.isConst=isConst;this.isSmartPointer=isSmartPointer;this.pointeeType=pointeeType;this.sharingPolicy=sharingPolicy;this.rawGetPointee=rawGetPointee;this.rawConstructor=rawConstructor;this.rawShare=rawShare;this.rawDestructor=rawDestructor;if(!isSmartPointer&&registeredClass.baseClass===undefined){if(isConst){this["toWireType"]=constNoSmartPtrRawPointerToWireType;this.destructorFunction=null}else{this["toWireType"]=nonConstNoSmartPtrRawPointerToWireType;this.destructorFunction=null}}else{this["toWireType"]=genericPointerToWireType}}function replacePublicSymbol(name,value,numArguments){if(!Module.hasOwnProperty(name)){throwInternalError("Replacing nonexistant public symbol")}if(undefined!==Module[name].overloadTable&&undefined!==numArguments){Module[name].overloadTable[numArguments]=value}else{Module[name]=value;Module[name].argCount=numArguments}}function dynCallLegacy(sig,ptr,args){if(args&&args.length){return Module["dynCall_"+sig].apply(null,[ptr].concat(args))}return Module["dynCall_"+sig].call(null,ptr)}function dynCall(sig,ptr,args){if(sig.indexOf("j")!=-1){return dynCallLegacy(sig,ptr,args)}return wasmTable.get(ptr).apply(null,args)}function getDynCaller(sig,ptr){assert(sig.indexOf("j")>=0,"getDynCaller should only be called with i64 sigs");var argCache=[];return function(){argCache.length=arguments.length;for(var i=0;i<arguments.length;i++){argCache[i]=arguments[i]}return dynCall(sig,ptr,argCache)}}function embind__requireFunction(signature,rawFunction){signature=readLatin1String(signature);function makeDynCaller(){if(signature.indexOf("j")!=-1){return getDynCaller(signature,rawFunction)}return wasmTable.get(rawFunction)}var fp=makeDynCaller();if(typeof fp!=="function"){throwBindingError("unknown function pointer with signature "+signature+": "+rawFunction)}return fp}var UnboundTypeError=undefined;function getTypeName(type){var ptr=___getTypeName(type);var rv=readLatin1String(ptr);_free(ptr);return rv}function throwUnboundTypeError(message,types){var unboundTypes=[];var seen={};function visit(type){if(seen[type]){return}if(registeredTypes[type]){return}if(typeDependencies[type]){typeDependencies[type].forEach(visit);return}unboundTypes.push(type);seen[type]=true}types.forEach(visit);throw new UnboundTypeError(message+": "+unboundTypes.map(getTypeName).join([", "]))}function __embind_register_class(rawType,rawPointerType,rawConstPointerType,baseClassRawType,getActualTypeSignature,getActualType,upcastSignature,upcast,downcastSignature,downcast,name,destructorSignature,rawDestructor){name=readLatin1String(name);getActualType=embind__requireFunction(getActualTypeSignature,getActualType);if(upcast){upcast=embind__requireFunction(upcastSignature,upcast)}if(downcast){downcast=embind__requireFunction(downcastSignature,downcast)}rawDestructor=embind__requireFunction(destructorSignature,rawDestructor);var legalFunctionName=makeLegalFunctionName(name);exposePublicSymbol(legalFunctionName,function(){throwUnboundTypeError("Cannot construct "+name+" due to unbound types",[baseClassRawType])});whenDependentTypesAreResolved([rawType,rawPointerType,rawConstPointerType],baseClassRawType?[baseClassRawType]:[],function(base){base=base[0];var baseClass;var basePrototype;if(baseClassRawType){baseClass=base.registeredClass;basePrototype=baseClass.instancePrototype}else{basePrototype=ClassHandle.prototype}var constructor=createNamedFunction(legalFunctionName,function(){if(Object.getPrototypeOf(this)!==instancePrototype){throw new BindingError("Use 'new' to construct "+name)}if(undefined===registeredClass.constructor_body){throw new BindingError(name+" has no accessible constructor")}var body=registeredClass.constructor_body[arguments.length];if(undefined===body){throw new BindingError("Tried to invoke ctor of "+name+" with invalid number of parameters ("+arguments.length+") - expected ("+Object.keys(registeredClass.constructor_body).toString()+") parameters instead!")}return body.apply(this,arguments)});var instancePrototype=Object.create(basePrototype,{constructor:{value:constructor}});constructor.prototype=instancePrototype;var registeredClass=new RegisteredClass(name,constructor,instancePrototype,rawDestructor,baseClass,getActualType,upcast,downcast);var referenceConverter=new RegisteredPointer(name,registeredClass,true,false,false);var pointerConverter=new RegisteredPointer(name+"*",registeredClass,false,false,false);var constPointerConverter=new RegisteredPointer(name+" const*",registeredClass,false,true,false);registeredPointers[rawType]={pointerType:pointerConverter,constPointerType:constPointerConverter};replacePublicSymbol(legalFunctionName,constructor);return[referenceConverter,pointerConverter,constPointerConverter]})}function heap32VectorToArray(count,firstElement){var array=[];for(var i=0;i<count;i++){array.push(HEAP32[(firstElement>>2)+i])}return array}function __embind_register_class_constructor(rawClassType,argCount,rawArgTypesAddr,invokerSignature,invoker,rawConstructor){assert(argCount>0);var rawArgTypes=heap32VectorToArray(argCount,rawArgTypesAddr);invoker=embind__requireFunction(invokerSignature,invoker);var args=[rawConstructor];var destructors=[];whenDependentTypesAreResolved([],[rawClassType],function(classType){classType=classType[0];var humanName="constructor "+classType.name;if(undefined===classType.registeredClass.constructor_body){classType.registeredClass.constructor_body=[]}if(undefined!==classType.registeredClass.constructor_body[argCount-1]){throw new BindingError("Cannot register multiple constructors with identical number of parameters ("+(argCount-1)+") for class '"+classType.name+"'! Overload resolution is currently only performed using the parameter count, not actual type info!")}classType.registeredClass.constructor_body[argCount-1]=function unboundTypeHandler(){throwUnboundTypeError("Cannot construct "+classType.name+" due to unbound types",rawArgTypes)};whenDependentTypesAreResolved([],rawArgTypes,function(argTypes){classType.registeredClass.constructor_body[argCount-1]=function constructor_body(){if(arguments.length!==argCount-1){throwBindingError(humanName+" called with "+arguments.length+" arguments, expected "+(argCount-1))}destructors.length=0;args.length=argCount;for(var i=1;i<argCount;++i){args[i]=argTypes[i]["toWireType"](destructors,arguments[i-1])}var ptr=invoker.apply(null,args);runDestructors(destructors);return argTypes[0]["fromWireType"](ptr)};return[]});return[]})}function new_(constructor,argumentList){if(!(constructor instanceof Function)){throw new TypeError("new_ called with constructor type "+typeof constructor+" which is not a function")}var dummy=createNamedFunction(constructor.name||"unknownFunctionName",function(){});dummy.prototype=constructor.prototype;var obj=new dummy;var r=constructor.apply(obj,argumentList);return r instanceof Object?r:obj}function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc){var argCount=argTypes.length;if(argCount<2){throwBindingError("argTypes array size mismatch! Must at least get return value and 'this' types!")}var isClassMethodFunc=argTypes[1]!==null&&classType!==null;var needsDestructorStack=false;for(var i=1;i<argTypes.length;++i){if(argTypes[i]!==null&&argTypes[i].destructorFunction===undefined){needsDestructorStack=true;break}}var returns=argTypes[0].name!=="void";var argsList="";var argsListWired="";for(var i=0;i<argCount-2;++i){argsList+=(i!==0?", ":"")+"arg"+i;argsListWired+=(i!==0?", ":"")+"arg"+i+"Wired"}var invokerFnBody="return function "+makeLegalFunctionName(humanName)+"("+argsList+") {\n"+"if (arguments.length !== "+(argCount-2)+") {\n"+"throwBindingError('function "+humanName+" called with ' + arguments.length + ' arguments, expected "+(argCount-2)+" args!');\n"+"}\n";if(needsDestructorStack){invokerFnBody+="var destructors = [];\n"}var dtorStack=needsDestructorStack?"destructors":"null";var args1=["throwBindingError","invoker","fn","runDestructors","retType","classParam"];var args2=[throwBindingError,cppInvokerFunc,cppTargetFunc,runDestructors,argTypes[0],argTypes[1]];if(isClassMethodFunc){invokerFnBody+="var thisWired = classParam.toWireType("+dtorStack+", this);\n"}for(var i=0;i<argCount-2;++i){invokerFnBody+="var arg"+i+"Wired = argType"+i+".toWireType("+dtorStack+", arg"+i+"); // "+argTypes[i+2].name+"\n";args1.push("argType"+i);args2.push(argTypes[i+2])}if(isClassMethodFunc){argsListWired="thisWired"+(argsListWired.length>0?", ":"")+argsListWired}invokerFnBody+=(returns?"var rv = ":"")+"invoker(fn"+(argsListWired.length>0?", ":"")+argsListWired+");\n";if(needsDestructorStack){invokerFnBody+="runDestructors(destructors);\n"}else{for(var i=isClassMethodFunc?1:2;i<argTypes.length;++i){var paramName=i===1?"thisWired":"arg"+(i-2)+"Wired";if(argTypes[i].destructorFunction!==null){invokerFnBody+=paramName+"_dtor("+paramName+"); // "+argTypes[i].name+"\n";args1.push(paramName+"_dtor");args2.push(argTypes[i].destructorFunction)}}}if(returns){invokerFnBody+="var ret = retType.fromWireType(rv);\n"+"return ret;\n"}else{}invokerFnBody+="}\n";args1.push(invokerFnBody);var invokerFunction=new_(Function,args1).apply(null,args2);return invokerFunction}function __embind_register_class_function(rawClassType,methodName,argCount,rawArgTypesAddr,invokerSignature,rawInvoker,context,isPureVirtual){var rawArgTypes=heap32VectorToArray(argCount,rawArgTypesAddr);methodName=readLatin1String(methodName);rawInvoker=embind__requireFunction(invokerSignature,rawInvoker);whenDependentTypesAreResolved([],[rawClassType],function(classType){classType=classType[0];var humanName=classType.name+"."+methodName;if(isPureVirtual){classType.registeredClass.pureVirtualFunctions.push(methodName)}function unboundTypesHandler(){throwUnboundTypeError("Cannot call "+humanName+" due to unbound types",rawArgTypes)}var proto=classType.registeredClass.instancePrototype;var method=proto[methodName];if(undefined===method||undefined===method.overloadTable&&method.className!==classType.name&&method.argCount===argCount-2){unboundTypesHandler.argCount=argCount-2;unboundTypesHandler.className=classType.name;proto[methodName]=unboundTypesHandler}else{ensureOverloadTable(proto,methodName,humanName);proto[methodName].overloadTable[argCount-2]=unboundTypesHandler}whenDependentTypesAreResolved([],rawArgTypes,function(argTypes){var memberFunction=craftInvokerFunction(humanName,argTypes,classType,rawInvoker,context);if(undefined===proto[methodName].overloadTable){memberFunction.argCount=argCount-2;proto[methodName]=memberFunction}else{proto[methodName].overloadTable[argCount-2]=memberFunction}return[]});return[]})}function __embind_register_constant(name,type,value){name=readLatin1String(name);whenDependentTypesAreResolved([],[type],function(type){type=type[0];Module[name]=type["fromWireType"](value);return[]})}var emval_free_list=[];var emval_handle_array=[{},{value:undefined},{value:null},{value:true},{value:false}];function __emval_decref(handle){if(handle>4&&0===--emval_handle_array[handle].refcount){emval_handle_array[handle]=undefined;emval_free_list.push(handle)}}function count_emval_handles(){var count=0;for(var i=5;i<emval_handle_array.length;++i){if(emval_handle_array[i]!==undefined){++count}}return count}function get_first_emval(){for(var i=5;i<emval_handle_array.length;++i){if(emval_handle_array[i]!==undefined){return emval_handle_array[i]}}return null}function init_emval(){Module["count_emval_handles"]=count_emval_handles;Module["get_first_emval"]=get_first_emval}function __emval_register(value){switch(value){case undefined:{return 1}case null:{return 2}case true:{return 3}case false:{return 4}default:{var handle=emval_free_list.length?emval_free_list.pop():emval_handle_array.length;emval_handle_array[handle]={refcount:1,value:value};return handle}}}function __embind_register_emval(rawType,name){name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(handle){var rv=emval_handle_array[handle].value;__emval_decref(handle);return rv},"toWireType":function(destructors,value){return __emval_register(value)},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:null})}function enumReadValueFromPointer(name,shift,signed){switch(shift){case 0:return function(pointer){var heap=signed?HEAP8:HEAPU8;return this["fromWireType"](heap[pointer])};case 1:return function(pointer){var heap=signed?HEAP16:HEAPU16;return this["fromWireType"](heap[pointer>>1])};case 2:return function(pointer){var heap=signed?HEAP32:HEAPU32;return this["fromWireType"](heap[pointer>>2])};default:throw new TypeError("Unknown integer type: "+name)}}function __embind_register_enum(rawType,name,size,isSigned){var shift=getShiftFromSize(size);name=readLatin1String(name);function ctor(){}ctor.values={};registerType(rawType,{name:name,constructor:ctor,"fromWireType":function(c){return this.constructor.values[c]},"toWireType":function(destructors,c){return c.value},"argPackAdvance":8,"readValueFromPointer":enumReadValueFromPointer(name,shift,isSigned),destructorFunction:null});exposePublicSymbol(name,ctor)}function requireRegisteredType(rawType,humanName){var impl=registeredTypes[rawType];if(undefined===impl){throwBindingError(humanName+" has unknown type "+getTypeName(rawType))}return impl}function __embind_register_enum_value(rawEnumType,name,enumValue){var enumType=requireRegisteredType(rawEnumType,"enum");name=readLatin1String(name);var Enum=enumType.constructor;var Value=Object.create(enumType.constructor.prototype,{value:{value:enumValue},constructor:{value:createNamedFunction(enumType.name+"_"+name,function(){})}});Enum.values[enumValue]=Value;Enum[name]=Value}function _embind_repr(v){if(v===null){return"null"}var t=typeof v;if(t==="object"||t==="array"||t==="function"){return v.toString()}else{return""+v}}function floatReadValueFromPointer(name,shift){switch(shift){case 2:return function(pointer){return this["fromWireType"](HEAPF32[pointer>>2])};case 3:return function(pointer){return this["fromWireType"](HEAPF64[pointer>>3])};default:throw new TypeError("Unknown float type: "+name)}}function __embind_register_float(rawType,name,size){var shift=getShiftFromSize(size);name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(value){return value},"toWireType":function(destructors,value){if(typeof value!=="number"&&typeof value!=="boolean"){throw new TypeError('Cannot convert "'+_embind_repr(value)+'" to '+this.name)}return value},"argPackAdvance":8,"readValueFromPointer":floatReadValueFromPointer(name,shift),destructorFunction:null})}function __embind_register_function(name,argCount,rawArgTypesAddr,signature,rawInvoker,fn){var argTypes=heap32VectorToArray(argCount,rawArgTypesAddr);name=readLatin1String(name);rawInvoker=embind__requireFunction(signature,rawInvoker);exposePublicSymbol(name,function(){throwUnboundTypeError("Cannot call "+name+" due to unbound types",argTypes)},argCount-1);whenDependentTypesAreResolved([],argTypes,function(argTypes){var invokerArgsArray=[argTypes[0],null].concat(argTypes.slice(1));replacePublicSymbol(name,craftInvokerFunction(name,invokerArgsArray,null,rawInvoker,fn),argCount-1);return[]})}function integerReadValueFromPointer(name,shift,signed){switch(shift){case 0:return signed?function readS8FromPointer(pointer){return HEAP8[pointer]}:function readU8FromPointer(pointer){return HEAPU8[pointer]};case 1:return signed?function readS16FromPointer(pointer){return HEAP16[pointer>>1]}:function readU16FromPointer(pointer){return HEAPU16[pointer>>1]};case 2:return signed?function readS32FromPointer(pointer){return HEAP32[pointer>>2]}:function readU32FromPointer(pointer){return HEAPU32[pointer>>2]};default:throw new TypeError("Unknown integer type: "+name)}}function __embind_register_integer(primitiveType,name,size,minRange,maxRange){name=readLatin1String(name);if(maxRange===-1){maxRange=4294967295}var shift=getShiftFromSize(size);var fromWireType=function(value){return value};if(minRange===0){var bitshift=32-8*size;fromWireType=function(value){return value<<bitshift>>>bitshift}}var isUnsignedType=name.indexOf("unsigned")!=-1;registerType(primitiveType,{name:name,"fromWireType":fromWireType,"toWireType":function(destructors,value){if(typeof value!=="number"&&typeof value!=="boolean"){throw new TypeError('Cannot convert "'+_embind_repr(value)+'" to '+this.name)}if(value<minRange||value>maxRange){throw new TypeError('Passing a number "'+_embind_repr(value)+'" from JS side to C/C++ side to an argument of type "'+name+'", which is outside the valid range ['+minRange+", "+maxRange+"]!")}return isUnsignedType?value>>>0:value|0},"argPackAdvance":8,"readValueFromPointer":integerReadValueFromPointer(name,shift,minRange!==0),destructorFunction:null})}function __embind_register_memory_view(rawType,dataTypeIndex,name){var typeMapping=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array];var TA=typeMapping[dataTypeIndex];function decodeMemoryView(handle){handle=handle>>2;var heap=HEAPU32;var size=heap[handle];var data=heap[handle+1];return new TA(buffer,data,size)}name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":decodeMemoryView,"argPackAdvance":8,"readValueFromPointer":decodeMemoryView},{ignoreDuplicateRegistrations:true})}function __embind_register_std_string(rawType,name){name=readLatin1String(name);var stdStringIsUTF8=name==="std::string";registerType(rawType,{name:name,"fromWireType":function(value){var length=HEAPU32[value>>2];var str;if(stdStringIsUTF8){var decodeStartPtr=value+4;for(var i=0;i<=length;++i){var currentBytePtr=value+4+i;if(i==length||HEAPU8[currentBytePtr]==0){var maxRead=currentBytePtr-decodeStartPtr;var stringSegment=UTF8ToString(decodeStartPtr,maxRead);if(str===undefined){str=stringSegment}else{str+=String.fromCharCode(0);str+=stringSegment}decodeStartPtr=currentBytePtr+1}}}else{var a=new Array(length);for(var i=0;i<length;++i){a[i]=String.fromCharCode(HEAPU8[value+4+i])}str=a.join("")}_free(value);return str},"toWireType":function(destructors,value){if(value instanceof ArrayBuffer){value=new Uint8Array(value)}var getLength;var valueIsOfTypeString=typeof value==="string";if(!(valueIsOfTypeString||value instanceof Uint8Array||value instanceof Uint8ClampedArray||value instanceof Int8Array)){throwBindingError("Cannot pass non-string to std::string")}if(stdStringIsUTF8&&valueIsOfTypeString){getLength=function(){return lengthBytesUTF8(value)}}else{getLength=function(){return value.length}}var length=getLength();var ptr=_malloc(4+length+1);HEAPU32[ptr>>2]=length;if(stdStringIsUTF8&&valueIsOfTypeString){stringToUTF8(value,ptr+4,length+1)}else{if(valueIsOfTypeString){for(var i=0;i<length;++i){var charCode=value.charCodeAt(i);if(charCode>255){_free(ptr);throwBindingError("String has UTF-16 code units that do not fit in 8 bits")}HEAPU8[ptr+4+i]=charCode}}else{for(var i=0;i<length;++i){HEAPU8[ptr+4+i]=value[i]}}}if(destructors!==null){destructors.push(_free,ptr)}return ptr},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:function(ptr){_free(ptr)}})}function __embind_register_std_wstring(rawType,charSize,name){name=readLatin1String(name);var decodeString,encodeString,getHeap,lengthBytesUTF,shift;if(charSize===2){decodeString=UTF16ToString;encodeString=stringToUTF16;lengthBytesUTF=lengthBytesUTF16;getHeap=function(){return HEAPU16};shift=1}else if(charSize===4){decodeString=UTF32ToString;encodeString=stringToUTF32;lengthBytesUTF=lengthBytesUTF32;getHeap=function(){return HEAPU32};shift=2}registerType(rawType,{name:name,"fromWireType":function(value){var length=HEAPU32[value>>2];var HEAP=getHeap();var str;var decodeStartPtr=value+4;for(var i=0;i<=length;++i){var currentBytePtr=value+4+i*charSize;if(i==length||HEAP[currentBytePtr>>shift]==0){var maxReadBytes=currentBytePtr-decodeStartPtr;var stringSegment=decodeString(decodeStartPtr,maxReadBytes);if(str===undefined){str=stringSegment}else{str+=String.fromCharCode(0);str+=stringSegment}decodeStartPtr=currentBytePtr+charSize}}_free(value);return str},"toWireType":function(destructors,value){if(!(typeof value==="string")){throwBindingError("Cannot pass non-string to C++ string type "+name)}var length=lengthBytesUTF(value);var ptr=_malloc(4+length+charSize);HEAPU32[ptr>>2]=length>>shift;encodeString(value,ptr+4,length+charSize);if(destructors!==null){destructors.push(_free,ptr)}return ptr},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:function(ptr){_free(ptr)}})}function __embind_register_value_object(rawType,name,constructorSignature,rawConstructor,destructorSignature,rawDestructor){structRegistrations[rawType]={name:readLatin1String(name),rawConstructor:embind__requireFunction(constructorSignature,rawConstructor),rawDestructor:embind__requireFunction(destructorSignature,rawDestructor),fields:[]}}function __embind_register_value_object_field(structType,fieldName,getterReturnType,getterSignature,getter,getterContext,setterArgumentType,setterSignature,setter,setterContext){structRegistrations[structType].fields.push({fieldName:readLatin1String(fieldName),getterReturnType:getterReturnType,getter:embind__requireFunction(getterSignature,getter),getterContext:getterContext,setterArgumentType:setterArgumentType,setter:embind__requireFunction(setterSignature,setter),setterContext:setterContext})}function __embind_register_void(rawType,name){name=readLatin1String(name);registerType(rawType,{isVoid:true,name:name,"argPackAdvance":0,"fromWireType":function(){return undefined},"toWireType":function(destructors,o){return undefined}})}function requireHandle(handle){if(!handle){throwBindingError("Cannot use deleted val. handle = "+handle)}return emval_handle_array[handle].value}function __emval_as(handle,returnType,destructorsRef){handle=requireHandle(handle);returnType=requireRegisteredType(returnType,"emval::as");var destructors=[];var rd=__emval_register(destructors);HEAP32[destructorsRef>>2]=rd;return returnType["toWireType"](destructors,handle)}var emval_symbols={};function getStringOrSymbol(address){var symbol=emval_symbols[address];if(symbol===undefined){return readLatin1String(address)}else{return symbol}}var emval_methodCallers=[];function __emval_call_void_method(caller,handle,methodName,args){caller=emval_methodCallers[caller];handle=requireHandle(handle);methodName=getStringOrSymbol(methodName);caller(handle,methodName,null,args)}function emval_get_global(){if(typeof globalThis==="object"){return globalThis}return function(){return Function}()("return this")()}function __emval_get_global(name){if(name===0){return __emval_register(emval_get_global())}else{name=getStringOrSymbol(name);return __emval_register(emval_get_global()[name])}}function __emval_addMethodCaller(caller){var id=emval_methodCallers.length;emval_methodCallers.push(caller);return id}function __emval_lookupTypes(argCount,argTypes){var a=new Array(argCount);for(var i=0;i<argCount;++i){a[i]=requireRegisteredType(HEAP32[(argTypes>>2)+i],"parameter "+i)}return a}function __emval_get_method_caller(argCount,argTypes){var types=__emval_lookupTypes(argCount,argTypes);var retType=types[0];var signatureName=retType.name+"_$"+types.slice(1).map(function(t){return t.name}).join("_")+"$";var params=["retType"];var args=[retType];var argsList="";for(var i=0;i<argCount-1;++i){argsList+=(i!==0?", ":"")+"arg"+i;params.push("argType"+i);args.push(types[1+i])}var functionName=makeLegalFunctionName("methodCaller_"+signatureName);var functionBody="return function "+functionName+"(handle, name, destructors, args) {\n";var offset=0;for(var i=0;i<argCount-1;++i){functionBody+="    var arg"+i+" = argType"+i+".readValueFromPointer(args"+(offset?"+"+offset:"")+");\n";offset+=types[i+1]["argPackAdvance"]}functionBody+="    var rv = handle[name]("+argsList+");\n";for(var i=0;i<argCount-1;++i){if(types[i+1]["deleteObject"]){functionBody+="    argType"+i+".deleteObject(arg"+i+");\n"}}if(!retType.isVoid){functionBody+="    return retType.toWireType(destructors, rv);\n"}functionBody+="};\n";params.push(functionBody);var invokerFunction=new_(Function,params).apply(null,args);return __emval_addMethodCaller(invokerFunction)}function __emval_get_module_property(name){name=getStringOrSymbol(name);return __emval_register(Module[name])}function __emval_get_property(handle,key){handle=requireHandle(handle);key=requireHandle(key);return __emval_register(handle[key])}function __emval_incref(handle){if(handle>4){emval_handle_array[handle].refcount+=1}}function craftEmvalAllocator(argCount){var argsList="";for(var i=0;i<argCount;++i){argsList+=(i!==0?", ":"")+"arg"+i}var functionBody="return function emval_allocator_"+argCount+"(constructor, argTypes, args) {\n";for(var i=0;i<argCount;++i){functionBody+="var argType"+i+" = requireRegisteredType(Module['HEAP32'][(argTypes >>> 2) + "+i+'], "parameter '+i+'");\n'+"var arg"+i+" = argType"+i+".readValueFromPointer(args);\n"+"args += argType"+i+"['argPackAdvance'];\n"}functionBody+="var obj = new constructor("+argsList+");\n"+"return __emval_register(obj);\n"+"}\n";return new Function("requireRegisteredType","Module","__emval_register",functionBody)(requireRegisteredType,Module,__emval_register)}var emval_newers={};function __emval_new(handle,argCount,argTypes,args){handle=requireHandle(handle);var newer=emval_newers[argCount];if(!newer){newer=craftEmvalAllocator(argCount);emval_newers[argCount]=newer}return newer(handle,argTypes,args)}function __emval_new_cstring(v){return __emval_register(getStringOrSymbol(v))}function __emval_run_destructors(handle){var destructors=emval_handle_array[handle].value;runDestructors(destructors);__emval_decref(handle)}function _abort(){abort()}function _emscripten_memcpy_big(dest,src,num){HEAPU8.copyWithin(dest,src,src+num)}function _emscripten_get_heap_size(){return HEAPU8.length}function emscripten_realloc_buffer(size){try{wasmMemory.grow(size-buffer.byteLength+65535>>>16);updateGlobalBufferAndViews(wasmMemory.buffer);return 1}catch(e){}}function _emscripten_resize_heap(requestedSize){requestedSize=requestedSize>>>0;var oldSize=_emscripten_get_heap_size();var maxHeapSize=2147483648;if(requestedSize>maxHeapSize){return false}var minHeapSize=16777216;for(var cutDown=1;cutDown<=4;cutDown*=2){var overGrownHeapSize=oldSize*(1+.2/cutDown);overGrownHeapSize=Math.min(overGrownHeapSize,requestedSize+100663296);var newSize=Math.min(maxHeapSize,alignUp(Math.max(minHeapSize,requestedSize,overGrownHeapSize),65536));var replacement=emscripten_realloc_buffer(newSize);if(replacement){return true}}return false}var SYSCALLS={mappings:{},buffers:[null,[],[]],printChar:function(stream,curr){var buffer=SYSCALLS.buffers[stream];if(curr===0||curr===10){(stream===1?out:err)(UTF8ArrayToString(buffer,0));buffer.length=0}else{buffer.push(curr)}},varargs:undefined,get:function(){SYSCALLS.varargs+=4;var ret=HEAP32[SYSCALLS.varargs-4>>2];return ret},getStr:function(ptr){var ret=UTF8ToString(ptr);return ret},get64:function(low,high){return low}};function _fd_close(fd){return 0}function _fd_seek(fd,offset_low,offset_high,whence,newOffset){}function _fd_write(fd,iov,iovcnt,pnum){var num=0;for(var i=0;i<iovcnt;i++){var ptr=HEAP32[iov+i*8>>2];var len=HEAP32[iov+(i*8+4)>>2];for(var j=0;j<len;j++){SYSCALLS.printChar(fd,HEAPU8[ptr+j])}num+=len}HEAP32[pnum>>2]=num;return 0}function _setTempRet0($i){setTempRet0($i|0)}InternalError=Module["InternalError"]=extendError(Error,"InternalError");embind_init_charCodes();BindingError=Module["BindingError"]=extendError(Error,"BindingError");init_ClassHandle();init_RegisteredPointer();init_embind();UnboundTypeError=Module["UnboundTypeError"]=extendError(Error,"UnboundTypeError");init_emval();__ATINIT__.push({func:function(){___wasm_call_ctors()}});var asmLibraryArg={"t":__embind_finalize_value_object,"I":__embind_register_bool,"x":__embind_register_class,"w":__embind_register_class_constructor,"d":__embind_register_class_function,"k":__embind_register_constant,"H":__embind_register_emval,"n":__embind_register_enum,"a":__embind_register_enum_value,"A":__embind_register_float,"i":__embind_register_function,"j":__embind_register_integer,"h":__embind_register_memory_view,"B":__embind_register_std_string,"v":__embind_register_std_wstring,"u":__embind_register_value_object,"c":__embind_register_value_object_field,"J":__embind_register_void,"m":__emval_as,"s":__emval_call_void_method,"b":__emval_decref,"y":__emval_get_global,"p":__emval_get_method_caller,"r":__emval_get_module_property,"e":__emval_get_property,"g":__emval_incref,"q":__emval_new,"f":__emval_new_cstring,"l":__emval_run_destructors,"o":_abort,"E":_emscripten_memcpy_big,"F":_emscripten_resize_heap,"G":_fd_close,"C":_fd_seek,"z":_fd_write,"D":_setTempRet0};var asm=createWasm();var ___wasm_call_ctors=Module["___wasm_call_ctors"]=function(){return(___wasm_call_ctors=Module["___wasm_call_ctors"]=Module["asm"]["M"]).apply(null,arguments)};var _malloc=Module["_malloc"]=function(){return(_malloc=Module["_malloc"]=Module["asm"]["N"]).apply(null,arguments)};var _free=Module["_free"]=function(){return(_free=Module["_free"]=Module["asm"]["O"]).apply(null,arguments)};var ___getTypeName=Module["___getTypeName"]=function(){return(___getTypeName=Module["___getTypeName"]=Module["asm"]["P"]).apply(null,arguments)};var ___embind_register_native_and_builtin_types=Module["___embind_register_native_and_builtin_types"]=function(){return(___embind_register_native_and_builtin_types=Module["___embind_register_native_and_builtin_types"]=Module["asm"]["Q"]).apply(null,arguments)};var dynCall_jiji=Module["dynCall_jiji"]=function(){return(dynCall_jiji=Module["dynCall_jiji"]=Module["asm"]["R"]).apply(null,arguments)};var calledRun;function ExitStatus(status){this.name="ExitStatus";this.message="Program terminated with exit("+status+")";this.status=status}dependenciesFulfilled=function runCaller(){if(!calledRun)run();if(!calledRun)dependenciesFulfilled=runCaller};function run(args){args=args||arguments_;if(runDependencies>0){return}preRun();if(runDependencies>0)return;function doRun(){if(calledRun)return;calledRun=true;Module["calledRun"]=true;if(ABORT)return;initRuntime();preMain();readyPromiseResolve(Module);if(Module["onRuntimeInitialized"])Module["onRuntimeInitialized"]();postRun()}if(Module["setStatus"]){Module["setStatus"]("Running...");setTimeout(function(){setTimeout(function(){Module["setStatus"]("")},1);doRun()},1)}else{doRun()}}Module["run"]=run;if(Module["preInit"]){if(typeof Module["preInit"]=="function")Module["preInit"]=[Module["preInit"]];while(Module["preInit"].length>0){Module["preInit"].pop()()}}noExitRuntime=true;run();


  return BASIS.ready
}
);
})();
if (typeof exports === 'object' && typeof module === 'object')
  module.exports = BASIS;
else if (typeof define === 'function' && define['amd'])
  define([], function() { return BASIS; });
else if (typeof exports === 'object')
  exports["BASIS"] = BASIS;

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

const sharedPhotoLoads=new Map();
function loadSharedPhoto(url,onLoad,_progress,onError){
 let entry=sharedPhotoLoads.get(url);
 if(entry){if(entry.texture)onLoad(entry.texture.clone());else if(entry.error)onError?.(entry.error);else entry.waiters.push([onLoad,onError]);return;}
 entry={waiters:[[onLoad,onError]],texture:null,error:null};sharedPhotoLoads.set(url,entry);
 photoLoader.load(url,t=>{entry.texture=t;for(const [ok] of entry.waiters)ok(t.clone());entry.waiters=[];},undefined,e=>{entry.error=e;for(const [,fail] of entry.waiters)fail?.(e);entry.waiters=[];});
}

function photoMaterial(material,asset,repeat){for(const [suffix,slot] of [['diff','map'],['nor_gl','normalMap'],['rough','roughnessMap']]){const ext=suffix==='diff'?'jpg':'png';const url=`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${asset}/${asset}_${suffix}_1k.jpg`;photoLoader.load(url,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(slot==='map')t.colorSpace=THREE.SRGBColorSpace;material[slot]=t;if(slot==='normalMap'){material.bumpMap=null;material.normalScale.set(.65,.65)}material.needsUpdate=true},undefined,()=>{});}}

grassMap.repeat.set(10,13);dirtMap.repeat.set(8,8);roadMap.repeat.set(1,1);panelMap.repeat.set(2,2);
// Keep the detailed farm floor within the actual navigable boundary. The exterior
// terrain is a cheap, natural grass surface rather than more gravel.
const ground=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,118,154),grass);ground.rotation.x=-Math.PI/2;ground.position.set(49,-.08,-5);ground.receiveShadow=true;scene.add(ground);
const exteriorGrassMap=grassMap.clone();exteriorGrassMap.repeat.set(29,25);exteriorGrassMap.needsUpdate=true;
const exteriorGround=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,520,460),new THREE.MeshStandardMaterial({map:exteriorGrassMap,color:0xa5b397,roughness:1}));
exteriorGround.rotation.x=-Math.PI/2;exteriorGround.position.set(49,-.11,-5);exteriorGround.receiveShadow=false;scene.add(exteriorGround);
// Subtle distant tree line and humid Florida sky haze.
const skyGeo=cachedGeometry(THREE.SphereGeometry,480,32,18);const skyMat=new THREE.MeshBasicMaterial({color:0xb8cbd2,side:THREE.BackSide,fog:false});const skyMesh=new THREE.Mesh(skyGeo,skyMat);scene.add(skyMesh);
const assetStatus=document.createElement("div");assetStatus.style.cssText="font-size:11px;color:#c9d8df";status.after(assetStatus);let loaded=0,failed=0;function report(ok){ok?loaded++:failed++;assetStatus.textContent=`Assets: ${loaded}/45 loaded${failed?` · ${failed} failed`:""}`;}
photoLoader.load(ASSET.steel_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;for(const m of [steel,steelLight]){m.map=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.steel_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;for(const m of [steel,steelLight]){m.normalMap=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}report(true);},undefined,()=>report(false));
// GPU memory: roughness (G) and metalness (B) are packed into one texture instead of two
// 2048x2048 uploads. Both source maps are grayscale, so the sampled values are unchanged.
const steelPack={};
function packSteelMaps(){if(!steelPack.rough||!steelPack.metal)return;const w=steelPack.rough.width,h=steelPack.rough.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(steelPack.rough,0,0);const rm=g.getImageData(0,0,w,h);g.drawImage(steelPack.metal,0,0);const mm=g.getImageData(0,0,w,h);for(let i=2;i<rm.data.length;i+=4)rm.data[i]=mm.data[i];g.putImageData(rm,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;for(const m of [steel,steelLight]){m.roughnessMap=t;m.metalnessMap=t;m.color.set(0xffffff);m.roughness=1;m.metalness=1;m.needsUpdate=true;}requestRender();}
photoLoader.load(ASSET.steel_roughnessMap,t=>{steelPack.rough=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.steel_metalnessMap,t=>{steelPack.metal=t.image;packSteelMaps();report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.cell_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;cell.map=t;cell.color.set(0xffffff);cell.roughness=.48;cell.metalness=.08;cell.needsUpdate=true;report(true);},undefined,()=>report(false));
new EXRLoader(assetManager).load(ASSET.hdri,t=>{t.mapping=THREE.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.3;scene.background=t;scene.backgroundIntensity=.65;scene.remove(skyMesh);updateSun();report(true);},undefined,()=>report(false));

photoLoader.load(ASSET.grass_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;grass.map=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.grass_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;grass.normalMap=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.grass_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...[29.5,38.13]);t.anisotropy=8;grass.roughnessMap=t;grass.bumpMap=null;grass.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;roadMat.map=t;roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;roadMat.normalMap=t;roadMat.normalScale.set(.38,.38);roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.roadMat_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=8;roadMat.roughnessMap=t;roadMat.bumpMap=null;roadMat.needsUpdate=true;report(true);},undefined,()=>report(false));
const underside=mat(0xffffff,.88,.12);photoLoader.load(ASSET.underside_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);underside.map=t;underside.needsUpdate=true;report(true)},undefined,()=>report(false));
const tuftMat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,alphaTest:.38,roughness:1});photoLoader.load(ASSET.tuftMat_map,t=>{t.colorSpace=THREE.SRGBColorSpace;tuftMat.map=t;tuftMat.needsUpdate=true;report(true)},undefined,()=>{tuftMat.visible=false;report(false)});
// Grass tufts
// Sparse grass tufts only in the immediate exterior strip. No costly grass carpet beyond the tree line.
const tufts=new THREE.InstancedMesh(cachedGeometry(THREE.PlaneGeometry,1,1),tuftMat,1800);const dummy=new THREE.Object3D();let n=0;
for(let i=0;i<900;i++){const edge=i%4,t=Math.random(),d=1+Math.random()*17;let x,z;
 if(edge===0){x=-10-d;z=-82+t*154;}else if(edge===1){x=108+d;z=-82+t*154;}else if(edge===2){x=-10+t*118;z=-82-d;}else{x=-10+t*118;z=72+d;}
 if(x< -10&&z>=-60&&z<=-34)continue;
 const h=.25+Math.random()*.60;for(let j=0;j<2;j++){dummy.position.set(x,h/2,z);dummy.rotation.set(0,i*2.399+j*Math.PI/2,0);dummy.scale.set(h*.9,h,1);dummy.updateMatrix();tufts.setMatrixAt(n++,dummy.matrix);}
}
tufts.count=n;tufts.receiveShadow=false;tufts.castShadow=false;scene.add(tufts);
// Compacted, dusty dirt road: plane surfaces meet the terrain instead of appearing as raised slabs.
// The microscopic gravel texture is still photographic; the macro layer adds irregular tire wear.
const roadSurfaceY=-.065,roadSurfaces=[],roadWearSurfaces=[],parkingMarks=[];
const roadWearMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const parkingWearMaterial=roadWearMaterial.clone();roadWearMaterial.visible=parkingWearMaterial.visible=false;
photoLoader.load(ASSET.roadWearMaterial_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;roadWearMaterial.map=t;roadWearMaterial.visible=true;roadWearMaterial.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.parkingWearMaterial_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;parkingWearMaterial.map=t;parkingWearMaterial.visible=true;parkingWearMaterial.needsUpdate=true;report(true);},undefined,()=>report(false));
function dirtyRoad(w,d,x,z,isMain=false){
 // Slightly irregular shoulders, using a few extra vertices rather than raised edges.
 const g=new THREE.PlaneGeometry(w,d,Math.ceil(w/2),1),p=g.attributes.position;for(let i=0;i<p.count;i++){
  const xx=p.getX(i),edge=p.getY(i)>0?1:-1;const irregular=.105*Math.sin(xx*.65+edge*1.8)+.07*Math.sin(xx*1.9+edge);
  p.setY(i,p.getY(i)+irregular);
 }
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const worn=g.clone(),uv=g.attributes.uv;
 // Repeat each four feet in both directions, independent of the apron dimensions.
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4);
 const base=new THREE.Mesh(g,roadMat);base.name=isMain?'Compacted dirt access road':'Gravel/dirt parking surface';base.rotation.x=-Math.PI/2;base.position.set(x,roadSurfaceY,z);base.receiveShadow=true;scene.add(base);roadSurfaces.push(base);
 const wear=new THREE.Mesh(worn,isMain?roadWearMaterial:parkingWearMaterial);wear.rotation.x=-Math.PI/2;wear.position.set(x,roadSurfaceY+.004,z);wear.receiveShadow=true;wear.renderOrder=1;scene.add(wear);roadWearSurfaces.push(wear);
}
dirtyRoad(118,22,49,-47,true);
dirtyRoad(65,19,28,-68);dirtyRoad(28,17,83,-67);
// Cut the turf to the exact shoulder vertices of each road mesh. The main
// road runs across the site. Two parking aprons are on its south side.
{
 function makeFloor(mesh,w,d,bands){
  const xyz=[],uv=[],indices=[];
  for(const [a,b,c,e] of bands){
   const j=xyz.length/3;
   for(const [x,z] of [a,b,c,e]){
    const u=x-mesh.position.x,v=mesh.position.z-z;
    xyz.push(u,v,0);uv.push(.5+u/w,.5+v/d)
   }
   indices.push(j,j+2,j+1,j+1,j+2,j+3)
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();mesh.geometry=g
 }
 const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x0,z1],[x1,z1]];
 makeFloor(exteriorGround,520,460,[rect(-211,-10,-235,225),rect(108,309,-235,225),rect(-10,108,-235,-82),rect(-10,108,72,225)]);
 const bands=[];
 function shoulder(mesh,upper){
  const p=mesh.geometry.attributes.position,n=p.count/2;
  return Array.from({length:n},(_,i)=>{const j=upper?n+i:i;return [mesh.position.x+p.getX(j),mesh.position.z-p.getY(j)]})
 }
 function heightAt(points,x){
  const i=points.findIndex(p=>p[0]>=x);
  if(i<=0)return points[i===0?0:points.length-1][1];
  const [a,b]=points[i-1],[c,d]=points[i];return b+(d-b)*(x-a)/(c-a)
 }
 function fill(a,b,lower,upper){
  const tabs=[a,...lower.concat(upper).map(p=>p[0]).filter(x=>x>a&&x<b),b].sort((x,y)=>x-y);
  for(let j=1;j<tabs.length;j++){
   const l=tabs[j-1],r=tabs[j];if(l===r)continue;
   bands.push([[l,heightAt(lower,l)],[r,heightAt(lower,r)],[l,heightAt(upper,l)],[r,heightAt(upper,r)]])
  }
 }
 const edge=shoulder(roadSurfaces[0],false),south=[[-10,-82],[108,-82]];
 fill(-10,108,shoulder(roadSurfaces[0],true),[[-10,72],[108,72]]);
 let x=-10;
 for(const apron of roadSurfaces.slice(1)){
  const a=shoulder(apron,false),b=shoulder(apron,true),l=a[0][0],r=a.at(-1)[0];
  fill(x,l,south,edge);fill(l,r,south,a);fill(l,r,b,edge);x=r
 }
 fill(x,108,south,edge);makeFloor(ground,118,154,bands);
 // Seal the tiny vertical seam at grazing angles without raising the road.
 const skirt=[];
 for(const m of roadSurfaces){
  const a=shoulder(m,false),b=shoulder(m,true),loop=[...a,...b.reverse(),a[0]];
  for(let j=1;j<loop.length;j++){
   const [x,z]=loop[j-1],[u,v]=loop[j],h=roadSurfaceY;
   skirt.push(x,h,z,u,h,v,x,-.12,z,x,-.12,z,u,h,v,u,-.12,v)
  }
 }
 const lip=new THREE.BufferGeometry();lip.setAttribute('position',new THREE.Float32BufferAttribute(skirt,3));lip.computeVertexNormals();
 scene.add(new THREE.Mesh(lip,new THREE.MeshStandardMaterial({color:0x80694d,side:THREE.DoubleSide})));
}

// Main access road is unpaved: no asphalt-style center stripe. Keep faint parking-bay
// marks for orientation, in a muted dusty limestone color rather than bright paint.
const parkingMarkMat=new THREE.MeshStandardMaterial({color:0xd2c8ae,roughness:1,transparent:true,opacity:.54,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function parkingMark(w,d,x,z){const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,w,d),parkingMarkMat);m.rotation.x=-Math.PI/2;m.position.set(x,roadSurfaceY+.011,z);m.receiveShadow=true;m.renderOrder=2;scene.add(m);parkingMarks.push(m);}
for(let x=27;x<=56;x+=9)parkingMark(.12,18,x,-68);parkingMark(65,.15,28,-77);
// Perimeter fence: visible mesh and collision boundary.
const fenceMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:.35,roughness:.85});photoLoader.load(ASSET.fenceMat_map,t=>{t.colorSpace=THREE.SRGBColorSpace;fenceMat.map=t;fenceMat.needsUpdate=true;report(true)},undefined,()=>report(false));
for(const z of [-82,72]){for(let x=-10;x<=108;x+=8){beam([x,0,z],[x,6,z],.15,fenceMat)}beam([-10,5.7,z],[108,5.7,z],.085,fenceMat);beam([-10,1.2,z],[108,1.2,z],.065,fenceMat)}
for(const x of [-10,108]){for(let z=-82;z<=72;z+=8)beam([x,0,z],[x,6,z],.15,fenceMat);beam([x,5.7,-82],[x,5.7,72],.085,fenceMat);beam([x,1.2,-82],[x,1.2,72],.065,fenceMat)}

// Diagonal cross braces on perimeter fence bays; leave the closed entrance gate unobstructed.
for(const z of [-82,72])for(let x=-10;x<108;x+=8){const e=Math.min(x+8,108);beam([x,1.2,z],[e,5.7,z],.075,fenceMat);beam([x,5.7,z],[e,1.2,z],.075,fenceMat);}
for(const x of [-10,108])for(let z=-82;z<72;z+=8){const e=Math.min(z+8,72);if(x===-10&&z< -36&&e> -58)continue;beam([x,1.2,z],[x,5.7,e],.075,fenceMat);beam([x,5.7,z],[x,1.2,e],.075,fenceMat);}
// 4 solar rows. Each row is 100 ft long; 14 ft projected panel width + 12 ft open lane.
const panelSurface=14.88,projection=14,rise=Math.sqrt(panelSurface**2-projection**2),low=2,high=low+rise,rows=[-21,5,31,57],rowLength=100;
const panels=[];
// Local coordinates in feet. Dimensions based on 2256 x 1133 x 35 mm modules.
const pvRubber=mat(0x1c2225,.69),pvClip=mat(0x939d9e,.43,.62),pvBond=mat(0x398257,.55),pvRed=mat(0xb84228,.64);
function pvBatch(parent){
 const batches=new Map(),axis=new THREE.Vector3(0,1,0),o=new THREE.Object3D();
 function part(m,p,s,q=null,tube=false,shadow=false){
  const key=m.uuid+'-'+tube+'-'+shadow;
  if(!batches.has(key))batches.set(key,{m,tube,shadow,list:[]});
  o.position.set(...p);o.scale.set(...s);o.quaternion.identity();if(q)o.quaternion.copy(q);
  o.updateMatrix();batches.get(key).list.push(o.matrix.clone());
 }
 function run(m,r,...pts){
  for(let i=1;i<pts.length;i++){
   const a=new THREE.Vector3(...pts[i-1]),b=new THREE.Vector3(...pts[i]),v=b.clone().sub(a),len=v.length();
   if(len<.0001)continue;
   part(m,a.lerp(b,.5).toArray(),[r,len,r],new THREE.Quaternion().setFromUnitVectors(axis,v.normalize()),true);
  }
 }
 function flush(){
  for(const {m,tube,shadow,list} of batches.values()){
   const g=tube?cachedGeometry(THREE.CylinderGeometry,1,1,1,6):cachedGeometry(THREE.BoxGeometry,1,1,1);
   const mesh=new THREE.InstancedMesh(g,m,list.length);
   mesh.name=parent.name+' / '+(m===cell?'modules':tube?'conductors':'hardware');
   list.forEach((v,j)=>mesh.setMatrixAt(j,v));mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
  }
 }
 return {part,run,flush};
}
function pvTable(group,index){
 group.name='PV '+(index+1);
 const {part,run,flush}=pvBatch(group),w=1133/304.8,d=2256/304.8,h=35/304.8,p=100/26;
 for(let j=0;j<2;j++){
  const z=panelSurface*(.25+.5*j),trunk=z+.44;
  for(const side of [-1,1]){
   const rail=z+side*2.14;
   part(steel,[50,-.112,rail],[100,.16,.14]);
   for(let i=0;i<=26;i++)part(pvClip,[i*p,h-.024,rail],[.22,.087,.19]);
  }
  for(let i=0;i<26;i++){
   const x=p*(i+.5);
   part(underside,[x,.017,z],[w-.055,.034,d-.055],null,false,true);
   part(cell,[x,h-.026,z],[w-.10,.036,d-.10]);
   for(const side of [-1,1]){
    part(pvClip,[x+side*(w-.05)/2,h/2,z],[.05,h,d]);
    part(pvClip,[x,h/2,z+side*(d-.05)/2],[w-.1,h,.05]);
   }
   part(pvRubber,[x,-.079,z],[.56,.17,.32]);
   part(pvClip,[x,-.166,z],[.29,.008,.13]);
   for(const side of [-1,1]){
    const end=x+side*p/2;
    run(side>0?pvRed:pvRubber,.021,[x+side*.19,-.10,z],[x+side*.48,-.21,z+.05],[x+side*.79,-.23,z+.32],[x+side*1.04,-.14,trunk],[end,-.14,trunk]);
    part(pvClip,[x+side*1.04,-.084,trunk],[.067,.18,.085]);
    run(pvRubber,.055,[end,-.14,trunk],[end-side*.16,-.14,trunk]);
    run(side>0?pvRed:pvRubber,.061,[end-side*.05,-.14,trunk],[end-side*.09,-.14,trunk]);
   }
   part(pvClip,[x,-.085,trunk+.16],[.06,.19,.09]);
   part(pvClip,[x,-.08,z-2.04],[.105,.13,.15]);
  }
  // Return lead and frame bonding along the support rail.
  run(pvRed,.025,[100,-.14,trunk],[100,-.14,trunk+.16],[0,-.14,trunk+.16]);
  run(pvBond,.02,[100,-.14,z-2.04],[.24,-.14,z-2.04],[.24,-.14,3.13]);
  for(let k=0;k<2;k++){
   const l=trunk+.16*k;
   run(k?pvRed:pvRubber,.03,[0,-.14,l],[-.11-.052*(2*j+k),-.15,l],[-.11-.052*(2*j+k),-.15,3.13+.08*(2*j+k)]);
  }
 }
 part(steel,[.015,-.10,7.44],[.12,.17,14.88]);
 part(steel,[99.985,-.10,7.44],[.12,.17,14.88]);
 flush();
}

function addPanelRow(z,index){
 const z0=z-projection/2,z1=z+projection/2;
 // underside zones in contrasting ground tints, not raised geometry
 const zone=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,rowLength,6.5),new THREE.MeshStandardMaterial({color:0xb58a39,roughness:1,transparent:true,opacity:.035,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.set(50,.015,z+3.75);scene.add(zone);
 const angle=Math.atan2(rise,projection);
 const group=new THREE.Group();group.position.set(0,low,z0);group.rotation.x=-angle;scene.add(group);
 pvTable(group,index);
 // Centerline longitudinal torque tube below panel
 beam([0,low+rise/2-.23,z],[100,low+rise/2-.23,z],.13,steel);
 // Central support bents: single centered line under panel, spaced along 25 ft bays.
 for(const x of [8,32,56,80,96]){
  const railY=dz=>low+rise/2+(rise/projection)*dz-.23;
  const top=railY(0);
  beam([x,.2,z],[x,top,z],.19,steel);
  // transverse cap at centerline
  beam([x,railY(-6.8),z-6.8],[x,railY(6.8),z+6.8],.12,steelLight);
  // V bracing centered below the panel, attached to central post/cap
  beam([x,.8,z],[x,railY(-2.3),z-2.3],.085,steel);
  beam([x,.8,z],[x,railY(2.3),z+2.3],.085,steel);
  box(1.3,.25,1.3,concrete,x,.12,z,false);
 }
 // Labels
 // Array labels omitted to keep the view unobstructed.
 panels.push({z,z0,z1});
}
rows.forEach(addPanelRow);

// Nursery inventory: 10-inch diameter pots, arranged in straight production rows.
const nurseryObstacles=[];
const potMat=mat(0x292a25,1), compost=mat(0x45372a,1), stemMat=mat(0x53633a,1);
loadSharedPhoto(asset_0,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;soil.map=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_0,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;compost.map=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_1,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;soil.normalMap=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_1,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;compost.normalMap=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_2,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,3);t.anisotropy=4;soil.roughnessMap=t;soil.color.set(0xffffff);soil.bumpMap=null;soil.needsUpdate=true;report(true);},undefined,()=>report(false));
loadSharedPhoto(asset_2,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;compost.roughnessMap=t;compost.color.set(0xffffff);compost.bumpMap=null;compost.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_map,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace;concrete.map=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_normalMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;concrete.normalMap=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
photoLoader.load(ASSET.concrete_roughnessMap,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);t.anisotropy=4;concrete.roughnessMap=t;concrete.color.set(0xffffff);concrete.bumpMap=null;concrete.needsUpdate=true;report(true);},undefined,()=>report(false));
const leafMats=[0x345c30,0x426e35,0x567b3a,0x264b29,0x688448].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.88,side:THREE.DoubleSide}));
const flowerMats=[0xbd343e,0xd35b51,0xe69a57].map(c=>mat(c,.85));
const potGeo=cachedGeometry(THREE.CylinderGeometry,10/24,.29,.68,16,1,true), soilGeo=new THREE.CircleGeometry(.385,16);
const leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.24,.06,.24,-.19,.11,.52,0,.13,.83,.19,.11,.52,.24,.06,.24,0,.14,.38],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
const plantLocations=[[],[]];
const previewMeshes=[],previewHardware=[];
let widePreview=0;
function rememberLine(mesh,ids,locations){
 const indices=[];
 ids.forEach((id,j)=>{if(locations[id][1]===rows[1]-13)indices.push(j)});
 if(indices.length)previewMeshes.push({mesh,indices,original:mesh.instanceMatrix.array.slice()});
}
function setWidePreview(progress){
 const count=progress?32:0;
 if(count===widePreview*32)return;
 for(const {mesh,indices,original} of previewMeshes){
  const matrix=mesh.instanceMatrix;
  let dirty=false;
  for(const j of indices){
   const off=j*16;
   const y=count?-200:original[off+13];
   if(matrix.array[off+13]!==y){matrix.array[off+13]=y;dirty=true}
  }
  if(dirty)matrix.needsUpdate=true;
 }
 for(const o of previewHardware)o.visible=count<32;
 widePreview=count/32;invalidateShadows();
}
const batches=new Map();function inst(geo,material,pos,rot,scale){const key=geo.uuid+material.uuid;if(!batches.has(key))batches.set(key,{geo,material,items:[]});const o=new THREE.Object3D();o.position.set(...pos);o.rotation.set(...rot);o.scale.set(...scale);o.updateMatrix();batches.get(key).items.push(o.matrix.clone());}
const petalGeo=cachedGeometry(THREE.SphereGeometry,1,7,5), stalkGeo=cachedGeometry(THREE.CylinderGeometry,.018,.025,1,5);
function plant(x,z,hib){plantLocations[hib?1:0].push([x,z]);nurseryObstacles.push([x,z,.54]);inst(potGeo,potMat,[x,.34,z],[0,0,0],[1,1,1]);inst(soilGeo,compost,[x,.65,z],[-Math.PI/2,0,0],[1,1,1]);const h=hib?1.65+Math.random()*.4:.65+Math.random()*.35;inst(stalkGeo,stemMat,[x,.65+h/2,z],[0,0,0],[1,h,1]);for(let j=0;j<(hib?19:10);j++){const a=j*2.399+Math.random()*.4,r=hib?.18:.09,y=.7+h*(hib?(.25+.75*Math.random()):(.3+.4*Math.random()));const k=hib?.45+Math.random()*.25:.8+Math.random()*.45;inst(leafGeo,leafMats[j%5],[x+Math.sin(a)*r,y,z+Math.cos(a)*r],[-.35-Math.random()*.6,a,0],[k,k,k]);}if(hib)for(let j=0;j<3;j++){const a=j*2.1+x,fx=x+.38*Math.cos(a),fz=z+.38*Math.sin(a),fy=.65+h-.1*j;for(let k=0;k<5;k++){const b=k*2*Math.PI/5;inst(petalGeo,flowerMats[Math.floor(x)%3],[fx+.105*Math.cos(b),fy,fz+.105*Math.sin(b)],[0,-b,0],[.14,.035,.09]);}inst(petalGeo,matFlowerCenter,[fx,fy+.06,fz],[0,0,0],[.035,.09,.035]);}}
const matFlowerCenter=mat(0xe6bc49,.9);
for(const rz of rows){for(let x=3;x<98;x+=3){plant(x,rz+2.0,false);if(rz!==rows[0]||x!==96){plant(x,rz+3.7,false);plant(x,rz+5.4,false);}}}
for(const rz of rows)for(let x=3;x<98;x+=3){plant(x,rz-9.0,true);plant(x,rz-11.0,true);plant(x,rz-13.0,true);}

const fallbackPlants=[];
for(const {geo,material,items} of batches.values()){const mesh=new THREE.InstancedMesh(geo,material,items.length);items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);fallbackPlants.push(mesh);}

// Load embedded plant models, retaining procedural plants if either fails.
const gltfLoader=new GLTFLoader(assetManager);
const modelData=GEO.modelData;
function loadPlant(data){return new Promise((resolve,reject)=>gltfLoader.load(data,resolve,undefined,reject));}
// v2.0.1: original vertices and textures remain available. Simplified indices generated
// offline using meshoptimizer; mid/far colors and impostor atlas are baked from original diffuse maps.
const plantLODAssets=GEO.plantLODAssets;
const optimizedHibiscusLevels=GEO.optimizedHibiscusLevels;
const plantTiles=[],plantBillboardReady=[false,false];
const plantBillboardMaterials=plantLODAssets.map((asset,k)=>{
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0,side:THREE.DoubleSide,alphaTest:.42,depthWrite:true});
 photoLoader.load(asset.atlas,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());m.map=t;m.needsUpdate=true;plantBillboardReady[k]=true;requestRender();},undefined,()=>{console.warn('Distant plant image unavailable; using 3D far detail.');});
 return m;
});
function plantBillboardGeometry(bounds){
 const [xmin,ymin,zmin]=bounds.min,[xmax,ymax,zmax]=bounds.max,xc=(xmin+xmax)/2,zc=(zmin+zmax)/2;
 // Two orthogonal, alpha-cutout cards: front and side baked from the original model. 
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute([
  xmin,ymin,zc,xmax,ymin,zc,xmax,ymax,zc,xmin,ymax,zc,
  xc,ymin,zmax,xc,ymin,zmin,xc,ymax,zmin,xc,ymax,zmax],3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute([
  0,0,.5,0,.5,1,0,1, .5,0,1,0,1,1,.5,1],2));
 g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
const graphicsProfiles={
 original:{pixel:2,shadow:2048,thresholds:[Infinity,Infinity,Infinity,Infinity]},
 high:{pixel:2,shadow:2048,thresholds:[8,30,58,104]},
 balanced:{pixel:1.35,shadow:1024,thresholds:[0,19,36,64]},
 performance:{pixel:1,shadow:512,thresholds:[0,12,24,45]}
};
let graphicsQuality=matchMedia('(pointer:coarse)').matches?'balanced':'high';
function updatePlantLOD(force=false){
 const p=graphicsProfiles[graphicsQuality];let changed=false;
 camera.updateMatrixWorld();
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const tile of plantTiles){
  if(!force&&!frustum.intersectsObject(tile.mesh))continue;const horizontal=Math.hypot(Math.max(0,Math.abs(camera.position.x-tile.x)-tile.halfX),Math.max(0,Math.abs(camera.position.z-tile.z)-tile.halfZ)),height=Math.abs(camera.position.y),d=Math.hypot(horizontal,height);
  let level=p.thresholds.findIndex(t=>d<t);if(level===-1)level=4;
  // Avoid illusory flat plants when viewed steeply from above.
  const billboardOK=plantBillboardReady[tile.species]&&!(height>18&&height>horizontal*.6);
  if(level===4&&!billboardOK)level=3;
  // Hysteresis for adjacent resolution levels; never retain cards when viewing from above.
  if(!force&&Math.abs(level-tile.level)===1&&!(tile.level===4&&!billboardOK)){
   const boundary=p.thresholds[Math.min(level,tile.level)];
   if(Math.abs(d-boundary)<2.5)level=tile.level;
  }
  if(level!==tile.level){tile.mesh.geometry=tile.geometries[level];tile.mesh.material=tile.materials[level];tile.level=level;changed=true;}
 }
 if(changed)requestRender();
}

// v2.7: compact plant mesh buffers, generated from the supplied hibiscus OBJ.
// Pot diameter = 10 inches; geometry in feet. Preserve crop placement/collisions.
function addOptimizedHibiscus(additions){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 const levels=optimizedHibiscusLevels.map(d=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p)),v=>v/4096),3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(decode(d.n)),3,true));
  g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(decode(d.c)),3,true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(decode(d.i)),1));
  g.computeBoundingBox();g.computeBoundingSphere();return g;
 });
 levels.push(plantBillboardGeometry(plantLODAssets[1].bounds));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,side:THREE.DoubleSide});
 const materials=[material,material,material,material,plantBillboardMaterials[1]];
 const locs=plantLocations[1],tiles=new Map();
 locs.forEach(([x,z],i)=>{const key=Math.floor(x/24)+':'+Math.floor((z+18)/12);if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(i);});
 for(const ids of tiles.values()){
  const xs=ids.map(i=>locs[i][0]),zs=ids.map(i=>locs[i][1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
  const mesh=new THREE.InstancedMesh(levels[0],material,ids.length);
  ids.forEach((id,j)=>{const [x,z]=locs[id],o=new THREE.Object3D();o.position.set(x,0,z);o.rotation.y=Math.random()*Math.PI*2;o.updateMatrix();mesh.setMatrixAt(j,o.matrix);});rememberLine(mesh,ids,locs);
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius*=1.03;
  mesh.castShadow=mesh.receiveShadow=true;additions.push(mesh);
  plantTiles.push({mesh,geometries:levels,materials,species:1,x:(xmin+xmax)/2,z:(zmin+zmax)/2,halfX:(xmax-xmin)/2,halfZ:(zmax-zmin)/2,level:0});
 }
}

let introPlantsReady=false;
Promise.all(modelData.map(loadPlant)).then(models=>{
 const additions=[];
 models.forEach((g,k)=>{
  const root=g.scene;root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(root);
  // Estimate pot rim from lower portion of the mesh, then normalize to 10 inches.
  const points=[];root.traverse(o=>{if(o.isMesh){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const v=new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(v.y<bounds.min.y+(bounds.max.y-bounds.min.y)*.30)points.push(v);}}});
  const pb=new THREE.Box3().setFromPoints(points),potCenter=pb.getCenter(new THREE.Vector3());
  const potRadius=Math.max(...points.map(p=>Math.hypot(p.x-potCenter.x,p.z-potCenter.z)));
  const scale=(5/12)/Math.max(.001,potRadius);
  // Crop coordinates are the center of the actual pot, not the foliage bounding box.
  const matrices=plantLocations[k].map(([x,z])=>{const o=new THREE.Object3D();o.position.set(x,0,z);o.rotation.y=Math.random()*Math.PI*2;o.scale.setScalar(scale);o.updateMatrix();return o.matrix.clone().multiply(new THREE.Matrix4().makeTranslation(-potCenter.x,-bounds.min.y,-potCenter.z));});
  // Spatially split each species into crop-row tiles for frustum culling.
  const tiles=new Map();
  plantLocations[k].forEach(([x,z],i)=>{const key=Math.floor(x/24)+':'+Math.floor((z+18)/12);if(!tiles.has(key))tiles.set(key,[]);tiles.get(key).push(i);});
  root.traverse(o=>{if(!o.isMesh)return;const full=o.geometry,asset=plantLODAssets[k];
   const colors=new THREE.BufferAttribute(Uint8Array.from(atob(asset.colors),c=>c.charCodeAt(0)),3,true);
   const levels=[full,...asset.indices.map((data,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',full.attributes.position);g.setAttribute('normal',full.attributes.normal);
    if(i===0)g.setAttribute('uv',full.attributes.uv);else g.setAttribute('color',colors);
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer),1));g.computeBoundingBox();g.computeBoundingSphere();return g;}),plantBillboardGeometry(asset.bounds)];
   // Baked diffuse vertex colors avoid atlas-seam streaking on heavily decimated triangles.
   const reducedMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,side:o.material.side});
   const materials=[o.material,o.material,reducedMaterial,reducedMaterial,plantBillboardMaterials[k]];
   for(const ids of tiles.values()){
    const xs=ids.map(i=>plantLocations[k][i][0]),zs=ids.map(i=>plantLocations[k][i][1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
    const mesh=new THREE.InstancedMesh(full,o.material,ids.length);ids.forEach((i,j)=>mesh.setMatrixAt(j,matrices[i].clone().multiply(o.matrixWorld)));if(k===1)rememberLine(mesh,ids,plantLocations[k]);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.boundingSphere.radius*=1.03;mesh.castShadow=true;mesh.receiveShadow=true;additions.push(mesh);
    plantTiles.push({mesh,geometries:levels,materials,species:k,x:(xmin+xmax)/2,z:(zmin+zmax)/2,halfX:(xmax-xmin)/2,halfZ:(zmax-zmin)/2,level:0});
   }
  });
 });
 addOptimizedHibiscus(additions);
 additions.forEach(m=>scene.add(m));fallbackPlants.forEach(m=>m.visible=false);status.textContent+=' · 3D plants loaded';
}).catch(e=>{console.warn('Plant model load failed',e);status.textContent+=' · Plant fallback active';}).finally(()=>{introPlantsReady=true;});

// Human-scale nursery workers: Quaternius Worker (user supplied).
// Static meshes baked from the rig offline; unused animations and skeleton are not embedded.
const workerPoseData=GEO.workerPoseData;
const workerCollisionHulls=[],uprightWorkerDimensions=[],workerVisuals=[];
const posedWorkerGeometry=new Map();
const workerMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});
// The same artwork is used on the fabric, service fleet and fence directory.
const crewNames=['Nursery','Solar','Water','Sanitation'],crewColors=['#155c38','#173558','#006494','#573966'];
function crewIcon(g,n,x,y,size){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 g.beginPath();g.arc(0,0,49,0,2*Math.PI);g.fillStyle='#fffef1';g.fill();
 g.lineWidth=4;g.strokeStyle=g.fillStyle=crewColors[n];g.stroke();
 const paths=[
 'M-22 21 Q-41 -18 29 -33 Q40 29 -15 24 L17 -17 L-29 32 L-34 27 L-22 17Z',
 'M4 -36 L-26 5 L-5 5 L-14 37 L27 -9 L6 -9 L19 -36Z',
 'M0 -36 C-9 -19 -26 -5 -26 9 A26 26 0 0 0 26 9 C26 -5 9 -19 0 -36Z',
 'M-31 -9 Q-31 -18 -22 -18 H19 Q29 -18 29 -8 V8 Q29 17 20 17 H-22 Q-31 17 -31 8Z M-17 -21 V-27 H-3 V-21 Z M-22 19 H-14 V25 H-22 Z M12 19 H20 V25 H12Z'
 ];
 g.fill(new Path2D(paths[n]));
 if(n===0){g.strokeStyle='#fffef1';g.lineWidth=4;g.stroke(new Path2D('M-19 20 L16 -15'))}
 if(n===2||n===3){g.fillStyle='#fffef1';g.fill(new Path2D(n===2?'M-17 4 Q-20 19 -4 24 L-2 19 Q-12 16 -12 4Z':'M0 -13 Q-16 9 0 11 Q16 9 0 -13Z'))}
 g.restore()
}
const badgeSheet=document.createElement('canvas');badgeSheet.width=1024;badgeSheet.height=256;
crewNames.forEach((_,n)=>crewIcon(badgeSheet.getContext('2d'),n,128+256*n,128,238));
const badgeMap=new THREE.CanvasTexture(badgeSheet);badgeMap.colorSpace=THREE.SRGBColorSpace;badgeMap.anisotropy=4;
const visitingCrew={value:3};
function vestCoordinates(geometry,tags,pose,role){
 const points=geometry.attributes.position,uv=new Float32Array(points.count*4);
 // Project the patches in the local plane of the torso, including bent poses.
 const [cy,cz,tilt]=pose==='notes'?[4.27,.165,-.04]:pose==='notesFemale'?[3.95,.155,-.04]:pose.startsWith('kneel')?[2.37,.55,.51]:[2.55,.58,.64];
 for(let i=0;i<points.count;i++){
  const dy=points.getY(i)-cy,dz=points.getZ(i)-cz;
  uv.set([points.getX(i),dy*Math.cos(tilt)+dz*Math.sin(tilt),dz*Math.cos(tilt)-dy*Math.sin(tilt),tags[i]===2?role+1:0],4*i);
 }
 geometry.setAttribute('vestCoord',new THREE.BufferAttribute(uv,4))
}
function printVests(){
 const prior=workerMaterial.onBeforeCompile;
 workerMaterial.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.uniforms.uBadges={value:badgeMap};shader.uniforms.uVisit=visitingCrew;
  shader.vertexShader='attribute vec4 vestCoord; varying vec4 vPatch;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPatch=vestCoord;');
  shader.fragmentShader='uniform sampler2D uBadges;uniform float uVisit;varying vec4 vPatch;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(vPatch.w>.9) {
    float role=vPatch.w>2.5?uVisit:vPatch.w-1.;
    vec2 uvp=vPatch.z<0.?vec2(-vPatch.x,vPatch.y)/.62:vec2(vPatch.x-.143,vPatch.y-.045)/.248;
    if(max(abs(uvp.x),abs(uvp.y))<.5){
     vec4 ink=texture2D(uBadges,vec2((role+.5+uvp.x)*.25,.5+uvp.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a);
    }
   }`);
 };
 workerMaterial.customProgramCacheKey=()=> 'textile415';workerMaterial.needsUpdate=true;
}

function workerPoseGeometry(pose){
 if(posedWorkerGeometry.has(pose))return posedWorkerGeometry.get(pose);
 const d=workerPoseData.poses[pose],decode=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
 const pos=new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p).buffer),v=>v/4096),3);
 const normal=new THREE.BufferAttribute(new Int16Array(decode(d.n).buffer),3,true);
 const tags=decode(d.t),index=new Uint16Array(decode(d.i).buffer),withoutHair=[];
 for(let i=0;i<index.length;i+=3)if(tags[index[i]]!==8)withoutHair.push(index[i],index[i+1],index[i+2]);
 const result={pos,normal,tags,index:new THREE.BufferAttribute(index,1),clean:new THREE.BufferAttribute(new Uint16Array(withoutHair),1)};
 posedWorkerGeometry.set(pose,result);return result;
}
function buildPosedWorker(x,z,dir,shirt,skin,pose){
 const workerNumber=workerVisuals.length;
 const skyObserver=x===2.1&&z===-35.8;
 const duty=skyObserver||x===-5&&z===-61?1:x===56.1?2:0;
 shirt=[0x667d3e,0x1c3656,0x3a4046][duty];
 // Keep the original pose assignments stable when adding a worker.
 const female=[1,3,4,7].includes(workerNumber),variant=pose+(female?'Female':'');
 const template=workerPoseGeometry(variant),geometry=new THREE.BufferGeometry();
 // Share the standing variant between two heights; scale its clipboard/pen by the same factor.
 const size=female&&pose==='notes'&&workerNumber===3?5.65/5.48:1;
 geometry.setAttribute('position',size===1?template.pos:new THREE.BufferAttribute(Float32Array.from(template.pos.array,v=>v*size),3));geometry.setAttribute('normal',template.normal);
 const mustache=!female&&[0,6,8].includes(workerNumber);
 geometry.setIndex(mustache?template.index:template.clean);
 if(pose==='notes'&&(workerNumber===10||skyObserver)){
  // Raise this worker’s gaze toward the upper panel, keeping the writing pose.
  const p=template.pos.clone(),n=template.normal.clone(),v=new THREE.Vector3();
  const pivot=new THREE.Vector3(0,4.94,.17),axis=new THREE.Vector3(1,0,0);
  for(let j=0;j<p.count;j++){
   const tag=template.tags[j],weight=tag===0?THREE.MathUtils.smoothstep(p.getY(j),4.82,5.06):tag>=6&&tag<=9?1:0;
   if(weight===0)continue;
   const angle=(skyObserver?-.69:-.13)*weight,turn=new THREE.Vector3(0,1,0);
   v.fromBufferAttribute(p,j).sub(pivot).applyAxisAngle(axis,angle).applyAxisAngle(turn,.10*weight).add(pivot);
   p.setXYZ(j,v.x,v.y,v.z);
   v.fromBufferAttribute(n,j).applyAxisAngle(axis,angle).applyAxisAngle(turn,.10*weight);
   n.setXYZ(j,v.x,v.y,v.z);
  }
  geometry.setAttribute('position',p);geometry.setAttribute('normal',n);
 }
 const pants=[0x404d55,0x5b5141,0x444b50,0x45545b][workerNumber%4],darkerPants=new THREE.Color(pants).multiplyScalar(.74);
 const helmet=0xffca28,vest=[0xeb892d,0xe7a42d,0xf09a35][workerNumber%3];
 const hair=female?({1:0x35251b,3:0x513724,4:0x27231e,7:0x3b2921}[workerNumber]):[0x332920,0x292722,0x534235][workerNumber%3];
 const palette=[new THREE.Color(skin),new THREE.Color(0xd2dad5),new THREE.Color(vest),new THREE.Color(shirt),new THREE.Color(0x43484a),new THREE.Color(0x302d29),new THREE.Color(helmet),new THREE.Color(hair),new THREE.Color(hair),new THREE.Color(0x2e251d),new THREE.Color(pants),darkerPants,new THREE.Color(skin).lerp(new THREE.Color(0x864a40),.35),new THREE.Color(skin).lerp(new THREE.Color(0x6b4537),.50)];
 // One colored vertex attribute per worker, shared position/normal/index data per pose.
 vestCoordinates(geometry,template.tags,variant,duty);
 const colors=new Float32Array(template.tags.length*3);
 for(let i=0;i<template.tags.length;i++){const c=palette[template.tags[i]];colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
 geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=dir;scene.add(g);
 const mesh=new THREE.Mesh(geometry,workerMaterial);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
 g.name=crewNames[duty]+" crew";workerVisuals.push({group:g,mesh,pose,x,z,dir,mustache,female,variant,size});
 if(pose==='notes'){
  // Left palm supports the clipboard from below; thumb hooks over its edge.
  // Right index/thumb are posed around the pen, whose tip is on the writing surface.
  const d=workerPoseData.poses[variant],f=d.scale*size,ground=d.groundOffset;
  const scaled=(x,y,z)=>new THREE.Vector3(x*f,(y-ground)*f,z*f);
  const clipboard=new THREE.Group();clipboard.position.copy(scaled(.03,1.162,.33));clipboard.rotation.x=-.15;g.add(clipboard);
  const board=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.28*f,.012*f,.21*f),mat(0x69533b));board.castShadow=true;board.receiveShadow=true;clipboard.add(board);
  const paper=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.258*f,.004*f,.19*f),mat(0xf1eee3));paper.position.y=.009*f;paper.receiveShadow=true;clipboard.add(paper);
  const clip=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.072*f,.006*f,.02*f),steelLight);clip.position.set(0,.014*f,.085*f);clipboard.add(clip);
  const ink=mat(0x7b8290);
  for(const z of [.054,.029,.004,-.021]){const line=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,.165*f,.0005*f,.0016*f),ink);line.position.set(-.023*f,.0115*f,z*f);clipboard.add(line);}
  const top=scaled(-.022,1.295,.266),tip=scaled(-.075,1.179,.370),axis=top.clone().sub(tip),length=axis.length();axis.normalize();
  const nibLength=.03,nibTop=tip.clone().addScaledVector(axis,nibLength);
  const shaft=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,.014,.014,length-nibLength,8),mat(0x294d78));
  shaft.position.copy(top.clone().add(nibTop).multiplyScalar(.5));shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis);g.add(shaft);
  const nib=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,.014,.001,nibLength,8),mat(0x343536));nib.position.copy(tip.clone().add(nibTop).multiplyScalar(.5));nib.quaternion.copy(shaft.quaternion);g.add(nib);

 }
 return g;
}
function worker(x,z,bent,shirt,skin,dir=null,task="notes"){
 const facing=dir??0;if(!bent)uprightWorkerDimensions.push({x,z,dir:facing});
 buildPosedWorker(x,z,facing,shirt,skin,task==="barrow"?"barrow":"notes");
}
worker(19,rows[0]+8.3,false,0x9a9d58,0x9d6848,Math.PI);worker(43,rows[1]+8.3,false,0x788fa2,0xb98058,Math.PI);worker(67,rows[3]+8.3,false,0x8d7959,0x79513b,Math.PI);worker(5,-35.8,false,0xb18c54,0x97694e,0);

// Facilities along road, simple recognizable service buildings
function building(x,z,w,d,h,wall,roof,label){
 box(w,h,d,wall,x,h/2,z);const r=box(w+0.5,.25,d+0.5,roof,x,h+.12,z);r.castShadow=true;
 const sign=textSprite(label);sign.scale.set(8,1.5,1);sign.position.set(x,h+2,z);scene.add(sign);
}

const restroomWall=mat(0xffffff,.95);photoLoader.load(ASSET.restroomWall_map,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);restroomWall.map=t;restroomWall.needsUpdate=true;},undefined,()=>console.warn('Restroom texture failed'));
// Door geometry from the uploaded Rhino OBJ: original leaf, inset panel, frame,
 // weather seal and metal hardware. The source's unrelated wall/floor are omitted.
const restroomDoorParts=GEO.restroomDoorParts;
const doorCanvas=document.createElement('canvas');doorCanvas.width=128;doorCanvas.height=256;
const dg2=doorCanvas.getContext('2d'),doorPixels=dg2.createImageData(128,256);
for(let y=0;y<256;y++)for(let x=0;x<128;x++){
 const j=(y*128+x)*4,grain=5*Math.sin(x*.61+Math.sin(y*.018)*.8)+4*Math.sin(x*1.91)+Math.random()*5;
 const worn=232+grain;doorPixels.data[j]=doorPixels.data[j+1]=doorPixels.data[j+2]=worn;doorPixels.data[j+3]=255;
}
dg2.putImageData(doorPixels,0,0);const doorPaint=new THREE.CanvasTexture(doorCanvas);doorPaint.colorSpace=THREE.SRGBColorSpace;doorPaint.wrapS=doorPaint.wrapT=THREE.RepeatWrapping;
const doorPalette={leaf:0x77827b,panel:0x68766d,moulding:0x859085,frame:0x515e58,gasket:0x293531,metal:0xaab3b0};
const restroomDoorVisuals=[];
function detailedRestroomDoor(x,z){
 const group=new THREE.Group();group.name='Paneled restroom door';group.position.set(x,roadSurfaceY,z+.025);
 for(const d of restroomDoorParts){
  const geom=perimeterGeometry(d,4096),metal=d.name==='metal',gasket=d.name==='gasket';
  const m=new THREE.MeshStandardMaterial({color:doorPalette[d.name],roughness:metal?.48:gasket?.93:.86,metalness:metal?.66:0});
  if(!metal&&!gasket){m.map=doorPaint;m.bumpMap=doorPaint;m.bumpScale=.012;}
  const mesh=new THREE.Mesh(geom,m);mesh.name='Door '+d.name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
 }
 scene.add(group);restroomDoorVisuals.push(group);
}
function restroom(x,women){const z=-68,h=9,w=9,d=7;box(w,h-roadSurfaceY,d,restroomWall,x,(h+roadSurfaceY)/2,z);const roofMat=mat(0x555e60,.9);const slope=Math.atan2(2.3,4);for(const side of [-1,1]){const roof=box(w+1,.22,Math.hypot(4,2.3),roofMat,x,h+1.15,z+side*2);roof.rotation.x=side*slope;}const shape=new THREE.Shape();shape.moveTo(-3.5,0);shape.lineTo(3.5,0);shape.lineTo(0,2.3);shape.closePath();for(const side of [-1,1]){const g=new THREE.Mesh(new THREE.ShapeGeometry(shape),restroomWall);g.material.side=THREE.DoubleSide;g.rotation.y=Math.PI/2;g.position.set(x+side*w/2,h,z);scene.add(g);}detailedRestroomDoor(x-2.55,z+3.5);const c=document.createElement('canvas');c.width=c.height=256;const a=c.getContext('2d');
 a.fillStyle='#174651';a.fillRect(0,0,256,256);a.fillStyle='white';
 for(const cx of [73,183]){
  a.beginPath();a.arc(cx,45,17,0,Math.PI*2);a.fill();
  a.fillRect(cx-29,70,58,12);
  for(const side of [-1,1]){
   a.fillRect(cx+side*11-7,128,14,48);
   a.fillRect(cx+side*29-5,73,10,46);
  }
  if(cx===73)a.fillRect(cx-19,71,38,64);
  else{a.beginPath();a.moveTo(cx-13,70);a.lineTo(cx+13,70);a.lineTo(cx+30,142);a.lineTo(cx-30,142);a.fill()}
 }
 a.fillRect(127,26,2,150);a.font='bold 30px Arial';a.textAlign='center';a.fillText('RESTROOM',128,224);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,1.8,1.8),new THREE.MeshBasicMaterial({map:t}));sign.position.set(x-2.55,7.9,z+3.59);scene.add(sign);}
const permanentBay=new THREE.Group();permanentBay.name='Permanent worker facilities';scene.add(permanentBay);
function fixed413(fn){const n=scene.children.length;fn();for(const item of scene.children.slice(n))permanentBay.add(item)}
fixed413(()=>restroom(76,false));

// Additional helmeted workers, posed facing the plants.
const kneelingWorkerDimensions=[];
function kneelingWorker(x,z,dir,shirt,skin){
 kneelingWorkerDimensions.push({x,z,dir});
 buildPosedWorker(x,z,dir,shirt,skin,'kneel');

}
kneelingWorker(69,rows[1]+6.85,Math.PI,0x7c8d65,0xa97958);
kneelingWorker(25,rows[2]+6.85,Math.PI,0x8396a2,0x936447);
// User-supplied Bench (Quaternius) and Wheelbarrow (Poly by Google).
// Small indexed meshes decoded once; all identical copies reuse geometry/material.
const furnishedModels=GEO.furnishedModels;
const modelCache=new Map();
function placedFurniture(kind,x,y,z,rotation){
 if(!modelCache.has(kind)){
  const parts=furnishedModels[kind].map(p=>{
   const bytes=a=>Uint8Array.from(atob(a),c=>c.charCodeAt(0)).buffer,geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(p.p)),v=>v/4096),3));
   geo.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(bytes(p.n)),3,true));
   geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.i)),1));geo.computeBoundingBox();geo.computeBoundingSphere();
   const [r,g,b]=p.color,color=(r<<16)|(g<<8)|b;
   return {geo,material:mat(color,kind==='bench'?.9:kind==='cooler'?(r>100?.65:.88):.76,kind==='barrow'&&r===112?.42:0)};
  });
  modelCache.set(kind,parts);
 }
 const root=new THREE.Group();root.name=kind;root.position.set(x,y,z);root.rotation.y=rotation;
 for(const p of modelCache.get(kind)){const mesh=new THREE.Mesh(p.geo,p.material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);}
 scene.add(root);return root;
}
const barrowSites=[[62,rows[0]+9.2],[52,rows[2]+9.2],[28,rows[3]+9.2]];
const barrowWidth=2.1185,barrowLength=4.6,barrowVisuals=[],barrowObstacles=[];
for(const [x,z] of barrowSites){
 const dir=z===barrowSites[0][1]?-1:1;
 worker(x-dir*3.35,z,true,0x778d65,0xa97958,dir*Math.PI/2,"barrow");
 barrowVisuals.push(placedFurniture('barrow',x,0,z,dir*Math.PI/2));
 barrowObstacles.push([x,z,barrowLength/2,barrowWidth/2]);

}

kneelingWorker(96,rows[0]+3.55,Math.PI,0x7c8d65,0xa97958);
worker(-5,-61,false,0x577d91,0x985e43,2.28);
worker(2.1,-35.8,false,0x1c3656,0x955c3e,0);
// Open-sided worker rest shelter, replacing the second restroom.
const shelterX=89,shelterZ=-68,shelterObstacles=[];
const shelterRoof=mat(0x555e60,.9),benchVisuals=[],benchObstacles=[];
box(10,.12,8,concrete,shelterX,.06,shelterZ,false);
for(const dx of [-4.1,4.1])for(const dz of [-3.1,3.1]){
 box(.34,8.6,.34,steel,shelterX+dx,4.3,shelterZ+dz);
 box(.48,.08,.48,steel,shelterX+dx,8.64,shelterZ+dz);
 if(dx<0)box(9,.24,.32,steel,shelterX,8.80,shelterZ+dz);
 const bearing=box(.54,.11,.30,steel,shelterX+dx,8.929,shelterZ+dz);
 bearing.rotation.x=Math.sign(dz)*Math.atan(1/3);
 shelterObstacles.push([shelterX+dx,shelterZ+dz,.25]);
}
for(const side of [-1,1]){const r=box(10.5,.18,Math.hypot(4.5,1.5),shelterRoof,shelterX,9.35,shelterZ+side*2.25);r.rotation.x=side*Math.atan2(1.5,4.5);}
const foldingChairVisuals=[];
const foldingSeatMat=mat(0x8b704f,.87),foldingFrameMat=mat(0x787f7c,.56,.5),foldingFootMat=mat(0x484b47,.91);
function foldingChair(x,z,dir){
 const g=new THREE.Group();g.name='Folding chair';g.position.set(x,.12,z);g.rotation.y=dir;scene.add(g);
 function b(w,h,d,material,x0,y0,z0,rx=0){const m=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,w,h,d),material);m.position.set(x0,y0,z0);m.rotation.x=rx;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 function tube(a,b,r=.045,material=foldingFrameMat){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),m=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,v.length(),8),material);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=m.receiveShadow=true;g.add(m);}
 // Rounded slim tubular frame, thin plastic seat and lightly angled backrest.
 b(1.49,.075,1.42,foldingSeatMat,0,1.49,0,.025);
 b(1.48,.69,.085,foldingSeatMat,0,2.42,.72,-.12);
 for(const a of [-.69,.69]){
  tube([a,.05,-.65],[a,2.8,.77],.045);
  tube([a,.05,.71],[a,1.48,-.66],.045);
  tube([a,.01,-.65],[a,.13,-.59],.06,foldingFootMat);
  tube([a,.01,.71],[a,.13,.65],.06,foldingFootMat);
  b(.09,.09,.09,foldingFrameMat,a,1.06,-.08);
 }
 tube([-.69,.34,.53],[.69,.34,.53],.038);
 tube([-.69,.35,-.49],[.69,.35,-.49],.038);
 foldingChairVisuals.push(g);shelterObstacles.push([x,z,.92]);
}
// Four folding chairs angled inwards around the cooler.
foldingChair(86.83,-66.15,-.42);
foldingChair(91.33,-66.32,.51);
foldingChair(86.73,-69.81,Math.PI+.49);
foldingChair(91.16,-69.94,Math.PI-.37);
// Supplied cooler placed between the four chairs, lid and latches facing the road.
// The slab is 0.12 ft high; the 2 ft by 1.5 ft cooler sits on it, not inside it.
const coolerVisual=placedFurniture('cooler',shelterX-.05,.12,shelterZ+.07,0);
coolerVisual.name='Insulated cooler';coolerVisual.updateMatrixWorld(true);
const coolerBounds=new THREE.Box3().setFromObject(coolerVisual,true),coolerCenter=coolerBounds.getCenter(new THREE.Vector3()),coolerSize=coolerBounds.getSize(new THREE.Vector3());
const coolerObstacles=[[coolerCenter.x,coolerCenter.z,coolerSize.x/2,coolerSize.z/2]];


// Entrance gate and safety information board
// Closed entrance gate across the road at its western boundary.
for(const z of [-58,-36])box(.65,6.3,.65,steel,-9.4,3.15,z);
for(const y of [.65,3,5.6])box(.28,.25,22,steel,-9.4,y,-47);
for(let z=-57.7;z<=-36.3;z+=.65)box(.18,5,.18,steelLight,-9.4,3.1,z);
for(const z of [-52.5,-41.5])beam([-9.4,.7,z-5.4],[-9.4,5.6,z+5.4],.13,steel);
const boardCanvas=document.createElement('canvas');boardCanvas.width=768;boardCanvas.height=512;const bc=boardCanvas.getContext('2d');bc.fillStyle='#e9e9df';bc.fillRect(0,0,768,512);bc.fillStyle='#263c46';bc.fillRect(0,0,768,100);bc.fillStyle='white';bc.font='bold 48px Arial';bc.fillText('SOLAR NURSERY',35,65);for(let i=0;i<3;i++){const x=135+i*245;bc.fillStyle='#f5c733';bc.beginPath();bc.moveTo(x,135);bc.lineTo(x-75,275);bc.lineTo(x+75,275);bc.closePath();bc.fill();bc.strokeStyle='#202020';bc.lineWidth=8;bc.stroke();bc.fillStyle='#202020';bc.font='bold 65px Arial';bc.textAlign='center';if(i===1){bc.beginPath();bc.moveTo(x+16,177);bc.lineTo(x-24,223);bc.lineTo(x,223);bc.lineTo(x-12,261);bc.lineTo(x+29,208);bc.lineTo(x+5,208);bc.closePath();bc.fill()}else bc.fillText('!',x,250);}bc.font='bold 28px Arial';bc.fillText('AUTHORIZED PERSONNEL • PPE REQUIRED',384,335);for(let i=0;i<4;i++)bc.fillRect(65,365+i*25,620-i*45,5);const bt=new THREE.CanvasTexture(boardCanvas);bt.colorSpace=THREE.SRGBColorSpace;const board=box(7,4.7,.14,new THREE.MeshStandardMaterial({map:bt}),-9.75,4.0,-63);board.rotation.y=Math.PI/2;for(const z of [-66,-60])beam([-10,0,z],[-10,6,z],.16,steel);
// Measurement overlays, placed as world labels
const measurementGroup=new THREE.Group();scene.add(measurementGroup);
function dimension(a,b,label,small=false){const startMark=measurementGroup.children.length;
 const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(...b)]);const line=new THREE.Line(g,new THREE.LineDashedMaterial({color:0xe5eeee,dashSize:small?.07:.22,gapSize:small?.04:.16,transparent:true,opacity:.52,depthWrite:false}));line.computeLineDistances();measurementGroup.add(line);const mid=new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5);
 const sprite=textSprite(label,'#ffffff',labelBackground());const width=Math.max(2.1,label.length*.125),height=.48;
 const direction=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
 const normal=Math.abs(direction.x)>.5?new THREE.Vector3(0,0,1):new THREE.Vector3(-1,0,0);
 const up=new THREE.Vector3().crossVectors(normal,direction).normalize();
 for(const endpoint of [a,b]){const center=new THREE.Vector3(...endpoint);const tickGeo=new THREE.BufferGeometry().setFromPoints([center.clone().addScaledVector(up,small?-.07:-.20),center.clone().addScaledVector(up,small?.07:.20)]);measurementGroup.add(new THREE.Line(tickGeo,new THREE.LineBasicMaterial({color:0xe5eeee,transparent:true,opacity:.72,depthWrite:false})));}
 const basis=new THREE.Matrix4().makeBasis(direction,up,normal);
 for(const side of [1,-1]){const mesh=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,width,height),new THREE.MeshBasicMaterial({map:sprite.material.map,transparent:true,depthWrite:true,alphaTest:.02,depthTest:true,toneMapped:false}));mesh.quaternion.setFromRotationMatrix(basis);if(side<0)mesh.rotateY(Math.PI);mesh.position.copy(mid).addScaledVector(up,.43).addScaledVector(normal,side*.025);measurementGroup.add(mesh);}
 for(const child of measurementGroup.children.slice(startMark))child.userData={anchor:mid,kind:label.startsWith('Worker')?'outlines':'structures'};sprite.material.dispose();
}
// v2.8: measurement outlines describe the actual models' top-down envelopes.
// They are deliberately independent of the player's extra collision clearance.
const footprintMarkers=[];
function footprintOutline(kind,points,label,tagPosition,tagWidth,details){
 const geo=new THREE.BufferGeometry().setFromPoints(points);
 const line=new THREE.Line(geo,new THREE.LineDashedMaterial({color:0xffffff,dashSize:.105,gapSize:.065,transparent:true,opacity:.84,depthWrite:false,depthTest:true}));
 line.computeLineDistances();measurementGroup.add(line);
 const tag=textSprite(label,'#ffffff',labelBackground());tag.scale.set(tagWidth,.68,1);tag.position.copy(tagPosition);tag.material.depthTest=true;tag.material.depthWrite=solidLabels;measurementGroup.add(tag);
 line.userData=tag.userData={kind:"outlines",anchor:tag.position};const record={kind,line,tag,...details};footprintMarkers.push(record);return record;
}
function footprintCircle(x,z,r,label,side=1,kind='pot',tagPosition=null,details={}){
 const pts=[];for(let i=0;i<=96;i++){const a=i*Math.PI*2/96;pts.push(new THREE.Vector3(x+r*Math.cos(a),.09,z+r*Math.sin(a)));}
 return footprintOutline(kind,pts,label,tagPosition??new THREE.Vector3(x,.85,z+side*(r+.85)),kind==='pot'?3.5:3.8,{x,z,r,area:Math.PI*r*r,...details});
}
// All descendant mesh vertices, including the clipboard and pen, in the model's local space.
function localModelEnvelope(root){
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),points=[];
 root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,m=inverse.clone().multiply(o.matrixWorld);for(let k=0;k<p.count;k++)points.push(new THREE.Vector3().fromBufferAttribute(p,k).applyMatrix4(m));});
 return {points,bounds:new THREE.Box3().setFromPoints(points)};
}
// Convex projected model bounds, with the independent 0.35-foot player clearance.
function addWorkerCollisionHull(w,points){
 const world=points.map(p=>{const q=p.clone().applyMatrix4(w.group.matrixWorld);return [q.x,q.z];}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const unique=world.filter((p,i)=>i===0||Math.abs(p[0]-world[i-1][0])>1e-8||Math.abs(p[1]-world[i-1][1])>1e-8);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function half(seq){const r=[];for(const p of seq){while(r.length>=2&&cross(r[r.length-2],r[r.length-1],p)<=1e-9)r.pop();r.push(p);}return r;}
 const lo=half(unique),hi=half([...unique].reverse());lo.pop();hi.pop();const hull=lo.concat(hi);
 workerCollisionHulls.push({worker:w,hull,minX:Math.min(...hull.map(p=>p[0])),maxX:Math.max(...hull.map(p=>p[0])),minZ:Math.min(...hull.map(p=>p[1])),maxZ:Math.max(...hull.map(p=>p[1]))});
}
function workerHullBlocks(x,z,h,clearance=.35){
 if(x<h.minX-clearance||x>h.maxX+clearance||z<h.minZ-clearance||z>h.maxZ+clearance)return false;
 let inside=true;const p=h.hull;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],px=x-a[0],pz=z-a[1];
  if(dx*pz-dz*px<0)inside=false;
  const t=THREE.MathUtils.clamp((px*dx+pz*dz)/(dx*dx+dz*dz),0,1);
  if(Math.hypot(px-t*dx,pz-t*dz)<clearance)return true;
 }
 return inside;
}
function workerFootprint(w){
 const {points,bounds}=localModelEnvelope(w.group),center=bounds.getCenter(new THREE.Vector3());
 addWorkerCollisionHull(w,points);
 center.y=0;
 const toWorld=(x,z)=>new THREE.Vector3(x,.09,z).applyMatrix4(w.group.matrixWorld);
 const worldCenter=toWorld(center.x,center.z),cx=worldCenter.x,cz=worldCenter.z,dx=Math.sin(w.dir),dz=Math.cos(w.dir);
 if(w.pose==='kneel'){
  const half=bounds.getSize(new THREE.Vector3()).multiplyScalar(.5);
  // A scaled, pose-aligned ellipse encloses even the reaching hands and rear feet.
  const factor=Math.max(...points.map(p=>Math.hypot((p.x-center.x)/half.x,(p.z-center.z)/half.z)));
  const rx=half.x*factor,rz=half.z*factor,pts=[];
  for(let i=0;i<=96;i++){const a=i*2*Math.PI/96;pts.push(toWorld(center.x+rx*Math.cos(a),center.z+rz*Math.sin(a)));}
  const area=Math.PI*rx*rz;
  footprintOutline('kneeling',pts,`Kneeling footprint: ${area.toFixed(2)} ft²`,new THREE.Vector3(cx-dx*(rz+.75),.85,cz-dz*(rz+.75)),4.1,{worker:w,cx,cz,rx,rz,dir:w.dir,localCenter:center,area});
 }else{
  // The circle encloses the full projected pose, not merely a nominal 0.75 ft radius.
  const r=Math.max(...points.map(p=>Math.hypot(p.x-center.x,p.z-center.z)));
  const area=Math.PI*r*r;
  // Notes workers: read from the aisle behind them. Barrow workers: place beside the handles,
  // with a small backwards offset to avoid the wheelbarrow label.
  const tag=w.pose==='barrow'?new THREE.Vector3(cx-.70*dx,.85,cz+r+.80):new THREE.Vector3(cx-dx*(r+.75),.85,cz-dz*(r+.75));
  footprintCircle(cx,cz,r,`Worker footprint: ${area.toFixed(2)} ft²`,1,'worker',tag,{worker:w,localCenter:center});
 }
 if(w.pose==='notes'){
  const worldBox=new THREE.Box3().setFromObject(w.group,true),h=worldBox.max.y-worldBox.min.y;
  const x=worldBox.max.x+.24,z=(worldBox.min.z+worldBox.max.z)/2;
  dimension([x,worldBox.min.y,z],[x,worldBox.max.y,z],`Worker height: ${h.toFixed(2)} ft`);
  w.heightMeasurement={height:h,x,z,minY:worldBox.min.y,maxY:worldBox.max.y};
 }
}
function barrowFootprint(root){
 root.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(root,true),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,length=b.max.x-b.min.x,width=b.max.z-b.min.z,area=length*width;
 const pts=[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z],[b.min.x,b.min.z]].map(([x,z])=>new THREE.Vector3(x,.09,z));
 footprintOutline('barrow',pts,`Wheelbarrow footprint: ${area.toFixed(2)} ft²`,new THREE.Vector3(cx+.3,1.05,b.max.z+.9),4.25,{root,bounds:b,length,width,area,cx,cz});
}
for(const root of barrowVisuals)barrowFootprint(root);
for(const w of workerVisuals)workerFootprint(w);
rows.forEach((z,i)=>{
 for(const x of [6.56,93.44]){dimension([x,1,z-7],[x,1,z+7],'Footprint: 14 ft');dimension([x,low+.65,z-7],[x,high+.65,z+7],'Panel surface: 14.88 ft · Tilt: 19.8°');dimension([x,0,z-7],[x,low,z-7],'Min height: 2 ft');dimension([x,0,z+7],[x,high,z+7],'Max height: 7.03 ft');dimension([x,0,z],[x,low+rise/2,z],'Mid height: 4.51 ft');}
 for(const x of [32,80]) dimension([x+.4,0,z],[x+.4,low+rise/2,z],'Mid height: 4.51 ft');
 for(const [species,targetZ,side] of [[0,z+5.4,1],[1,z-13,-1]]){
   const loc=plantLocations[species].find(([px,pz])=>Math.abs(px-9)<1e-6&&Math.abs(pz-targetZ)<1e-6);
   if(loc)footprintCircle(loc[0],loc[1],5/12,'Pot footprint: 0.55 ft²',side,'pot',null,{species,row:i});
  }
 dimension([10,.2,z+.5],[10,.2,z+7],'Shaded area: 6.5 ft');
 dimension([0,.15,z-7],[100,.15,z-7],'Row '+(i+1)+' length (end to end): 100 ft');
 if(i<rows.length-1){for(const x of [50]){const l=z+projection/2,r=rows[i+1]-projection/2,y=.055;
 dimension([x,y,l],[x,y,r],'Room between panels: 12 ft');
 dimension([48,.09,z+5.4+5/12],[48,.09,rows[i+1]-13-5/12],'Suggested length of walkable aisle: 6.77 ft');}}
});
function drawClimateLabel(map){const key=[solidLabels,map.userData.labelText,map.userData.comparison,map.userData.comparisonColor].join('|');if(map.userData.drawKey===key)return;map.userData.drawKey=key;const c=map.image;if(c.width!==768)c.width=768;if(c.height!==160)c.height=160;const g=c.getContext('2d');g.clearRect(0,0,768,160);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,760,152,16);g.fill();g.textAlign='center';g.font='bold 40px Arial, sans-serif';g.fillStyle='#ffffff';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(45,51);g.lineTo(45,30);g.arc(52,30,7,Math.PI,2*Math.PI);g.lineTo(59,51);g.arc(52,60,11,-.89,4.03);g.stroke();g.fillText(map.userData.labelText,403,62,640);g.font='bold 30px Arial, sans-serif';g.fillStyle=map.userData.comparisonColor;g.fillText(map.userData.comparison,384,119,730);map.needsUpdate=true;}
const climateLabels=[],climateTemplates=new Map();
for(const z of rows){for(const x of [100/3,200/3])for(const shaded of [true,false]){let template=climateTemplates.get(shaded);if(!template){template=textSprite('Climate estimate','#ffffff',labelBackground());climateTemplates.set(shaded,template);}const label=template.clone();label.material.depthTest=true;label.scale.set(6.4,1.33,1);label.position.set(x,3.5,z+(shaded?3.7:-11));measurementGroup.add(label);climateLabels.push({label,shaded});}}
// Irrigation: compact pump at each row entrance, protected low mainline and drip laterals.
const pipeMat=mat(0x292d2b,.85),pumpMat=mat(0x365e65,.55,.35),brass=mat(0xa38a52,.5,.6);
const pumpObstacles=[];
// Horizontal end-suction booster. Share geometry across all four pads.
{
 const blue=mat(0x1264a4,.49,.22),rim=mat(0x3786bf,.46,.26),iron=mat(0x243743,.59,.25),red=mat(0xcf351a,.44,.2),ivory=mat(0xfff8e1);
 const parts=new Map(),o=new THREE.Object3D(),axis=new THREE.Vector3(0,1,0);
 const cyl=new THREE.CylinderGeometry(1,1,1,32),cube=new THREE.BoxGeometry(),bend=new THREE.TorusGeometry(.22,.101,10,16,Math.PI/2);
 function add(g,m,p,s,q){
  const k=g.uuid+m.uuid;
  if(!parts.has(k))parts.set(k,{g,m,list:[]});
  o.scale.set(...s);o.quaternion.copy(q||new THREE.Quaternion());
  for(const z of rows){o.position.set(p[0]-3,p[1],p[2]+z);o.updateMatrix();parts.get(k).list.push(o.matrix.clone())}
 }
 const Q=(a,b)=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...a),b);
 const B=(m,p,s,q)=>add(cube,m,p,s,q);
 function C(m,r,a,b){
  const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  add(cyl,m,a.map((x,i)=>(x+b[i])/2),[r,v.length(),r],new THREE.Quaternion().setFromUnitVectors(axis,v.normalize()));
 }
 const X=(m,r,a,b,y=.84,z=0)=>C(m,r,[a,y,z],[b,y,z]);
 const Y=(m,r,a,b,x,z=0)=>C(m,r,[x,a,z],[x,b,z]);
 B(iron,[.06,.225,0],[1.83,.09,1.1]);
 for(const x of [-.68,.8])for(const z of [-.47,.47])Y(steelLight,.052,.26,.31,x,z);
 B(blue,[-.35,.37,0],[.42,.24,.69]);B(iron,[.45,.36,0],[.75,.21,.56]);
 X(iron,.24,-.27,.16);X(pumpMat,.344,.11,.84);X(iron,.37,.8,1.01);
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9;
  B(steel,[.47,.84+.35*Math.cos(a),.35*Math.sin(a)],[.65,.075,.023],Q([1,0,0],a));
 }
 B(iron,[.46,1.23,0],[.39,.21,.44]);B(steel,[.46,1.345,0],[.42,.035,.47]);
 X(blue,.53,-.52,-.15);X(rim,.55,-.56,-.49);X(blue,.46,-.61,-.55);X(rim,.33,-.65,-.61);X(blue,.215,-.77,-.64);
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  X(steelLight,.032,-.598,-.55,.84+.501*Math.cos(a),.501*Math.sin(a));
 }
 // Flanged inlet and sweep from the buried irrigation main.
 X(steelLight,.175,-.83,-.75);X(blue,.12,-.91,-.82);
 add(bend,blue,[-.9,.62,0],[1,1,1],Q([0,1,0],Math.PI));Y(blue,.103,-.18,.63,-1.12);
 Y(steelLight,.145,.25,.35,-1.12);
 // Discharge, valve, union and downpipe to the row header.
 Y(blue,.154,1.08,1.55,-.35,.21);Y(rim,.212,1.42,1.49,-.35,.21);
 Y(steelLight,.19,1.5,1.56,-.35,.21);Y(steel,.103,1.55,1.63,-.35,.21);
 add(bend,steel,[-.13,1.63,.21],[1,1,1],Q([0,0,1],Math.PI/2));
 X(steel,.101,-.13,.88,1.85,.21);
 for(const x of [.28,.6])X(brass,.14,x-.048,x+.048,1.85,.21);
 X(brass,.127,.32,.56,1.85,.21);Y(brass,.048,1.91,2.085,.44,.21);
 B(red,[.44,2.09,.04],[.109,.068,.51]);Y(steelLight,.04,2.12,2.15,.44,.21);
 add(bend,steel,[.88,1.63,.21],[1,1,1]);Y(pipeMat,.097,.13,1.64,1.1,.21);
 Y(steelLight,.135,1.35,1.48,1.1,.21);C(pipeMat,.098,[1.1,.13,.21],[1.1,.13,0]);
 // Dial faces the service road.
 C(brass,.04,[-.35,1.29,.21],[-.35,1.29,-.35]);Y(brass,.041,1.26,1.72,-.35,-.35);
 X(iron,.229,-.44,-.28,1.88,-.35);X(steelLight,.228,-.47,-.43,1.88,-.35);X(ivory,.202,-.478,-.47,1.88,-.35);
 for(let i=-6;i<=6;i++){
  const a=i*Math.PI/8;
  B(i>4?red:iron,[-.484,1.88+.166*Math.cos(a),-.35+.166*Math.sin(a)],[.012,i%2?.027:.053,.014],Q([1,0,0],a));
 }
 C(red,.012,[-.496,1.88,-.35],[-.496,1.98,-.255]);X(iron,.027,-.51,-.49,1.88,-.35);
 for(const {g,m,list} of parts.values()){
  const mesh=new THREE.InstancedMesh(g,m,list.length);mesh.name='Row booster pumps';
  list.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 }
}


beam([68,.13,-32],[97,.13,-32],.045,pipeMat);
rows.forEach(z=>{
 const px=-3,pz=z;
 box(2.1,.18,1.6,concrete,px,.09,pz);
 beam([px+1.1,.13,pz],[100,.13,pz],.085,pipeMat);
 for(const offset of [2,3.7,5.4,-9,-11,-13]){
  beam([0,.13,z],[0,.13,z+offset],.055,pipeMat);
  const lateral=beam([0,.13,z+offset],[100,.13,z+offset],.045,pipeMat);if(z+offset===-8)previewHardware.push(lateral);
  for(let x=3;x<98;x+=3){const tip=box(.12,.09,.12,brass,x,.17,z+offset);if(z+offset===-8)previewHardware.push(tip);}
 }
 pumpObstacles.push([px,pz,1.15]);
});

// Conceptual electrical compound and service truck; solid equipment footprints.
const equipmentObstacles=[];
const hazardCanvas=document.createElement('canvas');hazardCanvas.width=256;hazardCanvas.height=256;const hc=hazardCanvas.getContext('2d');hc.fillStyle='#f5c52d';hc.fillRect(0,0,256,256);hc.strokeStyle='#181818';hc.lineWidth=12;hc.beginPath();hc.moveTo(128,18);hc.lineTo(18,225);hc.lineTo(238,225);hc.closePath();hc.stroke();hc.fillStyle='#181818';hc.beginPath();hc.moveTo(135,65);hc.lineTo(88,142);hc.lineTo(125,142);hc.lineTo(109,198);hc.lineTo(174,111);hc.lineTo(137,111);hc.closePath();hc.fill();const hazardTex=new THREE.CanvasTexture(hazardCanvas);const hazardMat=new THREE.MeshBasicMaterial({map:hazardTex});
function cabinet(x,z,w,d,h){box(w+.5,.18,d+.5,concrete,x,.09,z);box(w,h,d,mat(0xa5aaa5,.83,.35),x,h/2+.18,z);box(w*.88,h*.85,.08,steelLight,x,h/2+.18,z+d/2+.05);box(.65,.65,.03,hazardMat,x,h*.7,z+d/2+.11);box(.08,.35,.12,steel,x+w*.32,h*.5,z+d/2+.14);equipmentObstacles.push([x,z,Math.hypot(w,d)/2]);}
box(18,.18,15,concrete,12,.09,-68);for(const x of [7,13])cabinet(x,-68,3.5,3,6);// High-visibility alternating yellow/black safety barriers around electrical compound.
const safetyYellow=mat(0xf5c400,.72),safetyBlack=mat(0x171717,.78);
function stripedBarrier(a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),n=Math.ceil(A.distanceTo(B)/.65);for(let i=0;i<n;i++){const start=A.clone().lerp(B,i/n),end=A.clone().lerp(B,(i+1)/n);beam(start.toArray(),end.toArray(),r,i%2?safetyBlack:safetyYellow);}}
for(const x of [3,21])for(const z of [-75,-61])stripedBarrier([x,0,z],[x,5,z],.19);
for(const z of [-75,-61])for(const y of [1,4.5])stripedBarrier([3,y,z],[21,y,z],.13);
for(const x of [3,21])for(const y of [1,4.5])stripedBarrier([x,y,-75],[x,y,-61],.13);
// User-supplied textured pickup truck FBX: baked static mesh with source PBR maps.
const trim=mat(0x262b2e,.65);
const pickupMaterialData=GEO.pickupMaterialData;
const pickupParts=GEO.pickupParts;
const pickupMaterials={};
const pickupTextures=[];
function loadPickupTexture(data,material,slot,key){
 photoLoader.load(data,t=>{
  t.colorSpace=key==='map'?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.wrapS=t.wrapT=slot==='lens'?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  if(key==='orm'){material.aoMap=t;material.roughnessMap=t;material.metalnessMap=t;}
  else {material[key]=t;if(slot==='tread'&&key==='map'){material.bumpMap=t;material.bumpScale=.012;}}
  pickupTextures.push(t);material.needsUpdate=true;report(true);
 },undefined,()=>{console.warn('Pickup texture unavailable',slot,key);report(false);});
}
for(const [id,d] of Object.entries(pickupMaterialData)){
 const paint=id==='21'||id==='07',glass=id==='13',lens=id==='lens';
 const params={color:d.color,roughness:d.roughness,metalness:d.metalness,envMapIntensity:glass?1.15:paint?.9:1};
 const material=paint||glass||lens?new THREE.MeshPhysicalMaterial({...params,clearcoat:glass?.66:paint?.31:.42,clearcoatRoughness:glass?.14:paint?.36:.2}):new THREE.MeshStandardMaterial(params);
 if(d.normalMap)material.normalScale.set(.72,.72);
 pickupMaterials[id]=material;
 for(const key of ['map','normalMap','orm'])if(d[key])loadPickupTexture(d[key],material,id,key);
}
const truckPaint=pickupMaterials['21'];
// Procedural multi-scale road grime on painted bodywork, strongest near rocker panels.
truckPaint.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTruckWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTruckWorld=(modelMatrix*vec4(position,1.0)).xyz;');
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vTruckWorld;
 float dirtHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float dirtNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(dirtHash(i),dirtHash(i+vec3(1,0,0)),f.x),mix(dirtHash(i+vec3(0,1,0)),dirtHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(dirtHash(i+vec3(0,0,1)),dirtHash(i+vec3(1,0,1)),f.x),mix(dirtHash(i+vec3(0,1,1)),dirtHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float lowDirt=1.0-smoothstep(1.5,3.9,vTruckWorld.y);
 float patches=dirtNoise(vTruckWorld*3.2)*0.65+dirtNoise(vTruckWorld*22.0)*0.35;
 float splatter=smoothstep(0.46,0.76,patches)*lowDirt;
 float dust=0.10*dirtNoise(vTruckWorld*5.0)+lowDirt*0.095+splatter*0.24;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.28,0.19,0.10),clamp(dust,0.0,0.72));
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,0.94,clamp(dust,0.0,0.85));`);
};
truckPaint.customProgramCacheKey=()=> 'textured-truck-road-dirt-v26';


const truckGroup=new THREE.Group();truckGroup.name='Textured pickup';truckGroup.position.set(40.5,roadSurfaceY,-68);scene.add(truckGroup);
const pickupDecode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
for(const p of pickupParts){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(pickupDecode(p.p)),v=>v/2048),3));
 g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(pickupDecode(p.n)),3,true));
 const uv=new THREE.BufferAttribute(new Float32Array(pickupDecode(p.uv)),2);g.setAttribute('uv',uv);
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(pickupDecode(p.i)),1));
 g.computeBoundingBox();g.computeBoundingSphere();
 const mesh=new THREE.Mesh(g,pickupMaterials[p.id]);mesh.name='Pickup '+p.id;mesh.castShadow=mesh.receiveShadow=true;truckGroup.add(mesh);
}
const rearPlateMount=new THREE.Mesh(cachedGeometry(THREE.BoxGeometry,1.06,.54,.035),trim);rearPlateMount.position.set(0,2.02,7.913);rearPlateMount.castShadow=rearPlateMount.receiveShadow=true;truckGroup.add(rearPlateMount);
for(const z of [-74,-70,-66,-62])equipmentObstacles.push([45,z,3.8]);
// Fictional Florida-style rear registration plate.
const plateCanvas=document.createElement('canvas');plateCanvas.width=512;plateCanvas.height=256;const pc=plateCanvas.getContext('2d');pc.fillStyle='#f4f3e6';pc.fillRect(0,0,512,256);pc.strokeStyle='#315e42';pc.lineWidth=5;pc.strokeRect(8,8,496,240);pc.textAlign='center';pc.fillStyle='#256347';pc.font='bold 37px sans-serif';pc.fillText('FLORIDA',256,48);pc.fillStyle='#e99a32';pc.beginPath();pc.arc(256,127,46,0,Math.PI*2);pc.fill();pc.fillStyle='#286040';pc.font='bold 73px monospace';pc.fillText('DEMO',135,153);pc.fillText('26',390,153);pc.fillStyle='#e98a17';pc.beginPath();pc.arc(267,132,43,0,Math.PI*2);pc.fill();pc.fillStyle='#377c38';pc.beginPath();pc.ellipse(280,85,24,9,-.5,0,Math.PI*2);pc.fill();pc.fillStyle='#286040';pc.font='bold 25px sans-serif';pc.fillText('SUNSHINE STATE',256,224);const plateTex=new THREE.CanvasTexture(plateCanvas);plateTex.colorSpace=THREE.SRGBColorSpace;const plate=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,1,.5),new THREE.MeshStandardMaterial({map:plateTex,roughness:.65}));plate.position.set(0,2.02,7.94);truckGroup.add(plate);
// The truck remains at its unchanged, fixed real-world dimensions. Add only a modest
// camera stand-off behind its rear face to prevent excessive close-range wide-angle distortion.
truckGroup.updateMatrixWorld(true);
const truckEnvelope=new THREE.Box3().setFromObject(truckGroup,true),rearViewClearance=3.6;
function truckRearBlocks(x,z){
 const dz=z-truckEnvelope.max.z;
 if(dz<0||dz>=rearViewClearance)return false;
 const dx=Math.max(0,truckEnvelope.min.x-x,x-truckEnvelope.max.x),side=.55;
 // Round off the lateral edge of the invisible rear camera stand-off.
 return dx<side&&dz<rearViewClearance*Math.sqrt(Math.max(0,1-(dx/side)**2));
}
// Conceptual collection circuit. Below-grade geometry traces the route to the grid.
const pvGroup=new THREE.Group();pvGroup.name='Electrical';scene.add(pvGroup);
{
 const {part:B,run:R,flush}=pvBatch(pvGroup);
 const porcelain=mat(0xe7e8df,.48,.15),green=mat(0x586f62,.61,.25),dark=mat(0x303d42,.6,.28),light=mat(0xe4bc48),statusLED=new THREE.MeshBasicMaterial({color:0x89f2b1});
 function plate(face,x,y,z,width,title,sub){
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const g=c.getContext('2d');g.fillStyle='#173036';g.fillRect(0,0,768,192);
  g.fillStyle='#efb338';g.fillRect(0,0,15,192);g.fillStyle='#fff';g.font='bold 74px Arial';g.fillText(title,40,87,695);
  g.fillStyle='#c7dad8';g.font='bold 43px Arial';g.fillText(sub,42,154,692);
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const label=new THREE.Mesh(new THREE.PlaneGeometry(width,width/4),new THREE.MeshBasicMaterial({map}));
  label.position.set(x,y,z);label.rotation.y=face;pvGroup.add(label);
 }
 function bolt(x,y,z,size,angle=0){
  const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,size,size),hazardMat);
  m.position.set(x,y,z);m.rotation.y=angle;pvGroup.add(m);
 }
 rows.forEach((row,i)=>{
  const z=row-4;
  B(concrete,[-1.33,.1,z],[1.65,.2,3.65]);
  for(const off of [-1.25,1.25]){
   B(steel,[-1,2.35,z+off],[.16,4.55,.16]);
   B(pvClip,[-1,.24,z+off],[.48,.1,.46]);
  }
  for(const y of [2.36,3.88])B(steel,[-1.125,y,z],[.15,.18,3.17]);
  B(dark,[-1.4,3.12,z],[.44,2.14,2.84],null,false,true);
  B(porcelain,[-1.75,3.12,z],[.45,2.08,2.78],null,false,true);
  B(pvClip,[-1.5,4.28,z],[1.33,.085,3.32]);
  for(let j=0;j<16;j++)B(dark,[-1.37,3.12,z-1.43+j*.19],[.43,1.92,.038]);
  B(dark,[-1.99,3.13,z],[.045,.29,2.79]);
  B(statusLED,[-2.02,3.13,z-.78],[.02,.065,.33]);
  plate(-Math.PI/2,-1.985,3.74,z,2.36,'STRING INVERTER','INV–0'+(i+1)+'    /    DC TO AC');
  bolt(-1.99,2.60,z-.91,.47,-Math.PI/2);
  B(light,[-2.01,2.57,z+.84],[.095,.46,.48]);
  B(pvRed,[-2.11,2.57,z+.84],[.14,.33,.124]);
  plate(-Math.PI/2,-1.99,2.55,z,.99,'DC ISOLATOR','PV ARRAY 0'+(i+1));
  for(let k=0;k<4;k++){
   const a=3.13+.08*k,b=z+.08+k*.16;
   R(k%2?pvRed:pvRubber,.033,[-.11-.052*k,low+a*rise/panelSurface-.15*projection/panelSurface,row-7+a*projection/panelSurface+.15*rise/panelSurface],[-.45,2.51,b],[-.57,1.75,b],[-.83,1.53,b],[-1.34,1.53,b],[-1.42,1.8,b],[-1.42,2.14,b]);
   R(dark,.055,[-1.42,1.91,b],[-1.42,2.14,b]);
  }
  R(pvBond,.029,[.24,2.93,z],[-1,2.5,z-1.25],[-1,-1,z-1.25]);
  R(steel,.095,[-1.72,2.16,z-.68],[-1.72,-1.7,z-.68],[4+i*.35,-1.7,z-.68],[4+i*.35,-1.7,-68],[6.4+i*.36,-1.7,-68],[6.4+i*.36,.8,-68]);
 });
 // Roadside collection, protection and pad-mount transformer.
 for(const [x,title,sub] of [[7,'AC COLLECTION','INV 01 – 04   /   MAIN'],[13,'MV SWITCHGEAR','FEEDER 01   /   GRID']]){
  plate(0,x,5.63,-66.38,2.93,title,sub);
  B(dark,[x,3.29,-66.36],[2.58,.84,.14]);
  for(let j=0;j<4;j++){
   B(pvClip,[x-.89+j*.59,3.32,-66.27],[.4,.52,.065]);
   B(j===3?pvRed:dark,[x-.89+j*.59,3.32,-66.21],[.21,.27,.11]);
  }
  for(let j=0;j<8;j++)B(dark,[x,1.14+j*.14,-66.38],[2.45,.05,.085]);
  for(const dx of [-1,1])R(steel,.10,[x+dx,.8,-66.4],[x+dx,.8,-65.97],[x+dx,.12,-65.97]);
  B(steel,[x,6.21,-68],[3.78,.12,3.24]);
 }
 B(green,[18,2.43,-68],[4.64,4.52,4.52],null,false,true);
 B(green,[18,4.78,-68],[4.84,.2,4.7]);
 for(const side of [-1,1]){
  B(green,[18+side*1.09,2.35,-65.7],[2.14,4.13,.1]);
  B(dark,[18+side*.19,2.22,-65.58],[.09,.56,.12]);
  for(let j=0;j<12;j++)B(green,[18+side*2.55,2.54,-69.78+j*.315],[.55,3.43,.075]);
 }
 plate(0,18,3.87,-65.61,3.42,'TRANSFORMER','TX–01    /    STEP-UP');
 bolt(16.95,2.57,-65.62,.68);
 for(const [x,X,Z] of [[7,18,-68],[18,13,-68],[13,13,-105]])R(steel,.12,[x,.6,-68],[x,-2.2,-68],[X,-2.2,Z],[X,.65,Z]);
 R(steel,.074,[7,6,-69],[7,10.1,-69]);B(porcelain,[7,9.68,-69],[.21,1.26,.2]);
 // Instrument mast, shielded temperature sensor, pyranometer and cup anemometer.
 B(concrete,[24,.15,-72],[2,.3,2]);equipmentObstacles.push([24,-72,1]);
 R(steel,.095,[24,.2,-72],[24,13,-72]);
 B(porcelain,[24,4,-71.65],[1.22,1.71,.6]);plate(0,24,4.27,-71.33,1.1,'WEATHER','MET–01');
 R(steel,.051,[22.4,8,-72],[25.65,8,-72]);
 for(let j=0;j<8;j++)B(porcelain,[22.55,8.11+j*.114,-72],[.69,.065,.69]);
 R(porcelain,.31,[25.5,8,-72],[25.5,8.19,-72]);R(dark,.14,[25.5,8.19,-72],[25.5,8.34,-72]);
 for(let k=0;k<3;k++){
  const a=k*2*Math.PI/3,x=24+Math.cos(a)*.97,z=-72+Math.sin(a)*.97;
  R(dark,.035,[24,12.94,-72],[x,12.94,z]);R(dark,.205,[x,12.94,z],[x-.29*Math.sin(a),12.94,z+.29*Math.cos(a)]);
 }
 // Off-site collector substation, with buswork and insulator stacks.
 B(concrete,[13,.2,-105],[27,.5,16]);
 B(green,[13,3.7,-105],[9,7,7]);
 for(let j=0;j<17;j++)B(green,[9+j*.5,3.83,-101],[.14,5.53,1.12]);
 for(const x of [2,24]){
  for(const h of [1,14,20])R(steel,.14,[x-1,h,-105],[x+1,h,-105]);
  for(const a of [-1,1]){
   R(steel,.14,[x+a,0,-105],[x+a,20,-105]);
   for(let j=0;j<5;j++)R(steel,.068,[x+a,j*4,-105],[x-a,j*4+4,-105]);
  }
 }
 for(const y of [18.5,20])R(steel,.15,[1,y,-105],[25,y,-105]);
 for(const x of [6,13,20]){
  R(dark,.12,[x,17,-105],[x,20,-105]);for(let j=0;j<8;j++)R(porcelain,.31,[x,17+j*.32,-105],[x,17.13+j*.32,-105]);
  R(dark,.05,[x,17,-105],[x,15,-125],[x,17,-159]);
  const b=13+(x-13)*.45;
  R(dark,.19,[b,7,-105],[b,11,-105]);for(let j=0;j<9;j++)R(dark,.38,[b,7.5+j*.36,-105],[b,7.68+j*.36,-105]);
  R(dark,.05,[x,17,-105],[b,11,-105]);
 }
 flush();
}

function setMeasurements(v){measurementGroup.visible=v;document.querySelector('#measure').classList.toggle('active',v);document.querySelector('#measure').textContent='Measurements: '+(v?'ON':'OFF')}
setMeasurements(true);
measurePanel.style.display="none";
document.querySelector("#dimensionsToggle").onclick=()=>{const show=measurePanel.style.display==="none";measurePanel.style.display=show?"block":"none";document.querySelector("#dimensionsToggle").setAttribute("aria-expanded",String(show));document.body.classList.remove("settings");document.exitPointerLock?.();};
document.querySelector("#settingsToggle").addEventListener("click",()=>{measurePanel.style.display="none";document.querySelector("#dimensionsToggle").setAttribute("aria-expanded","false");});
// User-supplied Gleditsia trees: two distinct source models baked with their actual
// leaf/flower/bark maps. Near trees have decimated 3D trunks plus photo-real crown cards.
// The second line uses full-tree impostors. All vegetation is beyond the walkable fence.
const perimeterAsset=GEO.perimeterAsset;
function perimeterGeometry(d,scale){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(decode(d.p)),v=>v/scale),3));
 g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(decode(d.n)),3,true));
 g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(decode(d.u)),2));
 g.setIndex(new THREE.BufferAttribute(new Uint16Array(decode(d.i)),1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
let perimeterSeed=6673031;function perimeterRandom(){perimeterSeed=(1664525*perimeterSeed+1013904223)>>>0;return perimeterSeed/4294967296;}
const treeSites=[];
function perimeterTreeLine(layer){
 const near=layer==='near',start=-15,end=115;
 for(const edge of ['west','east','north','south']){
  const long=edge==='west'||edge==='east',lo=long?-89:start,hi=long?79:end,spacing=near?17.5:22;
  for(let t=lo+(perimeterRandom()-.5)*4;t<hi;t+=spacing*(.78+perimeterRandom()*.48)){
   const offset=(near?22:57)+perimeterRandom()*(near?10:20);let x,z;
   if(edge==='west'){x=-10-offset;z=t;}else if(edge==='east'){x=108+offset;z=t;}else if(edge==='south'){x=t;z=-82-offset;}else{x=t;z=72+offset;}
   // Preserve an open approach outside the entrance gate and avoid a wall of identical stems.
   if(edge==='west'&&z>-66&&z<-29)continue;
   const height=(near?25:29)+perimeterRandom()*(near?10:14);
   treeSites.push({layer,edge,x,z,height,variant:perimeterRandom()<.52?0:1,rotation:perimeterRandom()*Math.PI*2});
  }
 }
}
perimeterTreeLine('near');perimeterTreeLine('far');for(const t of treeSites)if(t.edge==='south'&&t.layer==='near'&&t.x>-9&&t.x<35)t.z-=23;
const treeBarkMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95});
photoLoader.load(perimeterAsset.bark,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;treeBarkMat.map=t;treeBarkMat.needsUpdate=true;report(true);},undefined,()=>report(false));
// Atlas uses front, side and top views. A true 3D trunk replaces the lower part of
// the near-tree cards, and a one-sided canopy top improves aerial inspection.
function treeCardGeometry(asset,near,top=false){
 const span=asset.size/asset.height,h=span/2,base=.5-h,upper=.5+h,cut=near?.28:base,uv0=(cut-base)/span;
 const p=[],uv=[],idx=[];
 function card(coords,tile,vmin=0){
  const i=p.length/3;coords.forEach(v=>p.push(...v));
  const u0=tile/3+.0003,u1=(tile+1)/3-.0003;uv.push(u0,vmin,u1,vmin,u1,1,u0,1);idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 if(top)card([[-h,.78,h],[h,.78,h],[h,.78,-h],[-h,.78,-h]],2);
 else{
  card([[-h,cut,0],[h,cut,0],[h,upper,0],[-h,upper,0]],0,uv0);
  card([[0,cut,h],[0,cut,-h],[0,upper,-h],[0,upper,h]],1,uv0);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const treeMeshes=[];
function addTreeInstances(geometry,material,sites,label){
 if(!sites.length)return;
 const mesh=new THREE.InstancedMesh(geometry,material,sites.length),o=new THREE.Object3D();
 mesh.name=label;sites.forEach((s,i)=>{o.position.set(s.x,-.10,s.z);o.rotation.set(0,s.rotation,0);o.scale.setScalar(s.height);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
 // Exterior windbreak remains visual context, not a change to the solar shade experiment.
 mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);treeMeshes.push(mesh);
}
perimeterAsset.trees.forEach((asset,i)=>{
 const front=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide,alphaTest:.35,depthWrite:true});
 const top=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.FrontSide,alphaTest:.35,depthWrite:true});
 front.visible=top.visible=false;
 photoLoader.load(asset.atlas,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;front.map=top.map=t;front.visible=top.visible=true;front.needsUpdate=top.needsUpdate=true;report(true);requestRender();},undefined,()=>report(false));
 const all=treeSites.filter(s=>s.variant===i),near=all.filter(s=>s.layer==='near'),far=all.filter(s=>s.layer==='far');
 addTreeInstances(perimeterGeometry(asset.trunk,20000),treeBarkMat,near,'3D perimeter trunk');
 addTreeInstances(treeCardGeometry(asset,true),front,near,'Perimeter crown');
 addTreeInstances(treeCardGeometry(asset,false),front,far,'Distant tree');
 addTreeInstances(treeCardGeometry(asset,false,true),top,all,'Tree canopy top');
});
// Two supplied nursery sacks, untextured in the archive. A shared small weave map
// and different fabric tints retain the wrinkled geometry without heavy new textures.
const bagGeo=perimeterGeometry(perimeterAsset.bag,4096),bagCanvas=document.createElement('canvas');bagCanvas.width=bagCanvas.height=128;
const bc2=bagCanvas.getContext('2d'),bi=bc2.createImageData(128,128);
for(let yy=0;yy<128;yy++)for(let xx=0;xx<128;xx++){
 const idx=(yy*128+xx)*4,grain=perimeterRandom()*15,thread=((xx%4===0||yy%3===0)?-8:4),value=228+thread-grain;
 bi.data[idx]=bi.data[idx+1]=bi.data[idx+2]=value;bi.data[idx+3]=255;
}
bc2.putImageData(bi,0,0);const bagWeave=new THREE.CanvasTexture(bagCanvas);bagWeave.colorSpace=THREE.SRGBColorSpace;bagWeave.wrapS=bagWeave.wrapT=THREE.RepeatWrapping;bagWeave.repeat.set(5,5);
const bagVisuals=[],bagObstacles=[];
function placeNurseryBag(x,z,yaw,scale,color){
 const mesh=new THREE.Mesh(bagGeo,new THREE.MeshStandardMaterial({color,map:bagWeave,bumpMap:bagWeave,bumpScale:.014,roughness:.98,metalness:0}));
 mesh.name='Nursery sack';mesh.position.set(x,roadSurfaceY,z);mesh.rotation.y=yaw;mesh.scale.setScalar(scale);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);mesh.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(mesh,true),cx=(bounds.min.x+bounds.max.x)/2,cz=(bounds.min.z+bounds.max.z)/2;
 bagVisuals.push(mesh);bagObstacles.push([cx,cz,(bounds.max.x-bounds.min.x)/2,(bounds.max.z-bounds.min.z)/2]);
}
// Against the west (car-facing) restroom wall, near its road-side corner.
fixed413(()=>{placeNurseryBag(71.02,-64.43,-Math.PI/2+.07,.72,0xb7b095);
placeNurseryBag(71.01,-65.50,-Math.PI/2-.08,.67,0xa2aa8d)});


// Walk controls
camera.position.set(-4,5.4,-50);camera.rotation.set(-Math.PI/180,-166*Math.PI/180,0,'YXZ');let yaw=-166*Math.PI/180,pitch=-Math.PI/180,walk=true,overview=false;const keys={};let joy={x:0,y:0},last=performance.now();
// A rectilinear lens with a horizontal cap avoids the extreme stretching caused by
// the old fixed 78° vertical FOV on large widescreen displays. Keep a useful portrait view.
let lensMode='wide';
const viewLensButton=document.querySelector('#viewLens');
function lensVerticalFov(aspect,mode=lensMode,isOverview=overview){
 if(isOverview||mode==='wide')return 78;
 const horizontalCap=88,verticalCap=70;
 return Math.min(verticalCap,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(horizontalCap/2))/Math.max(.1,aspect))));
}
function applyCameraLens(){
 camera.fov=lensVerticalFov(camera.aspect);camera.updateProjectionMatrix();requestRender();
}
viewLensButton.onclick=()=>{
 lensMode=lensMode==='natural'?'wide':'natural';
 viewLensButton.textContent='View: '+(lensMode==='natural'?'Natural':'Wide');
 viewLensButton.setAttribute('aria-pressed',String(lensMode==='wide'));applyCameraLens();
};
const playerHeight=5.4;let moveSpeed=12;const speedControl=document.querySelector('#walkSpeed');speedControl.oninput=()=>{moveSpeed=Number(speedControl.value);document.querySelector('#speedValue').textContent=metricUnits?(moveSpeed*.3048).toFixed(2)+' m/s':moveSpeed.toFixed(0)+' ft/s';};
function setLook(){camera.rotation.set(pitch,yaw,0,'YXZ');requestRender();}
let passPotsPumps=false;const softButton=document.querySelector("#softCollision");softButton.onclick=()=>{passPotsPumps=!passPotsPumps;softButton.textContent="Pass pots/pumps: "+(passPotsPumps?"ON":"OFF");softButton.setAttribute("aria-pressed",String(passPotsPumps));};
// Road-facing facilities. Dimensions in feet, with the door kept clear.
const facilityBounds=[];
function facilities(){
 const enamel=mat(0xeeeede,.45),steelSink=mat(0xb4c4c7,.35,.46),dark=mat(0x253833,.77),blue=mat(0x166680,.63),tank=mat(0xd2dacc,.6),lid=mat(0x344842,.86);
 function cylinder(x,y,z,r,h,m){
  const o=new THREE.Mesh(cachedGeometry(THREE.CylinderGeometry,r,r,h,32),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);
 }
 function plaque(x,y,z,w,h,lines,bg='#143e46'){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
  const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,c.width,c.height);a.fillStyle='#ffffff';a.textAlign='center';a.textBaseline='middle';
  a.strokeStyle='#ffffffb0';a.lineWidth=3;a.strokeRect(7,7,498,c.height-14);
  const dy=(c.height-16)/lines.length;
  lines.forEach((s,i)=>{a.font='bold '+Math.min(.75*dy,430/(s.length*.61))+'px Arial';a.fillText(s,256,9+dy*(i+.5),470)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  const sign=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));sign.position.set(x,y,z);scene.add(sign);
 }
 // Privacy indicator and closer hardware on the existing fixed door.
 const hardwareStart=scene.children.length;box(.45,.35,.12,steelSink,77.04,3.76,-64.28);
 plaque(77.04,3.76,-64.211,.40,.17,['FREE'],'#176344');
 box(.72,.2,.18,steelSink,75.16,6.45,-64.25);
 beam([75.1,6.52,-64.15],[75.69,6.71,-64.02],.034,dark);
 beam([75.69,6.71,-64.02],[75.42,6.89,-64.41],.034,dark);
 for(const m of scene.children.slice(hardwareStart))m.position.x-=2.55;
 box(1.85,1.09,.12,steelSink,79,7.38,-64.43);
 box(1.69,.95,.06,dark,79,7.38,-64.35);
 for(let i=0;i<7;i++)box(1.68,.044,.16,steelSink,79,7.0+i*.13,-64.3).rotation.x=.4;
 // Plumbed wash basin.
 const x=76.72,z=-63.43;
 box(2.55,2.45,1.78,lid,x,1.16,z);
 box(2.35,2.12,.065,tank,x,1.18,z+.91);
 box(.61,.09,.09,dark,x,2.07,z+.99);

 plaque(x,.97,z+.95,1.28,.35,['HANDWASH']);
 box(2.67,.13,1.9,steelSink,x,2.39,z);
 box(2.62,.52,.14,steelSink,x,2.68,z+.87);
 box(2.62,.52,.14,steelSink,x,2.68,z-.87);
 for(const side of [-1,1])box(.14,.52,1.65,steelSink,x+side*1.24,2.68,z);
 cylinder(x,2.466,z,.13,.015,dark);
 box(.4,.37,.35,steelSink,x,3.47,-64.29);
 beam([x,3.47,-64.4],[x,3.47,-63.86],.066,steelSink);
 beam([x,3.47,-63.86],[x,3.47,-63.39],.066,steelSink);
 beam([x,3.5,-63.39],[x,3.27,-63.39],.066,steelSink);
 for(const [dx,w,label] of [[-.99,.45,'SOAP'],[1.02,.61,'TOWELS']]){
  box(w,.83,.41,enamel,x+dx,4.13,-64.23);
  box(w*.83,.17,.39,blue,x+dx,3.67,-64.2);
  plaque(x+dx,4.16,-64.018,w*.91,.19,[label]);
 }
 box(.43,.34,.02,enamel,x+1.02,3.44,-64.06);
 plaque(x,5.52,-64.455,2.51,.87,['WASH HANDS','BEFORE EATING']);
 cylinder(81.01,.81,z,.52,1.75,lid);cylinder(81.01,1.7,z,.56,.14,dark);cylinder(81.01,1.78,z,.39,.026,mat(0x0f1917));
 plaque(81.01,1.14,z+.53,.77,.27,['WASTE']);
 facilityBounds.push([x,-63.3,1.36,1.14],[81.01,z,.55,.55]);
 // Stainless pedestal drinking fountain
 const a=79.43,b=-63.43;
 const icon=document.createElement('canvas');icon.width=icon.height=128;
 const ctx=icon.getContext('2d');ctx.fillStyle='#17618b';ctx.beginPath();ctx.arc(64,64,62,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(64,16);ctx.bezierCurveTo(52,37,31,55,31,76);ctx.bezierCurveTo(31,119,97,119,97,76);ctx.bezierCurveTo(97,55,76,37,64,16);ctx.fill();
 const iconMap=new THREE.CanvasTexture(icon);iconMap.colorSpace=THREE.SRGBColorSpace;
 const disc=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:iconMap,alphaTest:.4,toneMapped:false}));
 disc.position.set(a,4.5,-64.4);scene.add(disc);
 box(.09,.27,.24,steelSink,a-.48,3.19,b+.22);
 box(.09,2.35,1.96,steelSink,78.22,3.22,-63.49);
 box(10.15,.14,3.18,roofShade420(),76.24,8.93,-62.99).rotation.x=.082;
 function roofShade420(){return mat(0x536264,.7,.25)}
 for(const x of [71.7,80.45])beam([x,7.12,-64.42],[x,8.78,-61.7],.066,steelSink);
 plaque(a,5.52,-64.41,1.89,.87,['DRINKING WATER','AGUA POTABLE'],'#17618b');
 box(1.98,.185,1.96,concrete,a-.04,.0275,b);
 box(1.21,2.67,1.26,steelSink,a,1.43,b);
 box(1.5,.17,1.49,steelSink,a,2.86,b);
 box(1.36,.021,1.36,dark,a,2.95,b);
 for(const t of [-1,1]){box(.08,.15,1.5,steelSink,a+t*.71,2.99,b);box(1.36,.15,.08,steelSink,a,2.99,b+t*.71)}
 cylinder(a,2.965,b,.135,.034,steelSink);
 beam([a-.39,2.96,b+.22],[a-.39,3.24,b+.22],.076,steelSink);
 beam([a-.39,3.24,b+.22],[a-.24,3.31,b+.22],.065,steelSink);
 box(.42,.21,.11,blue,a+.27,2.47,b+.66);
 plaque(a,1.76,b+.64,1.15,.59,['DRINKING WATER','AGUA POTABLE']);
 facilityBounds.push([a-.1,b+.08,.73,.76]);
}
fixed413(facilities);
// Illustrative utility routes. Plan coordinates and ground projections use the same centerlines.
const supply47=[
 ['Power','#ff5b52',[]],['Drinking water','#48baff',[]],['Wastewater','#51cf86',[]],
 ['Irrigation','#c497ff',[]],['Data','#ffa035',[]],['Service access','#ffdb71',[]]
];
const routes47=new THREE.Group();routes47.visible=false;scene.add(routes47);
const service47=[[12,-68,19,16],[-1.65,-32,5,9],[78,-77,9,6],[74,-63,14,4]];
{
 const root=new THREE.Group();root.name='Water and utilities';scene.add(root);
 const {part:B,run:R,flush}=pvBatch(root);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde),blue=mat(0x2e68a1),yellow=mat(0xf2bd34);
 const U=(n,...p)=>supply47[n][2].push(p);
 for(const [i,z] of rows.entries()){
  const t=z-4.68,x=4+i*.35;
  U(0,[-1.72,t],[x,t],[x,-68],[6.4+i*.36,-68]);
  U(0,[-6.3,z-1],[-3.36,z-1],[-3.36,z]);
  U(3,[-4.9,z],[-3,z]);
  U(4,[-.5,z-4],[-.5,z-6],[-7.7,z-6]);
  service47.push([-2.6,z-4,4.1,4],[-3,z,3.5,2.4]);
  R(body,.088,[-4.9,-1,z],[-4.12,-1,z],[-4.12,-.12,z]);
  R(inox,.054,[-3.36,-1,z-1],[-3.36,.29,z-1],[-2.54,.29,z-1],[-2.54,1.22,z-1],[-2.54,1.22,z]);
  R(inox,.034,[-.5,-1,z-4],[-.5,1.7,z-4],[-1.32,1.7,z-4],[-1.32,2.12,z-4]);
  // Guard stripes on the inverter rack, separate from the DC lead insulation.
  for(const s of [-1,1])for(let j=0;j<6;j++)B(j%2?ink:yellow,[-1.1,.48+.18*j,z+s*1.25],[.07,.18,.175]);
 }
 U(0,[7,-68],[18,-68],[13,-68],[13,-105]);
 U(0,[7,-68],[-6.3,-68],[-6.3,56]);
 U(0,[-6.3,-29.5],[-1.65,-29.5]);
 U(0,[7,-68],[7,-58],[75,-58],[75,-68]);
 U(4,[-7.7,51],[-7.7,-79],[7,-79],[7,-68]);
 U(4,[7,-79],[24,-79],[24,-72]);
 U(3,[-1.65,-29.5],[-1.65,-34.4],[-2.65,-34.4],[-4.9,-34.4],[-4.9,57]);
 U(1,[67,-82],[67,-72],[68.4,-72],[68.4,-71],[76,-71],[76,-68],[76.72,-68],[76.72,-63.43]);
 U(1,[76.72,-68],[79.22,-68],[79.22,-63.43]);
 U(2,[79.63,-63.43],[79.63,-69.4],[78,-69.4],[78,-77],[78,-88],[91,-88]);
 U(2,[77.06,-63.43],[77.06,-69.4],[78,-69.4]);
 U(2,[76,-68],[76,-69.4]);
 for(const x of [79,83,87,91])U(2,[x,-88],[x,-100]);
 // Physical services below grade. Buried PV feeders already exist in power46.
 supply47.slice(0,5).forEach(([name,color,paths],n)=>{
  for(const pts of paths){if(n===1||n===2||n===0&&pts.at(-1)[0]===75)continue;if(n===0&&(pts[0][0]===-1.72||pts[0][0]===7&&pts[1][0]===18))continue;R([inox,blue,ink,body,ink][n],[.046,.058,.14,.105,.036][n],...pts.map(([x,z])=>[x,-[1,1.2,2,1,1][n],z]));}
 });
 R(inox,.052,[7,-1,-68],[7,.65,-68]);R(inox,.056,[24,-1,-72],[24,3.8,-72]);
 flush();
}
{
 const {part:B,run:R,flush}=pvBatch(permanentBay);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde),blue=mat(0x2e68a1);
 for(const n of [0,1,2])for(const pts of supply47[n][2]){
  if(n!==0||pts.at(-1)[0]===75)R([inox,blue,ink][n],[.046,.058,.14][n],...pts.map(([x,z])=>[x,-[1,1.2,2][n],z]));
 }
 B(concrete,[78,-2,-77],[7,3.7,4.3]);
 for(const x of [76,80])R(ink,.88,[x,-.16,-77],[x,.05,-77]);
 // Companion risers at the wash basin, toilet, and plumbed drinking fountain.
 for(const [x,z] of [[76.72,-63.43],[76,-68],[79.22,-63.43]])R(blue,.055,[x,-1.2,z],[x,3,z]);
 for(const [x,z] of [[77.06,-63.43],[76,-68],[79.63,-63.43]])R(ink,.095,[x,-2,z],[x,2.43,z]);
 R(inox,.12,[78,-2,-69.4],[78,12.25,-69.4]);R(ink,.096,[78,12.25,-69.4],[78,12.27,-69.4]);
 R(white,.17,[78,-2,-74.5],[78,.31,-74.5]);R(white,.21,[78,.31,-74.5],[78,.42,-74.5]);
 R(inox,.063,[75,-1,-68],[75,8,-68],[75,8,-64.33]);B(white,[75,8,-64.3],[.73,.22,.21]);
 B(ink,[67,0,-75],[1.45,.16,2.06]);B(blue,[67,.09,-75],[1.19,.046,1.75]);
 R(inox,.085,[67,-1.2,-72],[67,1.6,-72],[68.4,1.6,-72],[68.4,-1.2,-72],[68.4,-1.2,-71]);
 R(body,.23,[67.3,1.6,-72],[68.1,1.6,-72]);B(valve,[67.1,1.89,-72],[.48,.07,.1]);
 facilityBounds.push([67.7,-72,.93,.27],[78,-74.5,.22,.22]);
 flush();
}
{
 const root=new THREE.Group();root.name="Gate filter station";scene.add(root);
 root.rotation.y=Math.PI/2;root.position.set(-68.65,0,-22);
 const {part:B,run:R,flush}=pvBatch(root);
 const inox=mat(0xb0bfc0,.38,.63),body=mat(0x256568,.55,.19),ink=mat(0x202e31),valve=mat(0xb34e23),white=mat(0xe9ebde);
 R(inox,.06,[7.5,-1,67],[8.7,-1,67],[8.7,2.12,67]);
 R(body,.105,[7.5,-1,67],[7.5,1.47,67]);
 // Agricultural wellhead, motor controller, filter vessels, gauges and outlet manifold.
 B(concrete,[10,.05,67],[7.45,.24,3.2]);facilityBounds.push([-1.65,-32,1.62,3.75]);
 R(inox,.34,[7.5,-3,67],[7.5,1.8,67]);R(body,.48,[7.5,1.75,67],[7.5,2.09,67]);
 R(inox,.16,[7.5,2,67],[7.5,3.46,67],[11.9,3.46,67]);
 B(ink,[8.7,1.47,67],[.12,2.9,.14]);B(white,[8.7,2.23,66.8],[1.18,1.44,.51]);
 B(body,[8.7,2.46,66.535],[.83,.33,.035]);B(valve,[8.7,1.92,66.48],[.24,.24,.13]);
 for(const x of [10.3,11.9]){
  R(body,.58,[x,.28,67],[x,2.95,67]);R(inox,.16,[x,2.95,67],[x,3.46,67]);
  for(const y of [.46,1.75,2.87])R(ink,.61,[x,y,67],[x,y+.09,67]);
  R(inox,.11,[x,.74,67],[x,.74,66]);
  R(ink,.215,[x,3.47,67],[x,3.47,66.69]);R(white,.181,[x,3.47,66.69],[x,3.47,66.66]);
  for(let j=0;j<=10;j++){const a=(-.8+j*.16)*Math.PI;const point=r=>[x+r*Math.sin(a),3.47+r*Math.cos(a),66.652];R(j>8?valve:ink,.006,point(.13),point(.162))}
  R(ink,.023,[x,3.47,66.65],[x,3.47,66.63]);
  R(ink,.016,[x,3.47,66.64],[x+.07,3.58,66.64]);
 }
 R(inox,.13,[10.3,.74,66],[12.4,.74,66],[12.4,-1,66]);B(valve,[12.2,.97,66],[.51,.08,.14]);
 flush();
}

// Fence-mounted wayfinding map. World +X runs right and +Z runs up the plan.
let mapEmphasis=()=>{};
function nurseryMap(){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 const g=c.getContext('2d'),ink='#112f2b',teal='#137460',blue='#428cc1',amber='#f0bd51',red='#bf402a';
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function txt(str,x,y,size,col=ink,align='left'){
  g.textAlign=align;g.fillStyle=col;g.font='bold '+size+'px Arial';g.fillText(str,x,y);
 }
 function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 rect(0,0,1536,1024,'#f8f6e9');rect(0,0,1536,142,ink);
 txt('Solar nursery',52,98,84,'white');txt('SITE MAP',1484,91,51,'#aeeacf','right');
 const X=x=>56+(x+10)*7.34,Y=z=>179+(z+82)*5.1;
 rect(50,173,878,797,ink);rect(56,179,866,785,'#dce4d3');
 for(const [i,z] of rows.entries()){
  rect(X(0),Y(z-7),734,71,'#233f55');
  for(let x=5;x<100;x+=5)rect(X(x),Y(z-7),2,71,'#819baa');
  rect(X(0),Y(z),734,35,blue);
  rect(X(0),Y(z-14),734,25,amber);
  rect(X(43),Y(z)-20,104,40,ink);txt('0'+(i+1),X(50),Y(z)+13,36,'white','center');
  dot(X(-4),Y(z),14,teal)
 }
 rect(56,Y(-58),866,112,'#c5b69a');txt('ACCESS ROAD',X(47),Y(-47)+13,39,ink,'center');
 rect(48,Y(-58),16,112,ink);txt('GATE',75,Y(-47)+13,32);
 const service=(x,w,label,col)=>{rect(X(x),Y(-77),w*7.34,92,col);txt(label,X(x+w/2),Y(-68)+14,40,'white','center')};
 service(2,20,'1',ink);service(27,28,'P','#466279');service(70,12,'2',teal);service(84,12,'3',teal);
 dot(X(-.2),Y(-71.1),28,'white');dot(X(-.2),Y(-71.1),21,red);
 const a=978;txt('Growing areas',a,228,50);
 for(const [j,col,name] of [[0,blue,'Under panels'],[1,amber,'Between panels'],[2,teal,'Water pump']]){
  const y=302+69*j;if(j===2)dot(a+23,y-14,17,col);else rect(a,y-38,46,39,col);
  txt(name,a+68,y,40)
 }
 rect(a,488,504,3,'#aebdb2');txt('Services',a,560,50);
 for(const [j,num,name] of [[0,'1','Electrical area'],[1,'P','Parking'],[2,'2','Restroom'],[3,'3','Rest shelter']]){
  const y=629+67*j;txt(num,a+22,y,40,teal,'center');txt(name,a+68,y,40)
 }
 dot(a+22,916,22,red);txt('You are here',a+68,931,46,red);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const clean=g.getImageData(0,0,1536,1024);
 let previous=0;
 mapEmphasis=mode=>{
  if(previous===mode)return;
  previous=mode;g.putImageData(clean,0,0);
  if(mode){
   g.save();g.strokeStyle='#0c7662';g.lineWidth=12;g.lineJoin='round';
   const frame=(x,y,w,h)=>{g.strokeRect(x,y,w,h)};
   if(mode===1){frame(84,410,798,538);frame(955,165,550,307)}
   else{frame(45,170,893,227);frame(955,503,550,364)}
   g.restore();
  }
  tex.needsUpdate=true;requestRender()
 };
 box(8.12,5.49,.2,steel,64.7,4.6,-81.54);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(7.96,5.31),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
 face.rotation.y=Math.PI/2;face.position.set(-9.62,4,-71.1);scene.add(face);
 box(.2,5.49,8.12,steel,-9.75,4,-71.1);
 for(const z of [-74.7,-67.5])box(.2,6.73,.17,steel,-9.88,3.365,z);
 facilityBounds.push([-9.73,-71.1,.27,4.08]);
 for(const x of [61,68.4])box(.19,7.5,.27,steel,x,3.75,-81.8);
 facilityBounds.push([64.7,-81.58,4.08,.24]);
}
nurseryMap();// Information board at the former map location. This is a summary, not a statutory posting.
{
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 const g=c.getContext('2d');
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function label(text,x,y,size,color='#122c41'){g.fillStyle=color;g.font='bold '+size+'px Arial';g.fillText(text,x,y,1430)}
 rect('#fffdf4',0,0,1536,1024);rect('#12344a',0,0,1536,196);
 label('OSHA  /  Worker safety',52,108,90,'#fff');
 label('FIELD SANITATION    •    29 CFR 1928.110',56,163,38,'#a7e8e1');
 for(const [j,head,detail] of [
  ['Drinking water','Drink frequently. Use the fountain or an individual cup.'],
  ['Handwashing','Wash with soap and potable water before eating.'],
  ['Toilets and supplies','Report missing soap, towels or unsafe facilities.']
 ].entries()){
  const y=211+j*154;
  rect('#d7e8e3',52,y,1432,143);rect('#167369',52,y,12,143);
  label(head,94,y+58,54);label(detail,94,y+114,43);
 }
 crewNames.forEach((name,n)=>{crewIcon(g,n,100+n*367,744,103);label(name,164+n*367,760,43,crewColors[n])});
 rect('#12344a',0,820,1536,204);
 label('Report unsafe conditions',56,895,56,'#fff');
 label('1-800-321-OSHA (6742)     •     osha.gov',56,978,65,'#ffd463');
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(7.96,5.31),new THREE.MeshBasicMaterial({map,toneMapped:false}));
 panel.position.set(64.7,4.6,-81.42);scene.add(panel);
}


// Portable station and two distinct service vehicles. Shared hardware is instanced.
const portableBay=new THREE.Group(),serviceBay=new THREE.Group();
portableBay.name='Portable welfare station';serviceBay.name='Authorized service vehicles';
scene.add(portableBay,serviceBay);
const vehicleVariants={};
let stationMode='permanent',visit='none',refresh413=()=>{};
{
 const cream=mat(0xeaece2),sea=mat(0x126660),rib=mat(0x31897f),black=mat(0x202b2c),rim=mat(0x99a3a2,.32,.51),blue=mat(0x1677a4),white=mat(0xf5f5ef),rubber=mat(0x191d20),orange=mat(0xff711c),glass=mat(0x25404d,.23,.48),red=mat(0xb31e16),amber=mat(0xffb420),olive=mat(0x7b923d);
 let root,batch;
 function start(g){root=g;batch=pvBatch(g)}
 function b(m,x,y,z,w,h,d,angle=0){batch.part(m,[x,y,z],[w,h,d],angle?new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),angle):null,false,true)}
 function shape(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o}
 function drum(m,x,y,z,r,h,axis='y',top=r){
  const o=shape(cachedGeometry(THREE.CylinderGeometry,top,r,h,32),m,x,y,z);
  if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o
 }
 function badge(x,y,z,w,h,title,bg,ang=0){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);
  const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,c.height);a.fillStyle='#ffffff';a.textAlign='center';a.textBaseline='middle';a.font='bold '+Math.floor(.65*c.height)+'px Arial';a.fillText(title,256,c.height/2,473);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const o=shape(cachedGeometry(THREE.PlaneGeometry,w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),x,y,z);o.rotation.y=ang;o.castShadow=false
 }
 start(portableBay);
 // Fluted enclosure, vent screens, privacy latch, roof and skid.
 b(black,75,.19,-67,4.2,.38,4.4);b(sea,75,3.86,-67,3.94,7,4.08);
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++)b(rib,75+side*1.98,3.48,-67+j*.53,.13,5.83,.21);
  b(black,75+side*1.99,6.88,-67,.1,.55,2.98);
  for(let j=-1;j<=1;j++)b(rib,75+side*2.05,6.88+j*.16,-67,.15,.064,3.04)
  b(rib,75+side*1.77,3.85,-64.91,.26,6.99,.2);
 }
 b(cream,75,7.4,-67,4.27,.21,4.45);b(cream,75,7.57,-67,3.98,.18,4.1);
 drum(black,76.4,6.7,-69.2,.13,2.6);drum(black,76.4,8,-69.2,.21,.12);
 b(black,75,3.64,-64.9,3.09,6.47,.14);b(rib,75,3.64,-64.8,2.97,6.36,.13);
 for(let j=-2;j<=2;j++)b(sea,75+j*.5,1.97,-64.71,.31,2.5,.08);
 for(let j=0;j<3;j++)b(rim,73.5,1.05+2.5*j,-64.66,.2,.36,.09);
 b(black,76.1,3.6,-64.61,.14,.79,.19);b(cream,76.1,4.25,-64.68,.34,.28,.11);
 badge(75,5.61,-64.706,2.42,.65,'RESTROOM','#113839');
 badge(75,4.73,-64.7,1.5,.38,'VACANT','#246247');
 // Self-contained wash station and covered towel bin.
 b(black,79,.2,-65.6,2.74,.39,2.41);b(rib,79,1.62,-65.6,2.58,2.79,2.21);
 b(cream,79,3.02,-65.6,2.75,.25,2.37);b(rim,79,3.16,-65.48,1.83,.05,1.31);
 b(sea,79,4.15,-66.59,2.68,2.19,.21);b(white,78.34,4.35,-66.24,.54,.87,.48);
 b(blue,78.34,4,-65.98,.28,.17,.14);b(cream,79.57,4.45,-66.24,.95,.79,.44);b(white,79.57,3.93,-66.18,.54,.31,.04);
 batch.run(rim,.07,[79,3.1,-66.1],[79,3.8,-66.1],[79,3.8,-65.46],[79,3.59,-65.46]);
 b(black,79,.24,-64.19,.7,.18,.51);badge(79,2.28,-64.48,2.16,.4,'HANDWASH ONLY','#15353b');badge(79,1.61,-64.48,2.16,.36,'DO NOT DRINK','#15353b');
 drum(black,81.23,1.1,-65.75,.65,2.22);drum(rim,81.23,2.24,-65.75,.69,.12);
 // Covered drinking dispenser and dedicated potable supply tank.
 b(black,69.4,.17,-68.5,4.25,.35,4.25);drum(blue,69.4,2.36,-68.5,1.95,4.05);
 for(const y of [.6,1.08,3.79,4.1])drum(blue,69.4,y,-68.5,2,.13);
 drum(blue,69.4,4.62,-68.5,1.95,.5,'y',.92);drum(black,69.4,4.99,-68.5,.69,.24);
 badge(69.4,2.82,-66.52,2.64,.56,'POTABLE WATER','#103456');
 b(sea,71.65,1.12,-64.35,1.68,2.22,1.67);drum(blue,71.65,3.25,-64.35,.76,2.05);drum(white,71.65,4.32,-64.35,.81,.17);
 b(white,71.65,2.56,-63.53,.23,.24,.31);drum(cream,70.74,3.32,-64.35,.18,1.39);
 badge(71.65,1.66,-63.5,1.57,.36,'DRINKING WATER','#124f64');badge(71.65,1.25,-63.5,1.57,.34,'AGUA POTABLE','#124f64');
 batch.flush();
 start(serviceBay);
 // Compact cab-over truck, parked beside the pickup, facing the access road.
 serviceBay.position.set(50,roadSurfaceY,-69);
 b(black,0,1.87,0,5.56,.66,19.54);b(cream,0,3.49,6.82,7.17,3.31,5.97);
 b(glass,0,6.02,6.88,6.98,2.58,5.49);b(cream,0,7.43,6.9,7.24,.25,5.88);
 b(cream,0,6.16,4.07,7.18,2.74,.32);b(black,0,5.14,9.73,7.11,.23,.12);
 b(black,0,3.42,9.84,4.15,1.87,.21);b(rim,0,1.97,9.98,7.28,.59,.46);
 for(let j=0;j<6;j++)b(rim,0,2.81+j*.25,9.97,4,.08,.15);
 for(const k of [-1,1]){
  for(const z of [4.47,6.14,9.54])b(cream,k*3.46,6.12,z,.22,2.51,.21);
  b(cream,k*3.53,4.4,6.92,.18,1.22,5.65);b(black,k*3.65,4.62,5.17,.15,.11,.62);
  b(black,k*3.92,5.52,9.16,1,.11,.11);b(black,k*4.33,6.09,9.16,.21,1.15,.56);
  b(white,k*2.85,3.24,9.87,1.15,.68,.21);b(amber,k*2.85,3.83,9.88,1.17,.23,.21);
  drum(amber,k*2.63,7.79,6.8,.26,.52);
  b(rim,k*3.35,2,-.89,.68,1.63,4.03);b(cream,k*3.58,2.85,-3,.16,.4,13.6);
  for(let j=0;j<8;j++)b(red,k*3.68,2.85,-9+j*1.64,.07,.26,.8);
  for(const z of [-6.35,6.7]){
   drum(rubber,k*3.3,1.42,z,1.43,1.02,'x');drum(rim,k*3.83,1.42,z,.87,.14,'x');drum(black,k*3.93,1.42,z,.38,.14,'x');
   for(let j=0;j<8;j++)batch.run(black,.075,[k*3.85,1.42+.62*Math.cos(j*.7854),z+.62*Math.sin(j*.7854)],[k*3.95,1.42+.62*Math.cos(j*.7854),z+.62*Math.sin(j*.7854)]);
  }
 }
 for(const x of [-4.95,4.95]){
  b(black,x,.11,11.15,1.03,.18,1.03);drum(orange,x,.91,11.15,.45,1.55,'y',.08);drum(white,x,1.06,11.15,.27,.26,'y',.2)
 }
 // Cab trim, divided glazing, mirror arms, wipers, lights and wheel arches.
 const lamp=mat(0xd3e5ec,.18,.35);
 b(black,0,6.23,9.66,.09,2.32,.08);
 b(black,0,5.08,9.83,7.04,.13,.11);
 b(black,0,7.21,9.77,7.22,.09,.38);
 b(black,0,1.59,9.96,6.69,.22,.28);
 badge(0,1.98,10.23,1.18,.5,'FL  814','#1f453d');
 for(const k of [-1,1]){
  batch.run(black,.038,[k*1.85,5.1,9.83],[k*1.27,5.54,9.83]);
  batch.run(black,.034,[k*.51,5.48,9.84],[k*2.57,5.68,9.84]);
  b(black,k*2.83,3.21,9.91,1.28,.94,.12);
  b(lamp,k*2.83,3.21,10.01,1.1,.65,.11);
  b(black,k*2.83,3.21,10.08,.08,.67,.05);
  b(black,k*3.62,5.31,9.18,.22,.28,.29);
  batch.run(black,.054,[k*3.61,6.99,9.12],[k*4.34,6.76,9.16],[k*4.34,5.48,9.16]);
  b(rim,k*4.46,6.1,9.16,.06,1.05,.42);
  b(black,k*3.608,4.15,4.71,.06,2.45,.04);
  b(black,k*3.608,4.15,9.26,.06,2.45,.04);
  b(black,k*3.48,1.47,4.32,1.1,.22,1.33);
  b(rim,k*3.62,1.63,4.32,1,.09,1.31);
  for(const z of [6.7,-6.35]){
   for(let j=0;j<14;j++){
    const a=(j+.5)*Math.PI/14;
    b(black,k*3.64,1.42+1.58*Math.sin(a),z+1.58*Math.cos(a),.65,.14,.39,Math.PI/2-a)
   }
   b(rubber,k*3.46,.91,z-1.67,1.23,1.58,.13)
  }
  b(red,k*2.69,1.82,-9.8,1.32,.51,.18);
 }
 const shade=document.createElement('canvas');shade.width=shade.height=96;
 const pen=shade.getContext('2d'),fade=pen.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'#140f0ac0');fade.addColorStop(.55,'#140f0a7a');fade.addColorStop(1,'#140f0a00');pen.fillStyle=fade;pen.fillRect(0,0,96,96);
 const under=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shade),transparent:true,depthWrite:false});
 for(const [x,z,w,h] of [[0,0,12,26],[6.1,6.8,2.9,2.3],...[3.4,-3.4].flatMap(x=>[6.7,-6.35].map(z=>[x,z,2.7,3.4]))]){
  const o=shape(cachedGeometry(THREE.PlaneGeometry,w,h),under,x,.019,z);o.rotation.x=-Math.PI/2;o.castShadow=false;o.renderOrder=2
 }
 batch.flush();
 for(const water of [false,true]){
  const g=new THREE.Group();vehicleVariants[water?'water':'waste']=g;serviceBay.add(g);start(g);
  const paint=water?blue:olive,color=water?'#164974':'#354829',title=water?'POTABLE WATER':'SANITATION SERVICE';
  drum(paint,0,5.47,-3,3,10.8,'z');
  for(const z of [-8.4,2.4])shape(cachedGeometry(THREE.SphereGeometry,3,24,12),paint,0,5.47,z).scale.z=.31;
  for(const z of [-7.8,-4.6,-1.4,1.8])drum(rim,0,5.47,z,3.04,.17,'z');
  drum(black,0,8.56,-4,.73,.34);b(paint,0,4.5,9.87,6.92,.68,.14);badge(0,4.5,9.96,5.6,.61,title,color);
  for(const side of [-1,1]){
   const m=new THREE.MeshBasicMaterial({map:badgeMap,transparent:true,depthWrite:false,toneMapped:false});
   const q=new THREE.PlaneGeometry(1.55,1.55),uv=q.attributes.uv;
   for(let k=0;k<uv.count;k++)uv.setX(k,(uv.getX(k)+(water?2:3))/4);
   const sign=shape(q,m,side*3.09,5.82,-6.63);sign.rotation.y=side*Math.PI/2;sign.castShadow=false;
  }
  for(const side of [-1,1])badge(side*3.08,5.85,-3,6.7,1.11,title,color,side*Math.PI/2);
  if(!water){
   for(let j=0;j<4;j++)shape(cachedGeometry(THREE.TorusGeometry,1.05,.136,9,30),black,3.05+j*.26,4.63,.55).rotation.y=Math.PI/2;
   batch.run(black,.185,[3.3,3.8,1.15],[3.3,3.45,-8.1],[2.4,3.45,-9.48]);drum(rim,2.4,3.45,-9.52,.27,.46,'z');
  }else{
   b(cream,3.34,3.78,1,1.11,1.72,2.45);badge(3.91,3.86,1,2,.54,'FILL POINT',color,Math.PI/2)
  }
  batch.flush()
 }
 const tech=buildPosedWorker(56.1,-62.2,-2.03,0x304352,0x986b49,'notes');
 const techInfo=workerVisuals.pop();tech.userData.info=techInfo.variant;tech.position.sub(serviceBay.position);serviceBay.add(tech);
}
function changeStation(m,v,manual=false){
 if(m==='permanent')v='none';
 if(m===stationMode&&visit===v&&!manual)return;
 stationMode=m;visit=v;
 permanentBay.visible=m==='permanent';portableBay.visible=!permanentBay.visible;
 serviceBay.visible=v!=='none';
 visitingCrew.value=v==='water'?2:3;
 const tech=serviceBay.children.at(-1);
 tech.name=crewNames[visitingCrew.value]+' crew';
 const color=tech.children[0].geometry.attributes.color,tags=workerPoseGeometry(tech.userData.info).tags;
 const shirt=new THREE.Color(v==='water'?0x79b9df:0x3a4046);
 for(let j=0;j<tags.length;j++)if(tags[j]===3)color.setXYZ(j,shirt.r,shirt.g,shirt.b);
 color.needsUpdate=true;
 for(const [k,obj] of Object.entries(vehicleVariants))obj.visible=k===v;
 if(manual&&!overview&&!isWalkable(camera.position.x,camera.position.z)){
  const x=camera.position.x,z=camera.position.z;
  for(let j=0;j<40;j++)if(isWalkable(x,z+j)){camera.position.z=z+j;break}
  updateLocation()
 }
 refresh413();invalidateShadows()
}
portableBay.visible=serviceBay.visible=false;

const fixedBounds=facilityBounds.splice(0,5);
const portableBounds=[[75,-67,2.1,2.32],[79,-65.5,1.43,1.44],[81.23,-65.75,.67,.67],[69.4,-68.5,2.14,2.14],[71.65,-64.35,1,.95]];
const fleetBounds=[[50,-69,4.43,10.3],[56.1,-62.2,1.25,1],[45.05,-57.85,.53,.53],[54.95,-57.85,.53,.53]];
function isWalkable(x,z){
 // Hard site perimeter: the player cannot pass through the perimeter fence.
 if(x< -10||x>108||z< -82||z>72)return false;
 if(x>-2.75&&x<-.12&&rows.some(r=>Math.abs(z-r+4)<2.28))return false;
 if(x>2.5&&x<21.5&&z>-75.5&&z<-60.5)return false;
 for(const [ex,ez,er] of equipmentObstacles)if(Math.hypot(x-ex,z-ez)<er+.35)return false;
 if((x>=truckEnvelope.min.x-.35&&x<=truckEnvelope.max.x+.35&&z>=truckEnvelope.min.z-.35&&z<=truckEnvelope.max.z)||truckRearBlocks(x,z))return false;
 // Building footprints are solid obstacles.
 if(Math.abs(x+9.75)<.65&&Math.abs(z+63)<3.8)return false;
 if(Math.abs(x+9.4)<.75&&z>=-58.5&&z<=-35.5)return false;
 if(permanentBay.visible&&Math.abs(x-76)<5.0&&Math.abs(z+68)<4.0)return false;
 for(const [sx,sz,r] of shelterObstacles)if(Math.hypot(x-sx,z-sz)<r+.35)return false;
 for(const obstacles of [facilityBounds,benchObstacles,barrowObstacles,permanentBay.visible?bagObstacles:[],permanentBay.visible?fixedBounds:portableBounds,serviceBay.visible?fleetBounds:[],coolerObstacles])for(const [ox,oz,hx,hz] of obstacles){
  const dx=Math.max(0,Math.abs(x-ox)-hx),dz=Math.max(0,Math.abs(z-oz)-hz);
  if(Math.hypot(dx,dz)<.35)return false;
 }
 // Panel footprint collision: enter only where the actual underside leaves headroom.
 // The low edge is 2 ft; the player is 5.4 ft tall, so the low portion is blocked.
 for(const rz of rows){const near=Math.abs(z-rz);if(near<projection/2+.65&&x>-.5&&x<100.5){
   const localZ=THREE.MathUtils.clamp(z-(rz-projection/2),0,projection);
   const underside=low+(rise/projection)*localZ-.12;
   if(localZ<7.5 || underside<playerHeight+.25)return false;
 }}
 // Continuous invisible crop-bed envelopes prevent entry into narrow gaps between pots.
 // Physical pot geometry and reference footprint annotations are independent.
 if(!passPotsPumps){const clearance=1.15;for(const rz of rows){for(const [lo,hi] of [[rz+2,rz+5.4],[rz-13,rz-9]]){const dx=Math.max(3-x,0,x-96),dz=Math.max(lo-z,0,z-hi);if(Math.hypot(dx,dz)<clearance)return false;}}}
 for(const h of workerCollisionHulls)if(workerHullBlocks(x,z,h))return false;
 if(!passPotsPumps)for(const [px,pz,r] of pumpObstacles)if(Math.hypot(x-px,z-pz)<r+.35)return false;
 // Central posts, footings and cross-braces are collision obstacles.
 for(const rz of rows){if(Math.abs(z-rz)<1.05){for(const px of [8,32,56,80,96])if(Math.abs(x-px)<1.25)return false}}
 return true;
}
// Growing-area classification: low clearance takes precedence over panel shade. Service infrastructure is not classified.
const zoneCanvas=document.createElement('canvas');zoneCanvas.width=236;zoneCanvas.height=308;const zctx=zoneCanvas.getContext('2d');const zoneTex=new THREE.CanvasTexture(zoneCanvas);zoneTex.colorSpace=THREE.SRGBColorSpace;zoneTex.magFilter=THREE.NearestFilter;const groundOverlay=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,118,154),new THREE.MeshBasicMaterial({map:zoneTex,transparent:true,opacity:.23,depthWrite:false}));groundOverlay.rotation.x=-Math.PI/2;groundOverlay.position.set(49,.045,-5);groundOverlay.visible=true;scene.add(groundOverlay);
const groundLegends=new THREE.Group();scene.add(groundLegends);groundLegends.visible=true;
const lc=document.createElement('canvas');lc.width=640;lc.height=280;const lg=lc.getContext('2d');const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
function drawLegend(){lg.clearRect(0,0,640,280);lg.fillStyle=labelBackground();lg.fillRect(0,0,640,280);lg.font='bold 50px sans-serif';for(const [i,c,t] of [[0,'#ef5555','Low clearance'],[1,'#459bea','Shaded area'],[2,'#f4d34a','Sunlit area']]){lg.fillStyle=c;lg.fillRect(22,20+i*85,55,55);lg.fillStyle='white';lg.fillText(t,100,65+i*85);}lt.needsUpdate=true;}drawLegend();
for(const rz of rows)for(const x of [-2,102]){const m=new THREE.Mesh(cachedGeometry(THREE.PlaneGeometry,4.6,2.35),new THREE.MeshBasicMaterial({map:lt,side:THREE.DoubleSide,transparent:true,depthWrite:true,alphaTest:.02,toneMapped:false}));m.rotation.x=-Math.PI/2;m.rotateZ(x<0?-Math.PI/2:Math.PI/2);m.position.set(x,.07,rz+3.75);groundLegends.add(m);}
const styleButton=document.querySelector('#labelStyle');styleButton.onclick=()=>{solidLabels=!solidLabels;styleButton.textContent='Labels: '+(solidLabels?'Solid':'Transparent');styleButton.setAttribute('aria-pressed',String(solidLabels));const maps=new Set();measurementGroup.traverse(o=>{if(o.material?.map?.userData?.labelText){maps.add(o.material.map);o.material.depthWrite=solidLabels;o.material.needsUpdate=true;}});groundLegends.traverse(o=>{if(o.material){o.material.depthWrite=solidLabels;o.material.needsUpdate=true;}});for(const map of maps){if(map.userData.climate){drawClimateLabel(map);continue;}const c=map.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,504,92,16);g.fill();g.font='bold 30px Arial, sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText(unitText(map.userData.labelText),256,64,490);map.needsUpdate=true;}drawLegend();};
const ZW=236,ZH=308,zoneImage=zctx.createImageData(ZW,ZH),zonePixels=new Uint32Array(zoneImage.data.buffer);
const zoneColor=(r,g,b,a)=>{const arr=new Uint8Array([r,g,b,a]);return new Uint32Array(arr.buffer)[0];};
const zoneRed=zoneColor(220,45,45,255),zoneBlue=zoneColor(35,130,235,255),zoneYellow=zoneColor(250,210,35,255),zoneNight=zoneColor(35,130,235,0);
const blockedSpans=Array.from({length:ZH},(_,j)=>{const z=-82+(j+.5)/2;return rows.some(rz=>z>=rz-7&&z<rz);});
// Restrict the overlay to the 100-ft production rows, the outer crop beds, and
// inter-row aisles. Roads, parking, rest facilities, electrical compound and margin
// vegetation are outside the agrivoltaic growing-area analysis.
const growingBounds={minX:0,maxX:rowLength,minZ:rows[0]-14,maxZ:rows[rows.length-1]+8};
const growingFirst=Math.max(0,Math.ceil(2*(growingBounds.minX+10)-.5));
const growingEnd=Math.min(ZW,Math.ceil(2*(growingBounds.maxX+10)-.5));
const growingSpans=Array.from({length:ZH},(_,j)=>{const z=-82+(j+.5)/2;return z>=growingBounds.minZ&&z<growingBounds.maxZ;});
let zoneKey='';
function paintBeds(d,zonePixels){
 const slope=rise/projection,den=d.y-slope*d.z;
 zonePixels.fill(zoneNight);
 for(let j=0;j<ZH;j++){
  if(!growingSpans[j])continue;
  const z=-82+(j+.5)/2,offset=j*ZW;
  if(d.y>0)zonePixels.fill(zoneYellow,offset+growingFirst,offset+growingEnd);
  if(d.y>0&&Math.abs(den)>1e-6)for(const rz of rows){
   const t=(low+slope*(z-rz+7))/den,zz=z+t*d.z;
   if(t<0||zz<rz-7||zz>rz+7)continue;
   const shift=t*d.x,first=Math.max(growingFirst,Math.ceil(2*(10-shift)-.5)),end=Math.min(growingEnd,Math.floor(2*(110-shift)-.5)+1);
   if(end>first)zonePixels.fill(zoneBlue,offset+first,offset+end);
  }
  if(blockedSpans[j])zonePixels.fill(zoneRed,offset+growingFirst,offset+growingEnd);
 }
}
function refreshGroundZones(){
 if(!groundOverlay.visible)return;
 const d=sun.position.clone().sub(sun.target.position).normalize(),key=[d.x,d.y,d.z].map(v=>v.toFixed(5)).join(',');
 if(key===zoneKey)return;zoneKey=key;
 paintBeds(d,zonePixels);
 
 if(edu.on&&edu.index===2){
  zonePixels.fill(zoneNight);
  for(let j=0;j<ZH;j++){
   const z=-82+(j+.5)/2;
   const under=rows.some(r=>z>=r&&z<r+projection/2);
   const between=rows.some((r,k)=>k>0&&z>=rows[k-1]+projection/2&&z<r-projection/2);
   if(under||between&&edu.part!==0)
    zonePixels.fill(under?zoneBlue:zoneYellow,j*ZW+growingFirst,j*ZW+growingEnd);
  }
 }
 zctx.putImageData(zoneImage,0,0);zoneTex.needsUpdate=true;requestRender();
}
const zoneButton=document.querySelector('#groundZones');zoneButton.onclick=()=>{groundOverlay.visible=!groundOverlay.visible;groundLegends.visible=groundOverlay.visible;zoneButton.textContent='Ground areas: '+(groundOverlay.visible?'ON':'OFF');zoneButton.setAttribute('aria-pressed',String(groundOverlay.visible));requestAnimationFrame(refreshGroundZones);};
const graphicsSelect=document.querySelector('#graphicsQuality'),qualityHint=document.querySelector('#qualityHint');
function applyGraphicsQuality(){
 graphicsSelect.value=graphicsQuality;const p=graphicsProfiles[graphicsQuality];
 renderer.setPixelRatio(Math.min(devicePixelRatio,p.pixel));
 if(sun.shadow.mapSize.x!==p.shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(p.shadow,p.shadow);}
 qualityHint.textContent=graphicsQuality==='original'?'Full original plant geometry and shadows.':graphicsQuality==='high'?'Original models close up · 7.5k / 2k / 500 triangles · distant photo cards.':graphicsQuality==='balanced'?'Adaptive plant detail and distant photo cards · reduced render resolution.':'Earlier plant detail transitions and lower shadow resolution.';
 updatePlantLOD(true);invalidateShadows();
}
graphicsSelect.onchange=()=>{graphicsQuality=graphicsSelect.value;applyGraphicsQuality();};
applyGraphicsQuality();
function clampPlayer(){camera.position.x=THREE.MathUtils.clamp(camera.position.x,-9,106);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-80,69);camera.position.y=playerHeight}
function moveWithCollision(dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));for(let i=0;i<n;i++){const nx=camera.position.x+dx/n,nz=camera.position.z+dz/n;if(isWalkable(nx,camera.position.z))camera.position.x=nx;if(isWalkable(camera.position.x,nz))camera.position.z=nz;}clampPlayer()}
function enter(){setTour(false);overview=false;applyCameraLens();camera.position.set(-4,playerHeight,-50);yaw=-166*Math.PI/180;pitch=-Math.PI/180;setLook();walk=true;prompt.style.display='none';crosshair.style.display='block';status.textContent='Photo-style walk mode · WASD / arrows · mouse or touch to look';if(matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()}
document.querySelector('#enter').onclick=enter;
document.querySelector('#reset').onclick=()=>{setTour(false);enter();status.textContent='Position reset · At site entrance'};
document.querySelector('#overview').onclick=()=>{setTour(false);overview=true;applyCameraLens();walk=false;document.exitPointerLock?.();camera.position.set(50,125,38);camera.lookAt(48,0,8);prompt.style.display='none';crosshair.style.display='none';status.textContent='Aerial overview · Click Enter walkthrough to return'};
document.querySelector('#measure').onclick=()=>setMeasurements(!measurementGroup.visible);
document.addEventListener('keydown',e=>{if(e.target.matches?.('input,select,textarea'))return;keys[e.key.toLowerCase()]=true;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault()});
window.addEventListener('blur',()=>{for(const k of Object.keys(keys))keys[k]=false;releaseJoy()});document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&walk){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=THREE.MathUtils.clamp(pitch,-1.35,1.35);setLook()}});
renderer.domElement.addEventListener('click',()=>{if(walk&&matchMedia('(pointer:fine)').matches&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.()});
let lookTouch=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')lookTouch=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&lookTouch&&walk){yaw-=(e.clientX-lookTouch[0])*.006;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lookTouch[1])*.006,-1.35,1.35);lookTouch=[e.clientX,e.clientY];setLook()}});
renderer.domElement.addEventListener('pointerup',()=>lookTouch=null);renderer.domElement.addEventListener('pointercancel',()=>lookTouch=null);
// Mobile joystick
const pad=document.querySelector('#mobile'),stick=document.querySelector('#stick');let padId=null;
pad.addEventListener('pointerdown',e=>{padId=e.pointerId;pad.setPointerCapture(padId);moveJoy(e)});
pad.addEventListener('pointermove',e=>{if(e.pointerId===padId)moveJoy(e)});
function moveJoy(e){const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.max(1,Math.hypot(dx,dy)),f=Math.min(1,42/len);joy.x=dx/42*f;joy.y=dy/42*f;stick.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`}
function releaseJoy(){padId=null;joy={x:0,y:0};stick.style.transform=''}
pad.addEventListener('pointerup',releaseJoy);pad.addEventListener('pointercancel',releaseJoy);
function updateLocation(){const p=camera.position;let nearest='Solar farm grounds';if(p.z<-33)nearest='Access road / entrance';if(p.z<-58&&p.x>68)nearest=p.x>82.5?'Open shaded rest area':'Restroom';for(let i=0;i<rows.length;i++){if(Math.abs(p.z-rows[i])<7.5)nearest='Under solar array '+(i+1);else if(i<3&&p.z>rows[i]+7&&p.z<rows[i]+19)nearest='Between arrays '+(i+1)+' and '+(i+2)}const place=document.querySelector('#location');if(place.textContent!==nearest)place.textContent=nearest}
// Date/time and latitude driven sun position. Seasonal declination is set to a representative summer day.
const timeSlider=document.querySelector('#timeSlider'),latSlider=document.querySelector('#latSlider');
const animateTimeButton=document.querySelector('#animateTime'),solarDate=document.querySelector('#solarDate'),solarMode=document.querySelector('#solarMode');let animateSolarTime=false,solarElapsed=0,solarStart=0;
let solarCalendarKey='',solarCalendarValue;
function solarCalendar(){const key=solarDate.value+'|'+latSlider.value;if(key===solarCalendarKey&&solarCalendarValue)return solarCalendarValue;const date=solarDate.value||'2026-06-21',year=Number(date.slice(0,4)),day=(Date.parse(date+'T12:00:00Z')-Date.UTC(year,0,1,12))/86400000+1,days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000,g=2*Math.PI/days*(day-1),decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),dst=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',timeZoneName:'short'}).format(new Date(date+'T16:00:00Z')).includes('EDT'),noon=(720+4*80.5-eq+(dst?-240:-300))/60,lat=Number(latSlider.value)*Math.PI/180,ha=Math.acos(THREE.MathUtils.clamp((Math.cos(90.833*Math.PI/180)-Math.sin(lat)*Math.sin(decl))/(Math.cos(lat)*Math.cos(decl)),-1,1))*12/Math.PI;solarCalendarKey=key;return solarCalendarValue={decl,noon,rise:noon-ha,set:noon+ha};}
function loopBounds(){const c=solarCalendar();return solarMode.value==='full'?[0,24]:solarMode.value==='day'?[c.rise,c.set]:[c.rise-.5,c.set+.5];}
function resetSolarAnimation(){solarElapsed=0;solarStart=Number(timeSlider.value);if(animateSolarTime){const [lo,hi]=loopBounds();if(solarStart<lo||solarStart>=hi){solarStart=lo;timeSlider.value=String(lo);}}}
animateTimeButton.onclick=()=>{animateSolarTime=!animateSolarTime;animateTimeButton.textContent='Animate time: '+(animateSolarTime?'ON':'OFF');animateTimeButton.setAttribute('aria-pressed',String(animateSolarTime));resetSolarAnimation();updateSun();refreshGroundZones();};
for(const el of [timeSlider,latSlider,solarDate,solarMode])el.addEventListener('input',()=>{resetSolarAnimation();updateSun();refreshGroundZones();});
function advanceSolarTime(seconds){if(!animateSolarTime||document.hidden)return;solarElapsed+=seconds;const [min,max]=loopBounds(),hour=min+((solarStart-min+solarElapsed/10)%(max-min)),next=Math.min(23.95,Math.round(hour*20)/20);if(Math.abs(next-Number(timeSlider.value))>.001){timeSlider.value=String(next);updateSun();refreshGroundZones();}}
function clockFmt(h){const m=(Math.round(h*60)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
let shadowSolarKey='';
function updateSun(){requestRender();const hour=Number(timeSlider.value),lat=Number(latSlider.value)*Math.PI/180,{decl,noon,rise:sr,set:ss}=solarCalendar();
 const ha=(hour-noon)*15*Math.PI/180;const sinAlt=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha);const alt=Math.asin(THREE.MathUtils.clamp(sinAlt,-1,1));
 const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))+Math.PI;
 const horizontal=Math.max(.08,Math.cos(alt));const dir=new THREE.Vector3(Math.sin(az)*horizontal,Math.sin(alt),Math.cos(az)*horizontal).normalize();
 sun.target.position.set(45,0,8);sun.position.copy(dir.clone().multiplyScalar(130).add(sun.target.position));scene.add(sun.target);const elevation=alt*180/Math.PI,day=THREE.MathUtils.smoothstep(elevation,-6,25),twilight=THREE.MathUtils.smoothstep(elevation,-12,0),direct=THREE.MathUtils.smoothstep(elevation,0,30);sun.intensity=2.5*direct*Math.max(.25,Math.sin(alt));sun.castShadow=elevation>0;const shadowKey=[dir.x,dir.y,dir.z,sun.castShadow].join('|');if(sun.castShadow&&shadowSolarKey!==shadowKey){shadowSolarKey=shadowKey;invalidateShadows();}sun.color.set(0xff9a57).lerp(new THREE.Color(0xfff1d9),day);ambient.intensity=.025+.18*twilight+1.345*day;ambient.color.set(0x667eae).lerp(new THREE.Color(0xe7f0f0),day);scene.environmentIntensity=.008+.292*day;scene.backgroundIntensity=.018+.632*day;renderer.toneMappingExposure=.45+.43*day;const skyColor=new THREE.Color(0x101a35).lerp(new THREE.Color(0xb9cbd0),day);scene.fog.color.copy(skyColor);skyMat.color.copy(skyColor);if(scene.background?.isColor)scene.background.copy(skyColor);
 const phase=hour<sr?(elevation>-12?'Dawn':'Night'):hour>ss?(elevation>-12?'Dusk':'Night'):'Daylight',p=THREE.MathUtils.clamp((hour-sr)/(ss-sr),0,1),clockSun=document.querySelector('#clockSun');clockSun.setAttribute('cx',12+156*p);clockSun.setAttribute('cy',61-194*p*(1-p));clockSun.setAttribute('visibility',elevation>=-.833?'visible':'hidden');document.querySelector('#clockMoon').setAttribute('visibility',elevation<-.833?'visible':'hidden');document.querySelector('#clockSky').setAttribute('fill','#'+skyColor.getHexString());document.querySelector('#clockTime').textContent=clockFmt(hour);document.querySelector('#clockPhase').textContent=phase;document.querySelector('#clockRise').textContent='↑ '+clockFmt(sr);document.querySelector('#clockSet').textContent='↓ '+clockFmt(ss);
 document.querySelector('#timeLabel').textContent=String(Math.floor(Math.round(hour*60)/60)).padStart(2,'0')+':'+String(Math.round(hour*60)%60).padStart(2,'0');
 document.querySelector('#latLabel').textContent=Number(latSlider.value).toFixed(2)+'° '+(Number(latSlider.value)>=0?'N':'S');document.querySelector('#solarAlt').textContent='Sun '+Math.round(alt*180/Math.PI)+'°';
 // Deterministic synthetic clear-sky irradiance and seasonal microclimate, not weather observations.
 const date=solarDate.value||'2026-06-21',d=new Date(date+'T12:00:00Z'),year=d.getUTCFullYear(),doy=(d-Date.UTC(year,0,1,12))/86400000+1,season=(1+Math.cos(2*Math.PI*(doy-205)/365.2425))/2;
 const daylight=Math.max(0,Math.sin(alt)),irradiance=daylight>0?1090*Math.pow(daylight,1.25):0,uv=daylight>0?Math.min(12,12*Math.pow(daylight,1.7)):0;
 // Minimum near sunrise, maximum roughly three hours after solar noon; continuous across midnight.
 const peak=noon+3,elapsed=(hour-sr+24)%24,span=peak-sr,thermal=elapsed<=span?.5-.5*Math.cos(Math.PI*elapsed/span):.5+.5*Math.cos(Math.PI*(elapsed-span)/(24-span));
 const base=14+11*season+(10-2*season)*thermal,exposure=irradiance/1090,under=base,between=base+5*exposure;
 const clampRH=v=>Math.round(Math.max(25,Math.min(99,v))),rhUnder=clampRH(88+6*season-(22+5*season)*thermal),rhBetween=clampRH(rhUnder-17*exposure);const fmt=t=>metricUnits?t.toFixed(1)+'°C':Math.round(t*1.8+32)+'°F';
 document.querySelector('#clockIrr').textContent=Math.round(irradiance)+' W/m²';document.querySelector('#irrFill').style.width=(100*exposure).toFixed(1)+'%';document.querySelector('#clockUV').textContent=uv.toFixed(1);document.querySelector('#clockSunClimate').textContent=fmt(between)+' · '+rhBetween+'% RH';document.querySelector('#clockShadeClimate').textContent=fmt(under)+' · '+rhUnder+'% RH';
 document.querySelector('#underTemp').textContent=fmt(under);document.querySelector('#betweenTemp').textContent=fmt(between);document.querySelector('#underRH').textContent=rhUnder+'% RH';document.querySelector('#betweenRH').textContent=rhBetween+'% RH';
 const sunF=Math.round(between*1.8+32),shadeF=Math.round(under*1.8+32);
 for(const [shaded,label] of climateTemplates){const map=label.material.map;const t=shaded?shadeF:sunF,rh=shaded?rhUnder:rhBetween,dt=metricUnits?Number(((shaded?under-between:between-under)).toFixed(1)):t-(shaded?sunF:shadeF),dr=rh-(shaded?rhBetween:rhUnder);const other=shaded?'under sunlight':'under shade';map.userData.climate=true;map.userData.labelText=(shaded?'Shade':'Sun')+' · '+fmt(shaded?under:between)+' · '+rh+'% RH';map.userData.comparison=(dt===0?'Same temperature':(metricUnits?Math.abs(dt).toFixed(1)+'°C':Math.abs(dt)+'°F')+' '+(dt>0?'hotter':'cooler'))+' · '+(dr===0?'same RH':Math.abs(dr)+' pp '+(dr>0?'more humid':'drier'))+' compared with '+other;map.userData.comparisonColor=shaded?'#9be3b5':'#ffad91';drawClimateLabel(map);}

 }
updateSun();requestAnimationFrame(refreshGroundZones);
const unitsButton=document.querySelector('#units');const dimensionsOriginal=measurePanel.innerHTML;const clearanceNode=document.querySelector('#hud .muted:last-child');const clearanceOriginal=clearanceNode.textContent;unitsButton.onclick=()=>{metricUnits=!metricUnits;unitsButton.textContent=metricUnits?'Units: m / °C':'Units: ft / °F';unitsButton.setAttribute('aria-pressed',String(metricUnits));measurePanel.innerHTML=unitText(dimensionsOriginal);clearanceNode.textContent=metricUnits?'Ground clearance: 0.61–2.14 m · Row length: 30.48 m':clearanceOriginal;speedControl.oninput();updateSun();const maps=new Set();measurementGroup.traverse(o=>{const m=o.material?.map;if(m?.userData?.labelText&&!m.userData.climate)maps.add(m);});for(const map of maps){const c=map.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=labelBackground();g.beginPath();g.roundRect(4,4,504,92,16);g.fill();g.font='bold 30px Arial, sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText(unitText(map.userData.labelText),256,64,490);map.needsUpdate=true;}};
// Reveal only after managed assets, plant instancing and initial GPU preparation.
// All building/worker/panel geometry is static. Batch repeated opaque parts by spatial tile.
function batchStaticMeshes(){
 scene.updateMatrixWorld(true);
 const groups=new Map();
 scene.traverseVisible(o=>{
  if(previewHardware.includes(o)||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.material.transparent||o.material===truckPaint||o.geometry.morphAttributes.position||o.matrixWorld.determinant()<=0||o===skyMesh||o===ground)return;
  let parent=o.parent;while(parent&&parent!==scene){if(parent===permanentBay||parent===portableBay||parent===serviceBay||parent===measurementGroup||parent===groundLegends)return;parent=parent.parent;}
  const pos=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,Math.floor(pos.x/24),Math.floor(pos.z/24)].join('|');
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
 });
 const instanceGroup=items=>{const first=items[0],m=new THREE.InstancedMesh(first.geometry,first.material,items.length);
  items.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.instanceMatrix.needsUpdate=true;m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;m.computeBoundingSphere();
  for(const o of items)o.parent.remove(o);scene.add(m);};
 const leftovers=new Map();
 for(const items of groups.values()){
  if(items.length>=3){instanceGroup(items);continue;}
  for(const o of items){const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join('|');if(!leftovers.has(key))leftovers.set(key,[]);leftovers.get(key).push(o);}
 }
 for(const items of leftovers.values())if(items.length>=2)instanceGroup(items);
 invalidateShadows();
}
let ready=false;
async function prepareView(){
 while(!assetsFinished||!introPlantsReady){await new Promise(r=>setTimeout(r,100));}
 loadBar.value=88;loadStage.textContent='Preparing graphics: building the scene…';
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 refreshGroundZones();updatePlantLOD(true);batchStaticMeshes();initNature();scene.updateMatrixWorld(true);
 const textures=new Set();scene.traverseVisible(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const v of Object.values(m))if(v?.isTexture)textures.add(v);});for(const m of plantBillboardMaterials)if(m.map)textures.add(m.map);if(scene.environment)textures.add(scene.environment);if(scene.background?.isTexture)textures.add(scene.background);
 loadStage.textContent='Preparing graphics: uploading textures…';let i=0;for(const t of textures){renderer.initTexture(t);loadBar.value=88+6*(++i)/textures.size;if(i%8===0)await new Promise(r=>requestAnimationFrame(r));}
 loadStage.textContent='Preparing graphics: compiling shaders and shadows…';
 const plantWarmup=new THREE.Group(),seenPlantMaterial=new Set();
 for(const tile of plantTiles){for(let i=0;i<tile.materials.length;i++){const material=tile.materials[i];if(seenPlantMaterial.has(material)||(i===4&&!plantBillboardReady[tile.species]))continue;seenPlantMaterial.add(material);const m=new THREE.InstancedMesh(tile.geometries[i],material,1);m.setMatrixAt(0,new THREE.Matrix4());m.castShadow=true;m.receiveShadow=true;plantWarmup.add(m);}}
 scene.add(plantWarmup);if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);scene.remove(plantWarmup);
 for(const m of plantWarmup.children)m.dispose();
 loadBar.value=98;loadStage.textContent='Preparing graphics: first frame…';await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 renderer.render(scene,camera);renderer.getContext().finish();
 loadBar.value=100;loadStage.textContent='Environment ready — 100%';
 const screen=document.getElementById('loadingScreen');
 const detail=document.getElementById('loadDetail');detail.textContent='Press any key or tap anywhere to explore';document.getElementById('loadingStatus').classList.add('ready');if(assetErrors||failed)detail.textContent+=' (Some assets failed to load; fallbacks are in use.)';
 if(groundOverlay.visible)zoneButton.click();if(!animateSolarTime)animateTimeButton.click();restore();
 byId('guide').innerHTML='Guided tour<small>18 cards · 8 min 13 s</small>';
 byId('explore').innerHTML='Explore freely<small>Self-paced</small>';
 const guided=await new Promise(resolve=>{
  function choose(e){
   if(e.type==='keydown'&&(e.repeat||e.key==='Tab'||e.key==='Shift'||e.ctrlKey||e.metaKey||e.altKey))return;
   const choice=e.target.closest?.('button')?.id;const guide=choice==='guide'&&(e.type==='click'||['Enter',' '].includes(e.key));
   e.preventDefault();e.stopImmediatePropagation();
   window.removeEventListener('keydown',choose,true);screen.removeEventListener('click',choose,true);
   if(!guide&&matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()?.catch(()=>{});
   resolve(guide?choice:null);
  }
  window.addEventListener('keydown',choose,true);screen.addEventListener('click',choose,true);
 });
 for(const k of Object.keys(keys))keys[k]=false;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 for(const u of Object.values(ASSET))if(u.startsWith('blob:'))URL.revokeObjectURL(u);document.body.classList.remove('loading');document.getElementById('app').inert=false;document.getElementById('loadingScreen').hidden=true;ready=true;if(guided==='guide')startLesson();last=performance.now();if(assetErrors||failed)status.textContent+=' · Some assets failed to load';requestAnimationFrame(animate);
}
document.addEventListener("visibilitychange",()=>{last=performance.now();frameMean=1/60;requestRender();});
document.addEventListener('click',requestRender,true);document.addEventListener('input',requestRender,true);document.addEventListener('change',requestRender,true);
// Distance along the unrounded rectangle, in feet. Ease through each bend.
const tourButton=document.querySelector('#autoTour'), finishPanel=document.querySelector('#finishTour');
let tour=false,tourTime=0;
function tourPos(s){
 const ramp=x=>x<=-4?0:x>=4?x:(x+4)**2/16;
 const exit=ramp(s-145);
 const stepBack=2.7*(THREE.MathUtils.smoothstep(s,146,156)-THREE.MathUtils.smoothstep(s,156,169));
 // Come closer to the facilities on the clear shoulder.
 const shoulder=7*(THREE.MathUtils.smoothstep(s,166,189)-THREE.MathUtils.smoothstep(s,216,241));
 return [-5+stepBack+ramp(s-37)-exit-ramp(s-182),-47+s-ramp(s-37)-exit+ramp(s-182)-shoulder];
}
// Distance, yaw and pitch. Look across the entrance, into the pump, then along the crops.
const gaze=[[0,-90,-3],[10,-127,-7],[16,-165,-9],[22,-153.435,-45],[26,-90,-62],[30,-32,-44],[35,-60,-13],[41,-90,-5],[53,-68,-15],[60,-93,-9],[70,-109,-17],[80,-90,-5],[95,-72,-19],[102,-92,-9],[116,-90,-4],
 [124,-74,-10],[132,-48,-26],[138,-17,-32],[145,33,-20],[156,90,-9],[169,24,-6],
 [181,28,-4],[192,21,-8],[200,-4,-9],[210,-5,-8],[218,-16,-11],[228,58,-5],[238,62,-7],[253,78,-4],[269,57,-2],[277,100,-3],[290,270,-3]];
function aim(s){
 const i=gaze.findIndex(p=>p[0]>=s),a=gaze[Math.max(0,i-1)],b=gaze[i];
 const t=THREE.MathUtils.smoothstep(s,a[0],b[0]);
 yaw=THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a[1],b[1],t));
 pitch=THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a[2],b[2],t));setLook();
}
const timeline=[[0,0]];let turnStart,pumpStart;
for(let i=1;i<=2900;i++){
 const s=i/10,near=(center,r)=>THREE.MathUtils.smoothstep(Math.abs(s-center),r,r+4);
 const speed=Math.min(4, ...[10,22,26,53,95,138,150].map(c=>2.5+1.5*near(c,3)),...[37,145,182,284].map(c=>3+near(c,4)));
 const dist=Math.min(Math.abs(s-156-.05),Math.abs(s-22-.05));
 // Integrate constant deceleration to rest and a matching restart.
 const t=timeline.at(-1)[0]+(dist<2.25?Math.sqrt(Math.max(0,dist+.05))-Math.sqrt(Math.max(0,dist-.05)):.1/speed);
 timeline.push([t,s]);if(s===22){pumpStart=t;timeline.push([t+3,s])}if(s===156){turnStart=t;timeline.push([t+4,s])}if([10,95,290].includes(s))timeline.push([t+1.25,s]);
}
const duration=timeline.at(-1)[0];
const sectionReadout=document.createElement('div');
sectionReadout.id='sectionReadout';sectionReadout.hidden=true;viewport.append(sectionReadout);
function sectionView(){
 sectionReadout.hidden=!(tour&&filters.structures&&tourTime>=turnStart-.4&&tourTime<turnStart+4.4);
 if(!sectionReadout.hidden&&sectionReadout.dataset.units!==String(metricUnits)){
  sectionReadout.dataset.units=String(metricUnits);
  sectionReadout.innerHTML=[['High edge',7.03],['Center',4.51],['Low edge',low],['Footprint',projection]].map(([label,value])=>'<span>'+label+'<b>'+unitText(value.toFixed(2)+' ft')+'</b></span>').join('');
 }
}
function setTour(on){
 if(edu.on)endLesson();edu.complete=false;byId("goAir").hidden=true;
 if(!on)sectionReadout.hidden=true;
 finishPanel.hidden=true;
 if(on===tour)return;
 tour=on;tourButton.textContent=on?'Stop tour':'Guided tour';tourButton.setAttribute('aria-pressed',String(on));
 crosshair.style.display=on?'none':'block';
 if(on){
  document.exitPointerLock?.();overview=false;walk=true;applyCameraLens();prompt.style.display='none';
  tourTime=0;last=performance.now();camera.position.set(-5,playerHeight,-47);aim(0);updateLocation();
  status.textContent='Guided tour · Move to take control';
 }else{resetSolarAnimation();status.textContent='Explore freely';}
 requestRender();
}
tourButton.onclick=()=>setTour(!tour);
document.querySelector('#replay').onclick=()=>setTour(true);
document.querySelector('#resume').onclick=()=>setTour(false);
for(const el of [timeSlider,solarMode,animateTimeButton])el.addEventListener(el===animateTimeButton?'click':'input',()=>setTour(false),true);
renderer.domElement.addEventListener('pointerdown',()=>setTour(false));
pad.addEventListener('pointerdown',()=>setTour(false));
document.addEventListener('keydown',e=>{if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','escape'].includes(e.key.toLowerCase()))setTour(false)});
function stepTour(dt){
 if(!tour||document.hidden)return;
 tourTime=Math.min(duration,tourTime+dt);
 let lo=0,hi=timeline.length-1;
 while(hi-lo>1){const m=(hi+lo)>>1;if(timeline[m][0]<tourTime)lo=m;else hi=m}
 const [t0,s0]=timeline[lo],[t1,s1]=timeline[hi],s=THREE.MathUtils.lerp(s0,s1,(tourTime-t0)/(t1-t0));
 const [x,z]=tourPos(s);moveWithCollision(x-camera.position.x,z-camera.position.z);
 aim(s);sectionView();updateLocation();
 if(tourTime>=duration){setTour(false);finishPanel.hidden=false}
}

// Smooth camera time independently of real-time weather. Discard long stalls
// instead of carrying a backlog into the next turn. A stable cadence passes unchanged.
let frameMean=1/60,lessonTravel=false;
function cameraSeconds(dt){
 if(dt<=0)return 0;
 const capped=Math.min(dt,.05,frameMean*(edu.on&&lessonTravel?1.22:1.65));
 frameMean+=.27*(capped-frameMean);
 return frameMean;
}
function animate(now){
 requestAnimationFrame(animate);
 if(document.hidden)return;
 const elapsed=Math.max(0,(now-last)/1000);last=now;
 const step=cameraSeconds(elapsed),dt=Math.min(.04,step);
 if(edu.on)runLesson(step);else if(tour)stepTour(step);else advanceSolarTime(Math.min(elapsed,1));

 if(walk&&!overview&&!edu.on){let f=0,s=0;if(keys.w||keys.arrowup)f+=1;if(keys.s||keys.arrowdown)f-=1;if(keys.d||keys.arrowright)s+=1;if(keys.a||keys.arrowleft)s-=1;f-=joy.y;s+=joy.x;const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}const speed=moveSpeed*dt;if(f||s){const x=camera.position.x,z=camera.position.z;moveWithCollision((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);if(x!==camera.position.x||z!==camera.position.z){updateLocation();requestRender();}}}
 nature(now);
 if(renderDirty){if(walk&&!overview&&((edu.on&&!edu.paused&&lessonTravel)||tour||keys.w||keys.s||keys.a||keys.d||keys.arrowup||keys.arrowleft||keys.arrowright||keys.arrowdown||joy.x||joy.y))adapt(elapsed);
 skyLayer.material.uniforms.light.value=Math.min(1,ambient.intensity/1.4);filterMarks();updatePlantLOD();renderer.render(scene,camera);renderDirty=false;}}
function resize(){const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;applyCameraLens();}
if(new URLSearchParams(location.search).has('debug')){window.__dbg={cameraSeconds,adapt,get marks(){return marks},formats,duration,turnStart,pumpStart,tourPos,stepTour,get elapsed(){return tourTime},camera,scene,renderer,isWalkable,requestRender,
 setPose:(x,y,z,yw,pt)=>{overview=false;walk=true;camera.position.set(x,y,z);yaw=yw;pitch=pt;setLook();updateLocation();},
 pos:()=>camera.position.toArray(),yaw:()=>yaw,
 sunState:()=>[...sun.position.toArray().map(v=>v.toFixed(3)),sun.intensity.toFixed(4),ambient.intensity.toFixed(4),renderer.toneMappingExposure.toFixed(4),sun.castShadow].join(','),
 labelTexts:()=>{const a=[];measurementGroup.traverse(o=>{const m=o.material?.map;if(m?.userData?.labelText)a.push(m.userData.climate?m.userData.labelText+'/'+m.userData.comparison:unitText(m.userData.labelText))});return a.join('\n')},
 signature:()=>{let meshes=0,inst=0,verts=0,mats=new Set(),texs=new Set();scene.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isLine)return;meshes++;inst+=o.isInstancedMesh?o.count:1;verts+=o.geometry.attributes.position.count;for(const m of [].concat(o.material)){mats.add(m.type+m.color?.getHexString());for(const v of Object.values(m))if(v?.isTexture)texs.add(v.image?.width+'x'+v.image?.height)}});return {meshes,inst,verts,materialKinds:mats.size,textureSizes:[...texs].sort().join(' ')}}
};}
const breeze={value:0};
let rain,skyLayer;
function surface(material,key,vertex,fragment){
 material.customProgramCacheKey=()=>key;
 material.onBeforeCompile=s=>{
  s.uniforms.uTime=breeze;
  s.vertexShader='uniform float uTime; varying vec3 vLocal;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLocal=position;\n'+vertex);
  s.fragmentShader='varying vec3 vLocal;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fragment);
 };material.needsUpdate=true;
}
function initNature(){
 const leafMaterials=new Set();
 for(const tile of plantTiles)for(const m of tile.materials.slice(0,4))leafMaterials.add(m);
 for(const m of leafMaterials)surface(m,'leafWind',`
 #ifdef USE_INSTANCING
 vec3 wp=(instanceMatrix*vec4(transformed,1.)).xyz;
 float id=dot(instanceMatrix[3].xz,vec2(12.37,8.62));
 float top=max(0.,wp.y-.83);
 vec3 wave=vec3(.044*sin(uTime*1.7+wp.x*.39+wp.z*.58)+.014*sin(uTime*3.2+id),.075*sin(id),.022*cos(uTime*1.3+wp.z*.41));
 transformed+=inverse(mat3(instanceMatrix))*(wave*top);
 vLocal=vec3(id,wp.y,wp.x);
 #endif`,`
 float variation=sin(vLocal.x)*smoothstep(.84,1.3,vLocal.y);
 diffuseColor.rgb*=1.+vec3(.105,.062,-.05)*variation;`);
 // Recolor the red petals by line, preserving leaf, stem and pot colors at all detail levels.
 const bloomMaterials=new Set();
 for(const tile of plantTiles)if(tile.species===1)for(const m of tile.materials)bloomMaterials.add(m);
 for(const m of bloomMaterials){
  const previous=m.onBeforeCompile,baseKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>baseKey+'-hibiscus-line';
  m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer);
   shader.vertexShader='varying float flowerLine, flowerHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   flowerLine=0.; flowerHeight=position.y;
   #ifdef USE_INSTANCING
    float rowZ=instanceMatrix[3].z;
    flowerLine=floor(mod(rowZ+34.5,26.)/2.);
   #endif`);
   shader.fragmentShader='varying float flowerLine, flowerHeight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 cFlower=diffuseColor.rgb;
   float isPetal=smoothstep(.85,1.1,flowerHeight)*smoothstep(.045,.16,cFlower.r)*smoothstep(.12,.48,(cFlower.r-2.4*cFlower.g)/max(.001,cFlower.r));
   vec3 hue=flowerLine<.5?vec3(1.37,.72,.045):flowerLine<1.5?vec3(1.45,.26,.55):vec3(1.18,.025,.065);
   diffuseColor.rgb=mix(cFlower,hue*cFlower.r,isPetal);`);
  };
  m.needsUpdate=true;
 }
 surface(steel,'agedZinc','',`
 float pitting=fract(sin(dot(floor(vLocal*54.),vec3(33.3,47.1,9.8)))*845.1);
 diffuseColor.rgb*=mix(vec3(.66,.59,.48),vec3(.99),smoothstep(.0,.15,pitting))*(.95+.045*sin(vLocal.y*4.+vLocal.z));`);
 surface(workerMaterial,'textile',`
 float chest=smoothstep(2.8,4.1,position.y)*(1.-smoothstep(4.1,4.8,position.y));
 transformed.z+=.012*chest*sin(uTime*1.8+modelMatrix[3].x)*max(0.,1.-abs(position.x)*1.7);`,`
 float weave=sin(vLocal.y*147.)*sin(vLocal.x*138.+vLocal.z*90.);
 float folds=sin(vLocal.y*24.+vLocal.x*6.+sin(vLocal.z*5.));
 diffuseColor.rgb*=.982+.028*weave+.036*folds;
 diffuseColor.rgb*=mix(vec3(.77,.68,.59),vec3(1.),smoothstep(.0,.7,vLocal.y));`);
 printVests();
 const c=document.createElement('canvas');c.width=c.height=96;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'rgba(10,7,3,.69)');g.addColorStop(.42,'rgba(12,8,5,.43)');g.addColorStop(1,'rgba(15,9,4,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 const spots=plantLocations.flat().map(([x,z])=>[x,z,1.41,1.41]);
 for(const w of workerVisuals)spots.push([w.x,w.z,2.55,w.pose==='kneel'?3.55:2.3]);
 spots.push([40.5,-68,10.6,20]);
 for(const x of [37.5,43.5])for(const z of [-73,-63])spots.push([x,z,2.4,3.1]);
 const contact=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}),spots.length);
 spots.forEach(([x,z,w,h],i)=>{const o=new THREE.Object3D();o.rotation.x=-Math.PI/2;o.position.set(x,z<-36?roadSurfaceY+.009:-.029,z);o.scale.set(w,h,1);o.updateMatrix();contact.setMatrixAt(i,o.matrix)});
 rememberLine(contact,spots.map((_,j)=>j),spots);contact.renderOrder=2;scene.add(contact);
 // Paired tread marks with irregular gaps on the access road.
 const tracks=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.61),new THREE.MeshBasicMaterial({color:0x482f1b,transparent:true,opacity:.122,depthWrite:false}),520);
 let n=0;
 for(let i=0;i<260;i++)for(const side of [-1,1]){
  if(Math.sin(i*5.517)<-.66)continue;
  const o=new THREE.Object3D();o.position.set(-9+i*.445,roadSurfaceY+.008,-47+side*2.85+.37*Math.sin(i*.03));o.rotation.set(-Math.PI/2,0,.24*side);o.updateMatrix();tracks.setMatrixAt(n++,o.matrix);
 }
 tracks.count=n;tracks.renderOrder=2;scene.add(tracks);
 const cloud=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,uniforms:{t:breeze,light:{value:1}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float t,light;
 float hash(vec2 a){return fract(sin(dot(a,vec2(37.17,51.36)))*14258.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(dir);if(v.y<.01)discard;
 vec2 p=v.xz/(v.y+.15)*2.2+vec2(.012*t,.003*t);
 float f=.53*noise(p)+.27*noise(p*2.1)+.14*noise(p*4.3)+.06*noise(p*9.);
 float a=smoothstep(.51,.74,f);
 gl_FragColor=vec4(mix(vec3(.11,.32,.58),vec3(.92,.95,1.),a)*light,(.14+.45*a)*smoothstep(.01,.27,v.y)*light);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 skyLayer=new THREE.Mesh(new THREE.SphereGeometry(390,32,16),cloud);skyLayer.renderOrder=-10;scene.add(skyLayer);
 rain=new THREE.InstancedMesh(new THREE.SphereGeometry(.023,5,4),new THREE.MeshBasicMaterial({color:0xade6ff,transparent:true,opacity:.8}),plantLocations.flat().length);
 rain.frustumCulled=false;scene.add(rain);rain.visible=false;
}
let fxTime=0,fxLast=0;
function nature(now){
 if(!moving&&!watering){rain.visible=false;return}
 if(now-fxLast<(graphicsQuality==='performance'?80:40)&&!renderDirty)return;
 const dt=Math.min(.2,(now-fxLast)/1000);fxLast=now;fxTime+=dt;
 if(moving)breeze.value+=dt;
 rain.visible=watering;
 if(watering){
  let i=0;const m=new THREE.Matrix4();
  for(const locs of plantLocations)for(const [x,z] of locs){
   if((x-camera.position.x)**2+(z-camera.position.z)**2>24**2)continue;
   const u=(fxTime*1.8+x*.23+z*.67)%1+1,v=u%1;
   m.makeScale(1,1.65,1);m.setPosition(x+.37+.19*v,.69+.12*v-.66*v*v,z);rain.setMatrixAt(i++,m);
  }rain.count=i;rain.instanceMatrix.needsUpdate=true;
 }
 requestRender();
}
let audioCtx;
bySound();
function bySound(){
 const button=document.getElementById('sound');
 button.onclick=async()=>{
  if(!audioCtx){
   const a=audioCtx=new AudioContext(),buffer=a.createBuffer(1,a.sampleRate*6,a.sampleRate),samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   for(const [hz,gain] of [[470,.033],[6400,.004]]){
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),volume=a.createGain();
    src.buffer=buffer;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=hz>1000?15:.76;volume.gain.value=gain;
    const wave=a.createOscillator(),depth=a.createGain();wave.frequency.value=hz>1000?5.1:.13;depth.gain.value=gain*.48;wave.connect(depth).connect(volume.gain);wave.start();
    src.connect(filter).connect(volume).connect(a.destination);src.start();
   }
   setInterval(()=>{
    if(a.state!=='running'||sun.intensity<.2||Math.random()>.56)return;
    for(let i=0;i<3;i++){
     const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+i*.21;
     o.frequency.setValueAtTime(1850+i*175,t);o.frequency.exponentialRampToValueAtTime(2800-i*90,t+.11);
     v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.011,t+.025);v.gain.linearRampToValueAtTime(0,t+.15);
     o.connect(v).connect(a.destination);o.start(t);o.stop(t+.16);
    }
   },4800);
  }
  const on=button.getAttribute('aria-pressed')!=='true';await (on?audioCtx.resume():audioCtx.suspend());
  button.setAttribute('aria-pressed',String(on));button.textContent=on?'Sound on':'Sound off';
 };
 document.addEventListener('visibilitychange',()=>{if(audioCtx&&button.getAttribute('aria-pressed')==='true')document.hidden?audioCtx.suspend():audioCtx.resume()});
}

const byId=id=>document.getElementById(id),drawer=byId('drawer'),clockBox=byId('solarClock'),prefsKey='solar-nursery.34';
let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefsKey))||{}}catch{}
let mode='Inspect',autoQuality=true,moving=!matchMedia('(prefers-reduced-motion: reduce)').matches,watering=false;
const filters={structures:true,outlines:true,weather:false,proximity:true};
const icons={menu:'M3 6h18M3 12h18M3 18h18',cleanToggle:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',settingsToggle:'M2 6h6m4 0h10M2 18h11m4 0h5M8 3h4v6H8zM13 15h4v6h-4z'};
const quick=byId('quick'),menu=document.createElement('button');menu.id='menu';
quick.append(tourButton,menu);
drawer.append(byId('controls'));
for(const id of ['settingsToggle','dimensionsToggle','overview','reset'])byId('navTools').append(byId(id));
byId('settingsToggle').textContent='Settings';
for(const [id,title] of [['menu','Tools'],['cleanToggle','Immersive view']]){
 const b=byId(id);b.title=title;b.setAttribute('aria-label',title);
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
}
function closeTools(){drawer.hidden=true;menu.setAttribute('aria-expanded','false')}
function closeAll(){closeTools();document.body.classList.remove('settings');measurePanel.style.display='none';byId('dimensionsToggle').setAttribute('aria-expanded','false')}
menu.onclick=()=>{const open=drawer.hidden;closeAll();drawer.hidden=!open;menu.setAttribute('aria-expanded',String(open));document.exitPointerLock?.()};
byId('dismiss').onclick=closeTools;
byId('cleanToggle').onclick=()=>{closeAll();document.body.classList.toggle('clean')};
for(const id of ['overview','reset','dimensionsToggle','settingsToggle','autoTour'])byId(id).addEventListener('click',closeTools);
const closeInfo=document.createElement('button');closeInfo.textContent='×';closeInfo.setAttribute('aria-label','Close dimensions');closeInfo.onclick=closeAll;
function infoClose(){measurePanel.prepend(closeInfo)}
infoClose();unitsButton.addEventListener('click',infoClose);
renderer.domElement.addEventListener('pointerdown',closeAll);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
byId('full').disabled=!document.fullscreenEnabled;
byId('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{byId('full').textContent='Unavailable'}};
document.addEventListener('fullscreenchange',()=>byId('full').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen');
clockBox.tabIndex=0;clockBox.role='button';clockBox.title='Solar conditions';
clockBox.onclick=()=>clockBox.setAttribute('aria-expanded',String(clockBox.classList.toggle('expanded')));
clockBox.onkeydown=e=>{if(['Enter',' '].includes(e.key))clockBox.click()};
const choices=[...document.querySelectorAll('[data-mode]')];
function syncFilters(){
 for(const b of choices)b.setAttribute('aria-pressed',String(mode===b.dataset.mode));
 for(const k in filters)byId(k).setAttribute('aria-pressed',String(filters[k]));
 setMeasurements(filters.structures||filters.outlines||filters.weather);requestRender();
}
function changeMode(name){
 closeAll();mode=name;filters.structures=filters.outlines=mode==='Inspect';filters.weather=mode==='Analyze';
 if(groundOverlay.visible!==filters.weather)zoneButton.onclick();
 clockBox.classList.toggle('expanded',filters.weather);clockBox.setAttribute('aria-expanded',String(filters.weather));syncFilters();
}
for(const b of choices)b.onclick=()=>changeMode(b.dataset.mode);
for(const k in filters)byId(k).onclick=()=>{filters[k]=!filters[k];if(k!=='proximity')mode=filters.structures||filters.outlines?'Inspect':filters.weather||groundOverlay.visible?'Analyze':'Explore';syncFilters()};
zoneButton.addEventListener('click',()=>{if(!measurementGroup.visible){mode=groundOverlay.visible?'Analyze':'Explore';syncFilters()}});
const marks=[];
for(const o of measurementGroup.children){
 const kind=o.userData.kind||'weather',anchor=o.userData.anchor||o.position;
 marks.push({o,kind,anchor});
}
function filterMarks(){
 if(!measurementGroup.visible)return;
 if(edu.on){
  for(const {o,kind,anchor} of marks){
   const i=edu.index,d=camera.position.distanceTo(anchor);
   o.visible=i===4&&kind==='outlines'&&d<22;
  }return;
 }
 for(const {o,kind,anchor} of marks)o.visible=filters[kind]&&(!filters.proximity||overview||camera.position.distanceToSquared(anchor)<(kind==='outlines'?16:kind==='weather'?36:39)**2);
}
const autoOption=new Option('Automatic','auto');graphicsSelect.prepend(autoOption);
function quality(q){
 autoQuality=q==='auto';graphicsQuality=autoQuality?(matchMedia('(pointer:coarse)').matches?'balanced':'high'):q;
 applyGraphicsQuality();if(autoQuality)showAuto();
}
function showAuto(){graphicsSelect.value='auto';qualityHint.textContent='Automatic · '+graphicsQuality+' · '+Math.round(renderer.getPixelRatio()/devicePixelRatio*100)+'% resolution'}
graphicsSelect.onchange=()=>quality(graphicsSelect.value);
let samples=0,totalTime=0,fast=0;
let pendingTourQuality=null;
function adapt(dt){
 if(!autoQuality||dt<=0||document.hidden)return;
 totalTime+=Math.min(1,dt);samples++;
 if(totalTime<3||samples<6)return;
 const fps=samples/totalTime;totalTime=samples=0;
 fast=fps>52?fast+1:0;
 if(edu.on&&fps<24&&lessonTravel){pendingTourQuality=fps;return}
 adjustQuality423(fps)
}
function adjustQuality423(fps){
 const levels=['performance','balanced','high'],idx=levels.indexOf(graphicsQuality);
 if(fps<24||(!edu.on&&fast>=3)){
  const next=levels[THREE.MathUtils.clamp(idx+(fps<24?-1:1),0,2)];
  if(next!==graphicsQuality){graphicsQuality=next;applyGraphicsQuality()}
  else if(idx===0&&fps<24&&renderer.getPixelRatio()>.76){renderer.setPixelRatio(.75);requestRender()}
  fast=0;showAuto();
 }
}
function refreshEffects(){
 for(const [id,v,title] of [['motion',moving,'Motion'],['water',watering,'Drippers']]){
  byId(id).setAttribute('aria-pressed',String(v));byId(id).textContent=title+(v?' on':' off');
 }
 requestRender();
}
byId('motion').onclick=()=>{moving=!moving;refreshEffects()};
byId('water').onclick=()=>{watering=!watering;refreshEffects()};
function restore(){
 changeMode(['Analyze','Explore','Inspect'].includes(prefs.mode)?prefs.mode:'Inspect');
 if(prefs.filters)for(const k in filters)if(typeof prefs.filters[k]==='boolean')filters[k]=prefs.filters[k];
 if(typeof prefs.zones==='boolean'&&groundOverlay.visible!==prefs.zones)zoneButton.onclick();
 if(prefs.metric)unitsButton.onclick();infoClose();
 if(prefs.natural)viewLensButton.onclick();
 if(prefs.solid===false)styleButton.onclick();
 if(prefs.speed){speedControl.value=prefs.speed;speedControl.oninput()}
 if(prefs.animate===false)animateTimeButton.onclick();
 moving=prefs.moving??moving;watering=prefs.watering??false;
 quality(prefs.quality in graphicsProfiles?prefs.quality:'auto');refreshEffects();syncFilters();
}
function remember(){
 if(!ready||edu.on)return;
 try{localStorage.setItem(prefsKey,JSON.stringify({mode,filters,zones:groundOverlay.visible,metric:metricUnits,natural:lensMode==='natural',solid:solidLabels,speed:moveSpeed,animate:animateSolarTime,moving,watering,quality:graphicsSelect.value}))}catch{}
}
for(const ev of ['click','change'])byId('app').addEventListener(ev,remember);

// Integrate the same panel silhouettes as the growing-area overlay, without changing the scene clock.
function dayBudget(){
 const {decl}=solarCalendar(),lat=+latSlider.value*Math.PI/180;
 const ha0=Math.acos(THREE.MathUtils.clamp(-Math.tan(lat)*Math.tan(decl),-1,1));
 const day=24*ha0/Math.PI, samples=96, pixels=new Uint32Array(zonePixels.length);
 let shade=0,restricted=0;
 const cells=(growingEnd-growingFirst)*growingSpans.filter(Boolean).length;
 for(let k=0;k<samples;k++){
  const ha=ha0*(2*(k+.5)/samples-1);
  const y=Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha);
  const az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(lat)-Math.tan(decl)*Math.cos(lat))+Math.PI;
  const horiz=Math.max(.08,Math.sqrt(Math.max(0,1-y*y)));
  paintBeds({x:Math.sin(az)*horiz,y,z:Math.cos(az)*horiz},pixels);
  for(const c of pixels){if(c===zoneBlue)shade++;else if(c===zoneRed)restricted++}
 }
 const blocked=restricted/(samples*cells),dark=shade/(samples*cells),sunny=1-dark-blocked;
 const pots=plantLocations.reduce((n,line)=>n+line.length,0),area=cells/4,perRow=pots/rows.length;
 const scale=43560/area,dayHours=n=>(day*n/(1-blocked)).toFixed(1)+' h';
 const a=n=>(n*43560*(metricUnits?.09290304:1)).toLocaleString('en-US',{maximumFractionDigits:0})+(metricUnits?' m²':' ft²');
 const pct=n=>(n*100).toFixed(1)+'%';
 const date=new Date((solarDate.value||'2026-06-21')+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
 const pot=metricUnits?'25.4 cm':'10 in';
 const label=date+' · '+Number(latSlider.value).toFixed(2)+'° N';
 const sunPct=Math.round(100*sunny),redPct=Math.round(100*blocked);
 return {
 perRow,pot,total:Math.round(pots*scale).toLocaleString('en-US'),sunPct,redPct,shadePct:100-sunPct-redPct,
 light:rowFact('Sun · usable ground',dayHours(sunny))+rowFact('Panel shade · usable ground',dayHours(dark))+rowFact('Restricted land',pct(blocked))+'<small>'+label+' · Clear-sky model</small>',
 capacity:rowFact('Pots in the block',pots)+rowFact('Pots per production acre','≈ '+Math.round(pots*scale).toLocaleString('en-US'))+rowFact('One pot circle',unitText((Math.PI*(5/12)**2).toFixed(3)+' ft²')),
 more:'<h4>One production acre · daylight average</h4>'+rowFact('Sun · '+pct(sunny),a(sunny))+rowFact('Shade · '+pct(dark),a(dark))+rowFact('Low clearance · '+pct(blocked),a(blocked))+'<p>Each usable point contributes sun or shade over '+day.toFixed(1)+' hours with the sun above the horizon. The hours shown are averages across usable ground. Low clearance stays excluded all day. The model samples 96 sun positions and only panel shadows.</p><h4>Planting assumptions</h4><p>The first array holds 190 pots and each of the other three holds 192. Two positions are open for kneeling access. The block holds '+pots+' pots on '+unitText('10000 ft²')+'. Centers are '+unitText('3 ft')+' apart along a line, with '+unitText('1.7 ft')+' between philodendron lines and '+unitText('2 ft')+' between hibiscus lines.</p><p>A '+pot+' circle measures the pot rim. Including aisles and restricted strips, the layout uses '+unitText((area/pots).toFixed(2)+' ft²')+' per pot. One plant per pot gives '+pots+' plants per full cycle before losses. At this density, an acre represents '+(rows.length*scale).toFixed(1)+' equivalent 100-foot arrays, excluding facilities and roads. Mature foliage, equipment and access can reduce capacity.</p>'
 };
}

// Size the three measurement views to the viewport left free by the caption.
// Projected dashes have a constant screen width. They use the scene depth buffer.
const spanX=52.5,spanY=.055,walkX=48,walkY=.055;
const aisleInk=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,depthTest:true,depthWrite:false,transparent:true,opacity:.91,toneMapped:false}));
aisleInk.name='Aisle dimensions';aisleInk.frustumCulled=false;aisleInk.visible=false;aisleInk.renderOrder=15;scene.add(aisleInk);
const rulerBorder=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x15232c,side:THREE.DoubleSide,transparent:true,opacity:.74,depthWrite:false,toneMapped:false}));
rulerBorder.renderOrder=14;rulerBorder.frustumCulled=false;aisleInk.add(rulerBorder);
function aisleRuler(w,h,near,far,left,right){
 for(const layer of [rulerBorder,aisleInk]){
 const pad=layer===rulerBorder?.8:0;
 const coords=[];
 function ruler(x,y,a,b){
  const start=new THREE.Vector3(x,y,a).project(camera),end=new THREE.Vector3(x,y,b).project(camera);
  const dx=(end.x-start.x)*w/2,dy=(end.y-start.y)*h/2,len=Math.hypot(dx,dy);
  const point=(u,v)=>new THREE.Vector3(start.x+(dx*u-dy*v)*2/(w*len),start.y+(dy*u+dx*v)*2/(h*len),start.z+(end.z-start.z)*u/len).unproject(camera);
  function strip(l,r,t,b){
   l-=pad;r+=pad;t-=pad;b+=pad;const p=[point(l,t),point(r,t),point(r,b),point(l,b)];
   for(const j of [0,1,2,0,2,3])coords.push(...p[j].toArray());
  }
  for(let k=0;k<len;k+=10)strip(k,Math.min(k+5.5,len),-.93,.93);
  for(const k of [0,len])strip(k-1,k+1,-6,6);
 }
 ruler(spanX,spanY,left,right);ruler(walkX,walkY,near,far);if(widePreview)ruler(walkX,walkY,far,far+2);
 layer.geometry.dispose();layer.geometry=new THREE.BufferGeometry();
 layer.geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));}
 aisleInk.visible=true;
}

function measurementView(s,w,h,portrait){
 const left=portrait?0:Math.min(355,.39*w)+32;
 const center=(w+left)/2,cy=h*(portrait?.354:.5);
 const available=w-left;
 for(const [stop,range,angle,tilt,dist,span] of [[156,11,90,0,5.7,17.3]]){
  const b=s<=156?ease(s,128,156):1-ease(s,156,196);
  if(!b)continue;
  const focal=Math.min(available*dist/span,h*(portrait?.36:.75));
  const fov=2*Math.atan(h/(2*focal))*180/Math.PI;
  camera.fov=THREE.MathUtils.lerp(camera.fov,fov,b);
  const v=camera.view,dy=stop===156?1.85*focal/dist:0;
  camera.setViewOffset(w,h,THREE.MathUtils.lerp(v.offsetX,w/2-center,b),THREE.MathUtils.lerp(v.offsetY,h/2-cy+dy,b),w,h);
 }
}
function measurementPins(i){
 const host=learnUI.lessonPins,w=viewport.clientWidth,h=viewport.clientHeight;
 const phase=edu.part;
 const key=[i,phase,widePreview,w,h,metricUnits,solidLabels,timeSlider.value].join('/');
 if(host.childElementCount&&host.dataset.layout===key)return;
 const project=(x,y,z)=>{
  const p=new THREE.Vector3(x,y,z).project(camera);
  return [(1+p.x)*w/2,(1-p.y)*h/2];
 };
 const side=w<=720&&w<h?0:learnUI.lesson.getBoundingClientRect().right+9;
 const f=Math.min(w<520?12:14,Math.max(10,(w-side-52)/23));
 let svg='',tags='';
 function tag(x,y,str,angle=0,size=f){
  const width=str.length*.565*size+18;
  const a=angle*Math.PI/180;
  const m=Math.abs(Math.cos(a))*width*.5+Math.abs(Math.sin(a))*13+4;
  x=THREE.MathUtils.clamp(x,side+m,w-m);
  tags+='<g transform="translate('+x+' '+y+') rotate('+angle+')"><rect x="'+(-width/2)+'" y="-13" width="'+width+'" height="26" rx="5" fill="'+(solidLabels?'#26343b':'#26343bc9')+'"/><text text-anchor="middle" y="4.5" fill="white" font-family="Arial,sans-serif" font-weight="bold" font-size="'+size+'">'+str+'</text></g>';
 }
 function line(a,b){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=6*Math.sin(angle),dy=6*Math.cos(angle);
  svg+='<g stroke="#fff" stroke-width="1.6" style="filter:drop-shadow(0 1px 1px #14221e)"><line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke-dasharray="5 5"/>';
  for(const [x,y] of [a,b])svg+='<line x1="'+(x-dx)+'" x2="'+(x+dx)+'" y1="'+(y+dy)+'" y2="'+(y-dy)+'"/>';
  svg+='</g>';
 }
 if(i===2){
  for(const [shade,z,name] of [[true,-17.3,'Philodendron'],[false,-6,'Hibiscus']]){
   if(phase===0&&!shade)continue;
   const [x,y]=project(8,3.2,z);
   const data=byId(shade?'clockShadeClimate':'clockSunClimate').textContent;
   const delta=climateTemplates.get(shade).material.map.userData.comparison.split(' · ')[0];
   const pad=f*5.4+10,mid=(w+side)/2;
   const cx=shade?THREE.MathUtils.clamp(x,side+pad,mid-pad):THREE.MathUtils.clamp(x,mid+pad,w-pad),cy=Math.max(106,y-69);
   tag(cx,cy-25,name,0,f-1);tag(cx,cy+3,data);
   tag(cx,cy+31,delta,0,f-1);
  }
 }
 else if(i===4){
  const leftEdge=rows[0]+projection/2,rightEdge=rows[1]-projection/2;
  const near=rows[0]+5.4+5/12,far=rows[1]-13-5/12;
  const a=project(spanX,spanY,leftEdge),b=project(spanX,spanY,rightEdge);
  aisleRuler(w,h,near,far,leftEdge,rightEdge);tag((a[0]+b[0])/2,(a[1]+b[1])/2-21,unitText('Panel gap · 12 ft'));
  const A=project(walkX,walkY,near),B=project(walkX,walkY,far);
  tag((A[0]+B[0])/2,(A[1]+B[1])/2+23,unitText('Aisle · 6.77 ft'));
  if(widePreview){
   const C=project(walkX,walkY,far+2);

   tag((C[0]+B[0])/2,Math.max(B[1],C[1])+(C[0]-A[0]<202?51:23),unitText('+2 ft'));
  }
 }else{
  const L=project(100,high,-14),R=project(100,low,-28),base=project(100,0,-21)[1];
  line(L,R);
  const slope=Math.atan2(R[1]-L[1],R[0]-L[0])*180/Math.PI;
  tag((L[0]+R[0])/2,(L[1]+R[1])/2-23,unitText('Surface · 14.88 ft · 19.8°'),slope);
  for(const [z,height,txt] of [[-14,high,'7.03 ft'],[-21,low+rise/2,'4.51 ft'],[-28,low,'2 ft']]){
   const a=project(100,height,z),b=project(100,0,z);
   line(a,b);
   tag(a[0]+(z===-14?-17:17),Math.min(base-16,(a[1]+base)/2),unitText(txt),-90,f-1);
  }
  const post=project(100,0,-21)[0],edge=R[0];
  line([post,base-5],[edge,base-5]);
  tag((post+edge)/2,base-22,unitText('Low clearance · 7 ft'),0,Math.min(f-1,(edge-post-15)/11));
  line([L[0],base+25],[R[0],base+25]);tag((L[0]+R[0])/2,base+25,unitText('Footprint · 14 ft'));
 }
 host.innerHTML='<svg aria-label="Measurements" viewBox="0 0 '+w+' '+h+'">'+svg+tags+'</svg>';host.dataset.layout=key;
}

// Station distance, dwell time, tag, caption, details, icon and optional references.
const lessonStops=[
 [19,8,'Technical','Co-location of solar panels and nursery crops','The nursery shares its land with solar power generation.','Each array shares its footprint with a nursery bed. The open aisle gives crews room to reach the pots and service the irrigation lines.','M3 20V9l9-6 9 6v11H3M7 20v-6h10v6'],
 [312,11,'Safety','Water and electric shock','The pump supplies irrigation water. Keep electrical connections protected from spray and check cable insulation for damage.','For covered general industry work, electrical equipment and conductors must be suitable for wet conditions. Insulation alone cannot establish safety. Keep clear of damaged equipment and report it. Agricultural operations have separate coverage under §1928.21.','M12 2Q4 11 4 15a8 8 0 0 0 16 0Q20 11 12 2ZM8 15q0 4 4 4',[['Wet','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.303'],['Scope','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21']]],
 [41,9,'Technical','Where can plants grow?','Blue marks accessible ground under the panels. Yellow marks accessible ground between arrays.','The colors follow the layout. Actual sunlight changes with the hour and season. These areas include working space and do not guarantee standing clearance or plant suitability.','M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5'],
 [64,10,'Simulation','Two crops, two microclimates','On your left, shade-loving philodendrons grow beneath the high edge. On your right, sun-loving hibiscus receive more direct light.','These illustrative clear-sky estimates use date, latitude and time. The two readings represent typical sun and shade conditions. They are not sensor measurements, plant recommendations or a heat-stress assessment.','M4 21Q4 8 20 3Q21 21 6 18M3 22L15 9'],
 [81,9,'Design','Room to work','The panel edges are farther apart than the pots. Workers need room to turn a wheelbarrow, lift plants and pass each other.','The suggested aisle measures the shortest gap between the rims of opposite pots. Foliage, tools and people can narrow the available passage. Footprints show model dimensions, separate from collision margins.','M2 5h20v14H2ZM6 5v6m4-6v4m4-4v6m4-6v4'],
 [156,12,'Design','Standing room','Only about 20.5% of the panel footprint has six feet of vertical clearance. Workers may still be able to tend shorter plants from the aisle.','Six feet is an illustrative standing envelope, not an OSHA minimum. Using the nominal 2.00 and 7.03 ft edges gives about 2.87 ft of width before accounting for rails, wiring or protective equipment.','M2 20h20M3 4l18 10M12 9v11M3 8v9m18-1v2'],
 [196,8,'Best practice','Recovering from heat','The open shelter gives workers a place to sit and recover. Breaks should account for heat, physical effort and protective clothing.','Air temperature alone cannot measure heat stress. Humidity, air movement, radiant heat and workload also matter. OSHA recommends a cool recovery area and more frequent breaks as heat stress rises. The roof design and chair count are illustrative.','M2 12Q12-5 22 12H2ZM12 12v8q0 4-4 1',[['OSHA · Water, rest, shade','https://www.osha.gov/heat-exposure/water-rest-shade']]],
 [208,15,'Regulation','Restroom and handwashing','Place the wash station beside the toilet and within a quarter-mile walk of field work.','The wash basin uses a separate potable supply. A buried drain carries wastewater to the septic tank behind the restroom. The system shown is illustrative. Local authorities determine whether an onsite system is appropriate.<h4>OSHA §1928.110(a), (c)(2)–(4)</h4>For covered operations with 11 or more hand laborers in the field on any one day, provide one toilet and one handwashing station per 20 workers or fraction. Fixed and portable toilets are allowed. Check terrain and short-duration exceptions. Maintain supplies, dispose of waste safely, explain hygiene and facility locations and allow time for use.','M3 11h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM7 11V6a3 3 0 0 1 6 0v2m-4 11v3m6-3v3',[['Florida · Rule 64E-14.016','https://www.floridahealth.gov/wp-content/uploads/2025/08/64E-14Current.pdf#page=9'],['OSHA · 1928.110','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.110']]],
 [218,8,'Regulation','Drinking water','A plumbed drinking fountain stands beside the restroom.','The fountain and wash basin share a drinking-water supply. Agricultural well water feeds the irrigation system separately.<h4>OSHA §1928.110(c)(1), (3)</h4>For covered field crews, provide enough suitably cool drinking water for the work and weather. Use individual single-use cups or fountains and keep containers covered and sanitary.','M5 3h14l-2 18H7ZM6 10q3-2 6 0t6 0',[['Florida · Rule 64E-14.016','https://www.floridahealth.gov/wp-content/uploads/2025/08/64E-14Current.pdf#page=10']]],
 [273,10,'Regulation','Electrical access','Keep the nursery route outside the barrier. Only qualified workers may enter to work near exposed, energized parts where the cited rule applies.','For covered work under OSHA 1910.269(l)(1)(ii), only qualified employees may work in areas with unguarded, uninsulated energized lines or equipment parts at 50 volts or above. The stripes and amber area illustrate a site layout. They do not establish a safe approach distance.<h4>OSHA §1910.269(b)–(c)</h4>Covered electrical work also calls for first-aid arrangements and job briefings addressing hazards, procedures, precautions, energy controls and protective equipment.','M14 2L4 14h7l-1 8L20 9h-7Z',[['OSHA · 1910.269(l)(1)','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.269']]],
 [312,12,'Economics','How much light reaches the beds?','Daylight hours averaged over the ground outside the low-clearance strips.','', 'M2 20h20M3 14l6-6 5 5 7-9M15 4h6v6'],
 [297,11,'Safety','What protection does this task need?','The worker here wears a helmet. Select gear for the actual task, including eye protection where flying debris puts eyes at risk.','For covered general industry work, assess hazards and choose suitable protective equipment. A helmet is required for falling-object hazards, with electrical protection where the head could contact exposed conductors. Routine nursery work does not automatically require a helmet. Check agricultural coverage separately. <a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.133" target="_blank" rel="noopener">OSHA §1910.133(a)(1) · Eye and face protection ↗</a>','M2 16h20v3H2ZM4 16a8 8 0 0 1 16 0M12 6v6',[['PPE','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.132'],['Helmet','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.135'],['Scope','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.21']]]
];
const learnUI=Object.fromEntries('flare lesson lessonHeader lessonTitle lessonText lessonFacts lessonExtras learn stopProgress lessonBar lpause lnext lprev lessonPins'.split(' ').map(id=>[id,byId(id)]));
const ease=(v,a=0,b=1)=>THREE.MathUtils.smoothstep(v,a,b);
// Each physical stop can have multiple timed cards.
// Teaching points along a continuous camera route.
const stops48={
 22:{title:'Grower response',text:'',pins:[],links:[]},
 23:{title:'Utility offer',text:'',pins:[],links:[]},
 18:{title:'A portable alternative',text:'The grower can remove this station when the agreement ends. The toilet stores waste on site. The foot-operated sink has separate tanks for clean water and used wash water.',more:'A portable unit left in continuous use may require permanent-placement approval. Confirm the proposed use with the permitting authority. The shelter stays in place.',links:[],pins:[[75,5.6,-64.7,'Self-contained toilet'],[79,3,-65,'Wash station'],[71.65,3.4,-63.5,'Drinking water']]},
 19:{title:'Who enters the solar farm?',text:'Florida requires field toilets to be emptied at least weekly. Year-round use could mean about 52 scheduled visits a year. Each visit needs a route that keeps the truck clear of electrical equipment.',more:'A shared visitor list can simplify check-in. Agree on escort arrangements and photography rules. Confirm that the sanitation provider holds the required permit and arrange backup service.',links:[],pins:[[50,5,-59,'Waste collection'],[56.1,4.7,-62.2,'Service technician']]},
 20:{title:'Delivering drinking water',text:'A dedicated potable-water truck supplies the crew. The grower needs a backup supply if a delivery is delayed. Irrigation water comes from a separate agricultural well.',more:'Keep drinking water cool and protected. Clean and sanitize drinking-water containers daily. Reserve dedicated transfer equipment for potable water and keep it separate from waste equipment.',links:[],pins:[[50,6,-60,'Potable water'],[53.8,3.9,-68,'Fill point']]},
 21:{title:'Planning for shared access',text:'Portable facilities need less construction up front. Over time, repeated visits raise questions about liability and confidentiality. The land agreement should specify who authorizes entry and how crews maintain sanitation if access is delayed.',more:'In this hypothetical arrangement the grower maintains vegetation in exchange for use of the land. A short agreement can favor removable equipment. A longer agreement may justify permanent connections. The next view traces those permanent connections.',links:[],pins:[[69.4,4,-67,'Potable supply'],[79,2,-64.5,'Wash water storage']]},

 12:{title:'From the panels to the road',text:'Cables beneath the panels carry direct current to the string inverter. The inverter converts it to alternating current. Its disconnect gives technicians a way to isolate part of the circuit.',more:'Each white inverter serves one array. The feeder takes power to the AC collection cabinet inside the striped barrier. The smaller data link carries monitoring signals.',links:[],
   pins:[[-1.99,3.4,-25,'String inverter'],[-1.72,.1,-25.68,'Feeder conduit']]},
 13:{title:'Water for the nursery',text:'The agricultural well supplies the irrigation filters. The round dials show water pressure. A change in pressure can prompt a filter inspection.',more:'This station sits near the entrance. The filter vessels trap debris before water reaches the drip lines. The gauges are illustrative. The tour does not measure pressure or simulate filter clogging.',links:[],
   pins:[[-1.65,1.9,-29.5,'Wellhead'],[-1.65,2,-33.9,'Filter vessel'],[-2,3.5,-32.3,'Pressure gauge'],[-2.12,2.45,-30.7,'Pump control']]},
 1:{title:'Water at each row',text:'The booster pump raises water pressure. The header feeds the drip lines, and small emitters release water beside each pot.',more:'Water and pesticide spray can reach electrical connections. Before pump service, have qualified personnel verify isolation of its electrical supply. Sunlit PV modules can still produce voltage.',links:[],
   pins:[[-3.36,.93,-21,'Booster pump'],[.4,.2,-21,'Irrigation header'],[3,.18,-19,'Drip emitter']]},
 14:{title:'Inside the striped barrier',text:'Red feeders carry power to the AC cabinet. The transformer raises voltage and switchgear isolates circuits. Orange lines carry monitoring data from the weather mast and inverters.',more:'The sensor mast represents wind, sunlight and air measurements. Tour readings are simulated. The outgoing power line runs underground to a substation beyond the fence.',links:[0,4],
   pins:[[7,5.6,-66.4,'AC collection'],[18,3.9,-65.6,'Transformer'],[13,5.6,-66.4,'Switchgear'],[24,9,-72,'Weather mast']]},
 6:{title:'Rest and shade',text:'The open shelter gives workers a shaded place to rest. Breaks depend on the heat, the work and the protective clothing worn.',links:[],pins:[[89,6.8,-64,'Rest shelter']]},
 7:{title:'Handwashing after fieldwork',text:'After fieldwork, workers can wash with soap and potable water, dry their hands with single-use towels and dispose of them in the bin.',links:[],pins:[[75.73,4.1,-64,'Soap'],[76.72,2.8,-63.4,'Wash basin'],[77.74,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']]},
 8:{pins:[[79.43,3,-63.43,'Drinking fountain']],links:[]},
 16:{title:'Water and power to the rows',text:'Follow the purple main from the filters to each booster pump. Red branches power the motors. The separate red feeders carry electricity from the inverters back across the road.',more:'The routes illustrate why irrigation repairs and electrical maintenance need coordination. Color identifies the service. It does not establish safe digging depth.',links:[3,0],pins:[[-1.65,2,-32,'Filters'],[-3,.8,-21,'Row pump'],[-1.72,2,-25,'Inverter']]},
 17:{title:'Permanent water service',text:'Back at the permanent station, the blue line supplies drinking water to the fountain, wash basin and restroom. This supply stays separate from the agricultural well. The red branch powers the lights.',more:'The potable supply enters from outside the site. The equipment behind the restroom represents backflow protection.',links:[1,0],pins:[[79.43,3,-63.43,'Fountain'],[76.72,3.4,-63.7,'Wash basin'],[75,8,-64.3,'Light']]},
 15:{title:'Behind the restroom',text:'Wastewater flows to the septic tank. Solids settle there. Liquid continues to the drainfield beyond the fence, where soil provides further treatment.',more:'The cleanout provides access to the drain. The tank location and drainfield are conceptual. A real design depends on available land, soils, groundwater and local approvals.',links:[2],
   pins:[[78,.35,-74.5,'Cleanout'],[78,-1.25,-77,'Septic tank'],[85,-1.3,-93,'Drainfield']]}
};
const hues48=['#ff4248','#22cfff','#3aff91','#d072ff','#ff9c25'];
const keys48=['Power','Potable water','Wastewater','Irrigation','Data'];
const glow48=new THREE.Group();glow48.name='Tour underground view';scene.add(glow48);glow48.visible=false;
// Keep perspective at depth. Compare against the depth of the soil surface so
// the earth is see-through while the above-ground equipment still occludes runs.
function build48(n){
 const seg=[],d=[1.25,1,1.5,1,1.05][n];
 const add=(a,b)=>seg.push([new THREE.Vector3(...a),new THREE.Vector3(...b)]);
 for(const pts of supply47[n][2]){
  pts.slice(1).forEach(([x,z],j)=>add([pts[j][0],-d,pts[j][1]],[x,-d,z]));
 }
 const risers=[
  [...rows.flatMap(z=>[[-1.72,z-4.68],[-3.36,z-1]]),[7,-68],[13,-68],[18,-68],[75,-68],[-1.65,-29.5]],
  [[79.22,-63.43],[76.72,-63.43],[67,-72]],
  [[79.63,-63.43],[77.06,-63.43],[78,-74.5],[76,-68]],
  [...rows.map(z=>[-4.1,z]),[-1.65,-29.5],[-2.65,-34.4]],
  [...rows.map(z=>[-.5,z-4]),[24,-72],[7,-68]]
 ];
 for(const [x,z] of risers[n])add([x,-d,z],[x,.15,z]);
 if(n===2)for(const a of [-1,1]){
  add([78+a*3.5,-d,-79],[78+a*3.5,-d,-75]);add([74.5,-d,-77+2*a],[81.5,-d,-77+2*a]);
 }
 const group=new THREE.Group();glow48.add(group);
 for(const [radius,alpha,white] of [[.38,.12,0],[.22,.28,0],[.109,.98,0],[.043,.93,.63]]){
  const mat=new THREE.MeshBasicMaterial({color:new THREE.Color(hues48[n]).lerp(new THREE.Color('white'),white),transparent:true,opacity:alpha,depthWrite:false,toneMapped:false});
  mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec3 site=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    float t=clamp((cameraPosition.y-.11)/max(.001,cameraPosition.y-site.y),.01,1.);
    vec4 skin=projectionMatrix*viewMatrix*vec4(mix(cameraPosition,site,t),1.);
    gl_Position.z=skin.z/max(.001,skin.w)*gl_Position.w;`)};
  const m=new THREE.InstancedMesh(cachedGeometry(THREE.CylinderGeometry,1,1,1,8),mat,seg.length),o=new THREE.Object3D();
  seg.forEach(([a,b],j)=>{o.position.lerpVectors(a,b,.5);o.scale.set(radius,a.distanceTo(b)+radius*.7,radius);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());o.updateMatrix();m.setMatrixAt(j,o.matrix)});
  m.renderOrder=12+group.children.length;group.add(m);
 }
 return group;
}
const groups48={};
function show48(i){
 const ids=stops48[i]?.links||[];
 glow48.visible=ids.length>0;
 for(const n of ids)groups48[n]??=build48(n);
 for(const n in groups48)groups48[n].visible=ids.includes(+n);
 requestRender();
}
// Camera keys in world feet, joined by smooth interpolation throughout automatic playback.
// x, eye height, z, yaw, pitch, horizontal span at target, distance, mobile and desktop offsets
function ride49(n,local,r,w,h,mobile){
 const left=Math.min(355,.39*w)+32;
 const first=[-4,5.4,-50,-156,-3,mobile?74:62,0,-.40,.90];
 const worker=first;
 const well=[-8.65,5.4,-32,-91,-26,10.6,7.3,1,1];
 const inverter=[-8.65,5.4,-25.7,-96,-20,10.6,7.3,1,1];
 const pump=[-8.65,5.4,-20.7,-89,-32,10.6,7.3,1,1];
 const ail=[-5,5.4,-11.8,-90,-19,mobile?96:lensVerticalFov(camera.aspect),0,1,1];
 const welfare=[81,5.4,-43,0,-5,mobile?Math.max(92,Math.atan(.59/camera.aspect)*360/Math.PI):Math.max(56,Math.atan(12*h/(w-left)/19)*360/Math.PI),0,1,1];
 const irrigation=[3,19,-47,161,-41,32,26,1,1];
 const electric=[6,21,-47,-21,-39,38,29,1,1];
 const service=[62,22,-49,-34,-40,37,31,1,1];
 const tank=[56,31,-69.5,-62,-49,37,41,1,1];
 const end=[-.2,5.4,-71.1,90,-8.45,2*Math.atan(Math.max(5.31/.68,7.96/(camera.aspect*.86))/(2*9.42))*180/Math.PI,0,0,0];
 function state(v){
  const [x,y,z,a,b,span,dist,up,shift]=v;
  const focal=Math.min((w-(mobile?0:left))/span,h/(span*.68))*dist;
  return [x,y,z,a,b,dist?2*Math.atan(h/(2*focal))*180/Math.PI:span,mobile?0:-Math.min(.193*w,180)*shift,mobile?.165*h*up:0];
 }
 function blend(a,b,f){
  const A=state(a),B=state(b);
  return A.map((v,j)=>v+(B[j]-v)*f);
 }
 let v;
 if(n===0){
  const keys=[[0,first],[25,worker],[47,worker],[55,well],[83,well],[87,inverter],[115,inverter],[120,pump],[138,pump]];
  const j=Math.max(1,keys.findIndex(k=>k[0]>=local));
  v=blend(keys[j-1][1],keys[j][1],ease(local,keys[j-1][0],keys[j][0]));
 }else if(n===1&&local<0){
  // Stop at both ends and keep lateral speed steady through the middle.
  const u=THREE.MathUtils.clamp(1+local/stages[1].travel,0,1);
  v=blend(pump,ail,ease(u));
  v[0]=THREE.MathUtils.lerp(pump[0],ail[0],ease(u,.16,1));
  v[2]=THREE.MathUtils.lerp(pump[2],ail[2],r);
 }else if(n===1)v=state(ail);
 else if(n===4&&local>=0){
  const bay=[66,7.1,-48,40,-7,24,25,1,1];
  const front=[76.6,5.4,-49,0,-5,15,15,1,1];
  if(local<37)v=blend(welfare,bay,ease(local,32,37));
  else v=blend(bay,front,ease(local,59,65));
 }else if(n===5){
  if(local<0)v=blend([76.6,5.4,-49,0,-5,15,15,1,1],service,ease(r));
  else if(local<22)v=blend(service,tank,ease(local,16,22));
  else if(local<56){
   v=blend(tank,irrigation,ease(local,40,56));
   v[2]=-69.5+22.5*ease(local,40,47);
  }else v=blend(irrigation,electric,ease(local,71,80));
 }else if(n===6){
  const map=[...end];map[7]=1;map[8]=1;
  map[5]=2*Math.atan(Math.max(5.31/.49,7.96/((mobile?w:w-left)/h*.83))/(2*9.42))*180/Math.PI;
  v=local<0?blend(electric,map,ease(r)):blend(map,end,ease(local,32,35));
  if(local<0)v[0]=6-6.2*ease(r,0,.64);
 }
 if(!v)return;
 const [x,y,z,a,b,fov,dx,dy]=v;
 camera.position.set(x,y,z);yaw=a*Math.PI/180;pitch=b*Math.PI/180;
 camera.fov=fov;camera.setViewOffset(w,h,dx,dy,w,h);
}
function facts48(i){
 const s=stops48[i],u=learnUI;if(!s)return;
 const html='<section class="pins48">'+s.pins.map((p,j)=>'<div><i>'+(j+1)+'</i>'+p[3]+'</div>').join('')+'</section>'+
 (s.links.length?'<section class="key48">'+s.links.map(n=>'<span style="color:'+hues48[n]+'">'+keys48[n]+'</span>').join('')+'</section>':'');
 if(edu.group!==html){u.lessonFacts.innerHTML=html;edu.group=html}
}
function pins48(i){
 const host=learnUI.lessonPins,w=viewport.clientWidth,h=viewport.clientHeight;
 const mobile=w<=720&&w<h,card=learnUI.lesson.getBoundingClientRect(),left=mobile?16:card.right+16;
 let lines='',tags='';const used=[];
 stops48[i].pins.forEach(([x,y,z],j)=>{
  const p=new THREE.Vector3(x,y,z).project(camera),X=(p.x+1)*w/2,Y=(1-p.y)*h/2;
  const side=X<(w+left)/2?-1:1;
  let a,b;
  for(const [dx,dy] of [...(i===7?[[side*[-36,0,37,27][j],[-27,37,-26,-30][j]]]:[]),...(i===1&&j===0?[[side*(mobile?42:65),12]]:[]),[29,-32],[-29,-32],[36,22],[-36,22],[10,-61],[-18,48]]){
   a=THREE.MathUtils.clamp(X+side*dx,left,w-16);b=THREE.MathUtils.clamp(Y+dy,74,mobile?card.top-16:h-86);
   if(!used.some(([u,v])=>Math.hypot(a-u,b-v)<32))break;
  }
  used.push([a,b]);lines+='<line stroke="white" stroke-width="1.5" x1="'+X+'" y1="'+Y+'" x2="'+a+'" y2="'+b+'"/><circle fill="white" cx="'+X+'" cy="'+Y+'" r="3"/>';
  tags+='<span style="left:'+a+'px;top:'+b+'px">'+(j+1)+'</span>';
 });
 const html='<svg>'+lines+'</svg>'+tags;if(host.dataset.content!==html||!host.childElementCount){host.innerHTML=html;host.dataset.content=html}
}

const chapters=[[0,0,0,138],[2,37,37,32],[4,81,81,25],[5,156,156,22],[6,196,196,84],[17,218,218,98],[23,242,242,36]];
const offsets=[[0,25,55,87,120],[0,17],[0],[0],[0,14,37,65],[0,22,56,80],[0]];
const holds49={0:[25,47,83,115,138],4:[14,32,59,84],5:[16,40,71,98],6:[32]};
const sequence420=[[0,11,13,12,1],[2,2],[4],[5],[6,18,19,7],[17,15,16,14],[23]];
const ordinal420=(n,part)=>[0,5,7,8,9,13,17][n]+part;
const stages=[];let lengthSec=0;
chapters.forEach(([id,s,to,hold],i)=>{
 const from=i?stages[i-1].to:s,travel=[2,6,11,18,8,7,7][i];
 const start=lengthSec+travel;
 stages.push({id,s,to,from,travel,depart:lengthSec,start,end:start+hold});lengthSec=start+hold;
});

function trackingPosition(k,t){

 if(k.id===6)return 196;
 return k.s;
}
function subject(id,t){
 if(id===19&&t>=48)return 20;
 if(id===7&&t>=77)return 8;
 
 return id;
}
const edu={on:false,paused:false,t:0,index:-1,leg:0,more:false,group:-1,autoResume:false,complete:false};
const pins=[
 [],[[-3,.85,-21,'Pump']],[],
 [[33.33,1.7,-15.6,'Philodendron'],[33.33,2,-8,'Hibiscus']],
 [],[],[],
 [[76,7.9,-64.3,'Private restroom'],[73,7.35,-64.3,'Vent and door closer'],[79,3.47,-63.7,'Potable-water tap'],[79,2.5,-63.4,'Basin drain'],[78.06,4.1,-64,'Soap'],[80.06,4.1,-64,'Single-use towels'],[81,1.25,-62.9,'Waste bin']],
 [[70.43,3.1,-67.7,'Fountain basin'],[70.43,3.36,-67.1,'Bilingual label'],[70.1,3.13,-67.36,'Drinking fountain'],[70.7,2.47,-67.04,'Push button']],
 [],[],[[5,5.38,-35.8,'Nursery worker'],[2.1,5.55,-35.8,'Solar technician']]];
const potRings=[-15.6,-8].map(z=>{
 const pts=Array.from({length:81},(_,j)=>new THREE.Vector3(51+5/12*Math.cos(j*Math.PI/40),.09,z+5/12*Math.sin(j*Math.PI/40)));
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:0xffffff,dashSize:.11,gapSize:.055}));line.computeLineDistances();line.visible=false;scene.add(line);return line;
});
const lessonLight=new THREE.Group();scene.add(lessonLight);
function accent(x,z,w,h,color,y){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,opacity:.45,transparent:true,depthWrite:false,toneMapped:false}));
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=4;lessonLight.add(m);return m;
}
const drip=[accent(49,-21,102,.22,0x2ebeff,.24),accent(0,-24.8,.23,18.6,0x2ebeff,.22),...[2,3.7,5.4,-9,-11,-13].map(v=>accent(50,-21+v,100,.17,0x2ebeff,.21))];
const shelterGlow=accent(89,-68,10,8,0x9cdbb1,.145),electricGlow=accent(12,-68,18,15,0xffae27,.21);
lessonLight.visible=false;
function caution(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d');
 a.fillStyle='#fffcea';a.fillRect(0,0,512,256);a.fillStyle='#aa2019';a.fillRect(0,0,512,96);
 a.textAlign='center';a.font='bold 76px Arial';a.fillStyle='white';a.fillText('DANGER',256,76);
 a.fillStyle='#142023';a.font='bold 53px Arial';a.fillText('HIGH VOLTAGE',256,164);a.font='bold 29px Arial';a.fillText('AUTHORIZED PERSONNEL ONLY',256,222);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 box(3.6,1.8,.09,new THREE.MeshStandardMaterial({map:tex}),10,3.68,-60.8);
}
caution();
let pumpHum;
function hum(active){
 if(!audioCtx)return;
 if(!pumpHum){const osc=audioCtx.createOscillator();pumpHum=audioCtx.createGain();pumpHum.gain.value=0;osc.frequency.value=92;osc.connect(pumpHum).connect(audioCtx.destination);osc.start()}
 pumpHum.gain.setTargetAtTime(active?.022:0,audioCtx.currentTime,.22);
}
function stageLayers(i){
 aisleInk.visible=false;
 show48(i);
 groundOverlay.visible=i===2;groundLegends.visible=false;groundOverlay.material.opacity=.38;
 zoneKey='';if(groundOverlay.visible)refreshGroundZones();
 measurementGroup.visible=false;
 potRings.forEach(m=>m.visible=false);watering=i===1;hum(watering);lessonLight.visible=true;
 drip.forEach(m=>m.visible=watering);shelterGlow.visible=i===6;electricGlow.visible=i===9;
 requestRender();
}
function rowFact(k,v){return '<div>'+k+'<b>'+v+'</b></div>'}
function facts(i,t){
 if(i===22||i===23)return;
 if(stops48[i])return facts48(i);
 const u=learnUI;
 let html='';
 if(i===2)return;
 if(i===1)html='<div><i>1</i>Irrigation pump</div>';
 if(i===11)html='<section class="pins48"><div><i>1</i>Nursery worker</div><div><i>2</i>Solar technician</div></section>';
 if(i===4)html=rowFact('Growing strip under each array',unitText('7 ft'))+(widePreview?rowFact('Preview · hibiscus across the aisle','64 pots')+rowFact('Wider aisle',unitText('8.77 ft')):rowFact('Philodendrons · left','94 pots')+rowFact('Hibiscus · right','96 pots')+'<small>Three lines per crop along this '+unitText('100 ft')+' aisle</small>');
 if(i===5)html=rowFact('Low clearance per array',unitText('700 ft²'));
 if(i===7||i===8){
  edu.visiblePins=i===7?(t<10?[0,1]:[4,5,6]):[2,3];
  html=edu.visiblePins.map(j=>'<div><i>'+(j+1)+'</i>'+pins[i][j][3]+'</div>').join('');
 }
 if(edu.group!==html){u.lessonFacts.innerHTML=html;edu.group=html}
}
function markers(i){
 if(i===22||i===23)return;
 if(stops48[i])return pins48(i);
 if(i===2||i===4||i===5){measurementPins(i);return}
 
 const host=learnUI.lessonPins,pts=pins[i];if(!pts?.length){if(host.childElementCount)host.replaceChildren();return}
 const w=viewport.clientWidth,h=viewport.clientHeight,used=[];
 let labels='',lines='';
 for(const j of (i===7||i===8?edu.visiblePins:pts.map((_,n)=>n))){
  const [x,y,z,txt]=pts[j],v=new THREE.Vector3(x,y,z).project(camera);
  if(v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
  const X=(1+v.x)*w/2,Y=(1-v.y)*h/2,cap=i===3||i===9,margin=cap?66:18;
  const card=learnUI.lesson.getBoundingClientRect();
  const floorX=w>720||w>h?card.right+margin+6:margin;
  const intro=i===1||i===11;
  if(!intro&&(X<floorX-margin||Y>=card.top&&X<=card.right&&card.width>w*.6))continue;
  const u=THREE.MathUtils.clamp(X+(i===11?(j?1:-1):i===7&&j>=4?(j===4?-1:1):(j%2?-1:1))*43,floorX,w-margin);
  let b=intro&&w<=720&&w<h?Math.max(card.bottom+16,Y-24):Math.max(75,Y-32);while(used.some(([a,c])=>Math.abs(a-u)<margin*1.8&&Math.abs(c-b)<31))b+=33;
  used.push([u,b]);lines+='<line x1="'+X+'" y1="'+Y+'" x2="'+u+'" y2="'+b+'" stroke="white" stroke-width="1.4"/><circle cx="'+X+'" cy="'+Y+'" r="3" fill="white"/>';
  labels+='<span class="'+(cap?'cap':'')+'" style="left:'+u+'px;top:'+b+'px">'+(cap?txt:j+1)+'</span>';
 }
 const html='<svg>'+lines+'</svg>'+labels;if(host.dataset.content!==html||!host.childElementCount){host.innerHTML=html;host.dataset.content=html}
}
// Each card opens with a benefit and connects it to the visible site or agreement.
const cards420=[
 [
  "Shared decision",
  "Growing ornamentals on a solar farm",
  "Agrivoltaics combines agriculture with solar energy generation on the same land. Utilities can reduce mowing and other groundskeeping costs by offering nursery growers rent-free access to land beneath and between panels in exchange for vegetation management.\n\nBy easing competition for flat land with high solar irradiance, agrivoltaics can make power production more sustainable while helping Florida’s nursery industry remain competitive."
 ],
 [
  "Shared decision",
  "Coordinating the workforce",
  "Co-locating ornamentals with solar panels exposes workers in both sectors to unfamiliar hazards. Nursery workers may encounter electrical hazards and low clearances, while solar technicians may be exposed to irrigation spray and pesticides.\n\nCoordinated work schedules, specialized cross-training and appropriate protective equipment help both employers meet their occupational safety obligations."
 ],
 [
  "Utility host",
  "Agricultural infrastructure",
  "Solar maintenance crews may be unfamiliar with agricultural irrigation systems. Here, a well draws groundwater from an aquifer. Filters remove debris, and pressure gauges help crews monitor the water supply.\n\nPumps can start automatically. Coordinating work near pipes and valves with nursery staff helps protect electrical equipment and keeps crop watering on schedule."
 ],
 [
  "Grower",
  "Electrical infrastructure",
  "Nursery workers may be unfamiliar with the electrical equipment used in solar generation. Photovoltaic cells convert sunlight into electricity. Wires beneath the panels carry direct current to an inverter, which converts it to alternating current.\n\nSunlit panels can still produce voltage when disconnected from the grid. Workers should keep clear of damaged wiring and report it promptly."
 ],
 [
  "Grower",
  "Irrigating different growing environments",
  "Solar panels create varied growing conditions for ornamentals. With equal watering, pots beneath panels may retain moisture longer than exposed pots.\n\nThe booster pump supplies the drip lines. Monitoring temperature, humidity and evapotranspiration helps growers adjust watering schedules for each area."
 ],
 [
  "Grower",
  "Growing under the panels",
  "The higher half of each array provides partial shade for ornamental crops such as philodendrons. The shade moves as the sun crosses the sky."
 ],
 [
  "Grower",
  "Flowering crops between rows",
  "Brighter gaps between arrays let growers produce sun-loving ornamentals such as hibiscus. The gaps leave room for flowering plants and an aisle for workers and equipment."
 ],
 [
  "Grower",
  "Room for workers and equipment",
  "With three planting rows on each side, the 12 ft gap between panels leaves 6.77 ft between pot rims. Mature foliage may narrow the passage.\n\nRemoving the outer row of hibiscus adds 2 ft of working room but reduces capacity by 32 pots."
 ],
 [
  "Shared decision",
  "Access beneath the panels",
  "The tilt of the panels limits worker reach. Clearance drops from 7.03 ft at the high edge to 4.51 ft at the center posts and 2 ft at the low edge. Kneeling lets workers reach the innermost pots. Low clearance excludes the lower half of each array from nursery production."
 ],
 [
  "Shared decision",
  "Access to shade during work",
  "A dedicated shelter gives crews room to rest in the shade. As heat and workload increase, crews may need longer or more frequent breaks, particularly when wearing protective clothing."
 ],
 [
  "Grower",
  "Portable facilities for a trial season",
  "A portable toilet and handwashing station can serve crews without permanent plumbing. The grower can remove them when the agreement ends.\n\nThe toilet stores waste on site, so sanitation crews need regular access to pump out the tank."
 ],
 [
  "Utility host",
  "Access for service crews",
  "Where Florida’s field sanitation rule applies, field toilets must be emptied at least weekly. More frequent service may be needed as the workforce grows.\n\nA dedicated tanker delivers drinking water. Crew size, weather and storage capacity determine delivery frequency. Both services require gate access coordinated with the utility."
 ],
 [
  "Shared decision",
  "Handwashing and drinking water on site",
  "A wash station can serve both crews, providing potable water, soap, single-use towels and a waste bin. Pesticide handling may require additional decontamination supplies.\n\nA permanent fountain gives both crews access to drinking water throughout the workday."
 ],
 [
  "Utility host",
  "Permanent water service",
  "A permanent water connection reduces tanker deliveries and routine gate access. The blue line supplies the fountain, wash basin and restroom. The red branch powers the restroom lights. The drinking-water supply is separate from the irrigation well."
 ],
 [
  "Shared decision",
  "Planning for wastewater",
  "A permanent restroom may require improvements that remain on the property. Wastewater flows to a septic tank. Solids settle in the tank, and liquid passes to a drainfield for further treatment. Suitability depends on soil, groundwater and local approval."
 ],
 [
  "Shared decision",
  "Irrigation during electrical repairs",
  "The purple main carries filtered water to the row pumps. Red branches power them. Separate feeders carry inverter power across the road.\n\nAdvance notice of electrical repairs helps growers plan for interruptions to watering. The routes shown are illustrative."
 ],
 [
  "Utility host",
  "Maintenance near electrical equipment",
  "The striped barrier marks the electrical compound. Red feeders carry power from the inverters. The transformer raises the voltage, and switchgear lets technicians isolate circuits. Orange lines carry monitoring data, including voltage and local weather measurements."
 ],
 [
  "Shared decision",
  "The Stackelberg leader–follower model",
  "The utility proposes the terms of access. Even with rent-free land, the grower will accept only if the expected net benefit matches or exceeds that of the best alternative for expanding production.\n\nAnticipating the grower’s decision, the utility selects the most beneficial acceptable arrangement, weighing savings from mowing and groundskeeping against infrastructure investment and the demands of managing site access."
 ]
];
function present(i){
 const u=learnUI;
 edu.index=i;edu.group=null;edu.more=false;edu.focus=-2;
 u.lessonPins.replaceChildren();u.lessonFacts.replaceChildren();
 u.lessonExtras.hidden=true;u.learn.hidden=true;
 const show=i>=0&&i!==10;
 u.lesson.classList.toggle('introCards',i===0||i===11);
 u.lesson.classList.toggle('shown',show);u.lesson.inert=!show;
 if(!show)return;
 const idx=ordinal420(edu.leg,edu.part),[who,title,copy]=cards420[idx];
 u.lessonHeader.textContent=who;
 const count=document.createElement('span');count.textContent=String(idx+1).padStart(2,'0')+' / 18';u.lessonHeader.append(count);
 u.lessonTitle.textContent=title;u.lessonText.hidden=false;u.lessonText.textContent=unitText(copy);
 const refs=byId('lessonRefs');refs.replaceChildren();
 const law=(label,url)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=label+' ↗';refs.append(a)};
 const field=()=>law('OSHA §1928.110','https://www.osha.gov/laws-regs/regulations/standardnumber/1928/1928.110');
 if(i===11)law('OSHA §1910.335','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.335');
 if(i===6)law('OSHA heat guidance','https://www.osha.gov/heat-exposure/water-rest-shade');
 if(i===18||i===19)law('Florida 64E-14.016','https://flrules.org/gateway/ruleNo.asp?id=64E-14.016');
 if(i===7||i===18)field();
 if(i===2){
  const shade=!edu.part,area=rowLength*(shade?projection/2:rows[1]-rows[0]-projection);
  u.lessonFacts.innerHTML=rowFact(shade?'Under each array':'Between adjacent rows',unitText(area+' ft²'))+
   rowFact('Share of the 4 arrays and 3 gaps',Math.round(100*area*(shade?4:3)/9200)+'%')+
   rowFact(shade?'Philodendrons along this aisle':'Hibiscus along this aisle',shade?'94 pots':'96 pots')+'<small>Simulated microclimate · '+byId('clockTime').textContent+'</small>';
 }
 u.lesson.scrollTop=0;
}
learnUI.lesson.addEventListener('pointerdown',()=>{if(edu.on&&!edu.paused)pauseLesson(true)});
learnUI.lesson.addEventListener('wheel',()=>{if(edu.on&&!edu.paused)pauseLesson(true)},{passive:true});
function pauseLesson(value){
 frameMean=1/60;edu.paused=value;learnUI.lpause.textContent=value?'Play':'Pause';last=performance.now();
}
learnUI.lpause.onclick=()=>{
 if(edu.index===10){endLesson();return}
 pauseLesson(!edu.paused)
};
function jump(i,offset=0){
 if(i>=stages.length){edu.t=lengthSec-.001;pauseLesson(true);present(-1);runLesson(0,true);return}
 edu.t=stages[Math.max(i,0)].start+offset;pauseLesson(false);present(-1);runLesson(0,true);
}
learnUI.lnext.onclick=()=>{
 if(edu.leg===6&&edu.index!==10&&edu.t>=stages[6].start){edu.t=stages[6].start+35;runLesson(0,true);return}
 if(edu.leg===6&&edu.index===10){endLesson();startLesson();return}

 if(edu.index<0){const upcoming=offsets[edu.leg].find(t=>t>edu.t-stages[edu.leg].start);return upcoming===undefined?jump(edu.leg+1):jump(edu.leg,upcoming)}
 const next=offsets[edu.leg][edu.part+1];
 if(next!==undefined)return jump(edu.leg,next);
 jump(edu.leg+1)
};
learnUI.lprev.onclick=()=>{

 if(edu.index===10)return jump(6);
 if(edu.index<0&&edu.t>=stages[edu.leg].start)return jump(edu.leg,offsets[edu.leg][edu.part]);
 if(edu.part>0)return jump(edu.leg,offsets[edu.leg][edu.part-1]);
 if(edu.leg>0)jump(edu.leg-1,offsets[edu.leg-1].at(-1));
};
function lessonPos(s){
 if(s<=22)return [-4-ease(s,0,12),-50+25*s/22];
 const centerZ=(rows[0]+5.4+rows[1]-13)/2;
 if(s<=37)return [-5,-25+(centerZ+25)*(s-22)/15];
 if(s<52){const t=(s-37)/15;return [-5+15*t,centerZ+(-10-centerZ)*ease(t)]}
 if(s>=138&&s<=156){
  const t=(s-138)/18;
  // Cubic tangent to the aisle at entry, stopping at the end elevation.
  return [96+3*6*t*(1-t)**2+9.7*t*t*(3-2*t),-10-11*t*t*(3-2*t)];
 }
 if(s>156&&s<=218){
  // Pass the last panel on the road, then hold a single view across the facilities.
  const t=Math.min(1,(s-156)/40);
  return [105.7-24.7*ease(t,.22,1),-21-22*ease(t,0,.84)];
 }
 if(s>218){
  const t=Math.min(1,(s-218)/24);
  return [6-6.2*ease(t,0,.64),-47-24.1*ease(t)];
 }
 return tourPos(s);
}
function startLesson(){
 if(edu.on)return;
 setTour(false);finishPanel.hidden=true;closeAll();document.exitPointerLock?.();
 edu.saved={facility:stationMode,service:visit,zones:groundOverlay.visible,legends:groundLegends.visible,alpha:groundOverlay.material.opacity,marks:measurementGroup.visible,water:watering,hour:timeSlider.value,expanded:clockBox.classList.contains('expanded')};
 clockBox.classList.remove('expanded');document.body.classList.remove('clean');document.body.classList.add('lessonOn');
 pendingTourQuality=null;samples=fast=totalTime=0;edu.budget=null;edu.on=true;edu.complete=false;edu.t=0;edu.leg=0;overview=false;walk=true;applyCameraLens();crosshair.style.display='none';
 tourButton.textContent='Exit tour';tourButton.setAttribute('aria-pressed','true');
 pauseLesson(false);present(-1);runLesson(0,true);
}
function endLesson(done=false){
 if(!edu.on)return;
 mapEmphasis(0);aisleInk.visible=false;show48(-1);setLook();setWidePreview(0);const state=edu.saved;edu.on=false;edu.complete=done;changeStation(state.facility,state.service);
 camera.position.y=playerHeight;renderer.domElement.style.clipPath='';document.body.classList.remove('lessonOn');camera.clearViewOffset();renderer.domElement.style.filter='';
 clockBox.classList.toggle('expanded',state.expanded);tourButton.textContent='Guided tour';tourButton.setAttribute('aria-pressed','false');
 potRings.forEach(m=>m.visible=false);lessonLight.visible=false;hum(false);watering=state.water;measurementGroup.visible=state.marks;
 groundOverlay.visible=state.zones;groundLegends.visible=state.legends;groundOverlay.material.opacity=state.alpha;
 timeSlider.value=state.hour;zoneKey='';resetSolarAnimation();updateSun();refreshGroundZones();
 if(!isWalkable(camera.position.x,camera.position.z)){camera.position.set(-5,playerHeight,-47);yaw=-Math.PI/2;pitch=-.03;setLook()}
 walk=true;overview=false;crosshair.style.display='block';applyCameraLens();updateLocation();requestRender();
 finishPanel.hidden=!done;byId('goAir').hidden=!done;
}
function runLesson(dt,seek=false){
 if(!edu.on||document.hidden)return;
 if(!edu.paused)edu.t+=dt;
 const finishAt=stages[6].start+35;
 if(edu.t>=finishAt){edu.t=finishAt;if(!edu.paused)pauseLesson(true)}
 const u=learnUI,time=edu.t,n=stages.findIndex(k=>time<k.end),k=stages[n],at=time>=k.start;
 const t=time-k.start,part=at?offsets[n].filter(v=>v<=t).length-1:0;
 let i=at?sequence420[n][part]:-1;
 if(at&&holds49[n]&&t>=holds49[n][part])i=-1;
 if(time>=finishAt)i=10;
 const demo=n<4||n===4&&t<62;
 changeStation(demo?'portable':'permanent',i===19?(t<48?'waste':'water'):'none');
 const widen=i===4&&t>=8&&t<17;
 const focusId=subject(i,t);mapEmphasis(i===23?(t<16?1:2):0);
 // All captioned stops use a fixed pose. Keep the GPU free for foliage
 // and drippers between camera moves. Reframe on resize, seeks or changes.
 lessonTravel=i<0;
 if(!lessonTravel&&pendingTourQuality!==null){
  if(autoQuality)adjustQuality423(pendingTourQuality);
  pendingTourQuality=null;
 }
 const vw=viewport.clientWidth,vh=viewport.clientHeight;
 const lock=[n,i,part,widen,focusId,vw,vh,metricUnits,solidLabels,lensMode,edu.more].join('/');
 if(i===10&&edu.index===10&&!seek&&edu.lock===lock)return;
 if(i>=0&&!seek&&edu.index===i&&edu.lock===lock&&edu.focus===focusId){
  const starts=offsets[n],end=holds49[n]?.[part]??(starts[part+1]??(k.end-k.start));
  const progress=Math.floor((time-k.start-starts[part])/(end-starts[part])*1000);
  if(progress!==edu.lastProgress)u.stopProgress.value=progress/1000;
  edu.lastProgress=progress;
  // Follow card layout through its entrance transition and after detail toggles.
  if(performance.now()<edu.layoutUntil || (i===7 && (time-k.start<10)!==edu.earlyWash)){
   facts(focusId,time-k.start);markers(focusId);edu.earlyWash=time-k.start<10;
  }
  return;
 }
 edu.lock=lock;edu.lastProgress=-1;edu.layoutUntil=performance.now()+700;
 const changed=part!==edu.part;
 edu.part=part;edu.leg=n;
 const local=time-k.start,raw=k.travel?THREE.MathUtils.clamp((time-k.depart)/k.travel,0,1):1;
 const edge=Math.min(.21,.65/Math.max(.01,k.travel));
 const r=(raw<edge?raw*raw/(2*edge):raw>1-edge?1-edge-(1-raw)**2/(2*edge):raw-edge/2)/(1-edge);
 const s=at?trackingPosition(k,local):THREE.MathUtils.lerp(k.from,k.s,r);
 const [x,z]=lessonPos(s);
 if(n===0||n>=5||n===1&&!at){}else if(seek)camera.position.set(x,playerHeight,z);else moveWithCollision(x-camera.position.x,z-camera.position.z);
 aim(Math.min(290,s));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const iris=reduce?1:ease(time,0,2);
 u.flare.style.background='#070b0a';u.flare.style.opacity=iris===1?0:1;
 u.flare.style.maskImage=iris===1?'none':'radial-gradient(circle at center,transparent '+iris*73+'vmax,black '+(iris*73+1.5)+'vmax)';
 camera.position.y=playerHeight;
 const widening=widen?1:0;
 setWidePreview(widening);
 const rad=Math.PI/180;
 const portrait=viewport.clientWidth<=720&&viewport.clientWidth<viewport.clientHeight;
 const roadTurn=reduce?(time>=74?1:0):ease(time,67,74);
 if(s<=81){
  const aisle=ease(s,0,36),walkIn=ease(s,37,64);
  yaw=(-166+162*roadTurn-86*aisle-6*walkIn)*rad;
  pitch=(-1+4*roadTurn-22*aisle+8*walkIn)*rad;
 }
 if(s>81&&s<=156){
  // The path and the bearing share a smooth curve around the helmet.
  const bearing=Math.atan2(x-96,z+18.15);
  const follow=ease(s,90,122);
  const finishTurn=ease(s,139,156);
  yaw=THREE.MathUtils.lerp(THREE.MathUtils.lerp(-96*rad,bearing,follow),Math.PI/2,finishTurn);
  pitch=THREE.MathUtils.lerp(-11*rad,Math.atan2(3.4-playerHeight,Math.hypot(x-96,z+18.15)),follow)*(1-finishTurn);
 }
 for(const [center,range,angle,tilt] of [[41,6,-90,-15],[196,8,0,2],[208,6,0,-7],[218,8,-22,-14],[273,15,0,-5]]){
  const weight=1-ease(Math.abs(s-center),0,range);
  yaw=THREE.MathUtils.lerp(yaw,angle*Math.PI/180,weight);pitch=THREE.MathUtils.lerp(pitch,tilt*Math.PI/180,weight);
 }
 const settle=ease(s,156,196),finish=ease(s,218,242);
 if(s>156){
  yaw=90*(1-settle)*rad;
  pitch=(-5*settle+.15*finish)*rad;
 }
 const w=viewport.clientWidth,h=viewport.clientHeight,mobile=w<=720&&w<h;
 const strength=s>156?1:s>=52&&s<128?ease(s,52,76)*(1-ease(s,92,126)):(n<=1?(mobile?ease(s,0,25):1):ease(local,-.9,0))*(n===5||n===0?1:1-ease(local,k.end-k.start-.5,k.end-k.start));
 if(mobile&&s>52&&s<126)yaw+=12*rad*ease(s,52,76)*(1-ease(s,92,126));
 const wide=1-ease(s,38,57);
 camera.fov=THREE.MathUtils.lerp(lensVerticalFov(camera.aspect),96,mobile?wide:0);
 if(mobile&&s>38)camera.fov=THREE.MathUtils.lerp(96,Math.max(86,Math.atan(.45/camera.aspect)*360/Math.PI),ease(s,38,57));
 camera.fov=THREE.MathUtils.lerp(78,camera.fov,ease(s,0,30));
 if(s>156)camera.fov=mobile?Math.max(92,Math.atan(.59/camera.aspect)*360/Math.PI):Math.max(56,Math.atan(12*h/(w-Math.min(355,.39*w)-32)/19)*360/Math.PI);
 const mapFov=2*Math.atan(Math.max(5.31/.68,7.96/(camera.aspect*.86))/(2*9.42))*180/Math.PI;
 camera.fov=THREE.MathUtils.lerp(camera.fov,mapFov,finish);
 camera.setViewOffset(w,h,mobile?0:-Math.min(w*.193,180)*strength*(1-finish),mobile?h*.165*strength*(1-finish):0,w,h);
 // Ease into a head-on view of the foreground rulers, fitting both T caps
 // in the usable viewport. No lateral camera move through the crop rows.
 const frame=ease(s,57,80)*(1-ease(s,83,108));
 if(frame>0){
  const left=mobile?0:Math.min(355,.39*w)+32;
  const focal=Math.min((w-left)*.735, h*(mobile?.53:.92));
  yaw=THREE.MathUtils.lerp(yaw,-94*rad,frame);
  pitch=THREE.MathUtils.lerp(pitch,-17*rad,frame);
  camera.fov=THREE.MathUtils.lerp(camera.fov,Math.atan(h/(2*focal))*360/Math.PI,frame);
  const view=camera.view;
  camera.setViewOffset(w,h,THREE.MathUtils.lerp(view.offsetX,-left/2,frame),THREE.MathUtils.lerp(view.offsetY,mobile?h*.16:0,frame),w,h);
 }
 measurementView(s,w,h,mobile);ride49(n,local,r,w,h,mobile);
 renderer.domElement.style.clipPath='';
 setLook();updateLocation();
 if(i!==edu.index||changed||edu.lastUnits!==metricUnits){present(i);edu.lastUnits=metricUnits;}
 const focus=subject(i,local);
 if(edu.focus!==focus){
  edu.focus=focus;u.lessonPins.replaceChildren();stageLayers(focus);
  if(focus===3)u.lessonExtras.innerHTML=u.lessonExtras.innerHTML.replace(/Irradiance · UV index<b>.*?<[/]b>/,'Irradiance · UV index<b>'+byId('clockIrr').textContent+' · '+byId('clockUV').textContent+'</b>');
 }
 
 if(at&&i>=0&&i!==10){
  const starts=offsets[n],end=holds49[n]?.[part]??(starts[part+1]??(k.end-k.start));
  u.stopProgress.value=(local-starts[part])/(end-starts[part]);facts(focus,local);
  camera.updateMatrixWorld();markers(focus);
 }
 if(i===10)u.lpause.textContent='Explore';
 u.lprev.disabled=n===0&&part===0;const nextText=i===10?'Restart ↻':'Next ›';if(u.lnext.textContent!==nextText)u.lnext.textContent=nextText;

}
byId('quickWalk').onclick=()=>{closeAll();setTour(true)};
byId('goAir').onclick=()=>byId('overview').click();
tourButton.onclick=()=>{if(edu.on)endLesson();else if(tour)setTour(false);else startLesson()};
byId('replay').onclick=()=>edu.complete?startLesson():setTour(true);
document.addEventListener('keydown',e=>{if(edu.on&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();learnUI.lpause.click()}});

if(window.__dbg)Object.assign(window.__dbg,{edu,stages,runLesson,jump,lessonPos,pauseLesson});
{
 const panel=document.createElement('section');panel.id='utilities47';panel.hidden=true;
 panel.innerHTML='<button id="stationButton" aria-expanded="false">Worker facilities</button><div id="stationOptions" hidden><label>Facilities<select id="stationSelect"><option value="permanent">Permanent</option><option value="portable">Portable</option></select></label><label id="visitLabel" hidden>Service visit<select id="visitSelect"><option value="none">No vehicle</option><option value="waste">Waste collection</option><option value="water">Water delivery</option></select></label><small id="stationNote"></small></div><button id="uToggle"  aria-pressed="false">Underground utilities</button><div id="uBox" hidden><div id="uLayers"></div><button id="uMap" aria-expanded="false">View site plan</button><div id="uPlan" hidden></div><small>Illustrative routes and service areas. Not for excavation.</small></div>';
 viewport.append(panel);
 const button=byId('uToggle'),box47=byId('uBox'),map=byId('uMap'),plan=byId('uPlan'),layers=byId('uLayers');
 const opts=byId('stationOptions'),fac=byId('stationSelect'),vehicle=byId('visitSelect'),openStation=byId('stationButton');
 function settings(show){
  opts.hidden=!show;openStation.setAttribute('aria-expanded',String(show));
  if(show){closeAll();if(routes47.visible)toggle(false);clockBox.classList.remove('expanded')}
 }
 openStation.onclick=()=>settings(opts.hidden);
 fac.onchange=()=>changeStation(fac.value,'none',true);
 vehicle.onchange=()=>changeStation('portable',vehicle.value,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')settings(false)});
 const canvas=document.createElement('canvas');canvas.width=1180;canvas.height=1820;
 const g=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const proj=new THREE.Mesh(new THREE.PlaneGeometry(118,182),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
 proj.rotation.x=-Math.PI/2;proj.position.set(49,.063,-19);proj.renderOrder=8;routes47.add(proj);
 const sets=supply47.map(([name,col],n)=>{
  const b=document.createElement('button');b.innerHTML='<i style="background:'+col+'"></i>'+name;b.setAttribute('aria-pressed','true');
  b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw()};layers.append(b);return b;
 });
 function draw(){
  g.setTransform(10,0,0,10,100,1100);g.clearRect(-10,-110,118,182);
  g.lineCap=g.lineJoin='round';
  let art='<svg viewBox="-16 -114 132 193" role="img" aria-label="Site utility routes"><rect x="-10" y="-82" width="118" height="154" fill="#173a35" stroke="#73908a" stroke-width=".5"/>';
  for(const z of rows)art+='<rect x="0" y="'+(z-7)+'" width="100" height="14" fill="#496068"/><text x="50" y="'+(z+1.8)+'">Array '+(rows.indexOf(z)+1)+'</text>';
  for(const [x,z,w,h] of [[12,-68,18,15],...(permanentBay.visible?[[76,-68,9,7],[78,-77,7,4]]:[[75,-67,4,4],[69,-68,4,4],[79,-65,3,3]]),[-1.65,-32,3,8],[13,-105,25,8]])art+='<rect x="'+(x-w/2)+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" fill="#8a9994"/>';
  for(const n of [5,0,1,2,3,4]){
   if(!permanentBay.visible&&(n===1||n===2))continue;if(sets[n].getAttribute('aria-pressed')==='false')continue;
   const [,color,lines]=supply47[n];g.strokeStyle=color;
   if(n===5){
    g.lineWidth=.12;g.setLineDash([.48,.31]);g.fillStyle='#ffdb7130';
    for(const [x,z,w,h] of service47){if(!permanentBay.visible&&x===78)continue;
     g.fillRect(x-w/2,z-h/2,w,h);g.strokeRect(x-w/2,z-h/2,w,h);
     art+='<rect x="'+(x-w/2)+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+color+'" stroke-width=".59" stroke-dasharray="1.3 .8"/>';
    }continue;
   }
   g.setLineDash(n===4?[.57,.32]:[]);
   for(const pts of lines){
    if(!permanentBay.visible&&n===0&&pts.at(-1)[0]===75)continue;g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
    g.lineWidth=.39;g.strokeStyle='#122126cc';g.stroke();g.lineWidth=.235;g.strokeStyle=color;g.stroke();
    art+='<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width=".95" '+(n===4?'stroke-dasharray="1.8 .8"':'')+'/>';
    for(const [x,z] of [pts[0],pts.at(-1)]){g.beginPath();g.arc(x,z,.24,0,Math.PI*2);g.fillStyle=color;g.fill()}
   }
  }
  for(const [x,z,t] of [[13,-96,'Substation'],[13,-53,'Power'],...(permanentBay.visible?[[84,-104,'Drainfield'],[44,-74,'Water service'],[82,-53,'Restroom'],[98,-76,'Septic']]:[[78,-54,'Portable station']]),[18,-32,'Well + filters']])art+='<text x="'+x+'" y="'+z+'">'+t+'</text>';
  plan.innerHTML=art+'</svg>';tex.needsUpdate=true;requestRender();
 }
 function toggle(on){
  box47.hidden=!on;routes47.visible=on;button.setAttribute('aria-pressed',String(on));
  button.textContent=on?'Hide utilities':'Underground utilities';
  if(on){settings(false);closeAll();clockBox.classList.remove('expanded');clockBox.setAttribute('aria-expanded','false');draw()}
  else{plan.hidden=true;map.textContent='View site plan';map.setAttribute('aria-expanded','false');requestRender()}
 }
 function sync(){
  panel.hidden=mode!=='Analyze'||edu.on||tour;
  if(panel.hidden){settings(false);if(routes47.visible)toggle(false)}
 }
 refresh413=()=>{
  fac.value=stationMode;vehicle.value=visit;byId('visitLabel').hidden=permanentBay.visible;
  byId('stationNote').textContent=permanentBay.visible?'Plumbed restroom with septic system.':'Self-contained units. Water delivery and waste collection take place separately.';
  for(const i of [1,2])sets[i].hidden=!permanentBay.visible;
  if(routes47.visible)draw()
 };
 refresh413();
 button.onclick=()=>toggle(!routes47.visible);
 map.onclick=()=>{plan.hidden=!plan.hidden;map.textContent=plan.hidden?'View site plan':'Close site plan';map.setAttribute('aria-expanded',String(!plan.hidden));box47.scrollTop=0};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&routes47.visible){if(!plan.hidden)map.click();else toggle(false)}});
 new MutationObserver(sync).observe(byId('modes'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(tourButton,{attributes:true,attributeFilter:['aria-pressed']});
 sync();
}

new ResizeObserver(resize).observe(viewport);resize();prepareView().catch(e=>{console.error(e);document.getElementById('loadingStatus').classList.add('error');loadStage.textContent="Graphics preparation failed. Try reloading or using a device with more graphics memory.";});
