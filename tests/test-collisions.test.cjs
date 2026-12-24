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


const g=makeGame({wish:17,best:4321,attempts:5,title:'На силе Пикника',awards:['gift','legend'],fruit:4,intro:true,sound:false});
const run=g.run;
assert.equal(run('data.title'),'На силе пикника');
assert.equal(run('data.best'),4321);
assert.equal(run('data.fruit'),4);
assert.match(run('badges.legend[0]'),/пикника/);
run('start();progress=()=>{}');
const reset=(kind='snow',bonus='')=>run(`
  x=vx=0; vy=-240; T=.6; mode='play'; dust=[];
  camera=0; worldTime=0; notice=0; trail=squash=0; energy=lives=0;
  platforms=[{x:0,base:0,y:250,w:100,n:3,kind:${JSON.stringify(kind)},bonus:${JSON.stringify(bonus)},broken:false,hit:0}];
`);
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

// Central spring collision occurs before the lower platform is reached.
reset('spring');
run('y=springSurface(platforms[0])+1;step(1/120)');
assert.equal(run('vy'),run('spring'));
approx(run('y'),run('springSurface(platforms[0])'));
assert.ok(run('y>platforms[0].y+19'));
assert.equal(g.$('toast').textContent,'Пружина!');

// Landing on a platform wing is an ordinary jump, not a spring boost.
reset('spring');
run('x=35;y=platforms[0].y+1;step(1/120)');
assert.equal(run('vy'),run('jump'));
assert.equal(run('y'),250);
assert.equal(run('platforms[0].hit'),0);

// Passing the cap on ascent never triggers a downward landing.
reset('spring');
run('y=springSurface(platforms[0])-1;vy=240;step(1/120)');
assert.ok(run('vy>0&&vy<jump'));
assert.equal(run('platforms[0].hit'),0);

// The falling player meets the actual animated top edge of the gift.
reset('snow','present');
run('y=bonusHeight(platforms[0])+12+5;vy=-120;step(1/120)');
assert.equal(run('platforms[0].bonus'),'present');
assert.ok(run('vy<0'));
run('y=bonusHeight(platforms[0])+12+1;vy=-240;step(1/120)');
assert.equal(run('platforms[0].bonus'),'');
assert.equal(run('vy'),run('spring'));
approx(run('y'),run('bonusHeight(platforms[0])+12'));
assert.equal(g.$('toast').textContent,'Суперпрыжок!');
run('step(1/120)');
assert.ok(run('vy<spring'),'gift must not trigger more than once');

// Side miss: no invisible wide pickup, then ordinary bounce on the platform.
reset('snow','present');
run('x=32;y=bonusHeight(platforms[0])+12+1;step(1/120)');
assert.equal(run('platforms[0].bonus'),'present');
assert.ok(run('vy<0'));
run('y=platforms[0].y+1;step(1/120)');
assert.equal(run('platforms[0].bonus'),'present');
assert.equal(run('vy'),run('jump'));

// Pickup from below still works, without snapping the player up to the gift.
reset('snow','present');
run('y=bonusHeight(platforms[0])-25;vy=120;step(1/120)');
assert.equal(run('platforms[0].bonus'),'');
assert.equal(run('vy'),run('spring'));
assert.ok(run('y<bonusHeight(platforms[0])+12'));
console.log('PASS: spring cap and edge, ascent, animated gift landing, no repeated/phantom pickup, old club title migration.');
