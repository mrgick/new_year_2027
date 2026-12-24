const badges={
 first:['Первый прыжок','Подняться на 100 м'],
 fruit:['Мандариновый магнат','Собрать '+CONFIG.fruitGoal+' мандаринов за все игры'],
 six:['Любимчик судьбы','Выбросить шестёрку'],
 star:['Звёздный кот','Собрать пять звёзд'],
 flask:['На силе пикника','Поймать колбу'],
 paws:['Честными лапками','Достичь 1000 м без колбы'],
 gift:['Новогоднее чудо','Получить пожелание'],
 legend:['Легенда пикника','Подняться на 2027 м'],
 collector:['Хранитель новогодних чудес','Собрать все '+wishes.length+' пожеланий']
};
const recordKey='picnic.jump.2027.v1';
let data={best:0,attempts:0,wish:null,collection:[],awards:[],fruit:0,sound:true,intro:false,title:''};
try{
 Object.assign(data,JSON.parse(localStorage.getItem(recordKey)||'{}'));
 data.best=Math.max(data.best,Number(localStorage.foxJumpMeters)||0);
}catch{}
// Обновляем написание названия клуба и в ранее сохранённом титуле.
if(typeof data.title==='string')data.title=data.title.replace(/пикник/gi,'пикник');
// Удалённое достижение не учитывается в старых сохранениях.
data.awards=data.awards.filter(id=>id!=='lucky');
// Новая цель сбора; накопленное количество мандаринов не меняем.
if(data.fruit<CONFIG.fruitGoal)data.awards=data.awards.filter(id=>id!=='fruit');
else if(!data.awards.includes('fruit'))data.awards.push('fruit');
// Сохраняем личное пожелание и переносим его в коллекцию из старой версии игры.
const validWish=i=>Number.isInteger(i)&&i>=0&&i<wishes.length;
if(data.wish!==null){
 data.wish=Number(data.wish);
 if(!validWish(data.wish))data.wish=0;
}
const oldCollection=Array.isArray(data.collection)?data.collection:[];
data.collection=[...new Set([...(data.wish===null?[]:[data.wish]),...oldCollection.filter(validWish)])];
// При расширении альбома уже открытые открытки остаются, но награда требует всей коллекции.
if(data.collection.length<wishes.length)data.awards=data.awards.filter(id=>id!=='collector');
else if(!data.awards.includes('collector'))data.awards.push('collector');
function unlockCollectionWish(){
 const missing=wishes.map((_,i)=>i).filter(i=>!data.collection.includes(i));
 if(!missing.length)return null;
 const index=missing[Math.floor(Math.random()*missing.length)];
 data.collection.push(index);
 save();
 return index;
}
function save(){try{localStorage.setItem(recordKey,JSON.stringify(data))}catch{}}
function award(id){
 if(data.awards.includes(id))return;
 data.awards.push(id);save();
 if(mode==='play')say('★ '+badges[id][0]);
}
