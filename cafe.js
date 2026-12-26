'use strict';

window.createCafe = function createCafe(past) {
  const T = THREE;
  const group = new T.Group();
  group.name = 'Кофейня';
  const boxes = [], glass = [], points = [], uvs = [], indices = [], tints = [];
  let seed = 193;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = arr => arr[Math.floor(random() * arr.length)];
  const edge = 0x22192f, walnut = past ? 0x623348 : 0x41273c;
  const rose = past ? 0xaa5446 : 0x854057;
  const brass = past ? 0xffc777 : 0xe9a46c;
  const stone = past ? 0xab6871 : 0x675478;

  // Каменная кладка и детали интерьера занимают общую текстуру.
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 512;
  const brush = sheet.getContext('2d');
  const paint = (x,y,w,h,style) => {
    brush.fillStyle = style;
    brush.fillRect(x,y,w,h);
  };
  paint(0,160,512,352,past ? '#783e52' : '#443350');
  const masonry = past ? ['#bb7072','#dd927c','#d38474','#cc7c75'] :
    ['#674c72','#846187','#795880','#71567c'];
  for (let j = 0; j < 32; ++j) {
    for (let i = -1; i < 22; ++i) {
      const x = 24 * i + (j % 2) * 12, y = 160 + 11 * j;
      paint(x,y,23,10,pick(masonry));
      paint(x,y,20,1,'#ffb69e33');
      for (let t = 0; t < 5; ++t) {
        paint(x + random()*20|0,y + random()*7|0,3,2,pick(['#eab3a523','#220c2622']));
      }
    }
  }
  const cube = new T.BoxGeometry();
  // Швы кладки продолжаются на откосах. Вся облицовка рисуется за один проход.
  const solid = (x,y,z,w,h,d,[u,v,sw,sh],side=false) => {
    const offset=points.length/3, a=cube.attributes;
    for(let i=0;i<24;i++){
      const dx=a.position.getX(i)*w, dz=a.position.getZ(i)*d;
      points.push(side?2.4+z+dz:x+dx,y+h*a.position.getY(i),side?-2-x-dx:z+dz);
      const nx=a.normal.getX(i), ny=a.normal.getY(i);
      const factor=nx?.69:ny>0?1.19:ny<0?.55:1;
      tints.push(factor,factor,factor);
      const tx=nx?Math.sign(sw)*Math.min(Math.abs(sw),53*d):sw;
      const ty=ny?Math.min(sh,53*d):sh;
      uvs.push((u+a.uv.getX(i)*tx)/512,1-(v+(1-a.uv.getY(i))*ty)/512);
    }
    for(const i of cube.index.array)indices.push(offset+i);
  };
  const block = (x,y,z,w,h,d,color,angle=0,parts=boxes) => {
    const matrix = new T.Matrix4().makeRotationX(angle);
    matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    parts.push({matrix,color});
  };

  solid(-.192,3.3,-2.192,4.416,6.6,3.616,[0,160,233,352]);
  for (const y of [.12,3.77,6.43]) {
    block(0,y,-2,4.92,.17,4.13,edge);
    block(0,y+.045,-2,5,.095,4.2,stone);
    block(0,y+.087,-2,5.02,.024,4.22,past ? 0xffbd81 : 0xb08599);
  }
  for (let i = 0; i < 10; ++i) {
    const d = 2.25-i*.21;
    block(0,6.6+i*.132,-2,5.1,.14,2*d,pick([0x362943,0x443253,0x533850]));
  }
  block(-1.32,7.44,-1.7,.58,1.92,.59,stone);
  block(-1.32,8.42,-1.7,.72,.24,.74,edge);

  // Передняя и боковая стены используют одни и те же столярные детали.
  const amber = past ? 184 : 0;
  const lights = [];
  function facade(side,width) {
    const frame = (x,y,z,w,h,d,color,parts) => side ?
      block(2.4+z,y,-2-x,d,h,w,color,0,parts) : block(x,y,z,w,h,d,color,0,parts);
    const span=side?2:2.4;
    function brick(left,right,bottom,top) {
      const u=(side?255:0)+(left+span)*53;
      solid((left+right)/2,(bottom+top)/2,-.192,right-left,top-bottom,.384,
        [u,160+(6.6-top)*352/6.6,(right-left)*53,(top-bottom)*352/6.6],side);
    }
    const upper=width*.283;
    brick(-span,span,0,.81);
    brick(-span,-width/2,.81,2.84);
    brick(width/2,span,.81,2.84);
    brick(-span,span,2.84,4.28);
    brick(-span,-upper-.54,4.28,5.96);
    brick(-upper+.54,upper-.54,4.28,5.96);
    brick(upper+.54,span,4.28,5.96);
    brick(-span,span,5.96,6.6);
    frame(0,.451,.026,width,.72,.04,edge);
    frame(0,2.94,.026,width,.209,.04,edge);

    // У каждого окна собственная ниша со стеклом, откосами и подвесной лампой.
    function windowBay(x,y,w,h,narrow,flip,upstairs) {
      const bottom=y-h/2, top=y+h/2, direction=flip?-1:1;
      const rect=narrow?[amber+80,0,34,132]:[amber+(flip?79:0),0,direction*79,154];
      solid(x,y,-.352,w,h,.066,rect,side);
      frame(x,y,.056,w,h,.032,past?0xffbe86:0xff9d83,glass);
      for(const s of [-1,1]){
        frame(x+s*(w/2+.026),y,-.136,.056,h,.384,walnut);
        frame(x,y+s*h/2,-.136,w,.046,.384,walnut);
        frame(x+s*(w/2-.012),y,.069,.023,h,.039,rose);
      }
      const px=x+(narrow?-.16:-.056*direction)*w;
      const py=top-(narrow?.47:.275)*h;
      const size=narrow?.76:1;
      const lamp=(dy,width,height,depth,color)=>
        frame(px,py+dy*size,-.11,width*size,height*size,depth*size,color);
      frame(px,(top+py)/2,-.11,.039,top-py,.042,edge);
      lamp(.24,.113,.103,.119,walnut);
      lamp(.164,.259,.085,.19,walnut);
      lamp(.129,.39,.036,.248,rose);
      lamp(.108,.437,.035,.275,edge);
      lamp(.001,.366,.193,.243,0xffdc77);
      lamp(-.108,.286,.054,.209,0xffc15c);
      frame(px-.039*size,py,-.11+.125*size,.124*size,.172*size,.017,0xfff8cf);
      if(narrow){
        if(!upstairs){
          const cross=x+w*.107;
          frame(cross,y,.093,.058,h,.067,walnut);
          for(const k of [.224,.693])frame(x,bottom+k*h,.093,w,.066,.071,walnut);
        }
        return;
      }
      // На дальней стене висят фотографии. Мебель и посуда стоят перед ними.
      for(const [u,v,a,b] of [[7,57,25,24],[37,62,25,30],[1,82,32,15]]){
        const cx=x+(u+a/2-39.5)*w/79*direction;
        solid(cx,top-(v+b/2)*h/154,-.292,w*a/79,h*b/154,.066,
          [amber+u+(flip?a:0),v,a*direction,b],side);
      }
      for(const s of [-1,1]) {
        const cx=x+s*.304*w;
        frame(cx,bottom+.321,-.155,.392,.063,.293,rose);
        frame(cx,bottom+.176,-.155,.053,.29,.071,walnut);
        frame(cx,bottom+.051,-.155,.189,.054,.173,walnut);
        frame(cx,bottom+.427,-.14,.136,.148,.154,walnut);
        frame(cx,bottom+.493,-.14,.153,.033,.162,brass);
        for(let k=-1;k<=1;k++) {
          frame(cx+.077*k,bottom+.557-.05*Math.abs(k),-.14+.03*k,
            .094,.099,.085,k?0x75503d:0x564038);
        }
      }
    }
    for (let i=-1; i<=1; ++i) {
      const x = i * width/3, w = width/3-.13;
      const door = !side && !i;
      windowBay(x,1.827,w,2.017,!i,i<0,false);
      if (side && i === -1) lights.push([2.58,2.25,-2-x,1.9]);
      if (!side && i) lights.push([x-.056,2.29,.21,1.65]);
      for (const j of [-1,1]) {
        frame(x+j*w*.24,.492,.063,w*.45,.548,.052,walnut);
        frame(x+j*w*.24,.492,.093,w*.365,.452,.015,rose);
        frame(x+j*w*.24,.486,.103,w*.347,.43,.015,walnut);
        frame(x+j*(w+.068)/2,1.57,.111,.093,2.84,.12,walnut);
        frame(x+j*(w+.068)/2+.021,1.57,.178,.018,2.84,.014,rose);
      }
      frame(x,.817,.092,w,.085,.15,walnut);
      frame(x,.865,.106,w,.019,.118,brass);
      frame(x,2.66,.102,w,.047,.067,walnut);
      if (door) {
        frame(x+w*.31,1.26,.163,.073,.24,.14,brass);
        frame(x+w*.31,1.26,.244,.034,.093,.027,edge);
      }
    }
    for (const x of [-upper,upper]) {
      windowBay(x,5.12,1.08,1.68,true,false,true);
      for (const j of [-1,1]) {
        frame(x+j*.555,5.12,.127,.067,1.78,.086,walnut);
        frame(x,5.12+j*.918,.138,1.42,.122,.29,walnut);
        frame(x,5.18+j*.918,.148,1.45,.031,.31,rose);
      }
      frame(x,5.12,.118,1.08,.047,.074,edge);
      frame(x,5.12,.118,.053,1.68,.074,edge);
    }
  }
  facade(false,4.2);
  facade(true,3.35);

  // Отдельные скаты и свесы маркизы. Тонкий кантик ловит свет фонаря.
  block(0,3.51,.062,4.88,.18,.26,edge);
  const stripes = past ? [0xbd3346,0xffcbb0] : [0x982e53,0xcf9fbd];
  for (let i = 0; i < 23; ++i) {
    const x = (i-11)*.21;
    const cloth = stripes[i%2];
    block(x,3.138,.65,.211,.066,1.456,cloth,.52);
    const fringe = new T.Color(cloth).multiplyScalar(.82);
    block(x,2.653,1.276,.209,.242,.043,fringe);
    block(x,2.526,1.28,.157,.045,.047,fringe);
    block(x,2.515,1.311,.16,.017,.024,i%2 ? 0xf4c593 : 0x7d2c49);
    block(x,2.788,1.287,.208,.024,.037,i%2 ? 0xffedd7 : 0xe76073);
  }
  for (const x of [-2.26,2.26]) block(x,2.487,.717,.053,.054,1.22,edge,-.39);

  // Подвесная вывеска. В прошлом буквы видны с другой стороны воды.
  block(2.95,3.62,-.23,1.18,.088,.084,edge);
  for (const x of [2.67,3.38]) block(x,3.43,-.23,.035,.39,.044,edge);
  block(3.018,3.034,-.23,1.103,.61,.138,edge);
  for(const s of [-1,1]) {
    block(3.018,3.034,-.23+s*.053,1.052,.56,.056,brass);
    block(3.018,3.034,-.23+s*.079,1.015,.519,.031,past ? 0x623343 : 0x432340);
  }
  const text = [
    '10001','10010','10100','11000','10100','10010','10001',
    '01110','10001','10001','10001','10001','10001','01110',
    '00100','01110','10101','10101','10101','01110','00100',
    '11111','10000','10000','11110','10000','10000','11111'
  ];
  for (let row = 0; row < text.length; ++row) {
    for (let col = 0; col < 5; ++col) {
      if (text[row][col] !== '1')continue;
      const start=col;
      while(text[row][col+1]==='1')col++;
      const x=Math.floor(row/7)*6+(start+col)*.5-11;
      for(const s of [-1,1])block(3.018+s*(past?-x:x)*.039,3.034+(3-row%7)*.046,
        -.23+s*.108,(1+col-start)*.039,.046,.039,past?0xffe6a3:0xffb3cd);
    }
  }
  lights.push([3.018,3.03,-.08,1.52]);

  block(0,.098,.32,4.78,.196,.86,edge);
  for(let i = -4; i <= 4; ++i) {
    const x=i*.527;
    block(x,.114,.36,.514,.194,.817,stone);
    block(x,.212,.36,.517,.028,.821,past ? 0xe6a078 : 0xa6829d);
    block(x,.208,.778,i%2 ? .417 : .295,.02,.02,brass);
    block(x-.113,.132,.773,.085,.043,.012,past ? 0xb57476 : 0x746081);
    block(x+.217,.072,.773,.043,.078,.012,past ? 0x965062 : 0x554661);
    block(x,.019,.773,.512,.033,.014,walnut);
  }
  const cat=makeCat(group,1.19,.226,.474,past?.72:.78,!past,true);

  const foliage = past ? [0x4a4829,0x7d8435,0xc3aa3e,0x756532] :
    [0x2a2333,0x4f5637,0x85803f,0x393e30];
  const pink = [0xca549b,0xff9ad1,0xf578b8,0x9652ae,0xffc1c9];
  const upright = new T.Vector3(0,1,0);
  function stem(x,y,z,xx,yy,zz,r,color) {
    const vector=new T.Vector3(xx-x,yy-y,zz-z);
    const size=new T.Vector3(r,vector.length(),r);
    const matrix=new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(upright,vector.normalize()));
    matrix.scale(size).setPosition((x+xx)/2,(y+yy)/2,(z+zz)/2);
    boxes.push({matrix,color});
  }
  function pot(x,y,z,s) {
    block(x,y+.005*s,z,.507*s,.018*s,.454*s,walnut);
    for(let i=0;i<4;i++){
      const d=(.321+i*.025)*s;
      block(x,y+(.093+i*.085)*s,z,d,.09*s,d,rose);
    }
    block(x-.107*s,y+.24*s,z+.186*s,.045*s,.312*s,.022*s,past ? 0xd98051 : 0xac5e5f);
    block(x-.057*s,y+.321*s,z+.186*s,.065*s,.109*s,.02*s,past ? 0xcf634b : 0x9d5266);
    block(x+.154*s,y+.232*s,z+.186*s,.048*s,.342*s,.02*s,walnut);
    block(x,y+.038*s,z,.41*s,.054*s,.39*s,walnut);
    block(x,y+.43*s,z,.46*s,.1*s,.45*s,walnut);
    for(const k of [-1,1]){
      block(x,y+.471*s,z+k*.206*s,.468*s,.052*s,.057*s,rose);
      block(x+k*.206*s,y+.471*s,z,.057*s,.052*s,.379*s,rose);
    }
    block(x-.084*s,y+.475*s,z+.231*s,.114*s,.026*s,.024*s,brass);
    for (let i=0; i<49; ++i) {
      const a = i*2.4, r = Math.sqrt(random())*.356;
      const xx = x+Math.sin(a)*r*s, zz = z+Math.cos(a)*r*s;
      const yy = y+(.83-r+.13*random())*s;
      block(xx,yy,zz,.128*s,.133*s,.101*s,pick(foliage),random()*1.5);
      if (i%6) continue;
      const cx=xx,cy=yy+.137*s,cz=zz+.031*s;
      stem(x,y+.461*s,z,cx,cy,cz,.027*s,foliage[1]);
      const c=Math.cos(a),q=Math.sin(a);
      block(cx,cy,cz,.112*s,.104*s,.112*s,past?0xffdb73:0xffb257);
      for (let j=0;j<7;j++) {
        const u=Math.cos(j*.898)*.074, v=Math.sin(j*.898)*.074;
        const d=.025*random();
        block(cx+(u*c-v*q*.49+d*q)*s,cy+v*.85*s,cz+(-u*q-v*c*.49+d*c)*s,
          .087*s,.088*s,.084*s,pick(pink),random());
      }
    }
  }
  pot(-1.86,.225,.491,.99);
  pot(2.057,.225,.471,.99);
  pot(2.534,0,-.496,.71);

  for (let j=0; j<5; ++j) {
    const x = 2.252 + .114*Math.min(j,2);
    const z = .076 - .24*Math.max(j-2,0);
    let previous;
    for (let i=0; i<54-5*j; ++i) {
      const y = 6.235 - i*.094;
      if (y<3.61 && y>2.63 && j>0) { previous=null;continue; }
      if(i%4===0){
        const here=[x+.044,y,z+.06*Math.sin(i*.48)];
        if(previous)stem(...previous,...here,.031,foliage[1]);
        previous=here;
      }
      block(x+random()*.089,y+random()*.052,z+.06*Math.sin(i*.48),
        .118,.155,.137,pick(foliage),random()*2);
    }
  }
  // В свете окон верх светлее, а края темнее. Шероховатость общая для всей отделки.
  const grain = document.createElement('canvas');
  grain.width = grain.height = 16;
  const g = grain.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0,0,16,16);
  for (let i=0; i<36; i++) {
    g.fillStyle = pick(['#30213717','#6640611a','#7053651e']);
    g.fillRect(Math.floor(random()*16), Math.floor(random()*16),2,pick([1,2,4]));
  }
  const finish = new T.CanvasTexture(grain);
  finish.colorSpace = T.SRGBColorSpace;
  finish.magFilter = T.NearestFilter;
  const colors = [];
  for (let i=0; i<cube.attributes.normal.count; ++i) {
    const nx = cube.attributes.normal.getX(i), ny = cube.attributes.normal.getY(i);
    const light = ny<0 ? .43 : ny>0 ? 1.36 : nx ? (past ? .79 : .63) : 1;
    const shade = i%4 < 2 ? light*1.12 : light*.77;
    colors.push(shade,shade,shade);
  }
  cube.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const trim = new T.InstancedMesh(cube,new T.MeshBasicMaterial({vertexColors:true,map:finish}),boxes.length);
  boxes.forEach(({matrix,color},i)=>{
    trim.setMatrixAt(i,matrix);
    trim.setColorAt(i,new T.Color(color));
  });
  group.add(trim);
  const windows=new T.InstancedMesh(cube,new T.MeshBasicMaterial({
    transparent:true,opacity:.088,depthWrite:false,vertexColors:true
  }),glass.length);
  glass.forEach(({matrix,color},i)=>{
    windows.setMatrixAt(i,matrix);
    windows.setColorAt(i,new T.Color(color));
  });
  group.add(windows);
  const art = new T.CanvasTexture(sheet);
  art.colorSpace = T.SRGBColorSpace;
  art.magFilter = art.minFilter = T.NearestFilter;
  art.generateMipmaps = false;
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(indices);
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:art,vertexColors:true})));
  const source = new Image();
  source.src = window.cafeArt;
  const ready = source.decode().then(()=>{
    brush.drawImage(source,0,0);
    // Убираем с дальней стены силуэты ламп и переплётов, которые теперь стоят перед ней.
    brush.imageSmoothingEnabled=false;
    brush.drawImage(source,amber+4,0,8,56,amber+12,0,48,56);
    brush.drawImage(sheet,amber+2,0,72,151,amber+80,0,34,132);
    art.needsUpdate = true;
  });

  // Блики на влажном воздухе перед окнами слегка дрожат.
  const halo = document.createElement('canvas');
  halo.width = halo.height = 64;
  const ctx = halo.getContext('2d');
  const grad = ctx.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#fff');
  grad.addColorStop(.31,'#ffffff62');
  grad.addColorStop(1,'#ffffff00');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,64,64);
  const shine = new T.SpriteMaterial({map:new T.CanvasTexture(halo),color:0xff9358,
    blending:T.AdditiveBlending,transparent:true,opacity:.27,depthWrite:false});
  for (const [x,y,z,d] of lights) {
    const glow = new T.Sprite(shine);
    glow.position.set(x,y,z);
    glow.scale.set(d,d,1);
    group.add(glow);
  }
  return {group, ready, update(t,called) {
    cat(t,called);
    shine.opacity = (past ? .15 : .31) + .019*Math.sin(t*7.18) + .011*Math.sin(t*11.02);
  }};
};
