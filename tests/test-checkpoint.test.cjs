const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname+'/../src/';
const script=name=>fs.readFileSync(root+name,'utf8');
function makeGame(old){
 const nodes=new Map(),storage=new Map(),drawn=[],logs=[];
 if(old)storage.set('picnic.jump.2027.v1',JSON.stringify(old));
 let homeDraws=0;
 class El{
   constructor(tag='div',id=''){
     this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.style={};this.attrs={};this._text='';this._html='';this.hidden=false;this.paused=true;
   }
   play(){this.paused=false;return Promise.resolve()} pause(){this.paused=true} appendChild(node){this.children.push(node);return node}
   set textContent(t){this._text=String(t)} get textContent(){return this._text}
   set innerHTML(h){this._html=h;this.children=[];for(const m of h.matchAll(/<([a-z]+)[^>]*\bid="([^"]+)"/g))nodes.set(m[2],new El(m[1],m[2]))}
   get innerHTML(){return this._html}
   setAttribute(k,v){this.attrs[k]=String(v)}
   getAttribute(k){return this.attrs[k]??null}
   replaceChildren(){this.children=[];this._html=''}
   querySelectorAll(tag){return this.children.filter(x=>x.tagName===tag.toUpperCase())}
   querySelector(tag){return this.querySelectorAll(tag)[0]}
   closest(){return null}
 }
 const $=id=>{if(!nodes.has(id))nodes.set(id,new El('div',id));return nodes.get(id)};
 function canvas(){
   const noop=()=>{};
   const ctx={createLinearGradient:()=>({addColorStop:noop}),fillRect:noop,strokeRect:noop,scale:noop,fillText(s){drawn.push(s)},measureText:s=>({width:s.length*18})};
   const e=new El('canvas');e.getContext=()=>ctx;e.toDataURL=()=> 'data:image/png;base64,test';return e
 }
 class AudioContext{
   constructor(){this.currentTime=1;this.destination={}}
   resume(){return Promise.resolve()}
   createOscillator(){
     function check(value,time){if(!Number.isFinite(value)||!Number.isFinite(time))throw new TypeError('AudioParam: non-finite value')}
     const node={frequency:{setValueAtTime:check,exponentialRampToValueAtTime:check},connect(target){return target},start(){},stop(){}};
     return node;
   }
   createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
 }
 const document={hidden:false,getElementById:$,createElement:t=>t==='canvas'?canvas():new El(t),querySelectorAll:()=>[]};
 const context=vm.createContext({document,window:{AudioContext},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},$,
  console,AudioContext,mode:'home',W:390,H:844,T:0,ink:'#161433',cream:'#fff0d3',gold:'#ffdb78',
  unlock(){},syncMusic(){},tone(){},tune(){},rect(){},flask(){},cat(){},drawHome(){homeDraws++},requestAnimationFrame(){},
  matchMedia:()=>({matches:false}),setTimeout,clearTimeout});
 for(const name of ['config.js','wishes.js','achievements.js','audio.js','card.js','game.js'])vm.runInContext(script(name),context,{filename:name});
 const run=source=>vm.runInContext(source,context);
 const saved=()=>JSON.parse(storage.get('picnic.jump.2027.v1'));
 return {run,$,saved,drawn,logs,get homeDraws(){return homeDraws}};
}

const g=makeGame({wish:17,best:1000,attempts:5,title:'Честными лапками',awards:['gift'],fruit:4,intro:true,sound:true}),run=g.run;
run('start()');
for(let h=100;h<=2000;h+=100)run('y='+h*10+';progress()');
run('y=20270;progress()');
assert.equal(run('mode'),'party');
run('reveal();resume()');
assert.equal(run('mode'),'play');
assert.equal(run('platforms.some(p=>p.n===-1)'),true);
run('for(const p of platforms)if(p.n!==-1){p.kind="snow";p.x=p.base=145;p.bonus=""}');
let max=0;
try{
 for(let i=0;i<320;i++){run('step(1/120)');max=Math.max(max,run('meters'));}
 assert.equal(run('mode'),'play');
 assert.equal(run('data.awards.includes("legend")'),true);
 assert.equal(max,2043);
 console.log('PASS: real checkpoint bounce and repeated jumps with sound enabled; peak '+max+' m');
}catch(e){
 console.error('Reproduced crash after '+max+' m:',e.message);process.exit(1)
}
const first=makeGame({intro:true,sound:true}),f=first.run;
f('start()');
for(let h=100;h<=1000;h+=100)f('y='+h*10+';progress()');
assert.equal(f('mode'),'party');
f('reveal();showWish(true);resume()');
assert.equal(f('mode'),'play');
assert.ok(f('platforms.some(p=>p.n===-1)'));
f('for(const p of platforms)if(p.n!==-1){p.kind="snow";p.x=p.base=145;p.bonus=""}');
for(let i=0;i<320;i++)f('step(1/120)');
assert.equal(f('mode'),'play');assert.equal(f('meters'),1016);assert.equal(f('data.collection.length'),1);
f('tone(undefined)');f('audio.createOscillator=()=>{throw new Error("Audio unavailable")};tone(4);step(1/120)');
assert.equal(f('mode'),'play');
console.log('PASS: personal gift checkpoint, invalid tone and unexpected Web Audio failure are handled.');
