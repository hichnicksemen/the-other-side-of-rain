'use strict';

window.createTram = function createTram() {
  const T = THREE;
  const group = new T.Group();
  group.name = 'Трамвай № 7';
  const base = new T.MeshBasicMaterial({vertexColors:true});
  const dark = 0x301c38, steel = 0x574055, red = 0xa92e39;
  const brass = 0xf3a44e, cream = 0xffd497, light = 0xfff8ba;

  // Неподвижные детали собираем в одну сетку. Граням заранее задаём свой оттенок.
  const points = [], colors = [], indices = [];
  const color = new T.Color();
  const box = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1,1,1,16);
  const piece = new T.Object3D();
  const coord = new T.Vector3(), normal = new T.Vector3();
  function add(shape,x,y,z,w,h,d,tint,angle) {
    piece.position.set(x,y,z);
    piece.scale.set(w,h,d);
    if (angle?.isQuaternion) piece.quaternion.copy(angle);
    else piece.rotation.set(0,angle || 0,0);
    piece.updateMatrix();
    color.set(tint);
    const start = points.length / 3;
    const {position, normal:n} = shape.attributes;
    for (let i=0; i<position.count; i++) {
      coord.fromBufferAttribute(position,i).applyMatrix4(piece.matrix);
      normal.fromBufferAttribute(n,i).applyQuaternion(piece.quaternion);
      const shade = .8 + .29 * normal.y + .16 * normal.z - .09 * normal.x;
      points.push(coord.x,coord.y,coord.z);
      colors.push(color.r * shade,color.g * shade,color.b * shade);
    }
    for (const index of shape.index.array) indices.push(index+start);
  }
  function finish() {
    const mesh = new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(points,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    mesh.setIndex(indices);
    points.length = colors.length = indices.length = 0;
    return mesh;
  }
  function block(...values) { add(box,...values); }
  const along = v => new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  function bar(a,b,width,tint) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const center = new T.Vector3(...a).addScaledVector(v,.5);
    add(box,center.x,center.y,center.z,width,v.length(),width,tint,along(v));
  }

  // В обоих бортах вырезаем окно, в котором раньше была нарисована Маша.
  const source = new Image();
  source.src = window.tramAtlas;
  const atlas = new T.Texture(source);
  const ready = source.decode().then(()=>{atlas.needsUpdate = true;});
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.minFilter = atlas.magFilter = T.NearestFilter;
  atlas.generateMipmaps = false;
  const paint = new T.MeshBasicMaterial({map:atlas,vertexColors:true,alphaTest:.42});
  const scale = .0092;
  const x = u => (u-318)*scale, y = v => (222-v)*scale;
  const l=122, r=214, top=8, bottom=112;
  const left=x(l), right=x(r), sill=y(bottom), lintel=y(top);
  const mid=(left+right)/2, width=right-left;
  const uv=[];
  function panel(sign,a,b,c,d,z=.813,depth=.111,u=a,v=b,endU=c,endV=d) {
    block(sign*x((a+c)/2),y((b+d)/2),sign*(z-depth/2),
      (c-a)*scale,(d-b)*scale,depth,0xffffff,sign<0?Math.PI:0);
    const p=box.attributes.position;
    for(let i=0;i<p.count;i++){
      const tx=p.getX(i)+.5,ty=.5-p.getY(i);
      uv.push((u+.5+tx*(endU-u-1))/636,1-(v+.5+ty*(endV-v-1))/238);
    }
  }
  const windows=[[222,288],[297,363],[372,438],[447,513],[522,588],[596,632]];
  for (const s of [-1,1]) {
    panel(s,0,0,636,top);
    panel(s,0,top,9,187);
    panel(s,9,top,96,187,.757,.087);
    panel(s,96,top,l,bottom);
    panel(s,96,bottom,636,120);
    panel(s,96,120,636,187,.794);
    panel(s,120,127,587,174,.817,.054);
    let from=r;
    for(const [a,b] of windows) {
      panel(s,from,top,a,bottom);
      panel(s,a,top,b,bottom,.757,.069);
      from=b;
    }
    panel(s,from,top,636,bottom);
  }
  panel(-1,l,top,r,bottom,.757,.069,222,10,287,111);
  const wall=finish();
  wall.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  group.add(new T.Mesh(wall,paint));

  // Переплёты выступают над стёклами. Дверь с поручнями утоплена в борт.
  for(const s of [-1,1]) {
    const frame=(u,v,w,h,z,d,c)=>block(s*x(u),y(v),s*z,w*scale,h*scale,d,c);
    for(const [a,b] of (s<0?[[l,r],...windows]:windows)) {
      const center=(a+b)/2;
      for(const edge of [a+1,b-1]){
        frame(edge,60,3.8,100,.797,.099,dark);
        frame(edge,60,1.3,96,.849,.012,0x85423c);
      }
      for(const v of [12,45,109]) {
        frame(center,v,b-a,4.7,.795,.091,dark);
        frame(center,v-1,b-a-3,1,.841,.016,v===45?0xb66d4e:0x864238);
      }
      frame(center,111,b-a+3,2.4,.829,.077,cream);
      if(b-a>40) {
        frame(center,65,4,36,.764,.022,0xffb358);
        frame(center,85,b-a-9,2.4,.769,.037,brass);
        frame(center,23,2,16,.762,.02,0xae6b36);
        frame(center,34,17,9,.776,.046,0xffdc7c);
        frame(center,34,11,7,.806,.02,light);
      }
    }
    for(const u of [10,33,78,94]){
      frame(u,88,3.6,158,.787,.068,0x492534);
      frame(u,89,1,152,.826,.013,0x976048);
    }
    for(const v of [23,43,98,158])frame(55,v,43,3.1,.775,.064,0x562b2b);
    for(const u of [18,84]){
      frame(u,126,2.8,71,.884,.033,brass);
      frame(u,125,1.2,68,.9,.011,light);
      for(const v of [92,159])frame(u,v,4.8,4.8,.817,.17,0xca703b);
    }
    for(const v of [164,181]) {
      frame(54,v,55,5,.802,.193,0xba6143);
      frame(54,v-1,54,1.5,.9,.013,light);
    }
    frame(365,119,539,2,.82,.057,brass);
    for(const v of [131,171])frame(354,v,450,1.4,.828,.026,brass);
    for(const u of [123,584])frame(u,151,1.4,34,.828,.026,brass);
    for(const u of [128,579])for(const v of [134,168])frame(u,v,3,3,.833,.032,cream);
  }

  // Рама открытого окна и салон видны с улицы и снизу в отражении.
  block(0,.395,0,5.84,.15,1.427,dark);
  for(const side of [left,right]) {
    block(side,1.49,.78,.059,.951,.105,0x552c39);
    block(side,1.49,.835,.013,.93,.009,0x975044);
  }
  for(const edge of [sill,lintel]) {
    block(mid,edge,.78,width+.028,.056,.105,0x552c39);
    block(mid,edge+.014,.831,width,.015,.013,brass);
  }
  block(mid,sill+.011,.84,width+.06,.034,.081,0x9b5042);
  block(mid,sill+.03,.84,width+.06,.009,.085,0xffb862);
  block(mid,1.47,-.668,2.8,1.17,.064,0xf29555);
  block(mid,1.997,.035,2.8,.018,1.45,0xf39249);
  block(mid,1.986,-.11,2.8,.013,.48,0xffcb70);
  block(mid,1.976,.105,2.8,.014,.026,light);
  const sunset=[0x9a6684,0xbe7395,0xd48993,0xe68c85,0xf8a47f,0xffbd80];
  for(let i=0;i<sunset.length;i++)
    block(mid,1.303+i*.111,-.629,2.7,.111,.032,sunset[i]);
  for(let i=-1;i<=1;i++) {
    block(mid+.79*i,1.58,-.592,.082,.82,.078,0xffba57);
    block(mid+.79*i,1.58,-.548,.023,.82,.011,light);
  }
  block(mid,1.07,-.31,2.7,.37,.11,0x873f37);
  for(let i=0;i<3;i++)
    block(mid,.97+.106*i,-.253,2.7,.026,.015,0x592536);
  block(mid,1.252,-.31,2.74,.043,.15,brass);
  block(mid,1.275,-.27,2.72,.014,.073,light);
  block(mid-.25,1.937,.035,.038,.128,.038,dark);
  block(mid-.25,1.885,.035,.199,.039,.159,brass);
  block(mid-.25,1.822,.035,.174,.098,.136,light);
  const child=makePerson(group,'friend');

  // Рама, подножки, тяги и кожухи двигателя.
  block(0,.29,0,6.42,.14,1.45,dark);
  block(0,.23,0,1.83,.24,1.18,steel);
  block(0,.19,0,1.62,.08,1.22,0x846171);
  for (const s of [-1,1]) {
    block(-2.44*s,.23,s*.62,.84,.12,.43,0x482337);
    block(-2.44*s,.28,s*.76,.84,.035,.23,brass);
    block(-2.44*s,.17,s*.8,.85,.045,.15,0xc17a5b);
    block(0,2.035,s*.81,5.87,.046,.048,brass);
    block(0,.34,s*.794,5.86,.043,.039,0x6a2a3c);
    for (const shift of [-1.66,1.66]) {
      block(shift,.26,s*.69,1.22,.13,.09,steel);
      for (const end of [-1,1]) {
        block(shift+end*.47,.22,s*.69,.18,.18,.12,dark);
        block(shift+end*.47,.26,s*.69,.18,.038,.13,0xc08968);
      }
    }
  }

  // Кабины с повёрнутыми угловыми стёклами и медными поручнями.
  for (const s of [-1,1]) {
    const lamp = s>0 ? light : 0xff654b;
    block(3.12*s,1.2,0,.37,1.69,1.13,red);
    for (const [cx,cz,w,a] of [[3.276,0,1.1,Math.PI/2],[3.1,.675,.47,.65],[3.1,-.675,.47,Math.PI-.65]]) {
      const strip = (h,depth,size,offset,tint,width=w) => {
        block(s*cx+offset*s*Math.sin(a),h,cz+offset*Math.cos(a),width,size,depth,tint,s*a);
      };
      strip(1.19,.08,1.72,0,red);
      strip(1.5,.04,1.09,.042,cream);
      strip(1.5,.03,.95,.07,dark,w-.083);
      strip(1.51,.025,.86,.089,0x8e4951,w-.145);
      strip(1.58,.018,.58,.103,0xffbb60,w-.145);
      strip(1.36,.018,.2,.11,0xf19368,w-.145);
      strip(1.27,.022,.044,.116,0xeca16c,w-.145);
      strip(1.79,.019,.063,.116,light,w-.194);
      strip(1.65,.018,.17,.118,0xffd989,.05);
      strip(1.73,.024,.044,.117,0x85353b,w-.145);
      strip(.95,.075,.05,.058,brass);
      strip(.907,.063,.031,.053,dark);
      strip(.4,.13,.087,.05,dark);
      strip(.46,.13,.04,.05,brass);
    }
    block(s*3.39,1.53,0,.05,.91,.06,dark);
    block(s*3.39,1.53,0,.06,.91,.022,cream);
    for (const side of [-1,1]) {
      block(2.954*s,.76,side*.824,.026,.55,.026,brass);
      block(2.965*s,1.48,side*.809,.05,1.02,.04,cream);
      block(3.144*s,.76,.792*side,.16,.13,.066,dark,.63*s*side);
      block(3.151*s,.76,.832*side,.098,.079,.03,lamp,.63*s*side);
      block(3.37*s,.73,.4*side,.06,.12,.19,dark);
      block(3.405*s,.73,.4*side,.03,.076,.12,lamp);
    }
    const axis = along(new T.Vector3(s,0,0));
    for (const [u,r,tint] of [[3.35,.206,dark],[3.4,.175,brass],[3.44,.14,0xff8a36],[3.456,.117,lamp]])
      add(cylinder,u*s,1.025,0,r,.069,r,tint,axis);
    block(3.28*s,.255,0,.21,.122,1.17,dark);
    block(3.3*s,.185,0,.22,.076,.45,steel);
  }

  // Свод крыши и световой указатель маршрута.
  block(0,2.054,0,6.73,.095,1.687,dark);
  block(0,2.109,0,6.69,.062,1.674,0xe26648);
  block(0,2.194,0,6.57,.14,1.648,red);
  block(0,2.276,0,6.37,.092,1.536,0xc94841);
  block(0,2.337,0,6.09,.068,1.375,0xe46c4d);
  block(0,2.366,0,5.8,.055,1.23,0x634053);
  for (const s of [-1,1]) {
    block(0,2.088,.845*s,6.69,.041,.018,0x75314a);
    block(0,2.261,.827*s,6.43,.022,.018,0xf7975e);
    for (let i=-3; i<=3; i++) {
      block(i*.866,2.19,.827*s,.024,.129,.016,0x69223a);
      block(i*.866+.047,2.22,.829*s,.019,.019,.018,0xffb477);
      block(i*.866+.047,2.159,.829*s,.019,.019,.018,0xffb477);
    }
    for (let i=-2; i<=2; i++) {
      block(i*.89,2.46,.337*s,.834,.185,.334,dark);
      block(i*.89,2.469,.337*s,.79,.146,.35,steel);
      block(i*.89,2.542,.337*s,.775,.046,.344,0x967381);
      block(i*.89,2.489,.514*s,.69,.031,.018,dark);
      block(i*.89,2.428,.514*s,.69,.023,.018,dark);
    }
    block(s*2.83,2.431,0,.379,.337,.577,dark);
    block(s*3.031,2.449,0,.049,.246,.47,cream);
    block(s*3.057,2.518,0,.038,.045,.153,dark);
    bar([s*3.057,2.52,-.061*s],[s*3.057,2.37,.043*s],.042,dark);
    bar([-1.67,2.56,.277*s],[.064,3.912,.185*s],.048,dark);
    bar([-1.55,2.56,.277*s],[.146,3.912,.185*s],.021,steel);
    bar([-1.53,2.557,.28*s],[-1.95,2.557,.28*s],.073,dark);
  }
  block(.026,3.918,0,.307,.064,.89,dark);
  block(.036,3.936,0,.236,.03,.91,0xf5aa74);
  group.add(new T.Mesh(finish(),base));

  const axle = along(new T.Vector3(0,0,1));
  for (const [r,z,tint] of [[.263,0,dark],[.222,.04,0xa67666],[.167,.05,steel],[.09,.056,dark],[.043,.061,0xca946f]])
    add(cylinder,0,0,z,r,.118,r,tint,axle);
  for (let i=0; i<6; i++) {
    const a = i*Math.PI/3;
    block(.125*Math.cos(a),.125*Math.sin(a),.112,.045,.045,.017,dark);
  }
  const wheel = finish(), wheels = [];
  for (const s of [-1,1]) for (const side of [-1,1]) {
    const mesh = new T.Mesh(wheel,base);
    mesh.position.set(1.49*s,.263,.637*side);
    mesh.rotation.y = side<0 ? Math.PI : 0;
    wheels.push(mesh);
    group.add(mesh);
  }
  box.dispose();
  cylinder.dispose();

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d');
  const g = c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#ffec88');
  g.addColorStop(.21,'#ffaa44aa');
  g.addColorStop(1,'#ff643000');
  c.fillStyle = g;
  c.fillRect(0,0,64,64);
  const halo = new T.Sprite(new T.SpriteMaterial({
    map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true
  }));
  halo.position.set(3.49,1.025,.16);
  halo.scale.setScalar(1.27);
  group.add(halo);
  const bulb=halo.clone();
  bulb.position.set(mid-.25,1.822,.13);
  bulb.scale.setScalar(.54);
  group.add(bulb);
  return {group,ready,update(t,empty) {
    child.mesh.visible=!empty;
    if(!empty) {
      const wave=Math.min(16,Math.floor((t%3.25)*10))%8;
      child.set(mid+.036,.47,.375,1.35,-1,19+wave,t,1);
      if(useVoxelCast)child.mesh.rotation.set(.19,.21,0);
      else child.mesh.rotation.set(0,0,0);
    }
    for (const mesh of wheels)
      mesh.rotation.z = -Math.sign(mesh.position.z)*group.position.x/.263;
    halo.material.opacity = .81 + Math.cos(t*5)*.045;
  }};
};
