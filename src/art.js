const $=id=>document.getElementById(id), c=document.querySelector('canvas'),g=c.getContext('2d'),bg=document.createElement('canvas'),b=bg.getContext('2d'),pi=Math.PI;
let W,H,S,T=0,mode='home',seed=5;
function rnd(){
  return (seed=seed*16807%2147483647)/2147483647
}
function rect(ctx,x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
}

// Рисуем фон один раз при загрузке и при изменении размера окна.
function sky(){
  seed=42;
  let w=bg.width=Math.ceil(W/Math.max(1,H/320)),h=bg.height=Math.ceil(H/Math.max(1,H/320));
  let grad=b.createLinearGradient(0,0,0,h);
  ['#0b1039','#212468','#544799','#ed99b0'].forEach((v,i)=>grad.addColorStop(i/3,v));
  rect(b,0,0,w,h,grad)
  for(let i=0; i<w*.8; i++)rect(b,rnd()*w,rnd()*h*.77,1,1,'#e1e6ff99')
  let mx=w*.817,my=h*.105,r=Math.min(17,w*.065),a=b.createRadialGradient(mx,my,1,mx,my,r*3.6);
  a.addColorStop(0,'#ffdea052');
  a.addColorStop(1,'#ffc99100');
  rect(b,0,0,w,h,a)
  for(let i=-r|0; i<=r; i++)for(let j=-r|0; j<=r; j++)if(i*i+j*j<r*r&&(i-r*.45)**2+(j+r*.36)**2>r*r*.76)rect(b,mx+i,my+j,1,1,'#fff3bf')
  for(let layer=0; layer<2; layer++){
    let x=-55;
    while(x<w){
      let l=38+rnd()*58,y=h*(.49+layer*.14+rnd()*.18);
      for(let i=-l; i<l; i++){
        let z=y+Math.abs(i)*.76+rnd()*2,ice=Math.max(0,14-Math.abs(i)*.31+Math.sin(i*.6)*3+rnd()*4);
        rect(b,x+i,z,1,h,i<0?['#7763aa','#47468a'][layer]:['#59529a','#393773'][layer]);
        rect(b,x+i,z,1,ice,i<0?'#dfc7ef':'#a39ddd')
      }
      x+=l*.96
    }
  }
  function fir(x,y,n,k){
    rect(b,x-1,y-n,3,n,'#191947')
    for(let j=0; j<4; j++){
      let top=y-n+j*n*.18;
      for(let i=0; i<n*(.3+j*.025);
      i++){
        let d=Math.floor(i*.54)+Math.floor(rnd()*1.5);
        rect(b,x-d,top+i,2*d+1,1,['#37377a','#20235b','#11163e'][k])
        if(i<n*.14||i%6<1)rect(b,x-d,top+i,d+1,1,['#888bd0','#777bbc','#59619f'][k])
      }
    }
  }
  for(let i=0; i<w; i+=3+rnd()*6)fir(i,h*.91,12+rnd()*h*.16,0)
  for(let i=0; i<w; i++){
    let y=h*.85+6*Math.sin(i*.033);
    rect(b,i,y,1,h,'#838dd1');
    rect(b,i,y,1,3,'#bec4f4')
  }
  for(let x=12; x<w; x+=25+rnd()*25){
    let y=h*.855+6*Math.sin(x*.033);
    rect(b,x-9,y-9,19,11,'#412860');
    rect(b,x+4,y-18,3,10,'#342453')
    for(let i=-12; i<=12; i++){
      let d=Math.abs(i)*.73;
      rect(b,x+i,y-19+d,1,13-d,'#372454');
      rect(b,x+i,y-20+d,1,4,'#e1dcff')
    }
    for(let i of [-6,2])rect(b,x+i,y-6,4,5,'#ffc364')
  }
  for(let i=0; i<w; i+=9+rnd()*13)fir(i,h*.99,17+rnd()*32,1)
  for(let i=0; i<w; i++){
    let y=h*.925+6*Math.cos(i*.037);
    rect(b,i,y,1,h,'#959fe3');
    rect(b,i,y,1,6,'#e2e5ff')
  }
  for(let x of [0,w-1,18,w-19])fir(x,h+6,(x==0||x==w-1)?.39*h:.24*h,2)
}
function resize(){
  const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
  if(W===w&&H===h&&c.width===Math.floor(w*d)&&c.height===Math.floor(h*d))return;
  W=w;H=h;
  S=Math.min(W/360,H/680,1.65);
  c.width=W*d;
  c.height=H*d;
  g.setTransform(d,0,0,d,0,0);
  g.imageSmoothingEnabled=false;
  sky()
}
resize();
window.onresize=resize;

// Пиксельные буквы заголовка
const font={
  'п':'00000/00000/11111/10001/10001/10001/10001',
  'и':'00000/00000/10001/10011/10101/11001/10001',
  'к':'00000/00000/10001/10010/11100/10010/10001',
  'н':'00000/00000/10001/10001/11111/10001/10001',
  'Ш':'10101/10101/10101/10101/10101/10101/11111',
  'Е':'11111/10000/10000/11110/10000/10000/11111',
  'Л':'01111/01001/01001/01001/01001/01001/10001',
  'И':'10001/10001/10011/10101/11001/10001/10001',
  'С':'01111/10000/10000/10000/10000/10000/01111',
  'Ё':'01010/00000/11111/10000/11110/10000/11111',
  'Н':'10001/10001/10001/11111/10001/10001/10001',
  'О':'01110/10001/10001/10001/10001/10001/01110',
  'К':'10001/10010/10100/11000/10100/10010/10001',
  'З':'11110/00001/00001/01110/00001/00001/11110',
  'В':'11110/10001/10001/11110/10001/10001/11110',
  'Д':'00110/01010/01010/01010/01010/11111/10001',
  'Ы':'10001/10001/10001/11001/10101/10101/11001',
  ' ':'0',
  'П':'11111/10001/10001/10001/10001/10001/10001',
  'А':'01110/10001/10001/11111/10001/10001/10001',
  'У':'10001/10001/10001/01111/00001/00001/11110',
  'Ч':'10001/10001/10001/01111/00001/00001/00001',
  'Т':'11111/00100/00100/00100/00100/00100/00100'};
function title(str,y,s,col,shade){
  let x=W/2-(str.length*6-1)*s/2;
  for(let pass=0; pass<3; pass++)[...str].forEach((l,i)=>font[l].split('/').forEach((row,j)=>[...row].forEach((p,k)=>{
    if(+p){
      let X=x+(6*i+k)*s,Y=y+j*s;
      if(!pass)rect(g,X-s*.36,Y-s*.36,s*1.72,s*2.4,'#181339');
      else rect(g,X,Y+(pass==1?s*.53:0),s+.25,s+.25,pass==1?shade:col)
    }
  })))
}

function sprite(rows,pal,x,y,s,flip=1){
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.scale(flip,1);
  rows.forEach((row,j)=>[...row].forEach((p,i)=>{
    if(pal[p])rect(g,(i-rows[0].length/2)*s,(j-rows.length)*s,s,s,pal[p])}));
  g.restore()
}
function star(x,y,s){
  let l=g.createRadialGradient(x,y,0,x,y,s*14);
  l.addColorStop(0,'#ffce54aa');
  l.addColorStop(1,'#ffad3300');
  rect(g,x-s*14,y-s*14,s*28,s*28,l)
  sprite(['     y     ','    ywy    ','    ywy    ','yyyywwwyyyy',' ywwwwwwwy ','  ywwwwwy  ','   ywwwy   ','  yywywyy  ','  yyy yyy  ','  yy   yy  '],{w:'#fff7be',y:'#ffbd36'},x,y+5*s,s)
}
Object.assign(font,{
 'Р':'11110/10001/10001/11110/10000/10000/10000',
 'Ж':'10101/10101/01110/00100/01110/10101/10101',
 '2':'01110/10001/00001/00010/00100/01000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110',
 '7':'11111/00001/00010/00100/01000/01000/01000'
});
const ink='#161433',cream='#fff0d3',gold='#ffdb78',coral='#ef565d';
const kitten=[
'        rr        rr',
'        rrr      rrr',
'        rwrr    rrwr',
'        rwwrrrrrwwwr',
'        rrrrrrrrrrrr',
'       rrrrrrrrrrrrr',
'       rrrrrerrrrerr',
'  www  rrrrrerrwwerr',
' wwwww rwwrwwwweewww',
' wwwrrr wwwwwwwwwww',
' rrrrrr  wwwwwwwww',
'  rrrrrrbbbbbbbbbbb',
'  rrrrbbaaaaaaaaaa',
'   rrbbaarrwwwwrr',
'    aaarrrrwwwwwrr',
'      rrrrrrwwwww',
'       ddd    ddd',
'       ddd    ddd'];

// Красная и золотая шапки используют один силуэт.
const cap=[
'     hhhhhh',
'    hhhhhhhhh',
'   hhhhhhhlhhhh',
'   hhh  hhhhlhhh',
'  wwwww  hhhhhhhh',
'  wwwww  hhhhhhhh',
'  wwwww wwwwwwwwww',
'   www  wwwwwwwwww'];
const catFrames=new Map();
function cat(ctx,x,y,s,f=1,time=T,golden=data.awards.includes('legend')){
 const blink=time%4.4<.12, lift=Math.sin(time*3)>.6;
 const key=Number(golden)*4+Number(blink)*2+Number(lift);
 if(!catFrames.has(key)){
   // Сначала собираем кадр целиком, чтобы при поворотах не возникали швы.
   const frame=document.createElement('canvas');
   frame.width=20;frame.height=23;
   const pen=frame.getContext('2d');
   const pal={e:'#31182a',r:'#ff8034',w:'#fff1dc',a:'#179ab9',b:'#63f9ed',
     d:'#b14329',h:golden?'#ffcb32':'#ef3547',l:golden?'#ffeb93':'#ff7876'};
   const dot=(i,j,k)=>{pen.fillStyle=pal[k];pen.fillRect(i,j+5,1,1)};
   kitten.forEach((row,j)=>[...row].forEach((k,i)=>{
     if(!pal[k])return;
     if(blink&&j===6&&k==='e')k='r';
     const tip=lift&&i<6&&j>=7&&j<=9;
     dot(i,j-(tip?1:0),k);
     if(tip&&j===9)dot(i,j,'r');
   }));
   cap.forEach((row,j)=>[...row].forEach((k,i)=>{
     const col=i+1,rowY=j-5;
     const ear=col>=8&&rowY>=0&&(col<10+rowY*.5||col>=18-rowY*.5);
     if(pal[k]&&!ear)dot(col,rowY,k);
   }));
   catFrames.set(key,frame)
 }
 ctx.save();ctx.translate(x,y);ctx.scale(f,1);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(catFrames.get(key),-10*s,-23*s,20*s,23*s);
 ctx.restore()
}
function hero(x,y,s,f){cat(g,x,y,s,f)}
function flask(ctx,x,y,s=1,glow=true){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 if(glow){
   const l=ctx.createRadialGradient(0,0,2,0,0,30);
   l.addColorStop(0,'#ffb63bca');l.addColorStop(1,'#ff4e4100');
   ctx.fillStyle=l;ctx.fillRect(-30,-30,60,60);
 }
 ctx.rotate(-.47);ctx.fillStyle='#ffe7cc';ctx.fillRect(-3,-14,6,11);ctx.fillRect(-4.5,-15,9,2);
 ctx.rotate(.47);
 for(let i=-10;i<=10;i++){
   const w=Math.round(Math.sqrt(110-i*i));
   rect(ctx,-w,4+i,2*w+1,1,cream);
   if(i>=0&&i<10)rect(ctx,1-w,4+i,2*w-1,1,i<3?'#bf3740':'#ed5c60');
 }
 rect(ctx,-8,3,8,2,'#bf3740');rect(ctx,3,4,7,3,'#ed5c60');
 for(let i=0;i<18;i++)rect(ctx,-9+i*.55,-13+i,1.25,1.2,'#ebca72');
 for(let i=0;i<7;i++)rect(ctx,-9+i*.72,-13-i,1.25,1.25,gold);
 rect(ctx,3,-4,3,2,'#fff');rect(ctx,5,-2,3,2,'#fff');ctx.restore()
}
function item(k,x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);
 const R=(a,b,w,h,col)=>rect(g,a,b,w,h,col);
 if(k==='flask'){
   flask(g,0,0,1.14);
   for(let i=0;i<6;i++)R(Math.sin(i*2+T)*19,Math.cos(i*2+T)*19,2,2,gold)
 }else if(k==='fruit'){
   R(-7,-7,14,15,ink);R(-9,-5,18,11,ink);R(-7,-5,14,10,'#ff9935');R(-5,-6,10,13,'#ff822c');
   R(-5,-4,4,3,gold);R(0,-10,6,4,'#6afbaf')
 }else if(k==='present'){
   R(-12,-8,24,19,ink);R(-10,-6,20,15,coral);R(-12,-7,24,5,'#ff9674');R(-2,-9,4,18,gold);R(-7,-12,6,5,gold);R(1,-12,6,5,gold);
 }else if(k==='card'){
   g.rotate(.22);R(-10,-13,20,26,ink);R(-8,-11,16,22,cream);R(-6,-4,5,6,coral);R(1,-4,5,6,coral);R(-4,0,8,4,coral);R(-2,4,4,2,coral);
 }else if(k==='die'){
   g.rotate(.2*Math.sin(T*4));R(-11,-11,22,22,ink);R(-9,-9,18,18,cream);
   for(let [a,b] of [[0,0],[-5,-5],[5,-5],[-5,5],[5,5]])R(a-1.5,b-1.5,3,3,ink)
 }else if(k==='star')star(0,0,2);
 g.restore()
}
// Один мини-спрайт свечения на цвет вместо дорогих динамических теней.
const lightColors=[gold,coral,'#54f3cb','#fff8d5'];
const lightGlows=lightColors.map(color=>{
 const tile=document.createElement('canvas');tile.width=tile.height=20;
 const ctx=tile.getContext('2d'),glow=ctx.createRadialGradient(10,10,1,10,10,10);
 glow.addColorStop(0,color+'c0');glow.addColorStop(1,color+'00');
 ctx.fillStyle=glow;ctx.fillRect(0,0,20,20);return tile;
});
function lights(x,y,w,n,drop){
 const alpha=g.globalAlpha;
 for(let i=0;i<=n;i++){
  const Y=y+drop*Math.sin(i/n*pi),X=x+w*i/n;
  rect(g,X,Y,w/n+1,2,ink);
  const color=lightColors[i%4],size=14+6*Math.sin(i+T*3);
  g.globalAlpha=alpha*.68;
  g.drawImage(lightGlows[i%4],X+2-size/2,Y+5-size/2,size,size);
  g.globalAlpha=alpha;
  rect(g,X,Y+2,4,6,color);
 }
}
function club(x,y,s,withLogo=true){
 g.save();g.translate(x,y);g.scale(s,s);
 const R=(x,y,w,h,c)=>rect(g,x,y,w,h,c);
 R(-70,-49,140,56,ink);R(-66,-49,132,50,'#873854');
 R(30,-92,13,40,ink);R(28,-92,17,5,'#efeaff');
 for(let i=-78;i<79;i++){
   const rise=Math.round(34*Math.abs(i)/78);
   R(i,-90+rise,1,43-rise,'#392750');R(i,-92+rise,1,8,'#e8eeff');
 }
 for(let x of [-53,29]){
   R(x,-34,25,28,ink);R(x+2,-32,21,24,'#ffb44d');R(x+11,-32,3,24,ink);R(x,-21,25,3,ink);R(x-1,-6,27,4,'#eef');
 }
 R(-15,-33,30,37,ink);R(-12,-31,24,32,'#b04c4b');R(-9,-27,18,18,gold);R(-1,-27,2,18,ink);
 R(-36,-70,72,22,ink);if(withLogo)flask(g,-25,-58,.48,false);
 g.font='700 11px Arial, "DejaVu Sans", sans-serif';g.fillStyle=cream;g.textAlign='center';g.fillText('пикник',withLogo?7:0,-54);
 lights(-66,-48,132,14,6);R(-76,1,152,6,'#e1edff');g.restore()
}
// Дед Мороз: отдельный пиксельный кадр с шубой и бородой.
const santaPixels=[
 '          ooooooo         ',
 '        oobbbbbddoo       ',
 '      ooblllllbbbddoo     ',
 '     oobllllbbbbbbddoo    ',
 '     odbllbbbbbbbbbddo    ',
 '    ovwfffffffwwwwwwwvo   ',
 '    owwfffwwwwwwffffwvo   ',
 '    ovvvvvvvvvvvvvvvvvo   ',
 '     ovvtttttttppppvvo    ',
 '     ovpwwwtttttwwwpvo    ',
 '    ovvpteettttteeppvvo   ',
 '    ovpprtettpttetrppvo   ',
 '     ovwwwwtttttwwwwvo    ',
 '     ovwwwwweewwwwwwvo    ',
 '    odvwwwwwwwwwwwwwvdo   ',
 '   oddbvwffwwwwwffwvbddo  ',
 '  odlllvwwffwwwwwwwvbbddo ',
 ' odlllbbvwwvwwwwwwvbbvwwo ',
 ' owwvbbbvwwwfwwwwvvbbvwwaa',
 ' aawwvbbbvwwwwfwwvbbbvvaad',
 '  aavvlllbvwwwwwvbbbbbbdd ',
 '   odbllbbbvwwwvbbbbbbdo  ',
 '    oblllbbbvvvvbbbbbbo   ',
 '   odlllblbbwwvvbbblbbdo  ',
 '   obllblbbbwwvvbblblbdo  ',
 '  odbbbbbbbbwwvvbbblbbbdo ',
 '  ovwwwwwwwwvvvwwwwwwwwvo ',
 '   owffffffwwwwwfffffwwo  ',
 '    onnnnnno   onnnnnno   ',
 '    oooooooo   oooooooo   '
];
const santaPalette={o:ink,d:'#234b98',b:'#318cdb',l:'#76d9fa',a:'#4375a7',
 v:'#aab9d4',w:cream,f:'#fff9ed',p:'#eca084',t:'#ffd1a5',r:'#db6f73',
 e:'#382435',n:'#55476a'};
let santaFrame;
function santa(x,y,s){
 if(!santaFrame){
   santaFrame=document.createElement('canvas');
   santaFrame.width=santaPixels[0].length;
   santaFrame.height=santaPixels.length;
   const pen=santaFrame.getContext('2d');
   santaPixels.forEach((row,j)=>[...row].forEach((k,i)=>{
     if(!santaPalette[k])return;
     pen.fillStyle=santaPalette[k];pen.fillRect(i,j,1,1);
   }));
 }
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(santaFrame,x-santaFrame.width*s/2,y-santaFrame.height*s,santaFrame.width*s,santaFrame.height*s);
 g.restore()
}
function fireworks(time){
 for(let i=0;i<7;i++){
   const t=(time*.61+i*.29)%1,xx=W*(.08+(i*.37)% .84),yy=H*(.05+(i*.23)%.6);
   g.globalAlpha=1-t;
   for(let j=0;j<26;j++){
     const d=Math.sqrt(t)*Math.min(H,W)*(.15+i*.008);
     rect(g,xx+Math.sin(j*2.4)*d,yy+Math.cos(j*2.4)*d+65*t*t,4,4,[gold,coral,'#68ffd3',cream][i%4])
   }
 }
 g.globalAlpha=1;
 for(let i=0;i<100;i++)rect(g,(i*.618*W+Math.sin(T+i)*22)%W,(i*119+time*(82+i%85))%H,4,7,[gold,coral,'#79fff4'][i%3])
}
function backdrop(m){
 const shift=H*Math.min(.86,m/1070);
 rect(g,0,0,W,H,'#080b2a');
 g.drawImage(bg,0,shift,W,H);
 if(m>540 && m<1000){
   g.globalAlpha=Math.min(.84,(m-540)/150,(1000-m)/150);
   for(let i=0;i<22;i++){
     const X=(i*131+T*4)%(W+180)-90,Y=H*.86+Math.sin(i*9+m*.006)*H*.15;
     rect(g,X,Y,90,13,'#8584ba');rect(g,X+12,Y-7,48,9,'#aba5cd')
   }g.globalAlpha=1;
 }
 if(m>665 && m<1160){
   g.globalAlpha=Math.min(.88,(m-665)/130);
   const grad=g.createLinearGradient(0,0,W,0);
   ['#4dd5b0','#3ac3ac','#9486ea','#be72d3'].forEach((c,i)=>grad.addColorStop(i/3,c));
   for(let i=0;i<4;i++){
     g.beginPath();g.lineWidth=H*.035;g.strokeStyle=grad;g.globalAlpha=Math.min(.2,(m-665)/800,(1160-m)/850);
     for(let a=0;a<W+8;a+=6)g.lineTo(a,H*(.33+i*.033+.08*Math.sin(a/W*6+T*.33)+.035*Math.cos(a/W*13+T*.6)));
     g.stroke()
   }g.globalAlpha=1
 }
 landscape(m);
 if(m<190)club(W*.74,H*.94+shift,Math.min(H/520,W/390));
 if(m>876&&m<1020)club(W*.5,H*(.08+(m-876)/410),Math.min(H/460,W/250));
 flakes();
}
// Колба на вывеске и рядом с Пикселем. Один символ — один пиксель.
const picnicBottle=[
'      yy           ',
'     yy            ',
'    yy             ',
'   yy              ',
'  yy               ',
'  yy               ',
'   yy ww           ',
'   wyywww          ',
' wwwyypp           ',
' pwwwyyw           ',
'   wwyyww          ',
'    wwyywwwww      ',
'    wwyywwwwwpp    ',
'   wwwwyywwhhwwp   ',
'  wwwwwyywwwhhwwp  ',
' wwwwwwwyywwwhhwwp ',
' wwwwwwwyywwwwhwwp ',
'wwwwwwwwwyywwwwwwwp',
'wwwddddddyywwwrrrwp',
'wwddddddddyyrrrllwp',
'wwlldddrrrrrrrllrwp',
' wrlrrrrrrrrrrrrwp ',
' wrrrrrrrrrrrrrdwp ',
'  wrrrrrrrrrrrdwp  ',
'   wrrrddddddwwp   ',
'    wwwwwwwwwpp    ',
'      ppppppp      '];
const bottleTile=document.createElement('canvas');
bottleTile.width=19;bottleTile.height=27;
const bottlePen=bottleTile.getContext('2d');
picnicBottle.forEach((line,j)=>[...line].forEach((k,i)=>{
 if(k===' ')return;
 bottlePen.fillStyle=({y:'#ffd364',w:'#ffe8c6',h:'#fffef7',p:'#eba982',r:'#ff535e',d:'#bb3149',l:'#ff9690'})[k];
 bottlePen.fillRect(i,j,1,1)
}));
function menuBottle(x,y,size){
 g.save();g.translate(x,y);
 const aura=g.createRadialGradient(0,3*size,0,0,3*size,19*size);
 aura.addColorStop(0,'#ff846984');aura.addColorStop(1,'#fb504100');
 g.fillStyle=aura;g.fillRect(-20*size,-20*size,40*size,44*size);
 g.imageSmoothingEnabled=false;
 g.drawImage(bottleTile,-9.5*size,-13.5*size,19*size,27*size);
 g.restore()
}
function picnicHeading(mid,top,wide){
 const unit=Math.min(top/23,wide?W/160:W/119,5);
 if(W<440 || wide)mid+=8;
 const centerY=top*.51;
 g.save();g.translate(mid-W/2+7*unit,0);
 title('пикник',centerY-4.8*unit,unit,'#fff4da','#cc7c80');
 g.restore();
 const logo=$('clubLogo');
 if(logo.naturalWidth){
   const r=6.4*unit;
   g.save();
   g.translate(mid-19.5*unit,centerY);
   g.beginPath();g.arc(0,0,r,0,2*pi);
   g.fillStyle='#222';g.shadowBlur=4*unit;g.shadowColor='#eb5e6588';g.fill();
   g.shadowBlur=0;g.clip();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(logo,-r,-r,r*2,r*2);
   g.restore();
 }
}

function drawHome(){
 g.drawImage(bg,0,0,W,H);
 flakes();
 const wide=H<=530&&W>H,mid=wide?W*.25:W*.5;
 const s=wide?Math.min(W/760,H/390):Math.min(W/355,H/664,1.6);
 const top=wide?H*.18:Math.max(68,H*.155);
 const feet=wide?H*.86:H*.516;
 if(W>H*.97){
   club(W*.15,H*.93,Math.min(H/480,W/800));
   lights(0,H*.12,W*.24,15,H*.037);lights(W*.76,H*.12,W*.24,15,H*.037)
 }
 const fade=g.createLinearGradient(0,H*.51,0,H);
 fade.addColorStop(0,'#13164100');fade.addColorStop(.31,'#111735c8');fade.addColorStop(1,'#090e28ac');
 rect(g,0,H*.51,W,H*.49,fade);
 picnicHeading(mid,top,wide);
 g.save();g.translate(mid-W/2,0);
 title('ПРЫЖОК',top,7.9*s,'#fff4da','#cc7c80');
 title('В 2027',top+74*s,6.35*s,gold,'#d46045');
 g.restore();
 g.save();g.translate(mid,feet);g.scale(s,s);
 ledge({kind:'snow',x:0,w:147,hit:0},0);
 lights(-64,8,128,12,6);
 cat(g,-7,-2-Math.abs(Math.sin(T*2))*8,4.25);
 const bottleY=-30+Math.sin(T*2)*3;
 menuBottle(55,bottleY,1.26);
 for(let i=0;i<5;i++)rect(g,55+Math.sin(i*2+T)*19,bottleY+Math.cos(i*2+T)*20,2,2,gold);
 star(-105,-46+Math.cos(T*2)*4,2.5);star(110,-78+Math.sin(T*2)*4,2);
 g.restore()
}
// Кэшируем неподвижные пиксельные детали домов и ёлок в маленькие тайлы,
// чтобы каждый кадр рисовать их одним drawImage, а не сотнями fillRect.
const cityTiles=Array.from({length:3},(_,variant)=>{
 const tile=document.createElement('canvas');tile.width=74;tile.height=274;
 const ctx=tile.getContext('2d'),y=32,x=0;
 rect(ctx,x+2,y,69,240,'#292358');
 rect(ctx,x+49,y-27,10,31,ink);rect(ctx,x+47,y-30,14,5,cream);
 for(let j=-36;j<=36;j++){
   const h=26-Math.abs(j)*.6;
   rect(ctx,x+36+j,y-h,1,h+4,'#582b57');rect(ctx,x+36+j,y-h,1,5,'#d0cfea');
 }
 for(let row=0;row<5;row++)for(let j=0;j<3;j++){
   const u=x+9+j*19,v=y+16+row*30;
   rect(ctx,u,v,10,14,(row+j+variant)%3?'#eeb15e':'#40356e');rect(ctx,u+4,v,2,14,'#2c2349');rect(ctx,u-1,v+13,12,3,'#afaaca');
 }
 return tile;
});
const forestTiles=[0,1].map(layer=>{
 const tile=document.createElement('canvas');tile.width=60;tile.height=306;
 const ctx=tile.getContext('2d'),x=30;
 rect(ctx,x-4,54,8,250,'#241c48');
 for(let k=0;k<5;k++)for(let t=0;t<45;t+=3){
   const d=(t*.45+k*1.7)|0,top=k*30+t;
   rect(ctx,x-d,top,2*d+1,4,layer?'#102846':'#283a61');
   if(t<10||t===33)rect(ctx,x-d,top,d+2,4,'#a1b7e6');
 }
 return tile;
});
// Дома, лес и звёзды уходят за нижний край с разной скоростью.
function landscape(m){
 if(m>92 && m<475){
   const alpha=clamp(Math.min((m-92)/80,(475-m)/110),0,1);
   g.save();g.globalAlpha=alpha;
   const s=Math.max(1,H/490);g.scale(s,s);
   for(let i=-1;i<W/s/72+1;i++){
     const x=i*72,y=H/s*.69+Math.cos(i*45)*36+(m-200)*.31;
     g.drawImage(cityTiles[(i%3+3)%3],Math.round(x),Math.round(y-32));
   }
   g.restore();
 }
 if(m>315 && m<745){
   g.save();g.globalAlpha=clamp(Math.min((m-315)/90,(745-m)/120),0,1);
   const s=H/470;g.scale(s,s);
   for(let j=0;j<2;j++)for(let i=0;i<W/s/45+2;i++){
     const xx=i*45+j*20,yy=260+j*76+Math.cos(i*14)*52+(m-400)*.36;
     g.drawImage(forestTiles[j],Math.round(xx-30),Math.round(yy));
   }
   g.restore();
 }
 if(m>970){
   g.save();g.globalAlpha=clamp((m-970)/100,0,1);
   for(let i=0;i<160;i++){
     const x=(i*.618*W)%W,y=(i*101.59+m*.4)%H;
     rect(g,x,y,i%4?1:2,2,cream);
     if(i%14===0){rect(g,x-4,y,10,2,'#87edfa');rect(g,x,y-4,2,10,cream)}
   }g.restore();
 }
}
