const width=380,{gravity,jump,spring,goal,secret}=CONFIG;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrap=x=>x-width*Math.floor(x/width+.5);
const scale=()=>Math.min(W/width,H/590);
const view=()=>H/scale();
const pick=a=>a[Math.floor(Math.random()*a.length)];
const keys=new Set(),fingers=new Map();
const levels=['Двор «пикника»','Заснеженный город','Сказочный лес','Над облаками','Северное сияние','Звёздное небо'];
const quotes=['Пиксель требует переброс!','Это была тренировочная партия.','Правила прочитали неправильно. Начинаем заново!','Кто-то перевернул игровое поле.','Неудачный бросок кубика…','Кот использовал одну из девяти жизней.','А можно отменить последний ход?','Кажется, пора перечитать правила.','Дед Мороз делает вид, что ничего не видел.','Ещё одну партию и точно спать!','Главное — участие. Но давай ещё раз.','Это не поражение. Это изучение механик.'];
const quips=['Ты сюда кота гладить пришёл или за подарком?','Я вообще-то спал.','Кто-нибудь видел мой кубик?','Сначала покорми, потом играй.','Мяу. Это всё, что я скажу.'];
let x,y,vx,vy,camera,peak,meters,energy,lives,worldTime,facing,squash,trail,nextId,platforms,dust;
let flaskRow,assisted,flight,celebration,checkpoint,dice,notice=0,petCount=0,petTimer;
let wasGift=false,earlyCollection=false,nextCollectionMilestone=3000;
let bonusBag=[],riskyStreak=0;
const collectionGoal=m=>Math.max(3000,(Math.floor(m/1000)+1)*1000);
const nextRunGoal=m=>m<goal&&(!wasGift||earlyCollection)?goal:m<secret?secret:collectionGoal(m);
const followingCollectionMilestone=m=>m===goal?secret:m===secret?3000:m+1000;
const box=$('box'), overlay=$('overlay');
const chat=CONFIG.chat?'<a class="chat">Чат пикника ↗</a>':'';
function chatLinks(){
 for(const key of ['chat','santa']){
   document.querySelectorAll('.'+key).forEach(a=>{
     a.hidden=!CONFIG[key];
     if(!a.hidden){
       a.href=CONFIG[key];a.rel='noopener noreferrer';a.target='_blank';
     }
   })
 }
}
function release(){keys.clear();fingers.clear()}
function say(text,duration=1.8){$('toast').textContent=text;notice=duration}
function refresh(){
 $('record').textContent=data.best+' м';
 $('myWish').textContent='Мои пожелания · '+data.collection.length+'/'+wishes.length;
 if(data.wish!==null)$('mission').innerHTML=data.awards.includes('legend')
   ? data.collection.length===wishes.length
     ? 'Все пожелания собраны!<br>Попробуй побить свой рекорд.'
     : 'Золотая шапка твоя!<br>Собирай пожелания от <b>1000 м</b>.'
   : 'Пожелание у тебя!<br>А что ждёт Пикселя на <b>2027 м</b>?';
}
function soundIcon(){
 $('sound').setAttribute('aria-pressed',String(data.sound));
 $('waves').setAttribute('d',data.sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M15 8l7 8m0-8-7 8')
}
$('sound').onclick=()=>{data.sound=!data.sound;save();soundIcon();unlock();syncMusic();tone(4)};
$('pet').onclick=()=>{
 if(++petCount%5)return;
 unlock();tone(6,.21,.1,'triangle',0,15);tone(15,.3,.09,'triangle',.14,2);
 $('meow').hidden=false;$('meow').textContent=pick(quips);
 clearTimeout(petTimer);petTimer=setTimeout(()=>$('meow').hidden=true,2300);
};
function screenMode(next){
 mode=next;release();refresh();syncMusic();
 $('home').hidden=mode!=='home';
 $('hud').hidden=$('pause').hidden=mode!=='play';
 $('bar').hidden=mode!=='home'&&mode!=='play';
 overlay.hidden=true;overlay.className='';box.className='';box.textContent='';
 $('meow').hidden=true;
}
function home(){celebration=null;screenMode('home');save()}
function popup(next,tag,title,body,buttons,style=''){
 screenMode(next);
 overlay.hidden=false;
 if(style==='celebrate')overlay.className='festive';
 box.className=style;
 box.innerHTML='<div class="tag">'+tag+'</div><h1 id="heading">'+title+'</h1>'+body;
 buttons.forEach(([label,fn,cls=''])=>{
   const button=document.createElement('button');
   button.className=cls;button.textContent=label;button.onclick=fn;box.appendChild(button)
 });
 chatLinks();box.scrollTop=0;overlay.scrollTop=0;
}
function story(first){
 const begin=()=>{data.intro=true;save();start()};
 popup('story','пикник • Прыжок в 2027','Новогоднее приключение Пикселя',
 '<p>Помоги Пикселю подняться на 1000 метров и получи своё пожелание на 2027 год.</p>',
 [['Вперёд!',begin,'primary'],[first?'Пропустить':'В меню',first?begin:home,'flat']]);
}
function awards(){
 const back=mode==='play'?resume:home;save();
 popup('awards','Мандарины • '+data.fruit+'   /   Рекорд • '+data.best+' м','Награды '+data.awards.length+' / '+Object.keys(badges).length,
 Object.entries(badges).map(([k,[name,desc]])=>{
   const got=data.awards.includes(k);
   return '<div class="award '+(got?'':'locked')+'"><span>'+(got?'★':'☆')+'</span><div>'+name+'<small>'+desc+'</small></div></div>'
 }).join(''),[['Назад',back,'primary']]);
}
function album(){
 const count=data.collection.length,total=wishes.length;
 const description=count===total?'Все пожелания собраны!':
   count===0?'Первое личное пожелание ждёт на высоте 1000 м.':
   data.awards.includes('legend')?'В каждой новой попытке пожелания ждут на 1000, 2027, 3000 м и далее через каждую тысячу.':
   'Новые пожелания — на 3000 м и каждой следующей тысяче. Золотая шапка откроет дополнительные награды в новых попытках.';
 const body='<div class="album-count"><strong>Открыто '+count+' из '+total+'</strong>'+
   '<div class="album-track" role="progressbar" aria-label="Коллекция пожеланий" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+count+'"><i style="width:'+(count/total*100)+'%"></i></div></div>'+
   '<p class="album-note">'+description+'</p>'+
   '<div class="album-grid" id="albumGrid" aria-label="Открытые и закрытые пожелания"></div>';
 popup('album','пикник • 2027','Мои пожелания',body,[['В меню',home,'primary']],'album');
 const grid=$('albumGrid');
 for(let i=0;i<total;i++){
   const index=data.collection[i],opened=index!==undefined;
   const slot=document.createElement(opened?'button':'div');
   const personal=opened&&index===data.wish;
   slot.className='album-slot'+(opened?' opened':' locked')+(personal?' personal':'');
   const glyph=document.createElement('span');glyph.className='album-glyph';
   glyph.textContent=opened?'✉':'🔒';glyph.setAttribute('aria-hidden','true');
   slot.appendChild(glyph);
   if(opened){
     const label=document.createElement('span');label.className='album-label';label.textContent=wishes[index][0];slot.appendChild(label);
     if(personal){
       const marker=document.createElement('span');marker.className='album-personal';marker.textContent='Личное';slot.appendChild(marker);
     }
     slot.title=wishes[index][0];slot.setAttribute('aria-label',(personal?'Личное пожелание: ':'Пожелание: ')+wishes[index][0]);
     slot.onclick=()=>showWish(false,index,true);
   }else slot.setAttribute('aria-label','Пожелание ещё не открыто');
   grid.appendChild(slot);
 }
}
function showWish(inGame=false,index=data.wish,fromAlbum=false){
 if(!validWish(index)||!data.collection.includes(index))return;
 const personal=index===data.wish;
 const png=postcard(index),src=png.toDataURL('image/png');
 popup('card','пикник • 2027',personal?'Твоё пожелание':'Пожелание из коллекции',
 '<img id="postcard" alt=""><a id="download" download="пикник-2027'+(personal?'':'-пожелание-'+(index+1))+'.png">Скачать открытку · PNG</a><div class="row">'+chat+'<a class="santa">Дед Мороз ↗</a></div>',
 [...(inGame?[['Продолжить игру',resume,'primary']]:[]),fromAlbum?['К коллекции',album,'flat']:['В меню',home,'flat']],'card');
 $('postcard').src=src;$('postcard').alt=wishes[index].join('. ');
 $('download').href=src;
}
function showCollectionReward(indices,position=0){
 const index=indices[position],last=position===indices.length-1;
 const complete=last&&data.collection.length===wishes.length;
 const preview=postcard(index,.4);
 preview.setAttribute('role','img');preview.setAttribute('aria-label',wishes[index].join('. '));
 popup('collectionReward',meters+' м • Коллекция '+data.collection.length+'/'+wishes.length,
   complete?'Все пожелания собраны!':'Новое пожелание!',
   (complete?'<p>★ Хранитель новогодних чудес</p>':'')+'<div id="rewardPreview"></div><a id="downloadReward" href="#" download="пикник-2027-пожелание-'+(index+1)+'.png">Скачать открытку · PNG</a>',
   [[last?'Продолжить игру':'Следующее пожелание',last?resume:()=>showCollectionReward(indices,position+1),'primary']],'card reward');
 $('rewardPreview').appendChild(preview);
 // Полную PNG создаём только по желанию игрока, а не в игровом цикле.
 const download=$('downloadReward');
 download.onclick=()=>{if(download.getAttribute('href')==='#')download.href=postcard(index).toDataURL('image/png')};
}
function start(){
 unlock();
 if(!data.intro){story(true);return}
 screenMode('play');
 data.attempts++;save();
 x=y=vx=camera=peak=meters=energy=lives=worldTime=nextId=squash=trail=0;
 facing=1;vy=jump;dust=[];platforms=[];
 bonusBag=shuffled(['star','fruit','']);riskyStreak=0;
 assisted=false;flight=celebration=dice=null;
 checkpoint=false;wasGift=data.wish!==null;
 // Дополнительные ранние награды доступны с первой новой попытки после золотой шапки.
 earlyCollection=wasGift&&data.awards.includes('legend');
 nextCollectionMilestone=earlyCollection?goal:3000;
 const chance=wasGift?CONFIG.afterWish:CONFIG.odds[Math.min(data.attempts,6)-1];
 flaskRow=!wasGift&&data.attempts>=6?1:Math.random()<chance?7+Math.floor(Math.random()*21):-1;
 populate();hud();tone(2);
 say((matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&!('PointerEvent' in window)))?'Удерживай левую или правую половину экрана':'Двигайся клавишами A / D или стрелками',3.5)
}
function resume(){
 unlock();screenMode('play');hud();
 if(celebration){
   celebration=null;
   say(meters>=secret?'Дальше — к 3000 м!':'Дальше — к 2027 м!');
   if(!flight){vy=jump;vx=0;trail=.3}
 }
}
function pause(){
 if(mode!=='play')return;
 save();
 popup('pause','Пиксель отдыхает','Пауза','<div class="stat">'+meters+' м</div><p>Собери пять звёзд для спасения. Лёд трескается после прыжка, а пружины подбрасывают выше.</p><p>Мандарины • '+data.fruit+'</p>'+chat,
 [['Продолжить',resume,'primary'],['В меню',home,'flat']]);
}
function over(){
 save();tone(-7,.5,.09,'triangle',0,-24);
 const complete=data.collection.length===wishes.length;
 const next=nextRunGoal(meters);
 const message=(meters>=secret||earlyCollection)&&complete?'Все пожелания собраны!':
  'До '+(earlyCollection||meters>=secret?'следующего пожелания':next===goal?'пожелания':'секретной цели')+' ещё '+(next-meters)+' м';
 popup('over',pick(quotes),'Высота '+meters+' м',
 '<p>Рекорд <b>'+data.best+' м</b></p><p>'+message+'</p>',
 [['Ещё раз',start,'primary'],['В меню',home,'flat']]);
}
$('start').onclick=start;$('story').onclick=()=>story(false);
$('myWish').onclick=album;
$('badges').onclick=$('best').onclick=awards;
$('pause').onclick=pause;
window.onblur=pause;window.onpagehide=save;
document.onvisibilitychange=()=>{if(document.hidden)pause()};
window.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
   if(mode==='play'){e.preventDefault();keys.add(e.code)}
   return;
 }
 if(e.repeat||!['Space','Enter','Escape','KeyP'].includes(e.code))return;
 if((e.code==='Enter'||e.code==='Space')&&e.target.closest('button,a')&&mode!=='play')return;
 e.preventDefault();
 if(mode==='play')pause();
 else if(mode==='pause')resume();
 else if(mode==='album'&&e.code==='Escape')home();
 else if(['Enter','Space'].includes(e.code)){
   if(mode==='home'||mode==='over')start();
   else if(mode==='story')box.querySelector('button').click()
 }
};
window.onkeyup=e=>keys.delete(e.code);
// Пока палец прижат, половина экрана задаёт направление.
const side = e => e.clientX < W/2 ? -1 : 1;
if('PointerEvent' in window || !('ontouchstart' in window)){
  window.onpointerdown = e => {
    if(mode!=='play' || e.pointerType==='mouse' || e.target.closest('button')) return;
    fingers.set(e.pointerId, side(e));
  };
  window.onpointermove = e => {
    if(fingers.has(e.pointerId)) fingers.set(e.pointerId, side(e));
  };
  window.onpointercancel = window.onpointerup = e => fingers.delete(e.pointerId);
}else{
  // Safari до поддержки Pointer Events: обрабатываем касания напрямую.
  window.addEventListener('touchstart',e=>{
    if(mode!=='play'||e.target.closest('button'))return;
    for(let i=0;i<e.changedTouches.length;i++){
      const t=e.changedTouches[i];fingers.set(t.identifier,side(t));
    }
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  window.addEventListener('touchmove',e=>{
    let handled=false;
    for(let i=0;i<e.changedTouches.length;i++){
      const t=e.changedTouches[i];
      if(fingers.has(t.identifier)){fingers.set(t.identifier,side(t));handled=true}
    }
    if(handled&&e.cancelable)e.preventDefault();
  },{passive:false});
  const endTouch=e=>{
    for(let i=0;i<e.changedTouches.length;i++)fingers.delete(e.changedTouches[i].identifier);
  };
  window.addEventListener('touchend',endTouch);
  window.addEventListener('touchcancel',endTouch);
}

function burst(px,py,color) {
  for(let i=0;i<13;i++)dust.push({x:px,y:py,dx:Math.random()*200-100,
    dy:30+Math.random()*125,life:.25+Math.random()*.28,color});
}
// Высота верхней крышки пружины совпадает с её пиксельным рисунком.
const springCapOffset=p=>19+p.hit*36;
const platformShake=p=>Math.sin(p.hit/.22*Math.PI)*4;
const springSurface=p=>p.y+springCapOffset(p)-platformShake(p);
// Подарок покачивается в воздухе; его коллизия следует за рисунком.
const bonusHeight=p=>p.y+37-Math.sin(T*3+p.n)*3;
function bounce(p,onSpring=false) {
  vy=onSpring?spring:jump;
  squash=.12;
  // Прыжок на край платформы не активирует стоящую в центре пружину.
  if(p.kind!=='spring'||onSpring)p.hit=.22;
  y=onSpring?springSurface(p):p.y;
  if(p.kind==='ice')p.broken=true;
  if(onSpring) {
    trail=.88; say('Пружина!'); tone(16);
  } else tone([0,4,7,9,12][p.n%5]??0); // У наградной платформы n=-1: используем безопасную ноту.
  burst(x,y,onSpring?'#ffe36a':'#cafbff');
}

function shuffled(items){
 for(let i=items.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [items[i],items[j]]=[items[j],items[i]];
 }
 return items;
}
// Перемешиваем «колоду» бонусов: разное расположение, прежние близкие частоты.
function randomBonus(){
 if(!bonusBag.length)bonusBag=shuffled([
   ...Array(2).fill('die'),...Array(2).fill('card'),...Array(3).fill('present'),
   ...Array(5).fill('fruit'),...Array(10).fill('star'),...Array(18).fill('')
 ]);
 return bonusBag.pop();
}
function randomKind(altitude){
 const r=Math.random();
 let kind=altitude>2000&&r<.09?'spring':
          altitude>4000&&r<.32?'moving':
          altitude>6000&&r<.46?'ice':'snow';
 // Не создаём больше двух сложных платформ подряд.
 if(kind==='moving'||kind==='ice'){
   if(riskyStreak>=2){kind='snow';riskyStreak=0}
   else riskyStreak++;
 }else riskyStreak=0;
 return kind;
}
function createRow(){
 const n=nextId++,prev=platforms[platforms.length-1],diff=Math.min(1,n/165);
 const altitude=n?prev.y+75+Math.random()*18+40*diff:0;
 // Разный маршрут с контролируемой дистанцией прыжков, включая первые платформы.
 const distance=n<4?30+Math.random()*60:46+Math.random()*87;
 let base=0;
 if(n){
   const direction=pick([-1,1]);
   base=clamp(wrap(prev.base+direction*distance),-146,146);
   // У границы перенос и ограничение координаты не должны удлинять прыжок.
   if(Math.abs(wrap(base-prev.base))>distance+.0001)base=clamp(prev.base-direction*distance,-146,146);
 }
 const kind=n?randomKind(altitude):'snow';
 const w=!n?136:n<4?105+Math.random()*8-4:Math.max(62,92-30*diff+Math.random()*12-6);
 const bonus=n===flaskRow?'flask':!n||kind==='spring'?'':randomBonus();
 platforms.push({n,x:base,base,y:altitude,w,kind,bonus,broken:false,hit:0});
}
function populate(){
 const cutoff=camera-view()*.16-65;
 let cut=0;
 // Массив отсортирован по высоте. Удаляем элементы только когда они действительно уходят вниз.
 while(cut<platforms.length-1&&platforms[cut].y<=cutoff)cut++;
 if(cut)platforms.splice(0,cut);
 while(!platforms.length||platforms[platforms.length-1].y<camera+view()+180)createRow()
}
let recordSavePending=false;
function saveRecordSoon(){
 if(recordSavePending)return;
 recordSavePending=true;
 const flush=()=>{recordSavePending=false;save()};
 if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(flush,{timeout:1500});
 else setTimeout(flush,250);
}
function setHudText(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function hud(){
 meters=Math.floor(peak/10);
 if(meters>data.best){data.best=meters;setHudText('record',meters+' м');if(meters%25===0)saveRecordSoon()}
 setHudText('height',meters+' м');
 setHudText('energy',(energy===5?'♥':'★'.repeat(energy)+'☆'.repeat(5-energy))+(lives?' +♥'+lives:''));
 const complete=data.collection.length===wishes.length;
 const end=nextRunGoal(meters);
 const beginning=meters<secret?(earlyCollection&&meters>=goal?goal:0):Math.max(secret,end-1000);
 $('track').hidden=(meters>=secret||earlyCollection)&&complete;
 setHudText('goal',(end===secret&&!earlyCollection?'★ ':'🎁 ')+end+' м');
 $('fill').style.width=Math.min(100,Math.max(0,(meters-beginning)/(end-beginning)*100))+'%';
}
function stars(n){
 energy=Math.min(5,energy+n);tone(11+energy);
 if(energy===5){say('Спасение готово!');award('star')}
}
function soar(amount,elixir){
 const top=elixir&&!wasGift&&meters<goal?goal*10:y+amount*10;
 flight={from:y,to:top,time:0,duration:elixir?3.5:1.65,startX:x};
 if(elixir){assisted=true;award('flask');say('Сила пикника!',3.45)}
 else say('Шестёрка! Полёт на 150 м');
 tune([0,4,7,12,16,19,24]);vx=0;vy=0;trail=1;
}
function collect(p){
 const bonus=p.bonus;p.bonus='';burst(p.x,p.y+37,gold);
 switch(bonus){
  case 'star': stars(1);break;
  case 'fruit':data.fruit++;save();say('Мандарины • '+data.fruit);tone(9);if(data.fruit>=CONFIG.fruitGoal)award('fruit');break;
  case 'card':lives++;say('Карта удачи • +1 спасение');tune([5,9,12]);break;
  case 'present':vy=spring;trail=.85;say('Суперпрыжок!');tune([0,7,12]);break;
  case 'flask':soar(300,true);break;
  case 'die':{
   const roll=1+Math.floor(Math.random()*6);
   dice={roll,time:1.3};
   tune([0,3,0,3]);
   if(roll<=3){stars(roll);say('На кубике '+roll+' • +'+roll+' ★')}
   if(roll===4){vy=spring;trail=.8;say('Четвёрка • Суперпрыжок!')}
   if(roll===5){lives++;say('Пятёрка • +1 спасение')}
   if(roll===6){award('six');soar(150,false)}
  }
 }
 hud()
}
function celebrate(legend){
 if(!legend){
   checkpoint=true;
   if(!assisted)award('paws');
   if(data.wish!==null)return;
   data.wish=Math.floor(Math.random()*wishes.length);
   if(!data.collection.includes(data.wish))data.collection.unshift(data.wish);
   data.title=assisted?(data.attempts===1?'Любимчик судьбы':'На силе пикника'):'Честными лапками';
   award('gift')
 }else award('legend');
 save();release();
 celebration={time:0,legend};flight=null;
 // После открытки кот стартует с широкой платформы у подарка.
 y=peak;x=0;vx=0;vy=0;
 platforms=platforms.filter(p=>Math.abs(p.y-y)>22);
 platforms.push({x:0,base:0,y,w:165,n:-1,kind:'snow',bonus:'',hit:0});
 platforms.sort((a,b)=>a.y-b.y);
 tune([0,4,7,12,7,12,16,19,24]);
 screenMode('party')
}
function reveal(){
 if(celebration.legend){
  popup('legend','★ Легенда пикника ★','Ты допрыгнул до 2027 года!',
    '<p><b>Золотая шапка теперь твоя!</b></p><p>Собирай новые пожелания на 3000 м и каждой следующей тысяче. В новых попытках они будут открываться ещё и на 1000 и 2027 м.</p>',
    [['Продолжить игру',resume,'primary'],['В меню',home,'flat']],'celebrate')
 }else{
  popup('gift','1000 м • Резиденция Деда Мороза','С Новым 2027 годом!',
    '<p>Ты и Пиксель добрались до цели! Дед Мороз приготовил для тебя новогоднее пожелание.</p>',
    [['Открыть подарок',()=>{tune([7,12,16,24]);showWish(true)},'primary']],'celebrate')
 }
}
function collectMilestones(){
 if(data.wish===null)return;
 const added=[];
 while(meters>=nextCollectionMilestone&&data.collection.length<wishes.length){
   nextCollectionMilestone=followingCollectionMilestone(nextCollectionMilestone);
   const index=unlockCollectionWish();
   if(index!==null)added.push(index);
 }
 if(!added.length)return;
 if(data.collection.length===wishes.length)award('collector');
 tune([0,7,12,16,19]);hud();refresh();save();
 // Пауза с превью новой открытки; координаты, скорость и полёт остаются нетронутыми.
 if(mode==='play')showCollectionReward(added);
}
function progress(){
 const prev=meters;
 peak=Math.max(peak,y);camera=Math.max(camera,y-view()*.46);
 populate();
 if(Math.floor(peak/10)===meters)return;
 hud();
 if(prev<100&&meters>=100)award('first');
 for(let i=1;i<=4;i++)if(prev<i*200&&meters>=i*200&&!flight)say(levels[i]);
 if(!flight&&(!wasGift||earlyCollection)&&prev<500&&meters>=500)say('Половина пути!');
 if(!flight&&(!wasGift||earlyCollection)&&prev<900&&meters>=900)say('Пожелание уже близко!');
 if(!checkpoint&&meters>=goal)celebrate(false);
 if(meters>=secret&&!data.awards.includes('legend'))celebrate(true);
 collectMilestones();
}
function step(dt){
 worldTime+=dt;
 if(notice>0 && (notice-=dt)<=0)$('toast').textContent='';
 if(dice && (dice.time-=dt)<=0)dice=null;
 squash=Math.max(0,squash-dt);
 trail=Math.max(0,trail-dt);
 for(let i=dust.length-1;i>=0;i--){const a=dust[i];a.life-=dt;a.dy-=510*dt;a.y+=a.dy*dt;a.x+=a.dx*dt;if(a.life<=0)dust.splice(i,1)}
 if(flight){
   const f=flight;
   f.time+=dt;
   const t=clamp((f.time-.18)/(f.duration-.18),0,1);
   const smooth=t*t*(3-2*t);
   y=f.from+(f.to-f.from)*smooth;
   x=f.startX*(1-smooth);trail=1;
   if(t>=1){flight=null;vy=jump;trail=.35}
   progress();return
 }
 let axis;for(const direction of fingers.values())axis=direction;
 axis??=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 vx+=clamp(axis*CONFIG.speed-vx,-dt*3200,dt*3200);
 x=wrap(x+vx*dt);
 if(Math.abs(vx)>15)facing=Math.sign(vx);
 const old=y;
 vy-=gravity*dt;y+=vy*dt;
 for(const p of platforms){
   p.hit=Math.max(0,p.hit-dt);
   if(p.kind==='moving')p.x=p.base+32*Math.sin(worldTime*1.75+p.n);
   if(p.broken)continue;
   const distance=Math.abs(wrap(x-p.x));
   if(p.bonus==='present'){
     // Верх ленты +12, низ коробки -11 относительно видимого центра.
     const center=bonusHeight(p),top=center+12,bottom=center-11;
     if(distance<23&&y<=top&&y+38>=bottom){
       // При падении ставим лапы на верх подарка, затем даём прежний суперпрыжок.
       // Сбор сбоку или снизу по-прежнему возможен и не телепортирует персонажа.
       if(vy<0&&old>=top)y=top;
       collect(p);
     }
   }else if(p.bonus && !(p.bonus==='star'&&energy===5) &&
       ((distance<25&&Math.abs(y+19-p.y-37)<27)||(p.bonus==='flask'&&flaskRow===1&&y>=p.y))){
     collect(p); if(flight)break;
   }
   if(vy<0&&p.kind==='spring'&&distance<17+11){
     const surface=springSurface(p);
     if(old>=surface&&y<=surface){bounce(p,true);continue}
   }
   if(vy<0&&old>=p.y&&y<=p.y&&distance<p.w/2+11){
     if(p.kind==='ice')tune([17,11,6]);
     bounce(p)
   }
 }
 progress();
 if(mode!=='play'||flight)return;
 if(y<camera-view()*.12){
   if(energy===5||lives){
     if(energy===5)energy=0;else lives--;
     vy=spring;trail=.9;hud();tone(19);say('Пиксель спасён!');
   }else if(y<camera-view()*.16-44)over()
 }
}
function ledge(p,py) {
  const {kind,w}=p;
  const ice=kind==='ice', move=kind==='moving';
  const ink='#151539';
  g.save();
  g.translate(Math.round(p.x),Math.round(py+platformShake(p)));
  const box=(x,y,w,h,col)=>rect(g,x,y,w,h,col);
  const l=-w/2;
  box(l-2,1,w+4,11,ink);
  box(l+3,-2,w-6,17,ink);
  box(l+5,7,w-10,6,ice?'#27a7db':move?'#ac5dec':'#337c9f');
  box(l,2,w,7,ice?'#79e5ff':move?'#f1bbff':'#9de5ea');
  box(l+4,0,w-8,5,'#f7ffff');
  for(let i=9;i<w-6;i+=19)box(l+i,7,4,4,'#ffffff80');
  if(move) {
    for(let d of [-1,1])for(let i=-3;i<=3;i++)
      box(d*(w/2-9-Math.abs(i))-2,6+i,4,2,'#63267e');
  }else if(ice) {
    for(let i=0;i<12;i++)box((i%6)-3,i,3,1,'#235798');
    box(-21,10,4,10,'#8eedff');box(14,10,5,7,'#a2efff');
  }else if(kind==='spring') {
    let top=4-springCapOffset(p);
    for(let j=0;j<3;j++){
      box(-10,top+j*(-top/3),20,4,ink);
      box(-8,top+j*(-top/3),16,2,'#ffcf41');
    }
    box(-17,top-4,34,8,ink);box(-15,top-2,30,4,'#ff7849');
    box(-12,top-2,24,2,'#ffeb7e');
  }
  g.restore();
}
function flakes() {
  for(let i=0;i<116;i++) {
    const X=(i*.618034*W+Math.sin(i+T*.45)*12+W)%W;
    const Y=(i*137.2+T*(6+i%19)+(mode==='play'?camera*.12:0))%H;
    const d=i%4===0?3:1.6;
    rect(g,X,Y,d,d,'#f5faffac');
    if(!(i%13)){rect(g,X-3,Y,8,2,'#fffced');rect(g,X,Y-3,2,8,'#fffced')}
  }
}
function field() {
  const s=scale(), screenY=a=>view()*.84+camera-a;
  g.save();
  g.translate(W/2,0);
  g.scale(s,s);
  if(W/s>width+1){
    const margin=(W/s-width)/2;
    rect(g,-W/s/2,0,margin,view(),'#080c2f66');
    rect(g,width/2,0,margin,view(),'#080c2f66');
    for(let d of [-1,1])rect(g,d*width/2,0,1,view(),'#ffffff55');
  }
  g.beginPath();g.rect(-width/2,0,width,view());g.clip();
  rect(g,-width/2,0,width,view(),'#08093140');
  for(const shift of [-width,0,width]){
    g.save(); g.translate(shift,0);
    for(const p of platforms){
      const py=screenY(p.y);
      if(p.broken||py< -25||py>view()+60||Math.abs(p.x+shift)>250)continue;
      ledge(p,py);
      if(p.bonus && !(p.bonus==='star'&&energy===5)){if(p.bonus!=='star')lights(p.x-p.w*.4,py+11,p.w*.8,6,3);item(p.bonus,p.x,screenY(bonusHeight(p)))}
    }
    for(const a of dust){
      g.globalAlpha=Math.min(1,a.life*5);
      rect(g,a.x,screenY(a.y),4,4,a.color);
    }
    g.globalAlpha=1;
    if(Math.abs(x+shift)<225){
      g.save();
      g.translate(x,screenY(y));
      if(trail>0)for(let j=0;j<9;j++) {
        g.globalAlpha=(1-j/9)*.7;
        rect(g,-5+Math.sin(T*16+j)*6,j*9,10-j,9,'#ffdb74');
      }
      g.globalAlpha=1;
      g.rotate(vx*.00035);
      g.scale(1+squash*1.3,1-squash*1.7);
      hero(0,0,2.4,facing);
      g.restore();
    }
    g.restore();
  }
  if(dice){
   const face=dice.time>.89?1+Math.floor(T*22)%6:dice.roll;
   g.font='44px sans-serif';g.textAlign='center';g.fillStyle=cream;g.fillText('⚀⚁⚂⚃⚄⚅'[face-1],0,view()*.3);
  }
  g.restore();
}
function scene(){
 if(mode==='home'||mode==='story'||mode==='awards'||mode==='album'||(mode==='card'&&!celebration)){drawHome();return}
 if(mode==='party'||mode==='gift'||mode==='legend'||(mode==='card'&&celebration)){
   const t=celebration.time;
   backdrop(960);
   fireworks(t);
   const s=Math.min(W/350,H/640,1.6),Y=H*(.285+.2*Math.max(0,1-t/1.4));
   g.save();g.translate(W/2,Y);g.scale(s,s);
   item('present',0,0,2.4);santa(72,10,2.7);
   cat(g,-65,8-10*Math.abs(Math.sin(4*t)),3.4);
   ledge({w:260,x:0,kind:'snow',hit:0},24);lights(-125,32,250,20,7);g.restore();
   if(mode==='party'&&t>=1.65)reveal();
   return;
 }
 backdrop(meters);field();
 if(flight){
   if(flight.time<.36)rect(g,0,0,W,H,'rgba(255,180,86,'+(.65*Math.sin(pi*flight.time/.36))+')');
   for(let i=0;i<20;i++)rect(g,W/2+scale()*(x+Math.sin(T*6+i*15)*25),H*.4+(T*440+i*115)%(H*.64),4,8,i%2?gold:coral)
 }
}
let lastTime=0,remainder=0;
function frame(now){
 // Планируем следующий кадр заранее; неожиданный разовый сбой рендера не оборвёт цикл.
 requestAnimationFrame(frame);
 const seconds=lastTime?Math.max(0,Math.min(.05,(now-lastTime)/1000)):0;
 lastTime=now;T+=seconds;
 if(celebration)celebration.time+=seconds;
 if(mode==='play'){
   remainder+=seconds;
   while(mode==='play'&&remainder>=1/120){step(1/120);remainder-=1/120}
 }else remainder=0;
 scene()
}
chatLinks();soundIcon();home();requestAnimationFrame(frame);
