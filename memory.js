'use strict';

function makeMemory(solved,close){
  const found=new Set();
  let focus=0,stage=0,notes=0,notice=null,now=0,last=-1,pressed=-1;
  const captions=[
    ['На дне крошечная дырочка. Чтобы видеть море.','A tiny hole in the bottom. So it can see the sea.'],
    ['Банты на снимке Маша дорисовала сама.','Masha drew the matching bows on the photo herself.'],
    ['Золотой ключик от Машиной шкатулки.','The little gold key to Masha’s music box.'],
    ['Бабушка тоже повторяет последнюю ноту.','Grandma plays the last note twice, too.'],
    ['В углу письма знакомая кошачья лапка.','A familiar paw print in the corner of the letter.']
  ];
  const limit=()=>[5,7,2][stage];
  function select(i){
    if(i<0||i>=limit())return;
    focus=i;
    if(stage===0){
      notice=captions[i];
      sound.fx(i===3?'box':'page');
      if(i===3||i===4)found.add(i);
      if(found.size===2){
        stage=1;focus=0;notice=null;
      }
    }else if(stage===1){
      last=now;pressed=i;
      sound.fx(i===4?'ivory':'bell');
      if(i!==4){
        notes=0;
        notice=['На нужной клавише бабушка нарисовала кота.','Grandma drew a cat on the key I need.'];
      }else if(++notes===2){
        stage=2;focus=0;
      }else notice=['Знакомый звук…','I know that sound…'];
    }else solved(i===1);
    hotspots=[];
  }
  function press(code){
    if(code==='Escape')return close();
    if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(code))focus=(focus+limit()-1)%limit();
    if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code))focus=(focus+1)%limit();
    if(['KeyE','Enter','Space'].includes(code))select(focus);
    if(/^Digit[1-7]$/.test(code))select(Number(code.slice(-1))-1);
  }
  const cream='#ffe3ac',aqua='#97f6ff';
  function cat(x,y){
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle='#b75737';ctx.fillRect(-18,-8,36,19);
    ctx.fillRect(-14,11,28,5);
    for(const s of [-1,1]){
      ctx.fillStyle='#b75737';
      for(let i=0;i<5;i++)ctx.fillRect(s<0?-18:14-2*i,-18+i*2,4+2*i,3);
      ctx.fillStyle='#3a1c39';ctx.fillRect(s*9-2,-2,4,6);
      ctx.fillStyle='#ffe0a4';ctx.fillRect(s*4-4,6,8,7);
    }
    ctx.fillStyle='#752b31';ctx.fillRect(-3,4,6,4);ctx.restore();
  }
  function draw(t){
    now=t;
    const narrow=portrait;
    const w=narrow?764:960,h=narrow?860:570;
    ctx.fillStyle='#0c082291';ctx.fillRect(0,0,W,H);
    ctx.save();
    const k=Math.min((W-70)/w,(H-36)/h);
    ctx.translate(W/2,H/2);ctx.scale(k,k);
    pixelBox(-w/2,-h/2,w,h,'#201934fa','#f6c587',4);
    const line=(s,y,size,color=cream)=>textLine(s,0,y,narrow?size*1.12:size,color,'center',w-56);
    const heading=stage===0?tr('Страницы дневника','Journal pages'):stage===1?tr('Пианино у окна','The piano by the window'):tr('Маша ждёт ответа','Masha is waiting');
    line(heading,-h/2+57,41);
    const prompt=stage===0?tr('На чём я слышала эту мелодию? Где видела кошачий след?','Where did I hear that tune? Where did I see the paw print?'):
      stage===1?tr('Как бабушка заканчивала мелодию?','How did Grandma finish the tune?'):
      tr('Ася узнаёт этот рисунок на клавише.','Asya remembers the little drawing on the key.');
    if(narrow)centeredLines(prompt,0,-h/2+133,w-66,31,'#fbeeda');
    else line(prompt,-h/2+116,24,'#fbeeda');
    const hint=(s,y)=>narrow?centeredLines(s,0,y,w-64,30,aqua):line(s,y,24,aqua);
    const ink='#393154';
    if(stage===0){
      for(let i=0;i<5;i++){
        const span=narrow?165:161;
        const x=narrow?(i<3?i-1:i-3.5)*span:(i-2)*span;
        const y=narrow?(i<3?-131:54):-5;
        const over=hit(x-71,y-75,142,150,()=>select(i));
        pixelBox(x-71,y-75,142,150,found.has(i)?'#395069':ink,over||focus===i?aqua:found.has(i)?cream:'#746890',4);
        icon(ctx,memories[i][0],x,y+41,94);
        if(found.has(i))star(ctx,x+51,y-54,9,aqua);
        textLine(String(i+1),x,y+55,19,cream);
      }
      hint(notice?tr(...notice):tr('Выбери два воспоминания.','Choose two memories.'),narrow?206:119);
    }else if(stage===1){
      const width=narrow?88:98,y=narrow?-138:-84;
      pixelBox(-3.5*width-16,y-20,7*width+32,221,'#662237','#b66049',5);
      for(let i=0;i<7;i++){
        const x=(i-3)*width;
        const over=hit(x-width/2,y,width,182,()=>select(i));
        const active=pressed===i&&now-last<.18;
        pixelBox(x-width/2+2,y+(active?9:0),width-4,183-(active?9:0),active?'#ffcd90':over||focus===i?'#afe6f4':'#fff1d2','#ad7461',3);
        if(i===4)cat(x,y+126+(active?6:0));
        textLine(String(i+1),x,y+163,20,'#644258');
      }
      for(const i of [1,2,4,5,6])pixelBox((i-3.5)*width-19,y,38,92,'#221d37','#51455e',3);
      hint(notice?tr(...notice):tr('Вспомни шкатулку и рисунок в письме.','Remember the music box and the drawing on the letter.'),narrow?151:153);
      if(notes===1)star(ctx,0,narrow?228:192,9,cream);
    }else{
      const answers=[tr('Бабушка?..','Grandma?..'),tr('Как ты будешь звать внучку?','What will you call your granddaughter?')];
      for(let i=0;i<2;i++){
        const y=(narrow?-126:-76)+i*(narrow?142:97);
        const over=hit(-322,y,644,narrow?105:73,()=>select(i));
        pixelBox(-322,y,644,narrow?105:73,over||focus===i?'#48456a':ink,focus===i?aqua:cream);
        line(answers[i],y+(narrow?52:36),28,cream);
      }
    }
    const y=h/2-(narrow?121:70),width=narrow?290:201,bh=narrow?84:52;
    const back=hit(-w/2+36,y,width,bh,close);
    pixelBox(-w/2+36,y,width,bh,ink,back?aqua:'#9b83a2',2);
    textLine(tr('Назад','Back')+(narrow?'':'   Esc'),(-w+width)/2+36,y+bh/2,narrow?31:22);
    const pick=hit(w/2-width-36,y,width,bh,()=>select(focus));
    pixelBox(w/2-width-36,y,width,bh,'#474065',pick?aqua:cream,2);
    textLine((stage===1?tr('Сыграть','Play'):tr('Выбрать','Choose'))+(narrow?'':'   E'),(w-width)/2-36,y+bh/2,narrow?31:22);
    ctx.restore();
  }
  return {draw,press};
}
