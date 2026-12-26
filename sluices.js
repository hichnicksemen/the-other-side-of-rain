'use strict';

const unfinishedSluices=new WeakMap();

function makeSluices(kind,solved,close) {
  // Четыре бита задают выходы вверх, вправо, вниз и влево.
  const library=kind==='pipe', cols=library?5:4, rows=library?4:3;
  const north=1,east=2,south=4,west=8;
  const horizontal=west|east,vertical=north|south;
  const ne=north|east,se=south|east,sw=south|west,nw=north|west;
  const initial=library?[
    se,ne,vertical,vertical,horizontal,
    horizontal,west|east|south,horizontal,horizontal,horizontal,
    se,nw,se,vertical,ne,
    ne,vertical,sw,vertical,vertical
  ]:[
    se,ne,se,nw,
    horizontal,sw,horizontal,se,
    nw,nw,ne,vertical
  ];
  const goals=library?[4,19]:[11];
  const books=library?9:-1;
  // Подсказка идёт от входа вдоль одного из возможных путей.
  const guide=library?[
    [5,horizontal],[6,north|west|south],[1,se],[2,horizontal],[3,horizontal],[4,horizontal],
    [11,ne],[12,sw],[17,ne],[18,horizontal],[19,horizontal]
  ]:[[4,horizontal],[5,nw],[1,se],[2,sw],[6,vertical],[10,ne],[11,horizontal]];
  const steps=[[0,-1],[1,0],[0,1],[-1,0]];
  const turn=mask=>((mask<<1)&15)|(mask>>3);
  const clip=x=>Math.min(1,Math.max(0,x));
  const owner=typeof journey==='object'&&journey?journey:makeSluices;
  if(!unfinishedSluices.has(owner))unfinishedSluices.set(owner,{});
  const drafts=unfinishedSluices.get(owner);
  const draft=drafts[kind]??={sections:initial.slice(),cursor:cols+1};
  const sections=draft.sections;
  const spinning=new Map();
  const speed=.084;
  let wet=[],ending=null,done=false,tip=0,now=0,started=false;

  function neighbour(i,d){
    const x=i%cols+steps[d][0],y=Math.floor(i/cols)+steps[d][1];
    return x<0||x>=cols||y<0||y>=rows?-1:x+y*cols;
  }

  // Считаем каждый рукав отдельно. Вода проходит только через встречные раструбы.
  function trace() {
    const next=[],queue=[];
    function feed(i,from,when) {
      const was=wet[i], mask=sections[i];
      if(was&&was.mask===mask&&was.from===from)when=Math.min(when,was.when);
      next[i]={from,when,mask,leak:0};
      queue.push(i);
    }
    if(sections[cols]&west)feed(cols,3,now);
    const outlets=[];
    let leaking=false;
    for(const i of queue){
      const p=next[i];
      for(let d=0;d<4;d++){
        if(d===p.from||!(p.mask&(1<<d)))continue;
        if(d===1&&goals.includes(i)) {
          outlets.push(p.when+speed);
          continue;
        }
        const j=neighbour(i,d),back=(d+2)%4;
        if(j>=0&&sections[j]&(1<<back)){
          if(!next[j])feed(j,back,p.when+speed);
        }else{
          p.leak|=1<<d;
          leaking=true;
        }
      }
    }
    wet=next;
    ending=!leaking&&outlets.length===goals.length?Math.max(now,...outlets):null;
  }

  function cancel(){
    if(done)return;
    done=true;
    sound.fx('page');
    close();
  }
  function rotate(i){
    if(done||ending!==null)return;
    draft.cursor=i;
    sections[i]=turn(sections[i]);
    spinning.set(i,now);
    tip=0;
    sound.fx('step');
    trace();
  }
  function hint(){
    const next=guide.find(([i,mask])=>sections[i]!==mask);
    if(!next)return;
    const [i,mask]=next;
    draft.cursor=i;
    tip=1;
    let piece=turn(sections[i]);
    while(piece!==mask&&tip<3){piece=turn(piece);tip++;}
    sound.fx('page');
  }
  function press(code) {
    if(done)return;
    if(code==='Escape')return cancel();
    if(ending!==null)return;
    if(['KeyE','Enter','Space'].includes(code))return rotate(draft.cursor);
    if(code==='KeyH')return hint();
    if(code==='KeyR'){
      sections.splice(0,sections.length,...initial);
      draft.cursor=cols+1;
      wet=[];spinning.clear();tip=0;
      trace();
      sound.fx('lever');
      return;
    }
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA'].indexOf(code);
    if(d<0)return;
    const i=neighbour(draft.cursor,d%4);
    if(i>=0){draft.cursor=i;tip=0;}
  }

  const cream='#ffe5af',aqua='#99f7ff',cool='#a5b8d7',alert='#ff998c';
  const rect=(x,y,w,h,c)=>{
    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
  };
  function drop(x,y,r,color) {
    for(let i=0;i<6;i++){
      const w=[1,2,3,4,4,3][i]*r;
      rect(x-w,y+(i-3)*r*2,w*2,r*2,color);
    }
    rect(x-r*2,y,r,r*2,'#dcffff');
  }
  function terminal(x,y,type,on) {
    const source=type==='in',danger=type==='books';
    const color=danger?on?alert:cream:on?aqua:cool;
    const sign=source?1:-1;
    const label=source?tr('Дождь','Rain'):danger?tr('Книги','Books'):
      library?tr('Море','Sea'):tr('Лужа','Puddle');
    ctx.save();ctx.translate(x,y);
    rect(source?23:-88,-14,65,28,'#151326');
    rect(source?23:-88,-11,65,22,'#977477');
    rect(source?23:-88,-7,65,14,on?'#2abeda':'#28253e');
    if(on) {
      const u=22+(now*56)%57;
      rect(source?u:-87+u-22,-3,9,4,'#c7ffff');
    }
    pixelBox(-30,-30,60,60,on?danger?'#57233c':'#164060':'#24203c',color,3);
    if(source){
      drop(0,0,3,aqua);
    }else if(danger){
      for(let i=-1;i<=1;i++) {
        const h=32-i*5,x=i*14;
        rect(x-6,16-h,12,h,[alert,cream,'#b3acd7'][i+1]);
        for(const y of [20-h,8])rect(x-5,y,10,4,'#7d465e');
      }
      rect(-24,17,48,4,'#b98663');
      if(on)for(let j=-1;j<2;j++) {
        const h=(now*32+j*17+60)%36;
        rect(j*16-1,h-23,3,8,aqua);
      }
    }else{
      if(type==='puddle')drop(0,on?-10+3*Math.sin(now*6):-8,1.8,color);
      const n=type==='puddle'?1:3;
      for(let j=0;j<n;j++){
        for(let i=-5;i<=5;i++){
          const wave=Math.round(Math.sin(i+1.3*j+(on?now*5:0))*1.6);
          rect(i*4-2,(n===1?10:12-j*12)+2*wave,4,5,color);
        }
      }
    }
    textLine(label,0,46,portrait?25:22,color,'center',130);
    if(source||on&&!danger){
      ctx.translate(sign*60,0);
      for(let j=0;j<=4;j++)rect(-5+j*3,-9+j*2,3,18-4*j,cream);
    }
    ctx.restore();
  }

  function channel(mask,p) {
    const ends=[];
    for(let d=0;d<4;d++)if(mask&(1<<d))ends.push(d);
    const edge=(d,r)=>[steps[d][0]*r,steps[d][1]*r];
    ctx.lineJoin='bevel';
    ctx.lineCap='butt';
    // Три слоя образуют корпус трубы, светлый кант и тёмный просвет.
    ctx.beginPath();
    ctx.moveTo(...edge(ends[0],50));
    ctx.lineTo(0,0);ctx.lineTo(...edge(ends[1],50));
    if(ends.length===3){ctx.moveTo(0,0);ctx.lineTo(...edge(ends[2],50));}
    for(const [w,c] of [[43,'#161328'],[37,p?'#d99b69':'#857895'],[30,p?'#ffcd88':'#b8a1b0'],[23,'#30243e']]){
      ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
    }
    for(const d of ends){
      ctx.save();ctx.rotate((d-1)*Math.PI/2);
      for(const s of [-1,1]){
        rect(33,s*17-6,10,12,'#3b293e');
        rect(35,s*17-5,6,10,p?'#f5c382':'#93849e');
      }
      ctx.restore();
    }
    if(!p)return;
    const progress=clip((now-p.when)/speed);
    for(const d of ends){
      const input=p.from===d;
      const length=50*(input?clip(progress*2):clip(progress*2-1));
      if(!length)continue;
      ctx.save();ctx.rotate((d-1)*Math.PI/2);
      const start=input?50-length:0;
      rect(start,-9,length,18,'#168fd3');
      rect(start,-6,length,11,'#35d9eb');
      if(progress>=.5)rect(-8,-8,16,16,'#35d9eb');
      const offset=11+(now*53)%31;
      const flash=input?50-offset:offset;
      if(flash>start&&flash+6<start+length)rect(flash,-4,7,5,'#dcffff');
      ctx.restore();
      if((p.leak&(1<<d))&&progress===1){
        const [x,y]=edge(d,46),fall=(now*2+d*.37)%1;
        rect(x-6,y-6,12,12,alert);
        drop(x+Math.sin(d*3+now*4)*4,y+12+fall*16,1.02,aqua);
      }
    }
  }

  function draw(t) {
    if(done)return;
    now=t;
    if(!started){wet=[];trace();started=true;}
    const wide=!portrait, w=wide?960:752,h=wide?654:1020;
    const unit=library?94:118, bx=-unit*cols/2, by=(wide?-17:-53)-unit*rows/2;
    const scale=wide?Math.min(1,H/676):Math.min(W/772,H/1044);
    const reached=i=>wet[i]&&(sections[i]&east)&&now>=wet[i].when+speed;
    const danger=library&&reached(books);
    const complete=ending!==null&&now>=ending;
    ctx.save();
    rect(0,0,W,H,'#100d2cbf');
    ctx.translate(W/2,H/2);ctx.scale(scale,scale);
    pixelBox(-w/2,-h/2,w,h,'#18152df9','#efce94',4);
    const title=library?tr('Трубы библиотеки','Library pipes'):tr('Водосток в парке','Park drain');
    const goal=library?tr('Направь воду в море по обеим трубам. Береги книги!','Use both outlets to the sea. Keep the books dry!'):
      tr('Проведи дождевую воду к луже, чтобы попасть в прошлое.','Guide the rain into the puddle to reach the past.');
    textLine(title,0,wide?-283:-448,wide?42:48,cream);
    textLine(goal,0,wide?-239:-374,wide?25:29,'#ffeeda','center',w-49);
    rect(-w/2+32,wide?-216:-330,w-64,2,'#736184');
    const center=i=>[bx+(i%cols+.5)*unit,by+(Math.floor(i/cols)+.5)*unit];
    const over=[];
    for(let i=0;i<sections.length;i++){
      const [x,y]=center(i);
      if(ending===null)over[i]=hit(x-unit/2,y-unit/2,unit,unit,()=>rotate(i));
      const selected=i===draft.cursor&&ending===null;
      const color=selected?tip?aqua:cream:over[i]?aqua:wet[i]?'#547997':'#524661';
      const back=selected?'#4c3a52':over[i]?'#373253':wet[i]?'#1e2a4b':'#26213f';
      pixelBox(x-unit/2+3,y-unit/2+3,unit-6,unit-6,back,color,selected?4:2);
      const r=unit*.371;
      for(const a of [-1,1])for(const b of [-1,1]) {
        rect(x+a*r-2,y+b*r-2,5,5,selected?'#ffe9ac':'#66597a');
      }
    }
    for(let i=0;i<sections.length;i++){
      const [x,y]=center(i);
      ctx.save();ctx.translate(x,y);ctx.scale(unit/100,unit/100);
      if(spinning.has(i)){
        const k=clip((now-spinning.get(i))/.115);
        ctx.rotate(-Math.PI*.5*(1-k)**3);
        if(k===1)spinning.delete(i);
      }
      channel(sections[i],wet[i]);
      ctx.restore();
    }
    terminal(bx-88,center(cols)[1],'in',true);
    if(!wet[cols])drop(bx-8,center(cols)[1]+16+(t*34)%22,1.5,aqua);
    for(const i of goals)terminal(88-bx,center(i)[1],library?'sea':'puddle',reached(i));
    if(library)terminal(88-bx,center(books)[1],'books',danger);

    let status=wide?tr('Стрелками выбери трубу. Поверни её клавишей E или щелчком.','Choose a pipe with the arrow keys. Press E or click to turn.'):
      tr('Коснись трубы, чтобы повернуть её.','Tap a pipe to turn it.');
    if(danger)status=tr('Вода льётся прямо на книги!','The water is spilling onto the books!');
    else if(library&&goals.some(reached))status=tr('Один сток работает. Подключи второй.','One outlet is working. Connect the other one.');
    if(tip)status=tr(['','Поверни выделенную трубу один раз.','Поверни выделенную трубу два раза.','Поверни выделенную трубу три раза.'][tip],
      ['','Turn the highlighted pipe once.','Turn the highlighted pipe twice.','Turn the highlighted pipe three times.'][tip]);
    if(ending!==null)status=complete?library?tr('Оба стока открыты. Книги в безопасности!','Both outlets are open. The books are safe!'):
      tr('Лужа наполняется!','The puddle is filling up!'):tr('Вода побежала…','Water is flowing…');
    textLine(status,0,wide?207:206,wide?23:29,tip||complete?aqua:danger?alert:'#d4d7f0','center',w-54);

    function action(label,key,n) {
      const width=wide?201:326, height=wide?56:81;
      const x=wide?-432+n*221:-338+(n%2)*350;
      const y=wide?245:264+Math.floor(n/2)*102;
      const lit=ending===null||key==='Escape';
      const active=lit&&hit(x,y,width,height,()=>press(key));
      pixelBox(x,y,width,height,active?'#454269':n===3?'#3a3359':'#211e3b',active?aqua:n===3?cream:'#867699',3);
      textLine(label,x+width/2,y+height/2,wide?23:32,lit?active?aqua:cream:'#877a99');
    }
    action(wide?tr('Назад   Esc','Back   Esc'):tr('Назад','Back'),'Escape',0);
    action(wide?tr('Сбросить   R','Reset   R'):tr('Сбросить','Reset'),'KeyR',1);
    action(wide?tr('Подсказка   H','Hint   H'):tr('Подсказка','Hint'),'KeyH',2);
    action(wide?tr('Повернуть   E','Turn   E'):tr('Повернуть','Turn'),'KeyE',3);
    ctx.restore();
    if(complete&&now-ending>.59){
      done=true;
      delete drafts[kind];
      solved();
    }
  }
  return {draw,press};
}
