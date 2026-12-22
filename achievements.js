const badges={
 first:['Первый прыжок','Подняться на 100 м'],
 fruit:['Мандариновый магнат','Собрать 10 мандаринов за все игры'],
 six:['Любимчик судьбы','Выбросить шестёрку'],
 star:['Звёздный кот','Собрать пять звёзд'],
 flask:['На силе Пикника','Поймать колбу'],
 lucky:['Невероятная удача','Поймать колбу в первой попытке'],
 paws:['Честными лапками','Достичь 1000 м без колбы'],
 gift:['Новогоднее чудо','Получить пожелание'],
 legend:['Легенда Пикника','Подняться на 2027 м']
};
const recordKey='picnic.jump.2027.v1';
let data={best:0,attempts:0,wish:null,awards:[],fruit:0,sound:true,intro:false,title:''};
try{
 Object.assign(data,JSON.parse(localStorage.getItem(recordKey)||'{}'));
 data.best=Math.max(data.best,Number(localStorage.foxJumpMeters)||0);
}catch{}
// Если список стал короче, сохранённая награда остаётся доступной.
if(data.wish!==null && !wishes[data.wish])data.wish=0;
function save(){try{localStorage.setItem(recordKey,JSON.stringify(data))}catch{}}
function award(id){
 if(data.awards.includes(id))return;
 data.awards.push(id);save();
 if(mode==='play')say('★ '+badges[id][0]);
}
