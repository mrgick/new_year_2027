const width=380,{gravity,jump,spring,goal,secret}=CONFIG;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const wrap=x=>x-width*Math.floor(x/width+.5);
const scale=()=>Math.min(W/width,H/590);
const view=()=>H/scale();
const pick=a=>a[Math.floor(Math.random()*a.length)];
const keys=new Set(),fingers=new Map();
const levels=['Двор «Пикника»','Заснеженный город','Сказочный лес','Над облаками','Северное сияние','Звёздное небо'];
const quotes=['Пиксель требует переброс!','Это была тренировочная партия.','Правила прочитали неправильно. Начинаем заново!','Кто-то перевернул игровое поле.','Неудачный бросок кубика…','Кот использовал одну из девяти жизней.','А можно отменить последний ход?','Кажется, пора перечитать правила.','Дед Мороз делает вид, что ничего не видел.','Ещё одну партию и точно спать!','Главное — участие. Но давай ещё раз.','Это не поражение. Это изучение механик.'];
const quips=['Ты сюда кота гладить пришёл или за подарком?','Я вообще-то спал.','Кто-нибудь видел мой кубик?','Сначала покорми, потом играй.','Мяу. Это всё, что я скажу.'];
let x,y,vx,vy,camera,peak,meters,energy,lives,worldTime,facing,squash,trail,nextId,platforms,dust;
let flaskRow,assisted,flight,celebration,checkpoint,dice,notice=0,petCount=0,petTimer;
let wasGift=false;
const box=$('box'), overlay=$('overlay');
const chat=CONFIG.chat?'<a class="chat">Чат Пикника ↗</a>':'';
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
 $('myWish').hidden=data.wish===null;
 if(data.wish!==null)$('mission').innerHTML=data.awards.includes('legend')?'Золотая шапка твоя!<br>Попробуй побить свой рекорд.':'Подарок у тебя! А что ждёт<br>Пикселя на высоте <b>2027 м</b>?';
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
 overlay.hidden=true;overlay.className='';box.className='';box.replaceChildren();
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
 popup('story','Пикник • Прыжок в 2027','Куда пропали подарки?',
 '<p>В канун Нового года Дед Мороз оставил в «Пикнике» мешок с пожеланиями для каждого игрока.</p><p>Кот Пиксель уже проверил все коробки с настолками. А тут такой удобный мешок! Один прыжок — и пожелания разлетелись по звёздному небу.</p><p>Помоги Пикселю подняться на <b>1000 метров</b> и вернуть твоё пожелание. Если увидишь колбу «Пикника», лови её. Говорят, от этого эликсира даже коты летают!</p>',
 [['Вперёд!',begin,'primary'],[first?'Пропустить':'В меню',first?begin:home,'flat']]);
}
function awards(){
 const back=mode==='play'?resume:home;save();
 popup('awards','Мандарины • '+data.fruit+'   /   Рекорд • '+data.best+' м','Награды '+data.awards.length+' / 9',
 Object.entries(badges).map(([k,[name,desc]])=>{
   const got=data.awards.includes(k);
   return '<div class="award '+(got?'':'locked')+'"><span>'+(got?'★':'☆')+'</span><div>'+name+'<small>'+desc+'</small></div></div>'
 }).join(''),[['Назад',back,'primary']]);
}
function showWish(inGame=false){
 const png=postcard(),src=png.toDataURL('image/png');
 popup('card','Пикник • 2027','Твоё пожелание',
 '<img id="postcard" alt=""><a id="download" download="Пикник-2027.png">Скачать открытку · PNG</a><div class="row">'+chat+'<a class="santa">Дед Мороз ↗</a></div>',
 [...(inGame?[['Продолжить игру',resume,'primary']]:[]),['В меню',home,'flat']],'card');
 $('postcard').src=src;$('postcard').alt=wishes[data.wish].join('. ');
 $('download').href=src;
}
function start(){
 unlock();
 if(!data.intro){story(true);return}
 screenMode('play');
 data.attempts++;save();
 x=y=vx=camera=peak=meters=energy=lives=worldTime=nextId=squash=trail=0;
 facing=1;vy=jump;dust=[];platforms=[];
 assisted=false;flight=celebration=dice=null;
 checkpoint=false;wasGift=data.wish!==null;
 const chance=wasGift?CONFIG.afterWish:CONFIG.odds[Math.min(data.attempts,6)-1];
 flaskRow=!wasGift&&data.attempts>=6?1:Math.random()<chance?7+Math.floor(Math.random()*21):-1;
 populate();hud();tone(2);
 say(matchMedia('(pointer:coarse)').matches?'Удерживай левую или правую половину экрана':'Двигайся клавишами A / D или стрелками',3.5)
}
function resume(){
 unlock();screenMode('play');hud();
 if(celebration){
   celebration=null;
   say(meters>=secret?'★ Легенда Пикника':'Дальше — к 2027 м!');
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
 const left=meters<goal?goal-meters:secret-meters;
 popup('over',pick(quotes),'Высота '+meters+' м',
 '<p>Рекорд <b>'+data.best+' м</b></p><p>'+(left>0?'До '+(meters<goal?'подарка':'секретной цели')+' ещё '+left+' м':'Легенда Пикника!')+'</p>',
 [['Ещё раз',start,'primary'],['Поделиться',()=>shareGame()],['В меню',home,'flat']]);
 box.querySelectorAll('button')[1].id='share';
}
$('start').onclick=start;$('story').onclick=()=>story(false);
$('myWish').onclick=()=>showWish(false);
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
 else if(['Enter','Space'].includes(e.code)){
   if(mode==='home'||mode==='over')start();
   else if(mode==='story')box.querySelector('button').click()
 }
};
window.onkeyup=e=>keys.delete(e.code);
// Пока палец прижат, половина экрана задаёт направление.
const side = e => e.clientX < W/2 ? -1 : 1;
window.onpointerdown = e => {
  if(mode!=='play' || e.pointerType==='mouse' || e.target.closest('button')) return;
  fingers.set(e.pointerId, side(e));
};
window.onpointermove = e => {
  if(fingers.has(e.pointerId)) fingers.set(e.pointerId, side(e));
};
window.onpointercancel = window.onpointerup = e => fingers.delete(e.pointerId);

function burst(px,py,color) {
  for(let i=0;i<13;i++)dust.push({x:px,y:py,dx:Math.random()*200-100,
    dy:30+Math.random()*125,life:.25+Math.random()*.28,color});
}
function bounce(p) {
  y=p.y;
  vy=p.kind==='spring' ? spring : jump;
  squash=.12;
  p.hit=.22;
  if(p.kind==='ice')p.broken=true;
  if(p.kind==='spring') {
    trail=.88; say('Пружина!'); tone(16);
  } else tone([0,4,7,9,12][p.n%5]);
  burst(x,y,p.kind==='spring'?'#ffe36a':'#cafbff');
}

function createRow(){
 const n=nextId++,prev=platforms.at(-1),diff=Math.min(1,n/165);
 const altitude=n?prev.y+77+Math.random()*16+40*diff:0;
 let base=n?wrap(prev.base+pick([-1,1])*(68+Math.random()*64)):0;
 if(n<5)base=[0,27,-67,43,119][n];
 base=clamp(base,-146,146);
 const kind=altitude>2000&&n%11===4?'spring':altitude>4000&&n%4===2?'moving':altitude>6000&&n%5===3?'ice':'snow';
 let bonus=n===flaskRow?'flask':!n||kind==='spring'?'':n%19===8?'die':n%23===15?'card':
           n%13===6?'present':n%7===3?'fruit':n%3===2?'star':'';
 platforms.push({n,x:base,base,y:altitude,w:!n?136:n<4?105:92-30*diff,kind,bonus,broken:false,hit:0});
}
function populate(){
 platforms=platforms.filter(p=>p.y>camera-view()*.16-65);
 while(!platforms.length||platforms.at(-1).y<camera+view()+180)createRow()
}
function hud(){
 meters=Math.floor(peak/10);
 if(meters>data.best){data.best=meters;$('record').textContent=meters+' м';if(meters%25===0)save()}
 $('height').textContent=meters+' м';
 $('energy').textContent=(energy===5?'♥':'★'.repeat(energy)+'☆'.repeat(5-energy))+(lives?' +♥'+lives:'');
 const end=meters<goal?goal:secret;
 $('track').hidden=meters>=secret;
 $('goal').textContent=(end===goal?'🎁 ':'★ ')+end+' м';
 $('fill').style.width=Math.min(100,meters/end*100)+'%';
}
function stars(n){
 energy=Math.min(5,energy+n);tone(11+energy);
 if(energy===5){say('Спасение готово!');award('star')}
}
function soar(amount,elixir){
 const top=elixir&&!wasGift&&meters<goal?goal*10:y+amount*10;
 flight={from:y,to:top,time:0,duration:elixir?3.5:1.65,startX:x};
 if(elixir){assisted=true;award('flask');if(data.attempts===1)award('lucky');say('СИЛА ПИКНИКА!',3.45)}
 else say('Шестёрка! Полёт на 150 м');
 tune([0,4,7,12,16,19,24]);vx=0;vy=0;trail=1;
}
function collect(p){
 const bonus=p.bonus;p.bonus='';burst(p.x,p.y+37,gold);
 switch(bonus){
  case 'star': stars(1);break;
  case 'fruit':data.fruit++;save();say('Мандарины • '+data.fruit);tone(9);if(data.fruit>=10)award('fruit');break;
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
   data.title=assisted?(data.attempts===1?'Любимчик судьбы':'На силе Пикника'):'Честными лапками';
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
  popup('legend','★ Легенда Пикника ★','Ты допрыгнул до 2027 года!',
    '<p>Дед Мороз рассчитывал, что ты остановишься на тысяче. Но кто-то слишком любит дополнительные ходы!</p><p><b>Золотая шапка теперь твоя.</b></p>',
    [['Продолжить игру',resume,'primary'],['В меню',home,'flat']],'celebrate')
 }else{
  popup('gift','1000 м • Резиденция Деда Мороза','С Новым 2027 годом!',
    '<p>Ты помог Пикселю вернуть пожелание! Дед Мороз приготовил для тебя кое-что особенное…</p>',
    [['Открыть подарок',()=>{tune([7,12,16,24]);showWish(true)},'primary']],'celebrate')
 }
}
function progress(){
 const prev=meters;
 peak=Math.max(peak,y);camera=Math.max(camera,y-view()*.46);
 populate();
 if(Math.floor(peak/10)===meters)return;
 hud();
 if(prev<100&&meters>=100)award('first');
 for(let i=1;i<=4;i++)if(prev<i*200&&meters>=i*200&&!flight)say(levels[i]);
 if(!flight&&prev<500&&meters>=500)say('Половина пути!');
 if(!flight&&prev<900&&meters>=900)say('До подарка 100 м!');
 if(!checkpoint&&meters>=goal)celebrate(false);
 if(meters>=secret&&!data.awards.includes('legend'))celebrate(true);
}
function step(dt){
 worldTime+=dt;
 if(notice>0 && (notice-=dt)<=0)$('toast').textContent='';
 if(dice && (dice.time-=dt)<=0)dice=null;
 squash=Math.max(0,squash-dt);
 trail=Math.max(0,trail-dt);
 for(const a of dust){a.life-=dt;a.dy-=510*dt;a.y+=a.dy*dt;a.x+=a.dx*dt}
 dust=dust.filter(a=>a.life>0);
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
 const axis=[...fingers.values()].at(-1) ??
   (Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')));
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
   if(p.bonus && !(p.bonus==='star'&&energy===5) &&
       ((distance<25&&Math.abs(y+19-p.y-37)<27)||(p.bonus==='flask'&&flaskRow===1&&y>=p.y))){
     collect(p); if(flight)break;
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
  g.translate(Math.round(p.x),Math.round(py+Math.sin(p.hit/.22*pi)*4));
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
    let top=-15-p.hit*36;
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
      if(p.bonus && !(p.bonus==='star'&&energy===5)){if(p.bonus!=='star')lights(p.x-p.w*.4,py+11,p.w*.8,6,3);item(p.bonus,p.x,py-37+Math.sin(T*3+p.n)*3)}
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
 if(mode==='home'||mode==='story'||mode==='awards'||(mode==='card'&&!celebration)){drawHome();return}
 if(mode==='party'||mode==='gift'||mode==='legend'||(mode==='card'&&celebration)){
   const t=celebration.time;
   backdrop(960);
   fireworks(t);
   const s=Math.min(W/350,H/640,1.6),Y=H*(.285+.2*Math.max(0,1-t/1.4));
   g.save();g.translate(W/2,Y);g.scale(s,s);
   item('present',0,0,2.4);santa(67,10,6);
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
 const seconds=Math.min(.075,(now-lastTime)/1000);
 lastTime=now;T+=seconds;
 if(celebration)celebration.time+=seconds;
 remainder+=seconds;
 while(remainder>=1/120){if(mode==='play')step(1/120);remainder-=1/120}
 scene();requestAnimationFrame(frame)
}
chatLinks();soundIcon();home();requestAnimationFrame(frame);
