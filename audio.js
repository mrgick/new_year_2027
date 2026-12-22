let audio;
function unlock(){
 if(!data.sound)return;
 try{audio??=new AudioContext();audio.resume()}catch{}
}
function tone(n,len=.28,amp=.055,type='sine',delay=0,end=n){
 if(!audio||!data.sound)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),vol=audio.createGain();
 o.type=type;
 o.frequency.setValueAtTime(330*2**(n/12),t);
 o.frequency.exponentialRampToValueAtTime(330*2**(end/12),t+len);
 vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(amp,t+.009);
 vol.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(vol).connect(audio.destination);o.start(t);o.stop(t+len+.01);
}
function tune(notes){notes.forEach((n,i)=>tone(n,.45,.066,'triangle',i*.094))}
// Вальс Пикселя. При паузе сохраняем позицию в треке.
function syncMusic(){
 const track=document.getElementById('waltz');
 if(mode==='play' && data.sound && !document.hidden){
   if(track.paused)track.play().catch(()=>{});
 }else if(!track.paused)track.pause();
}
