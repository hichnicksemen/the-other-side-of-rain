'use strict';

const tr=(ru,en)=>lang==='en'?en:ru;
const title=()=>tr('По ту сторону дождя','The Other Side of Rain');
let journey, menu=false, confirmReset=false, memory=-1, loaded=false, lastTime, clock=0;
let hover=null, hotspots=[], aim=null;
const keys=new Set();
let puzzle=null;
function challenge(kind,solve){
  keys.clear();aim=null;drag=null;hotspots=[];
  journey.destination=null;
  journey.vx=journey.buffer=0;
  function close(){
    puzzle=null;keys.clear();hotspots=[];drag=null;
  }
  function finish(...args){
    close();solve(...args);journey.save();
  }
  puzzle=kind==='memory'?makeMemory(finish,close):makeSluices(kind,finish,close);
}
const touch=document.querySelector('nav');
const touchMode=matchMedia('(pointer:coarse)').matches;
if(touchMode)document.body.classList.add('touch');

function labels() {
  document.title=title();
  document.documentElement.lang=lang;
  canvas.setAttribute('aria-label',title()+tr('. Q и R для поворота камеры, стрелки для движения, пробел для прыжка, вниз для перехода в отражение, E для действий, Esc для дневника.',
    '. Q and R to rotate the 3D camera, arrow keys to move, space to jump, down to enter reflections, E to interact, Esc for journal.'));
  touch.setAttribute('aria-label',tr('Управление','Controls'));
  const actions=tr(['Влево','Вправо','В отражение','Действие','Прыжок'],['Left','Right','Dive','Interact','Jump']);
  Array.from(touch.querySelectorAll('button')).forEach((btn,i)=>btn.setAttribute('aria-label',actions[i]));
}
function switchLanguage() {
  lang=tr('en','ru');
  try { localStorage.setItem('rain3d.lang',lang); } catch {}
  labels();
  sound.fx('page');
}
function hit(x,y,w,h,run) {
  const m=uiTransform();
  x=x*m.a+m.e;y=y*m.d+m.f;w*=m.a;h*=m.d;
  hotspots.push({x,y,w,h,run});
  return hover && hover.x>=x && hover.x<=x+w && hover.y>=y && hover.y<=y+h;
}
function inside(x,y) {
  return hotspots.findLast(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h);
}
function pixelBox(x,y,w,h,fill,border,edge=3) {
  for(const [d,color] of [[-2,'#19152c'],[0,border],[edge,fill]]) {
    ctx.fillStyle=color;
    ctx.fillRect(x+d,y+4+d,w-2*d,h-8-2*d);
    ctx.fillRect(x+4+d,y+d,w-8-2*d,h-2*d);
  }
}
const readingFace='Nunito, system-ui, sans-serif',titleFace='Lora, Georgia, serif';
const lineHeight=1.27;
function font(size,weight=575,face=readingFace) { ctx.font=weight+' '+size+'px '+face; }
function textLine(str,x,y,size,color='#ffedbe',align='center',max=1240,weight=575,face=readingFace) {
  font(size,weight,face);
  ctx.fillStyle=color;
  ctx.textAlign=align;
  ctx.textBaseline='middle';
  ctx.fillText(str,x,Math.round(y),max);
}
function titleLine(str,x,y,size,color='#ffedbe',max=1200){
  textLine(str,x,y,size,color,'center',max,650,titleFace);
}
function textRows(str,w,size){
  font(size);
  const rows=[];
  let row='';
  for(const word of str.split(' ')) {
    const next=row ? row+' '+word : word;
    if(ctx.measureText(next).width>w && row) {
      rows.push(row);
      row=word;
    } else row=next;
  }
  rows.push(row);
  return rows;
}
function paragraph(str,x,y,w,size,spacing,color='#fff2d6') {
  textRows(str,w,size).forEach((line,i)=>textLine(line,x,y+i*spacing,size,color,'left',w));
}
function centeredLines(str,x,y,w,size,color) {
  const rows=textRows(str,w,size);
  rows.forEach((line,i)=>textLine(line,x,y+(i-(rows.length-1)/2)*size*lineHeight,size,color,'center',w));
}
function button(label,x,y,w,h,run,lit=false) {
  const active=hit(x,y,w,h,run);
  pixelBox(x,y,w,h,active?'#454269':lit?'#373459':'#1c1c37',active?'#bafaff':lit?'#efc68d':'#867699',2);
  textLine(label,x+w/2,y+h/2,22,active?'#bdffff':'#ffedbe','center',w-12,700);
}
function menuToggle() {
  if(journey.movie) return;
  menu=!menu; confirmReset=false;
  memory=memories.findLastIndex(([name])=>journey.flags[name]);
  drag=null;keys.clear();hotspots=[];journey.destination=null;aim=null;
  sound.fx('page');
}
function resetGame() {
  journey=new Journey(false);
  resetView();
  journey.save();
  keys.clear(); menu=false; memory=-1; aim=null; confirmReset=false;
  sound.finale?.(false);
  sound.setScene(false,1);
  beginFilm('title');
}
function toggleSound() {
  const on=sound.toggle();
  if(!menu && !film) journey.toast(on?tr('Звук включён','Sound on'):tr('Звук выключен','Sound off'),1.8);
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(()=>{});
}
function headsUp(j) {
  const n=j.flags.home?0:Math.max(j.past ? 0 : 1, (j.rain>.5?2:1)-(j.past?1:0));
  ctx.save();
  if(portrait)ctx.scale(2.08,2.08);
  pixelBox(13,13,116,43,'#18152ec7','#dbb889',2);
  for(let i=0;i<3;i++) {
    const x=38+32*i;
    ctx.drawImage(castTextures[i<n?'drop0':'drop1'].image,x-14,17,28,34);
    if(i<n) glow(ctx,x,35,20,'#27ddff',.23);
  }
  if(hit(10,8,121,54,()=>j.toast(j.target))){
    pixelBox(18,64,254,36,'#1c1c37','#c9ab93',2);
    textLine(tr('Сила дождя • Задание','Rainfall • Objective'),145,82,20);
  }
  const epoch=tr(j.past?'50 лет назад':'Настоящее',j.past?'50 years ago':'Present day');
  const place=translate(places[j.level][0]);
  const label=place+'  ·  '+epoch;
  font(20);
  const split=portrait&&ctx.measureText(label).width>283;
  const w=split?313:ctx.measureText(label).width+30,h=split?62:43;
  pixelBox(141,13,w,h,'#18152ec7','#dbb889',2);
  textLine(split?place:label,141+w/2,split?31:34,20,'#fff1c8','center',w-19);
  if(split)textLine(epoch,141+w/2,56,19,'#ebc4cb');
  hit(141,10,w,h+5,()=>j.toast(j.target));
  ctx.restore();
}
function toolsFrame(draw){
  ctx.save();
  if(portrait){ctx.translate(W,0);ctx.scale(2.5,2.5);ctx.translate(-W,0);}
  draw();
  ctx.restore();
}
function languageButton() {
  const active=hit(1150,5,60,55,switchLanguage);
  pixelBox(1159,16,46,32,active?'#524373':'#17162fda',active?'#a6ffff':'#eecda5',2);
  textLine(tr('EN','RU'),1182,32,21,'#ffeec7');
}
function tools() {
  languageButton();
  const book=hit(1211,5,64,55,menuToggle);
  pixelBox(1224,15,32,35,book?'#b8614a':'#773951',book?'#affbff':'#fed898',2);
  ctx.fillStyle='#ffdfa1';ctx.fillRect(1230,15,2,34);ctx.fillRect(1232,43,22,3);
  ctx.fillStyle='#dc4359';ctx.fillRect(1244,42,5,10);
  star(ctx,1243,29,6);
  if(book) {
    pixelBox(1068,63,193,35,'#17162f','#efcd9f',2);
    textLine(tr('Дневник • Esc','Journal • Esc'),1165,80,20);
  }
}
function arrowKey(x,y,label,run) {
  const hot=hit(x-27,y-27,54,54,run);
  pixelBox(x-15,y-15,30,30,hot?'#49385b':'#1a1328',hot?'#9dfbff':'#ffe6ad');
  if(label==='↓') {
    ctx.fillStyle='#fff0c8';
    ctx.fillRect(x-3,y-9,6,12);
    for(let i=0;i<5;i++)ctx.fillRect(x-9+i*2,y+1+i*2,18-i*4,2);
  } else textLine(label,x,y-1,24);
}
function cue(j) {
  const near=j.near(), pool=j.water();
  const size=portrait?2.36:1;
  if(near||j.atWater()){
    const mark=near ? marker(j,near) : project(j.level?worldX(pool[0]):-1.06,0,j.level?.99:.53);
    let offset=near&&['home','talk','seed','bye','boat','meet'].includes(near.name)?112:64;
    if(near?.name==='home')offset=142;
    const hero=project(worldX(j.x),worldY(j,j.y),j.z);
    const gap=(j.level?75:98)*size;
    const overlap=!near&&Math.abs(hero.x-mark.x)<gap;
    const x=clamp(overlap?hero.x+(mark.x<hero.x?-gap:gap):mark.x,36*size,W-36*size);
    const y=clamp(mark.y-Math.max(size,Math.min(1.9,H/720))*offset,82*size,H-36*size);
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    arrowKey(0,0,near?'E':'↓',()=>near?j.use():j.dive());
    ctx.restore();
  }
  if(!j.flags.home)for(const o of j.objects().items){
    if(!['exit','back'].includes(o.name))continue;
    const dir=(o.name==='exit'?1:-1)*(j.past?-1:1);
    const pos=marker(j,o);
    const x=clamp(pos.x,34*size,W-34*size);
    const y=clamp(pos.y-(j.level===1&&o.name==='back'?51*size:0),118*size,H*.69);
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    const ready=o.name==='exit';
    const hot=hit(-30,-31,60,62,()=>aimAt(j,o));
    if(ready)glow(ctx,0,0,38,'#ffb057',.61);
    const col=hot?'#99ffff':ready?'#ffe4a3':'#d0cbdf';
    pixelBox(-18,-16,36,32,'#221838df',col,2);
    ctx.fillStyle=col;
    ctx.scale(dir,1);
    const dx=Math.round(2*Math.sin(clock*4));
    ctx.fillRect(-10+dx,-2,16,5);
    for(let i=0;i<5;i++)ctx.fillRect(dx+i*2,-9+i*2,3,19-4*i);
    ctx.restore();
  }
  if(!j.level&&!j.past&&!j.flags.met&&!j.flags.home&&j.atWater()&&(!j.notice||j.time>=j.notice.until)){
    const text=touchMode?tr('Коснись отражения','Tap the reflection'):tr('↓   Нырнуть в отражение','↓   Dive into the reflection');
    const size=portrait?54:touchMode?32:27;
    const y=H-(portrait?392:touchMode?172:81);
    font(size);
    const w=ctx.measureText(text).width+size*2;
    const active=hit((W-w)/2,y-size*1.16,w,size*2.32,()=>j.dive());
    pixelBox((W-w)/2,y-size,w,size*2,active?'#3a4160':'#17162fe8','#94e8ef');
    textLine(text,W/2,y,size,'#cfffff');
  }
  const msg=j.notice;
  if(msg && j.time<msg.until) {
    ctx.save();
    ctx.globalAlpha=clamp((msg.until-j.time)*3.2,0,1);
    const line=translate(msg.text), sub=translate(msg.sub);
    const size=portrait?49:touchMode?29:25, small=portrait?45:touchMode?26:22;
    font(size); let w=ctx.measureText(line).width;
    font(small); w=Math.min(1180,Math.max(w,ctx.measureText(sub).width)+54);
    const mainRows=textRows(line,w-40,size),subRows=sub?textRows(sub,w-40,small):[];
    const extra=(mainRows.length-1)*size*lineHeight;
    const h=(sub?3.25:2.16)*size+extra+Math.max(0,subRows.length-1)*small*lineHeight;
    const y=H-h-(portrait?Math.max(300,H*.134):touchMode?143:45);
    pixelBox((W-w)/2,y,w,h,'#18152deb','#dbb889',3);
    mainRows.forEach((row,i)=>textLine(row,640,y+size*(1.03+i*lineHeight),size,'#ffe4a3'));
    subRows.forEach((row,i)=>textLine(row,640,y+size*2.28+extra+i*small*lineHeight,small,'#fff4dd'));
    ctx.restore();
  }
  if(j.level===1&&!j.flags.drain&&!j.past&&j.floor==='ground'&&j.x>544&&j.x<1120){
    const p=project(worldX(982),1.25,0);
    if(p.x>0&&p.x<W){
      const size=portrait?47:25;
      const tip=touchMode?tr('На ящик ↑','Tap to jump ↑'):tr('Прыжок ↑','Jump ↑');
      font(size);
      const w=ctx.measureText(tip).width+size;
      const x=clamp(p.x,w/2+8,W-w/2-8);
      const hot=hit(x-w/2,p.y-size,w,size*2,()=>approachStep(j,j.objects().floors[0]));
      pixelBox(x-w/2,p.y-size*.84,w,size*1.68,hot?'#4b476d':'#17162fe8','#ffdd9e');
      textLine(tip,x,p.y,size);
    }
  }
}
function dialogue(j) {
  const [name,words,item]=j.dialog[0];
  const tint=name==='Маша'?'#ffadc1':name==='Ася'?'#ffe784':'#acdfff';
  const size=portrait?53:touchMode?32:28;
  const x=portrait?40:touchMode?51:119,w=W-2*x;
  const offset=item?(portrait?184:180):36;
  const rows=textRows(translate(words),w-offset-38,size);
  const h=Math.max(portrait?353:187,size*(4.15+(rows.length-1)*lineHeight));
  const y=H-h-(portrait?Math.max(56,H*.046):touchMode?46:33);
  pixelBox(x,y,w,h,'#1c1835f5','#efcc99');
  pixelBox(x+28,y-size*.82,size*7.66,size*1.72,'#332743','#efcc99');
  textLine(translate(name),x+28+size*3.83,y,size,tint,'center',size*7.26,700);
  if(item)icon(ctx,item,x+offset/2,y+h*.51+(portrait?88:53),portrait?132:108);
  rows.forEach((row,i)=>textLine(row,x+offset,y+size*(1.88+i*lineHeight),size,'#f8f0e2','left',w-offset-38));
  const bottom=y+h-(portrait?42:25);
  star(ctx,x+w-38,bottom,8+2*Math.cos(clock*5),tint);
  textLine(touchMode?tr('Коснись экрана','Tap to continue'):tr('Далее   E','Next   E'),x+w-63,bottom,portrait?40:touchMode?23:20,'#ffdfb1','right');
}
function nextLine() {
  journey.next();
  if(journey.ending) beginFilm('credits');
}
function journal(j) {
  if(portrait)return pocketJournal(j);
  ctx.save();
  ctx.translate(0,(H-720)/2);
  ctx.fillStyle='#100d2cbf'; ctx.fillRect(0,-H,W,H*3);
  pixelBox(162,44,956,632,'#18152df7','#efce94');
  if(!confirmReset) {
    button(tr('Вступление','Intro'),193,75,164,43,()=>beginFilm('intro'));
    button(tr('Титры','Credits'),923,75,164,43,()=>beginFilm('credits'));
  }
  titleLine(title(),640,94,41,'#ffedbe',530);
  textLine(translate(places[j.level][0])+'   •   '+translate(j.past?'Пятьдесят лет назад':'Настоящее'),640,143,25,'#e3a9c1');
  textLine(j.ending?tr('Конец','The End'):translate(j.target),640,186,26,'#9de9ee','center',870);
  ctx.fillStyle='#736184'; ctx.fillRect(208,219,864,2);
  const count=memories.filter(([name])=>j.flags[name]).length;
  textLine(tr('Воспоминания','Memories')+'   '+count+' / 5',219,256,26,'#f0ca88','left');
  memories.forEach(([name],i)=>{
    const x=220+i*104,y=287,got=j.flags[name];
    const over=got && hit(x,y,86,86,()=>{memory=i;sound.fx('page');});
    pixelBox(x,y,86,86,'#292442',over?'#86f3ff':i===memory?'#fcda9d':'#574e71',2);
    if(got) icon(ctx,name,x+43,y+73,name==='key'?47:55);
    else textLine('?',x+43,y+44,30,'#877a99');
  });
  const entry=memories[memory];
  if(entry) {
    textLine(translate(entry[1]),222,410,26,'#f6bf94','left');
    paragraph(translate(entry[2]),222,451,480,22,27);
  } else {
    paragraph(tr('Здесь Ася будет хранить свои находки.','Asya will keep her treasures here.'),222,418,470,24,28);
  }
  textLine(tr('Управление','Controls'),768,256,26,'#f0ca88','left');
  const controls=[
    ['WASD',tr('Идти','Move')], ['↑',tr('Прыжок','Jump')], ['↓',tr('Нырнуть / спрыгнуть','Dive / drop')],
    ['E',tr('Действие','Interact')], ['Esc',tr('Дневник','Journal')], ['L',tr('Язык','Language')], ['M',tr('Звук','Sound')], ['Q  R',tr('Поворот камеры','Rotate view')]
  ];
  controls.forEach(([name,desc],i)=>{
    textLine(name,795,303+30*i,21,'#9de9ee');
    textLine(desc,842,303+30*i,21,'#fff4de','left',246);
  });
  ctx.fillStyle='#736184';ctx.fillRect(208,548,864,2);
  if(confirmReset) {
    textLine(tr('Начать заново? Сохранение будет заменено.','Start over? This will replace your saved game.'),223,602,23,'#ffc797','left',556);
    button(tr('Да','Yes'),815,579,106,48,resetGame);
    button(tr('Нет','No'),944,579,112,48,()=>confirmReset=false,true);
  } else {
    button(tr('Сначала','Restart'),208,579,142,50,()=>confirmReset=true);
    button(tr('English','Русский'),366,579,146,50,switchLanguage);
    button(sound.enabled?tr('Звук вкл.','Sound on'):tr('Звук выкл.','Sound off'),528,579,172,50,toggleSound);
    button(tr('Экран','Screen'),716,579,130,50,fullscreen);
    button(tr('Вернуться','Resume'),862,579,203,50,menuToggle,true);
  }
  ctx.restore();
}
function pocketJournal(j){
  ctx.fillStyle='#100d2cd9';ctx.fillRect(0,0,W,H);
  ctx.save();
  const k=Math.min(1,H/1900);
  ctx.translate(640,H/2);ctx.scale(k,k);ctx.translate(-640,-950);
  pixelBox(30,26,1220,1848,'#18152df8','#efce94',5);
  titleLine(title(),640,130,72);
  textLine(translate(places[j.level][0])+'  ·  '+translate(j.past?'Пятьдесят лет назад':'Настоящее'),640,226,43,'#e3a9c1','center',1080);
  centeredLines(j.ending?tr('Конец','The End'):translate(j.target),640,320,1110,43,'#9de9ee');
  const count=memories.filter(([name])=>j.flags[name]).length;
  textLine(tr('Воспоминания','Memories')+'   '+count+' / 5',640,449,53,'#f0ca88');
  memories.forEach(([name],i)=>{
    const x=122+211*i,y=519,got=j.flags[name];
    if(got)hit(x,y,185,173,()=>{memory=i;sound.fx('page');});
    pixelBox(x,y,185,173,'#292442',i===memory?'#fcda9d':'#776584',5);
    if(got)icon(ctx,name,x+92,y+149,113);
    else textLine('?',x+92,y+87,62,'#877a99');
  });
  const entry=memories[memory];
  if(entry)textLine(translate(entry[1]),128,804,49,'#f6bf94','left');
  paragraph(entry?translate(entry[2]):tr('Здесь Ася будет хранить свои находки.','Asya will keep her treasures here.'),128,904,1020,43,59);
  const big=(s,x,y,fn,lit=false)=>{ctx.save();ctx.translate(x,y);ctx.scale(2,2);button(s,0,0,245,65,fn,lit);ctx.restore();};
  if(confirmReset){
    textLine(tr('Начать заново? Сохранение будет заменено.','Start over? This will replace your saved game.'),640,1280,48,'#ffc797','center',1090);
    big(tr('Да','Yes'),120,1472,resetGame);big(tr('Нет','No'),670,1472,()=>confirmReset=false);
  } else {
    big(tr('Вступление','Intro'),120,1140,()=>beginFilm('intro'));
    big(tr('Титры','Credits'),670,1140,()=>beginFilm('credits'));
    big(sound.enabled?tr('Звук вкл.','Sound on'):tr('Звук выкл.','Sound off'),120,1370,toggleSound);
    big(tr('English','Русский'),670,1370,switchLanguage);
    big(tr('Сначала','Restart'),120,1600,()=>confirmReset=true);
    big(tr('Вернуться','Resume'),670,1600,menuToggle,true);
  }
  ctx.restore();
}
function ending(j) {
  ctx.fillStyle='#1512269c'; ctx.fillRect(0,0,W,H+1);
  if(portrait){
    ctx.save();ctx.translate(640,H/2);
    const k=Math.min(1,H/1450);
    ctx.scale(k,k);
    icon(ctx,'boat',0,-442,150);
    titleLine(title(),0,-342,89);
    textLine(tr('Конец','The End'),0,-214,57,'#f1bcac');
    textLine(tr('Пять воспоминаний из одного дождливого лета','Five memories of a rainy summer'),0,-66,46,'#fff5d8','center',1150);
    ctx.scale(2.2,2.2);
    button(tr('Дневник','Journal'),-141,22,282,65,menuToggle,true);
    button(tr('Титры','Credits'),-141,107,282,65,()=>beginFilm('credits'));
    button(tr('Ещё раз','Play again'),-141,192,282,65,resetGame);
    ctx.restore();return;
  }
  ctx.save();ctx.translate(0,(H-720)/2);
  icon(ctx,'boat',640,181,96);
  titleLine(title(),640,247,62);
  textLine(tr('Конец','The End'),640,318,33,'#f1bcac');
  textLine(tr('Пять воспоминаний из одного дождливого лета','Five memories of a rainy summer'),640,455,28,'#fff5d8');
  button(tr('Дневник','Journal'),304,523,209,52,menuToggle,true);
  button(tr('Титры','Credits'),536,523,209,52,()=>beginFilm('credits'));
  button(tr('Ещё раз','Play again'),768,523,209,52,resetGame);
  ctx.restore();
}
function paint() {
  const j=journey;
  hotspots=[];
  ctx.clearRect(0,0,W,H);
  const reading=!!(film||menu||puzzle||j.dialog.length||j.ending||j.movie);
  document.body.classList.toggle('reading',reading);
  if(film) paintFilm();
  else {
    paintScene(j,clock);
    if(puzzle)puzzle.draw(clock);
    else if(menu) journal(j);
    else {
      if(!j.ending&&!j.movie) headsUp(j);
      if(j.ending) ending(j);
      else if(j.dialog.length) dialogue(j);
      else if(!j.movie) cue(j);
      if(!j.movie&&!j.ending) toolsFrame(tools);
    }
  }
  const clickable=hover && (inside(hover.x,hover.y) || (!film && j.dialog.length));
  canvas.style.cursor=drag?'grabbing':clickable?'pointer':film?.kind==='title'?'grab':'default';
}
function press(code) {
  if(!loaded) return;
  sound.start();
  if(code==='KeyL') return switchLanguage();
  if(code==='KeyM') return toggleSound();
  if(code==='KeyF') return fullscreen();
  if(puzzle)return puzzle.press(code);
  if(film) {
    if(code==='Escape') finishFilm();
    else if(film.kind==='title'&&(code==='KeyQ'||code==='KeyR'))keys.add(code);
    else if(['Enter','Space','KeyE','ArrowDown'].includes(code)) advanceFilm();
    return;
  }
  if(['Escape','KeyJ','Tab'].includes(code)) return menuToggle();
  if(menu) {
    if(code==='Enter') confirmReset?resetGame():menuToggle();
    if(code==='KeyR') confirmReset=true;
    if(code==='ArrowLeft'||code==='ArrowRight') {
      const n=memories.filter(m=>journey.flags[m[0]]).length;
      if(n) memory=(memory+(code==='ArrowRight'?1:-1)+n)%n;
    }
    return;
  }
  if(journey.ending) {
    if(code==='Enter') menuToggle();
    return;
  }
  if(journey.dialog.length) {
    if(['KeyE','Enter','Space'].includes(code)) nextLine();
    return;
  }
  if(journey.movie)return;
  keys.add(code);
  if(code==='ArrowDown')journey.dive();
  if(code==='KeyC')resetView();
  if(['Space','ArrowUp'].includes(code)) journey.buffer=.14;
  if(['KeyE','Enter'].includes(code)) journey.use();
}
function point(e) {
  const rect=canvas.getBoundingClientRect();
  return {x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height};
}

let drag=null;
function aimAt(j,item) {
  if(j.near()?.name===item.name)return j.use();
  aim=item.name;
  const destinations={home:262,meet:455,boat:455,bye:800,seed:952,exit:1218,back:62};
  j.destination=destinations[item.name]??item.x;
  if(item.y<j.y-22) j.buffer=.15;
  if(item.y>j.y+22 && typeof j.floor==='number')j.dive();
}
function approachStep(j,platform){
  j.destination=platform.x;
  aim=null;
  if(platform.y>=j.y-20)return;
  // При касании издалека Ася сперва подбегает к краю ящика.
  if(j.floor==='ground'&&j.y-platform.y<155&&Math.abs(platform.x-j.x)>144)aim='step';
  else j.buffer=.15;
}
function clickWorld(j,x,y){
  const pool=j.water();
  const pick=fromScreen(x,y);
  const {items,floors}=j.objects();
  aim=null;
  const scale=H/720;
  if(pool&&pick.floor) {
    const open=poolShape(j,.95+3.46*j.rain);
    const inside=Math.pow(Math.abs((pick.floor.x-open.x)/open.z),2.6)+Math.pow(Math.abs((pick.floor.z-open.y)/open.w),2.8);
    if(inside<1.12 || Math.hypot(pick.floor.x-worldX(pool[0]),pick.floor.z-.96)<.84) {
      if(j.atWater())return j.dive();
      if(typeof j.floor==='number')j.dive();
      j.destination=pool[0];aim='pool';return;
    }
  }
  for(const item of items) {
    const p=marker(j,item);
    const person=['bye','talk','home','seed','boat'].includes(item.name);
    const half=person||item.name==='meet'?56:39;
    const height=person?93:item.name==='tree'?34:53;
    if(Math.abs(x-p.x)<half*scale && Math.abs(y-p.y)<height*scale)return aimAt(j,item);
  }
  const platform=floors.find(f=>{
    const a=project(worldX(f.x-f.w/2),worldY(j,f.y),0);
    const b=project(worldX(f.x+f.w/2),worldY(j,f.y),0);
    const r=(x-a.x)/(b.x-a.x);
    const dy=(y-mix(a.y,b.y,r))/scale;
    return r>-.12&&r<1.12&&dy> -21&&dy<(f.kind==='crate'?82:36);
  });
  if(platform)return approachStep(j,platform);
  const here=project(worldX(j.x),worldY(j,j.y),j.z);
  j.destination=clamp(pick.x,j.flags.home?254:36,1244);
  if(y<here.y-61*scale)j.buffer=.15;
}
canvas.addEventListener('pointerdown',e=>{
  if(!loaded)return;
  e.preventDefault();sound.start();
  const {x,y}=point(e),j=journey;
  const action=inside(x,y);
  if(action)return action.run();
  if(puzzle)return;
  if(film){
    if(film.kind==='title'){
      canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x,y,title:true,moved:false};
    }
    return;
  }
  if(menu){
    if(!portrait && (x<160||x>1120||Math.abs(y-H/2)>320))menuToggle();
    return;
  }
  if(j.ending||j.movie)return;
  if(j.dialog.length)return nextLine();
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x,y,a:cameraView.goal,z:cameraView.goalZoom,moved:false};
});
canvas.addEventListener('pointermove',e=>{
  hover=point(e);
  if(!drag||drag.id!==e.pointerId||journey.movie)return;
  const dx=hover.x-drag.x,dy=hover.y-drag.y;
  if(Math.hypot(dx,dy)>10)drag.moved=true;
  if(!drag.moved)return;
  if(drag.title){
    drag.a??=film.orbit.angle;
    film.orbit.goal=limitTitleAngle(drag.a-dx/W*1.52);
    return;
  }
  cameraView.goal=clamp(drag.a-(journey.past?-1:1)*dx/W*1.52,-.47,.47);
  cameraView.goalZoom=clamp(drag.z+dy/H*.63,zoomLimit(),1.14);
});
canvas.addEventListener('pointerleave',()=>hover=null);
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('pointerup',e=>{
  const tap=drag;
  drag=null;
  if(!tap||tap.moved||e.pointerId!==tap.id)return;
  if(tap.title)return advanceFilm();
  if(film||menu||journey.movie||journey.dialog.length)return;
  clickWorld(journey,tap.x,tap.y);
});
canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  if(!film&&!menu&&!puzzle&&!journey.movie)cameraView.goalZoom=clamp(cameraView.goalZoom+e.deltaY*.0008,zoomLimit(),1.14);
},{passive:false});
for (const b of touch.querySelectorAll('button')) {
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(b.dataset.key);
  });
  b.addEventListener('lostpointercapture',()=>keys.delete(b.dataset.key));
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey) return;
  if(!channelCredit.hidden && (e.code==='Tab' || (e.code==='Enter' && channelCredit.contains(e.target)))) return;
  if(['Space','Tab','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if(!e.repeat) { aim=null; press(e.code); }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();drag=null;});
function frame(now) {
  const dt=Math.min(.09,(now-lastTime)/1000 || 0);
  lastTime=now;
  if(film) updateFilm(dt);
  else if(puzzle)clock+=dt;
  else if(!menu) {
    clock+=dt;
    const j=journey, side=j.past?-1:1;
    const axis=side*(Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')));
    const depth=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
    if(!j.movie&&!j.dialog.length&&!j.ending){
      cameraView.goal=clamp(cameraView.goal+dt*side*.85*(Number(keys.has('KeyR'))-Number(keys.has('KeyQ'))),-.47,.47);
      const oldZ=j.z;
      const path=j.level?.68-.57*ease((j.ground-j.y)/85):.085;
      if(j.floor==='ground' && !j.buffer && !aim){
        j.z=clamp(j.z+depth*dt*2.7,j.level?.68:j.x<337?.02:-.69,1.61);
      }else j.z=mix(j.z,path,1-Math.exp(-dt*13));
      j.walkDepth=depth!==0 && j.floor==='ground' && !j.buffer && !aim && Math.abs(j.z-oldZ)>.001;
      if(j.walkDepth){
        const dx=Math.abs(j.vx)*dt,dz=Math.abs(j.z-oldZ)*100;
        j.stride+=(Math.hypot(dx,dz)-dx)/j.height/1.65;
        j.heading=Math.atan2(-depth*2.7,axis?3.2:0);
      }else if(axis||j.destination!==null||j.buffer>0||j.floor!=='ground')j.heading=0;
      j.turn=mix(j.turn,j.heading,1-Math.exp(-dt*18));
    }
    const before=j.movie;
    if(aim==='step'&&j.destination!==null&&Math.abs(j.destination-j.x)<=144){
      j.buffer=.15;
      aim=null;
    }
    for(let left=dt;left>0;left-=1/120) j.update(Math.min(left,1/120),axis);
    if(j.movie||before){keys.clear();drag=null;aim=null;j.walkDepth=false;j.turn=j.heading=0;}
    if(aim && journey.destination===null && !journey.movie && journey.floor!==null) {
      if(aim==='pool' && journey.atWater()) journey.dive();
      else if(journey.near()?.name===aim) journey.use();
      aim=null;
    }
    if(journey.flags.home!==lastFinale) {
      lastFinale=journey.flags.home;
      sound.finale?.(!!lastFinale);
    }
  }
  paint();
  requestAnimationFrame(frame);
}
let lastFinale;
Promise.all([
  prepare(),
  document.fonts.load('575 24px Nunito','Дождь Rain').catch(()=>{}),
  document.fonts.load('650 64px Lora','Дождь Rain').catch(()=>{})
]).then(()=>{
  journey=new Journey();
  if(!journey.resumed) beginFilm('title');
  sound.setScene(journey.past,journey.rain);
  labels();
  document.getElementById('loading').remove();
  loaded=true;
  requestAnimationFrame(frame);
}).catch(error=>{
  document.getElementById('loading').textContent=tr('Не удалось открыть игру. Нужен браузер с WebGL 2 и все файлы игры.','Could not load the game. Check WebGL 2 support and the game files.');
  console.error(error);
});
