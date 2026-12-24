const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=__dirname+'/../src/';
const script=name=>fs.readFileSync(root+name,'utf8');
function makeGame(old){
 const nodes=new Map(),storage=new Map(),drawn=[],logs=[];
 if(old)storage.set('picnic.jump.2027.v1',JSON.stringify(old));
 let homeDraws=0;
 class El{
   constructor(tag='div',id=''){
     this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.style={};this.attrs={};this._text='';this._html='';this.hidden=false;
   }
   appendChild(node){this.children.push(node);return node}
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
 const document={hidden:false,getElementById:$,createElement:t=>t==='canvas'?canvas():new El(t),querySelectorAll:()=>[]};
 const context=vm.createContext({document,window:{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},$,
  console,mode:'home',W:390,H:844,T:0,ink:'#161433',cream:'#fff0d3',gold:'#ffdb78',
  unlock(){},syncMusic(){},tone(){},tune(){},rect(){},flask(){},cat(){},drawHome(){homeDraws++},requestAnimationFrame(){},
  matchMedia:()=>({matches:false}),setTimeout,clearTimeout});
 for(const name of ['config.js','wishes.js','achievements.js','card.js','game.js'])vm.runInContext(script(name),context,{filename:name});
 const run=source=>vm.runInContext(source,context);
 const saved=()=>JSON.parse(storage.get('picnic.jump.2027.v1'));
 return {run,$,saved,drawn,logs,get homeDraws(){return homeDraws}};
}

const g=makeGame({wish:17,best:4321,attempts:1,title:'Любимчик судьбы',awards:['lucky','flask','gift','legend'],fruit:4,intro:true,sound:false});
assert.equal(g.run('Object.keys(badges).length'),9);
assert.equal(g.run('data.awards.join()'),'flask,gift,legend');
assert.equal(g.saved().awards.includes('lucky'),false);
assert.equal(g.saved().wish,17);
g.run('awards()');assert.match(g.$('box').innerHTML,/Награды 3 \/ 9/);
const f=makeGame({intro:true,sound:false});
f.run('start();soar(300,true)');assert.equal(f.run('data.attempts'),1);
assert.equal(f.run('data.awards.join()'),'flask');
console.log('PASS: first attempt awards only flask; legacy lucky removed; count 9 and other rewards preserved.');
