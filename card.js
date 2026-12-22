function postcard(){
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,1350);
  gradient.addColorStop(0,'#101139');gradient.addColorStop(.56,'#5c396f');gradient.addColorStop(1,'#b33e51');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350);
  for(let j=0;j<154;j++){
    const x=35+(j*487)%1000,y=35+(j*223)%1280;
    rect(ctx,x,y,6,6,'#fff5cf90');
    if(!(j%4)){rect(ctx,x-6,y,18,5,gold);rect(ctx,x,y-6,5,18,gold)}
  }
  const text=(str,y,size,color=cream,weight=700)=>{
    ctx.textAlign='center';ctx.font=weight+' '+size+'px Arial, "DejaVu Sans", sans-serif';
    ctx.fillStyle=color;ctx.fillText(str,540,y,945);
  };
  for(let k of [23,35]){ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(k,k,1080-2*k,1350-2*k)}
  flask(ctx,368,106,2.1);
  text('      П И К Н И К',122,39,gold);
  text('С Новым 2027 годом!',238,78);
  cat(ctx,528,594,14,1,1);
  rect(ctx,345,594,390,19,cream);
  rect(ctx,372,613,336,9,'#9ad9e6');
  const pair=wishes[data.wish];
  text(pair[0],728,57,gold);
  // Длинные пожелания уменьшаем до высоты отведённого блока.
  let size=45,lines;
  do {
    ctx.font='600 '+size+'px Arial, "DejaVu Sans", sans-serif';
    lines=[''];
    for(const word of pair[1].trim().split(/\s+/)){
      const next=(lines.at(-1)+' '+word).trim();
      if(lines.at(-1) && ctx.measureText(next).width>888)lines.push(word);
      else lines[lines.length-1]=next;
    }
    if(lines.length*size*1.3<=356 || size<=18)break;
    size--;
  }while(true);
  lines.forEach((l,i)=>text(l,925+(i-(lines.length-1)/2)*size*1.3,size,cream,600));
  text('★   '+data.title+'   ★',1156,39,gold);
  text('С любовью от Деда Мороза',1244,36);
  text('и клуба «Пикник»',1290,36);
  return canvas;
}
function shareURL(){return CONFIG.url || (/^https?:/.test(location.protocol)?location.href.split(/[?#]/)[0]:'')}
async function shareGame(){
 const url=shareURL();
 const text='Помогаю коту Пикселю вернуть новогодние пожелания! Мой рекорд — '+data.best+' м. Сможешь добраться до подарка?';
 try{
   const msg={title:'Прыжок в 2027',text};
   if(url)msg.url=url;
   if(navigator.share){
     await navigator.share(msg);return;
   }
 }catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);$('share').textContent='Скопировано!'}
 catch{window.prompt('Скопируй текст',text+' '+url)}
}
