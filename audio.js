// Original instrumental scene themes and game-effect samples. Unlock on a user gesture.
const gameSound=(()=>{
 let ac,master,fxBuffer,ambient,ambientIndex=-1,wanted=-1,enabled=true,loading=false;
 const tracks=['warm','street','play','end','club','home','petersburg','institute','museum','sport','winter','theatre'],buffers=[],pending={},lastUsed={},recent={},slots={step:0,text:1,sparkle:2,error:3,win:4,clang:5,glass:6,ball:7,jump:8,squeak:9,dough:10,dice:11,shutter:12,fire:13,cloth:14,claw:15,door:16,tap:17,skate:18,festive:19};
 // Local-file mode: HTMLAudio does not depend on fetch/CORS or Web Audio decoding.
 const local=location.protocol==='file:'||!(window.AudioContext||window.webkitAudioContext);
 let localUnlocked=false,localIndex=-2,localAudio=null,localEffects=[];
 function syncLocal(){
  if(!localUnlocked)return;
  if(!enabled||wanted<0){localAudio?.pause();return}
  if(!localAudio){localAudio=new Audio();localAudio.loop=true;localAudio.volume=.32}
  if(localIndex!==wanted){localIndex=wanted;localAudio.src='score-'+tracks[wanted]+'.mp3'}
  if(localAudio.paused)localAudio.play().catch(()=>{});
 }
 async function loadTrack(i){
  if(i<0||buffers[i]||pending[i]||!ac)return;
  pending[i]=true;
  try{
   const response=await fetch('score-'+tracks[i]+'.mp3');if(!response.ok)throw new Error('score unavailable');
   buffers[i]=await ac.decodeAudioData(await response.arrayBuffer());lastUsed[i]=Date.now();
   let keep=Object.keys(lastUsed).map(Number).filter(j=>buffers[j]).sort((a,b)=>lastUsed[b]-lastUsed[a]);
   for(let j of keep.slice(4))if(j!==ambientIndex&&j!==wanted){delete buffers[j];delete lastUsed[j]}
  }catch{if(wanted===i){wanted=i===0?-1:0;if(i!==0)loadTrack(0)}}
  finally{delete pending[i];sync()}
 }
 function sync(){
  if(local){syncLocal();return}
  if(!ac||!master)return;
  master.gain.setTargetAtTime(enabled?.58:0,ac.currentTime,.07);
  if(ambientIndex===wanted)return;if(wanted>=0&&!buffers[wanted]){loadTrack(wanted);return}if(wanted>=0)lastUsed[wanted]=Date.now();
  if(ambient){let old=ambient;old.gain.gain.setTargetAtTime(0,ac.currentTime,.12);try{old.src.stop(ac.currentTime+.5)}catch{}ambient=null}
  ambientIndex=wanted;
  if(wanted<0)return;
  let src=ac.createBufferSource(),gain=ac.createGain();src.buffer=buffers[wanted];src.loop=true;
  src.loopStart=.025;src.loopEnd=src.buffer.duration-.035;
  gain.gain.value=0;src.connect(gain).connect(master);src.start(0,src.loopStart);gain.gain.setTargetAtTime(.55,ac.currentTime,.24);
  ambient={src,gain};
 }
 async function unlock(){
  if(local){localUnlocked=true;syncLocal();return}
  try{
   if(!ac){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();master=ac.createGain();master.gain.value=enabled?.58:0;master.connect(ac.destination)}
   if(ac.state==='suspended')await ac.resume();
   if(!loading){
    loading=true;
    const decode=async file=>ac.decodeAudioData(await (await fetch(file)).arrayBuffer());
    decode('effects.mp3').then(b=>fxBuffer=b).catch(()=>{loading=false});
   }
   sync();
  }catch{}
 }
 function fx(name,vol=1){
  if(local){
   if(!localUnlocked||!enabled)return;
   let t=performance.now()/1000,limit=name==='step'?.15:name==='cloth'?.12:.065;
   if(t-(recent[name]??-100)<limit)return;recent[name]=t;
   localEffects=localEffects.filter(a=>!a.ended&&!a.paused);if(localEffects.length>=8)return;
   const a=new Audio('fx/'+(Object.prototype.hasOwnProperty.call(slots,name)?name:'tap')+'.mp3');a.volume=Math.min(1,.58*vol*(name==='text'?.25:name==='step'?.42:.85));localEffects.push(a);a.play().catch(()=>{});return
  }
  if(!ac||!fxBuffer||!enabled||ac.state!=='running')return;
  let slot=slots[name]??17,t=ac.currentTime,limit=name==='step'?.15:name==='cloth'?.12:.065;
  if(t-(recent[name]??-100)<limit)return;recent[name]=t;
  try{
   let src=ac.createBufferSource(),gain=ac.createGain();src.buffer=fxBuffer;
   src.connect(gain).connect(master);let offset=slot+.025,duration=Math.min(.86,fxBuffer.duration-offset);if(duration<=0)return;
   gain.gain.setValueAtTime(Math.min(1.3,vol*(name==='text'?.25:name==='step'?.42:.85)),t);
   gain.gain.setTargetAtTime(0,t+Math.max(.06,duration-.11),.04);src.start(t,offset,duration);
  }catch{}
 }
 function scene(zone,kind,mode,bedOverride=false){
  const byZone={bar:'club',chat:'home',room:'home',movie:'home',morning:'home',kitchen:'home',canal:'petersburg',clockhouse:'petersburg',rats:'petersburg',photo:'petersburg',bus:'petersburg',hall:'institute',quiz:'institute',games:'institute',conspiracy:'institute',museum:'museum',football:'sport',squash:'sport',climb:'sport',palace:'winter',rink:'winter',theatre:'theatre',finale:'end'};
  let theme=byZone[zone]||'warm';
  if(mode==='mini'&&kind==='dance')theme='club';
  if(mode==='mini'&&['wolf','guard'].includes(kind))theme='play';
  if(bedOverride||mode==='title')wanted=-1;
  else if(mode==='end'||mode==='cinematic'||zone==='finale')wanted=tracks.indexOf('end');
  else wanted=tracks.indexOf(theme);
  sync();
 }
 function setEnabled(v){enabled=v;if(!v&&local)localEffects.forEach(a=>a.pause());sync();if(v)unlock()}
 window.addEventListener('pointerdown',unlock,{capture:true,passive:true});
 window.addEventListener('keydown',unlock,{capture:true});
 return {unlock,fx,scene,setEnabled};
})();
