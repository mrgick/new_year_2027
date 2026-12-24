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
const old={wish:17,best:4321,attempts:5,title:'Честными лапками',awards:['gift','legend'],fruit:4,intro:true,sound:false};
let game=makeGame(old),run=game.run,$=game.$;
assert.equal(run('data.collection.join()'),'17');
assert.equal(run('data.wish'),17);
assert.equal(run('data.best'),4321);
assert.equal(run('data.awards.join()'),'gift,legend');
assert.equal($('myWish').textContent,'Мои пожелания · 1/60');
run('album();scene()');
assert.equal(game.homeDraws,1);
assert.equal($('albumGrid').children.length,60);
assert.equal($('albumGrid').children.filter(e=>e.tagName==='BUTTON').length,1);
assert.match($('albumGrid').children[0].attrs['aria-label'],/Личное пожелание/);
$('albumGrid').children[0].onclick();
assert.equal(run('mode'),'card');
assert.equal($('postcard').alt,run("wishes[17].join('. ')"));
assert.ok(game.drawn.includes(old.title.replace(/^/,'★   ').concat('   ★')));
$('box').children.at(-1).onclick();
assert.equal(run('mode'),'album');
run('start()');
assert.equal(run('earlyCollection'),true);
assert.equal(run('nextCollectionMilestone'),1000);
for(let m=100;m<1000;m+=100)run('y='+m*10+';progress()');
run('y=9990;progress()');assert.equal(run('data.collection.length'),1);
run('y=10000;progress()');assert.equal(run('data.collection.length'),2);
assert.equal(run('mode'),'collectionReward');
assert.equal($('rewardPreview').children[0].width,432);
assert.equal($('rewardPreview').children[0].height,540);
assert.equal($('rewardPreview').children[0].attrs['aria-label'],run("wishes[data.collection[1]].join('. ')"));
const beforeReward=run('JSON.stringify({x,y,vx,vy,flight,camera,peak})');
$('box').children.at(-1).onclick();
assert.equal(run('mode'),'play');assert.equal(run('JSON.stringify({x,y,vx,vy,flight,camera,peak})'),beforeReward);

assert.equal(run('nextCollectionMilestone'),2027);
assert.equal($('goal').textContent,'🎁 2027 м');
for(let m=1100;m<=2000;m+=100)run('y='+m*10+';progress()');
run('y=20260;progress()');assert.equal(run('data.collection.length'),2);
run('y=20270;progress()');assert.equal(run('data.collection.length'),3);
assert.equal(run('mode'),'collectionReward');
assert.equal(run('nextCollectionMilestone'),3000);
$('box').children.at(-1).onclick();assert.equal(run('mode'),'play');
for(let m=2100;m<3000;m+=100)run('y='+m*10+';progress()');
run('y=29990;progress()');assert.equal(run('data.collection.length'),3);
run('y=30000;progress()');
assert.equal(run('data.collection.length'),4);
assert.equal(run('nextCollectionMilestone'),4000);
assert.equal(run('mode'),'collectionReward');$('box').children.at(-1).onclick();assert.equal(run('mode'),'play');
assert.equal($('goal').textContent,'🎁 4000 м');
assert.equal($('track').hidden,false);
run('collectMilestones();meters=3000;collectMilestones()');
assert.equal(run('data.collection.length'),4);
run('meters=4000;collectMilestones()');
assert.equal(run('data.collection.length'),5);
$('box').children.at(-1).onclick();
assert.equal(run('new Set(data.collection).size'),5);
run('album()');
assert.equal($('albumGrid').children.filter(e=>e.tagName==='BUTTON').length,5);
$('albumGrid').children[1].onclick();
assert.equal($('postcard').alt,run("wishes[data.collection[1]].join('. ')"));
assert.ok(game.drawn.includes('★   Коллекция Пикника   ★'));
assert.match($('box').innerHTML,/пожелание-\d+\.png/);
assert.equal(run('data.wish'),17);
run('start();meters=3000;collectMilestones()');
assert.equal(run('data.collection.length'),8);
assert.equal(run('nextCollectionMilestone'),4000);
for(let i=0;i<3;i++)$('box').children.at(-1).onclick();
assert.equal(run('mode'),'play');
run('meters=6500;collectMilestones()');
assert.equal(run('data.collection.length'),11);
assert.equal(run('nextCollectionMilestone'),7000);
assert.equal(run('new Set(data.collection).size'),11);
for(let i=0;i<3;i++)$('box').children.at(-1).onclick();
run('start();meters=100000;collectMilestones()');
assert.equal(run('data.collection.length'),60);
assert.equal(run('new Set(data.collection).size'),60);
assert.equal(run('data.awards.filter(i=>i==="collector").length'),1);
run('collectMilestones()');
assert.equal(run('data.collection.length'),60);
assert.equal(run('data.awards.filter(i=>i==="collector").length'),1);
assert.equal(game.saved().collection.length,60);
assert.equal(game.saved().wish,17);
const reload=makeGame(game.saved());
assert.equal(reload.run('data.collection.length'),60);
assert.equal(reload.run('data.wish'),17);
reload.run('album()');
assert.equal(reload.$('albumGrid').children.filter(e=>e.tagName==='BUTTON').length,60);
reload.run('awards()');
assert.match(reload.$('box').innerHTML,/Хранитель новогодних чудес/);
assert.match(reload.$('box').innerHTML,/Награды .* \/ 9/);
const fresh=makeGame({intro:true,sound:false});
assert.equal(fresh.run('data.collection.length'),0);
fresh.run('album();scene()');
assert.equal(fresh.$('albumGrid').children.length,60);
assert.equal(fresh.$('albumGrid').children.filter(e=>e.tagName==='BUTTON').length,0);
fresh.run('start()');
for(let h=100;h<=1000;h+=100)fresh.run('y='+h*10+';progress()');
assert.equal(fresh.run('data.collection.length'),1);
assert.equal(fresh.run('data.collection[0]'),fresh.run('data.wish'));
assert.equal(fresh.run('mode'),'party');
fresh.run('reveal();showWish(true)');
assert.equal(fresh.$('postcard').alt,fresh.run("wishes[data.wish].join('. ')"));
assert.equal(fresh.$('box').children[0].textContent,'Продолжить игру');
fresh.$('box').children[0].onclick();
assert.equal(fresh.run('mode'),'play');
assert.equal(fresh.run('earlyCollection'),false);
for(let h=1100;h<=2000;h+=100)fresh.run('y='+h*10+';progress()');
fresh.run('y=20270;progress()');
assert.equal(fresh.run('data.awards.includes("legend")'),true);
assert.equal(fresh.run('data.collection.length'),1);
assert.equal(fresh.run('nextCollectionMilestone'),3000);
fresh.run('reveal();resume()');
for(let h=2100;h<=3000;h+=100)fresh.run('y='+h*10+';progress()');
assert.equal(fresh.run('data.collection.length'),2);
assert.equal(fresh.run('mode'),'collectionReward');fresh.$('box').children.at(-1).onclick();
fresh.run('start();meters=1000;collectMilestones()');
assert.equal(fresh.run('earlyCollection'),true);
assert.equal(fresh.run('data.collection.length'),3);
assert.equal(fresh.run('nextCollectionMilestone'),2027);
fresh.$('box').children.at(-1).onclick();
fresh.run('meters=2027;collectMilestones()');
assert.equal(fresh.run('data.collection.length'),4);
assert.equal(fresh.run('nextCollectionMilestone'),3000);

const dirty=makeGame({...old,collection:[2,17,2,900,null,3]});
assert.equal(dirty.run('data.collection.join()'),'17,2,3');
console.log('PASS: collection popup, preserved physics on resume, reward previews, legacy migration, 60 tiles, original and bonus postcards, 3000/4000 thresholds, separate attempts, multi-threshold crossing, unique collection, full achievement, persistence, fresh gift flow, dynamic count.');
