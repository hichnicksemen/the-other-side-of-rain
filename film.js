'use strict';

let film=null;
const introLength=8.15, creditsLength=21;
const channelCredit=document.getElementById('channelCredit');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const titleAngle=phase=>.12+.59*Math.cos(phase);
const limitTitleAngle=angle=>clamp(angle,-.49,.73);

function beginFilm(kind) {
  // У повторного просмотра своя набережная, даже если дневник открыт в другой эпохе.
  const scene=new Journey(false);
  const credits=kind==='credits';
  scene.spawn(credits ? 262 : 205);
  if(credits && journey.ending) {
    scene.flags.home=true;
    scene.face=-1;
  }
  film={kind,scene,age:0,time:clock};
  if(kind==='title')film.orbit={phase:.42,angle:titleAngle(.42),goal:null};
  keys.clear();
  drag=null;
  aim=null;
  hotspots=[];
  sound.setScene(false,scene.rain);
  sound.finale(credits);
}
function finishFilm() {
  channelCredit.hidden=true;
  if(!menu && film.kind!=='credits') journey.save();
  if(!menu) clock=film.time;
  film=null;
  drag=null;
  keys.clear();
  hotspots=[];
  sound.setScene(journey.past,journey.rain);
  sound.finale(!!journey.flags.home);
}
function advanceFilm() {
  if(film.kind!=='title') return finishFilm();
  film.kind='intro';
  film.age=0;
  keys.clear();
  drag=null;
  hotspots=[];
}
function updateFilm(dt) {
  const {kind,age,orbit}=film;
  film.time+=dt;
  film.age+=dt;
  if(orbit && (kind==='title'||age<2.17)){
    const turn=Number(keys.has('KeyR'))-Number(keys.has('KeyQ'));
    if(turn)orbit.goal=limitTitleAngle((orbit.goal??orbit.angle)+turn*.88*dt);
    if(orbit.goal!==null)orbit.angle=mix(orbit.angle,orbit.goal,1-Math.exp(-dt*12));
    else if(!reducedMotion.matches){
      orbit.phase+=dt*.39;
      orbit.angle=titleAngle(orbit.phase);
    }
  }
  if(kind==='title') return;
  if(kind==='intro') {
    // Звонок прерывает шаги. Следом у ног Аси расходится круг.
    for(const beat of [.31,1.02,1.72,2.38]) {
      if(age<beat && beat<=film.age) sound.fx('step');
    }
    if(age<2.17 && film.age>=2.17) sound.fx('tram');
    if(age<3.41 && film.age>=3.41) sound.fx('switch');
  }
  if(film.age>=(kind==='intro'?introLength:creditsLength)) finishFilm();
}

function shade(x,y,stops) {
  const wash=ctx.createLinearGradient(0,0,x,y);
  for(const [at,color] of stops) wash.addColorStop(at,color);
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,W,H+1);
}
function logotype(t) {
  const bob=2*Math.sin(t*1.6);
  ctx.save();
  ctx.shadowColor='#14132e';
  ctx.shadowBlur=14;
  ctx.shadowOffsetY=5;
  for(const side of [-1,1]) {
    ctx.fillStyle='#ffda91';
    ctx.fillRect(640+side*54,68,side*103,2);
    star(ctx,640+side*166,69,6,'#ffe9b6');
    star(ctx,640+side*206,69,2,'#ffe9b6');
  }
  icon(ctx,'boat',640,78+bob,80);
  ring(ctx,640,80,40,.75,true);
  titleLine(tr('По ту сторону','The Other Side'),640,145,79,'#fff0c8');
  titleLine(tr('дождя','of Rain'),640,233,102,'#ffd17f');
  ctx.restore();
}
function prologue({kind,age,time,scene,orbit}) {
  const cover=kind==='title';
  const t=cover?0:age;
  const walk=clamp((t-.05)/2.49,0,1);
  scene.x=205+224*walk;
  scene.vx=walk>0 && walk<1 ? 90 : 0;
  scene.stride=(scene.x-205)/scene.height/1.65;
  scene.reveal=ease((t-3.46)/1.77);
  // К звонку трамвая камера опускается к отражению у ног Аси.
  const opening=orbit?1-ease(t/2.17):0;
  paintScene(scene,time,opening,orbit?.angle);
  if(t<.68) {
    ctx.save();
    ctx.globalAlpha=1-ease(t/.68);
    shade(0,H,[[0,'#100d2bcb'],[.25,'#1714309e'],[.43,'#140c2c0c'],[.7,'#140c2c0c'],[1,'#0e1028dd']]);
    if(portrait){
      const k=Math.min(1.7,H/1120);
      ctx.translate(W/2,H*.216);
      ctx.scale(k,k);
      ctx.translate(-W/2,-154);
    }else ctx.translate(0,(H-720)*.22);
    logotype(time);
    ctx.restore();
  }
  if(cover) {
    ctx.save();
    ctx.translate(640,H*.80);
    if(portrait)ctx.scale(2.24,2.24);
    ctx.translate(-640,-574);
    const hot=hit(497,539,286,70,advanceFilm);
    pixelBox(497,539,286,70,hot?'#403859':'#18152ef2',hot?'#beffff':'#ffd491');
    textLine(tr('Начать','Start'),632,573,35,'#ffedbe','center',200,700);
    textLine('▶',738+Math.sin(time*3)*3,574,18,'#ffcb71');
    ctx.restore();
    ctx.save();
    ctx.shadowColor='#08041e';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
    const hint=touchMode?tr('Поворот 3D-камеры   ·   Смахни вбок','Swipe to rotate the 3D camera'):
      tr('Поворот 3D-камеры   ·   Мышь или Q и R','Rotate the 3D camera   ·   Drag or use Q and R');
    textLine(hint,W/2,H*.906,portrait?49:25,'#ffedc7','center',W-96);
    ctx.restore();
    return;
  }
  const first=t<3.41;
  const opacity=first ? ease((t-.34)/.4)*(1-ease((t-2.85)/.55)) :
    ease((t-4.28)/.55)*(1-ease((t-7.15)/.74));
  if(opacity>0) {
    ctx.save();
    ctx.globalAlpha=opacity;
    shade(0,H,[[.75,'#0d0a2400'],[1,'#100f27fb']]);
    ctx.shadowColor='#060822'; ctx.shadowBlur=8; ctx.shadowOffsetY=3;
    centeredLines(first ? tr('По дороге домой я любила считать лужи.','I used to count puddles on the way home.') :
      tr('В тот вечер я сбилась на первой.','That evening, I lost count at the very first one.'),640,H*.87,1140,portrait?59:32,'#fff4d4');
    ctx.restore();
  }
}

function credits({scene,time,age}) {
  const p=age/creditsLength;
  scene.boatOffset=465*ease(p);
  scene.young=ease((age-1.6)/1.3)*(1-ease((age-18)/1.7));
  paintScene(scene,time);
  if(!scene.flags.home) {
    const x=136+scene.boatOffset;
    ring(ctx,x,H*.74,40,.7);
    icon(ctx,'boat',x,H*.74+Math.sin(time*2),49);
  }
  ctx.save();
  ctx.globalAlpha=ease(age/.95)*(1-ease((age-20)/1));
  if(portrait) {
    shade(0,H,[[0,'#120f29fb'],[.27,'#13112be6'],[.46,'#11102b22'],[1,'#10112a0a']]);
    ctx.translate(640,120);
    const k=Math.min(1.65,H*.00059);
    ctx.scale(k,k);ctx.translate(-640,0);
  } else {
    shade(W,0,[[0,'#10112a0a'],[.28,'#11102b2d'],[.49,'#13112bed'],[1,'#120f29f5']]);
    ctx.translate(0,(H-720)/2);
  }
  const x=portrait?640:870;
  const scroll=age*54;
  const opacity=y=>ease((y-55)/78)*ease((703-y)/90);
  function line(y,words,size,color,heading=false) {
    y-=scroll;
    if(y<55 || y>703) return;
    ctx.save();
    ctx.globalAlpha*=opacity(y);
    ctx.shadowColor='#100c27'; ctx.shadowBlur=7;
    if(heading)titleLine(words,x,y,size,color,700);
    else textLine(words,x,y,size,color,'center',700);
    ctx.restore();
  }
  function credit(y,role,name) {
    line(y,role,24,'#8fe7ee');
    line(y+43,name,37,'#fff0cc');
  }
  line(228,title(),49,'#ffd389',true);
  line(361,tr('Идея и сюжет','Concept and story'),24,'#8fe7ee');
  const y=404-scroll;
  const alpha=ctx.globalAlpha*opacity(y);
  channelCredit.hidden=alpha<.04;
  if(!channelCredit.hidden) {
    // Ссылка движется с титрами с учётом полей по краям игрового экрана.
    const rect=canvas.getBoundingClientRect();
    const label=channelCredit.firstElementChild;
    const name=tr('Телеграм-канал','Telegram channel');
    if(label.textContent!==name) label.textContent=name;
    const m=uiTransform();
    channelCredit.style.left=rect.left+(x*m.a+m.e)*rect.width/W+'px';
    channelCredit.style.top=rect.top+(y*m.d+m.f)*rect.height/H+'px';
    channelCredit.style.fontSize=37*m.a*rect.width/W+'px';
    channelCredit.style.opacity=alpha;
  }
  credit(518,tr('Разработка и диалоги','Development and dialogue'),'OpenAI Codex');
  credit(658,tr('Графика','Artwork'),'OpenAI ImageGen');
  credit(798,tr('Музыка и шум дождя','Music and rain'),'OpenAI Sound');
  credit(938,tr('Шрифты','Typefaces'),'Lora · Nunito');
  line(1025,'The Lora Project Authors',22,'#daa8c7');
  line(1056,'The Nunito Project Authors',22,'#daa8c7');
  line(1210,tr('Спасибо, что играли!','Thank you for playing!'),40,'#ffdf9a');
  line(1275,tr('До следующего дождя.','Until the next rain.'),29,'#ffeede');
  ctx.restore();
}
function paintFilm() {
  if(film.kind==='credits') credits(film);
  else prologue(film);
  toolsFrame(()=>{
    languageButton();
    const skip=touchMode?tr('Пропустить','Skip'):tr('Пропустить  Esc','Skip  Esc');
    if(film.kind!=='title')button(skip,touchMode?979:927,12,touchMode?160:212,42,finishFilm);
  });
}
