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

const g=makeGame({wish:17,best:4321,attempts:5,title:'Честными лапками',awards:['gift','legend'],fruit:4,intro:true,sound:false}),run=g.run;
const layouts=new Set(),starts=new Set(),allKinds=new Set(),allBonuses=new Set();
let maxGap=0,maxMove=0;
for(let attempt=0;attempt<50;attempt++){
 run('start();while(nextId<300)createRow()');
 const rows=JSON.parse(run('JSON.stringify(platforms)'));
 assert.equal(rows.length,300);
 assert.equal(rows[0].y,0);assert.equal(rows[0].x,0);assert.equal(rows[0].w,136);assert.equal(rows[0].kind,'snow');
 layouts.add(JSON.stringify(rows.slice(0,40).map(p=>[p.x,p.y,p.w,p.kind,p.bonus])));
 starts.add(JSON.stringify(rows.slice(1,5).map(p=>[Math.round(p.x),p.bonus])));
 let risky=0,flasks=0;
 for(let i=0;i<rows.length;i++){
   const p=rows[i];allKinds.add(p.kind);allBonuses.add(p.bonus);
   assert.ok(p.x>=-146&&p.x<=146);assert.ok(p.w>=62);
   if(p.kind==='spring')assert.ok(p.y>2000);
   if(p.kind==='moving')assert.ok(p.y>4000);
   if(p.kind==='ice')assert.ok(p.y>6000);
   if(p.kind==='moving'||p.kind==='ice')risky++;else risky=0;
   assert.ok(risky<=2,'too many risky platforms');
   if(p.bonus==='flask')flasks++;
   if(i){
     const prev=rows[i-1],gap=p.y-prev.y;
     const move=Math.abs(p.x-prev.x-380*Math.floor((p.x-prev.x)/380+.5));
     assert.ok(gap>=75&&gap<=133.001,'unreachable vertical gap');
     assert.ok(move<=133.001,'unreachable horizontal move');
     maxGap=Math.max(maxGap,gap);maxMove=Math.max(maxMove,move);
     // At the highest vertical gap the standard jump has enough descending time
     // for the center separation including the full moving-platform oscillation.
     const time=(648+Math.sqrt(648**2-2*1280*gap))/1280;
     const possible=342*time-342**2/(2*3200);
     const worst=move+(p.kind==='moving'?32:0)+(prev.kind==='moving'?32:0);
     assert.ok(worst<possible,'moving target beyond jump reach');
   }
 }
 assert.ok(flasks<=1);
}
assert.equal(layouts.size,50);assert.equal(starts.size,50);
assert.equal(allKinds.size,4);
for(const bonus of ['die','card','present','fruit','star',''])assert.ok(allBonuses.has(bonus));
const counts=JSON.parse(run('bonusBag=[];JSON.stringify(Array.from({length:40},()=>randomBonus()).reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{}))'));
assert.deepEqual(counts,{'':18,star:10,fruit:5,present:3,card:2,die:2});
const forced=makeGame({attempts:5,intro:true,sound:false});
forced.run('start()');
assert.equal(forced.run('flaskRow'),1);
assert.equal(forced.run('platforms.find(p=>p.n===1).bonus'),'flask');
assert.equal(forced.run('platforms.filter(p=>p.bonus==="flask").length'),1);
console.log('PASS: 50 different maps, 15,000 platforms, safe distances, all platform types and bonuses, balanced item deck, guaranteed flask intact.',{maxGap,maxMove});
