(()=>{
'use strict';
const button=document.querySelector('#sound-toggle');
const volume=document.querySelector('#sound-volume');
let context=null,master=null,enabled=true;
function updateLevel(){
 if(!master)return;
 const audible=enabled&&!document.body.classList.contains('is-paused')&&!document.hidden;
 const level=.32*Math.pow(Number(volume.value)/100,1.2);
 master.gain.setTargetAtTime(audible?level:0,context.currentTime,.3);
}
function createSound(){
 const AudioContext=window.AudioContext||window.webkitAudioContext;
 if(!AudioContext)throw new Error('Audio unavailable');
 context=new AudioContext();
 master=context.createGain();master.gain.value=0;master.connect(context.destination);
 // A soft, low motor hum with slow changes in its load.
 const motor=context.createGain();motor.gain.value=.12;motor.connect(master);
 [85,170,340].forEach((frequency,index)=>{
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type='sine';oscillator.frequency.value=frequency;
  gain.gain.value=[.24,.4,.08][index];
  oscillator.connect(gain);gain.connect(motor);oscillator.start();
 });
 const load=context.createOscillator(),loadDepth=context.createGain();
 load.frequency.value=.19;loadDepth.gain.value=.012;
 load.connect(loadDepth);loadDepth.connect(motor.gain);load.start();
 // Filtered noise gives a distant swish of water and cloth.
 const buffer=context.createBuffer(1,Math.floor(context.sampleRate*19),context.sampleRate);
 const samples=buffer.getChannelData(0);let brown=0;
 // Uneven, rounded swells suggest water shifting around the drum.
 const splashes=Array.from({length:14},(_,i)=>({time:i*1.35+.15+Math.random()*.35,width:.22+Math.random()*.24,strength:.35+Math.random()*.25}));
 for(let i=0;i<samples.length;i++){
  const time=i/context.sampleRate;let swell=.12;
  for(const splash of splashes){const distance=(time-splash.time)/splash.width;swell+=splash.strength*Math.exp(-distance*distance*2)}
  const edge=Math.min(1,time/.4,(19-time)/.4);
  brown=(brown+.025*(Math.random()*2-1))/1.025;
  samples[i]=brown*5*swell*Math.max(0,edge);
 }
 const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;
 const low=context.createBiquadFilter();low.type='lowpass';low.frequency.value=620;low.Q.value=.35;
 const high=context.createBiquadFilter();high.type='highpass';high.frequency.value=140;high.Q.value=.35;
 const water=context.createGain();water.gain.value=.16;
 noise.connect(low);low.connect(high);high.connect(water);water.connect(master);
 const wash=context.createOscillator(),washDepth=context.createGain();
 wash.frequency.value=.33;washDepth.gain.value=.035;
 wash.connect(washDepth);washDepth.connect(water.gain);
 noise.start();wash.start();
}
function syncControls(){
 const playing=enabled&&context&&context.state==='running';
 button.setAttribute('aria-pressed',String(Boolean(playing)));
 button.setAttribute('aria-label',playing?'세탁기 소리 끄기':'세탁기 소리 재생하기');
 volume.hidden=!enabled;
}
function startSound(){
 if(!enabled)return;
 try{
  if(!context){
   createSound();
   context.addEventListener('statechange',()=>{syncControls();updateLevel()});
  }
  updateLevel();
  if(context.state!=='running')context.resume().then(()=>{syncControls();updateLevel()}).catch(()=>{syncControls()});
  syncControls();
 }catch(error){
  enabled=false;volume.hidden=true;
  button.setAttribute('aria-pressed','false');
  button.setAttribute('aria-label','세탁기 소리 다시 재생하기');
 }
}
button.addEventListener('click',()=>{
 const playing=enabled&&context&&context.state==='running';
 enabled=!playing;
 if(enabled)startSound();
 else{updateLevel();syncControls()}
});
function unlockSound(event){
 if(event.target.closest&&event.target.closest('#sound-toggle, #sound-volume'))return;
 if(enabled&&(!context||context.state!=='running'))startSound();
}
document.addEventListener('pointerdown',unlockSound,{capture:true,passive:true});
document.addEventListener('keydown',unlockSound,{capture:true});
volume.addEventListener('input',updateLevel);
document.addEventListener('laundrymotionchange',updateLevel);
document.addEventListener('visibilitychange',()=>{updateLevel();if(!document.hidden&&enabled)startSound()});
window.addEventListener('pagehide',()=>{if(master)master.gain.value=0;if(context)context.suspend()});
window.addEventListener('pageshow',()=>{if(enabled)startSound()});
startSound();
})();