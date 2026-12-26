'use strict';

const Harbour = (() => {
  const T = THREE;
  const textures = {};
  const ready = Promise.all(Object.entries(shoreArt).map(async ([name, data]) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const tex = new T.Texture(img);
    tex.magFilter = tex.minFilter = T.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = name.endsWith('Stone') ? T.NoColorSpace : T.SRGBColorSpace;
    tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping;
    tex.needsUpdate = true;
    textures[name] = tex;
  }));

  const relief = new T.BoxGeometry().translate(0,0,-.5);
  const {uv,normal}=relief.attributes;
  const bevel=[];
  for(let i=0;i<uv.count;i++){
    const side=normal.getX(i),top=normal.getY(i);
    if(side)uv.setX(i,side>0?.994:.006);
    if(top)uv.setY(i,top>0?.994:.006);
    const shade=side?.53:top>0?1.13:top<0?.42:normal.getZ(i)<0?.69:1;
    bevel.push(shade,shade,shade);
  }
  relief.setAttribute('color',new T.Float32BufferAttribute(bevel,3));
  function panel(scene, map, x, y, z, w, h, options = {},depth=.04) {
    const mesh = new T.Mesh(relief, new T.MeshBasicMaterial({map,vertexColors:true, ...options}));
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,depth);
    scene.add(mesh);
    return mesh;
  }

  // У поручней, скамьи, рельсов и проводов общая сетка. Тени лежат на гранях.
  function metalwork(scene) {
    const verts = [], colors = [], indices = [];
    const cube = new T.BoxGeometry();
    const v = new T.Vector3(), n = new T.Vector3(), yAxis = new T.Vector3(0,1,0);
    const mat = new T.Object3D(), col = new T.Color();
    function box(x,y,z,w,h,d,c,rotation = null) {
      mat.position.set(x,y,z);
      mat.scale.set(w,h,d);
      if (rotation?.isQuaternion) mat.quaternion.copy(rotation);
      else mat.rotation.set(rotation || 0,0,0);
      mat.updateMatrix();
      col.set(c);
      const off = verts.length / 3;
      for(let i=0;i<24;i++) {
        v.fromBufferAttribute(cube.attributes.position,i).applyMatrix4(mat.matrix);
        n.fromBufferAttribute(cube.attributes.normal,i).applyQuaternion(mat.quaternion);
        const b = n.y > .5 ? 1.52 : n.y < -.5 ? .47 : n.z > .7 ? 1 : .68;
        verts.push(v.x,v.y,v.z);
        colors.push(col.r*b,col.g*b,col.b*b);
      }
      for(const i of cube.index.array) indices.push(off+i);
    }
    function rod(a,b,d,c) {
      const dir = new T.Vector3().subVectors(b,a);
      box((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,d,dir.length(),d,c,
        new T.Quaternion().setFromUnitVectors(yAxis,dir.normalize()));
    }
    function curve(from, to, count, point, width, tint) {
      let a = point(from);
      for(let i=1;i<=count;i++) {
        const b = point(from+(to-from)*i/count);
        rod(a,b,width,tint);
        a=b;
      }
    }
    function finish() {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);
      scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})));
      cube.dispose();
    }
    return {box,rod,curve,finish};
  }

  function glow(scene,x,y,z,w,h,color,amount) {
    const tex = document.createElement('canvas');
    tex.width=tex.height=64;
    const c=tex.getContext('2d');
    const gr=c.createRadialGradient(32,32,1,32,32,32);
    gr.addColorStop(0,'#ffffff');
    gr.addColorStop(.28,'#ffffff66');
    gr.addColorStop(1,'#ffffff00');
    c.fillStyle=gr;c.fillRect(0,0,64,64);
    const obj = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tex),color,
      depthWrite:false,transparent:true,opacity:amount,blending:T.AdditiveBlending}));
    obj.scale.set(w,h,1);
    obj.position.set(x,y,z);
    scene.add(obj);
    return obj;
  }

  function bay(scene, past) { return createBay(scene,past,textures); }

  function stop(scene,past) {
    const {box,rod,curve,finish}=metalwork(scene);
    const point=(...args)=>new T.Vector3(...args);
    const iron=past?0x34304a:0x1e1f3a, edge=past?0xcd9460:0x627497;
    const paint=past?0x226270:0x36405e, teal=past?0x3e8893:0x4e7587;
    const brass=past?0xffdb8c:0xedb175;
    const railZ=-5.6;
    box(0,.032,railZ,49,.064,.31,edge);
    for(const y of [.13,1.04]) box(0,y,railZ,48,.048,.057,iron);
    box(0,1.077,railZ,48,.014,.055,edge);
    for (let i=-14;i<=14;i++) {
      const x=i*1.62;
      box(x,.62,railZ,.088,1.12,.09,iron);
      for(const y of [.18,1.04,1.16]) box(x,y,railZ,.142,.096,.142,iron);
      box(x,1.216,railZ,.089,.045,.089,edge);
      box(x+.81,.58,railZ,.028,.92,.032,iron);
      for(const k of [-1,1]) {
        curve(-Math.PI*.78,Math.PI*.98,14,a=>point(x+.81+k*(.232+.22*Math.cos(a)),.723+.22*Math.sin(a),railZ),.028,iron);
        rod(point(x+.81+.08*k,.58,railZ),point(x+.81+.53*k,.14,railZ),.026,iron);
      }
    }
    if(past) {
      for(const z of [-3.34-.637,-3.34+.637]){
        box(0,.005,z,47,.02,.146,iron);
        box(0,.021,z,47,.014,.058,0xd1ad94);
      }
    }
    // Провода и подвесы над путями.
    for(const x of [-14,-3.57,7.23,18]) {
      box(x,2.52,-3.92,.109,5.04,.115,iron);
      box(x,1.22,-3.92,.165,2.44,.165,paint);
      for(const y of [.16,2.38,4,4.52,4.96]) box(x,y,-3.92,.214,.085,.196,iron);
      rod(point(x,4.06,-3.93),point(x,4.53,-2.62),.068,iron);
      box(x,4.52,-3.18,.065,.068,1.75,iron);
      const next=x+10.8;
      curve(0,1,24,f=>point(x+(next-x)*f,4.52-.31*4*f*(1-f),-3.34),.024,iron);
      for(const u of [.22,.5,.78]) {
        const y=4.52-.31*4*u*(1-u), xx=x+10.8*u;
        box(xx,(y+3.95)/2,-3.34,.021,y-3.95,.021,iron);
        box(xx,3.98,-3.34,.085,.046,.069,iron);
      }
    }
    box(0,3.95,-3.34,48,.023,.023,iron);

    // Трамвай в прошлом подъезжает перед павильоном.
    const x=past?6.75:4.51, z=past?-4.92:-2.42;
    for(const side of [-1,1]) {
      const xx=x+side*1.76;
      for(const zz of [z-.58,z+.58]) {
        box(xx,1.57,zz,.128,3.14,.135,iron);
        box(xx,1.54,zz+.068,.072,3.04,.018,teal);
        for(const y of [.1,1.18,2.88,3.04]) {
          box(xx,y,zz,.183,.115,.18,paint);
          box(xx,y+.045,zz,.191,.018,.193,edge);
        }
        rod(point(xx,2.55,zz),point(xx-.49*side,3.06,zz),.083,paint);
        box(xx-side*.07,1.49,zz+.091,.018,2.8,.015,edge);
      }
      box(xx,.59,z,.1,1,1.14,paint);
      for(let i=0;i<7;i++)box(xx,.61,z-.49+.162*i,.13,.8,.149,teal);
      box(xx,1.11,z,.15,.058,1.22,edge);
    }
    // У каждой росписи своя сетка. Координаты рисунка заданы в пикселях.
    function enamel(name,draw) {
      const map=textures[(past?'sun':'blue')+name];
      const pos=[],uv=[],color=[],index=[];
      draw((corners,light=1)=>{
        const n=pos.length/3;
        for(const [a,b,c,u,v] of corners){
          pos.push(a,b,c);
          uv.push(u/map.image.width,1-v/map.image.height);
          color.push(light,light,light);
        }
        for(let i=2;i<corners.length;i++)index.push(n,n+i-1,n+i);
      });
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
      geo.setIndex(index);
      scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})));
    }

    // Свод опирается на две торцевые арки. Рёбра выступают над листами кровли.
    box(x,3.07,z,3.72,.143,1.46,iron);
    const vault=(dx,a,lift=0)=>point(x+dx,3.095+(.419+lift)*Math.cos(a),z+(.852+lift)*Math.sin(a));
    const end=Math.PI/2;
    enamel('Roof',face=>{
      function at(side,a,base=false){
        const p=vault(side*1.955,a);
        const u=(past?26:13)+(side+1)*(past?191:195)+22*Math.abs(Math.sin(a));
        const v=(past?19:3)+35*(1-Math.cos(a));
        return [p.x,base?3.076:p.y,p.z,u,base?(past?57:47):v];
      }
      for(let i=-8;i<8;i++){
        const a=i*end/8,b=(i+1)*end/8;
        face([at(-1,a),at(1,a),at(1,b),at(-1,b)],.93+.18*Math.cos(a));
        for(const s of [-1,1])face([at(s,a),at(s,b),at(s,b,true),at(s,a,true)],.39);
      }
      for(const s of [-1,1]){
        const a=end*s;
        face([at(-1,a),at(1,a),at(1,a,true),at(-1,a,true)]);
      }
      face([at(-1,-end,true),at(1,-end,true),at(1,end,true),at(-1,end,true)],.35);
    });
    for(const s of [-1,1])curve(-end,end,12,a=>vault(s*1.955,a,.008),.056,edge);
    const seams=past?[41,89,135,184,240,288,335,384]:[29,73,118,166,224,269,321,367];
    for(const u of seams){
      const dx=((u-(past?26:13))/(past?382:390)-.5)*3.91;
      curve(-end,end,12,a=>vault(dx,a,.006),.026,paint);
    }
    box(x,3.525,z,3.939,.043,.074,edge);
    box(x,3.05,z+.84,3.91,.102,.127,iron);
    box(x,3.114,z+.907,3.91,.022,.021,edge);
    box(x,3.01,z+.9,3.89,.025,.02,brass);
    for(const [dx,a] of [[-.19,.28],[.61,.12],[1.24,.98],[1.33,.68],[1.415,.43]]){
      const p=vault(dx,a,.032);
      box(p.x,p.y,p.z,.174,.058,.081,0xff93ce,a);
      box(p.x,p.y,p.z,.083,.061,.17,0xf77ab9,a);
      box(p.x,p.y+.029,p.z+.022,.051,.035,.053,0xffc7cf,a);
    }

    // Между планками виден залив. Выгоревший лак огибает кромки досок.
    enamel('Bench',face=>{
      const plank=(y,d,w,h,depth,v,r)=>{
        const p=(s,k,m)=>[x+w*.5*s,y+h*.5*k,z+d+depth*.5*m,114+s*80,v+r*(1-k)*.5];
        for(const s of [-1,1]){
          face([p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s)],s>0?1:.53);
          face([p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1)],s>0?1.14:.46);
          face([p(s,-1,-1),p(s,-1,1),p(s,1,1),p(s,1,-1)],.59);
        }
      };
      for(let i=0;i<4;i++) {
        plank(1.163-i*.129,-.401+i*.016,2.48,.104,.082,(past?7:4)+i*(past?12.6:13.3),9.2);
        plank(.568,-.29+.122*i,2.56,.079,.113,63,8);
      }
    });
    for(const sign of [-1,1]) {
      box(x+sign*1.02,.37,z-.29,.069,.74,.075,iron);
      box(x+sign*1.02,.287,z+.091,.08,.56,.08,iron);
      box(x+sign*1.02,.873,z-.12,.089,.08,.59,iron);
      box(x+sign*1.02,.691,z+.15,.065,.39,.066,iron);
      const xx=x+sign*1.02;
      rod(point(xx,.485,z-.32),point(xx,1.216,z-.463),.081,iron);
      box(xx,1.218,z-.46,.088,.048,.095,edge);
      box(xx,.517,z-.11,.113,.054,.542,iron);
      for(const zz of [z-.29,z+.091])box(xx,.043,zz,.126,.086,.129,iron);
      for(let i=0;i<4;i++)box(xx,1.16-i*.129,z-.353+i*.016,.037,.036,.023,brass);
      curve(0,Math.PI,7,a=>point(xx,.79+.116*Math.sin(a),z+.11+.113*Math.cos(a)),.044,iron);
      box(xx,.918,z-.125,.054,.019,.421,edge);
    }
    const lx=x+.2, ly=2.611, lz=z+.442;
    box(lx,2.91,lz,.041,.44,.041,iron);
    box(lx,ly,lz,.238,.336,.238,0xffed9b);
    for(const s of [-1,1]) {
      box(lx,ly+.17*s,lz,.3,.065,.304,iron);
      box(lx,ly+.145*s,lz,.309,.021,.309,brass);
      for(const k of [-1,1])box(lx+.122*s,ly,lz+.12*k,.021,.36,.025,iron);
      box(lx+.125*s,ly,lz,.015,.248,.096,0xfff6b8);
    }
    box(lx,ly+.223,lz,.208,.056,.21,paint);
    box(lx,ly+.264,lz,.137,.045,.138,iron);
    box(lx,ly,lz+.127,.103,.25,.02,0xfffee8);
    box(lx,ly-.248,lz,.096,.096,.096,brass);
    const lamp=glow(scene,lx,ly,lz+.19,1.72,1.72,0xff832e,.76);
    const sx=x-2.27, sz=z+.52;
    box(sx,1.184,sz,.093,2.37,.093,iron);
    box(sx,.57,sz,.13,1.14,.131,0x743c4c);
    for(const y of [.057,.19,1.07,1.19,1.852]){
      box(sx,y,sz,.175,.094,.17,iron);
      box(sx,y+.05,sz,.176,.015,.17,brass);
    }
    // Двусторонний эмалевый диск с завальцованным кантом.
    const sy=2.29,turn=2*Math.PI;
    enamel('Sign',face=>{
      const p=(a,r,d)=>{
        const u=Math.cos(a),v=Math.sin(a),k=Math.min(36.8,r*97);
        return [sx+r*u,sy+r*v,sz+d,38.5+k*u,38.5-k*v];
      };
      const profile=[[.338,.072],[.354,.086],[.388,.086],[.403,.062],
        [.403,-.062],[.388,-.086],[.354,-.086],[.338,-.072]];
      for(let i=0;i<32;i++){
        const a=turn*i/32,b=turn*(i+1)/32;
        for(const s of [-1,1])face([p(0,0,.072*s),p(a,.338,.072*s),p(b,.338,.072*s)]);
        for(let j=1;j<profile.length;j++){
          const first=profile[j-1],last=profile[j];
          const rim=[p(a,...first),p(b,...first),p(b,...last),p(a,...last)];
          if(j===4)for(const vertex of rim){vertex[3]=37;vertex[4]=9;}
          face(rim,(j===4?.6:1)+.22*Math.sin(a));
        }
      }
    });
    // Отлитая поверх эмали рамка трамвая оставляет окна утопленными.
    const ruby=past?0xae3840:0x8b354b;
    const stamp=(u,v,w,h)=>box(sx+(u-38.5)*.0103,sy+(38.5-v)*.0103,sz+.082,w*.0103,h*.0103,.023,ruby);
    stamp(38,28.5,44,2.8);
    stamp(38,31.2,48,3.2);
    stamp(38,44,48,5.1);
    for(const u of [15.3,23.8,32.7,40.5,47.5,54.1,61.2])stamp(u,37,2.1,10);
    for(const s of [-1,1]) {
      curve(0,turn,9,a=>point(sx+.15*s+.045*Math.cos(a),sy-.125+.045*Math.sin(a),sz+.084),.022,ruby);
      box(sx+.148*s,sy-.124,sz+.092,.032,.031,.023,brass);
    }
    curve(0,Math.PI,9,a=>point(sx+.067*Math.cos(a),sy+.114+.073*Math.sin(a),sz+.082),.017,ruby);
    finish();
    return t=>{lamp.material.opacity=.79+.057*Math.sin(6.4*t)+.039*Math.cos(17.2*t);};
  }


  function quay(scene,past) {
    const cafe=createCafe(past),tree=createSakura(past);
    cafe.group.position.set(-6.12,0,-1.05);
    tree.group.position.set(6.19,0,-.94);
    scene.add(cafe.group,tree.group);
    const tram=past ? createTram() : null;
    if(tram) scene.add(tram.group);
    const station=stop(scene,past);
    return {
      ready:Promise.all([cafe.ready,tram?.ready]),
      update(t,j,carX){
        station(t);tree.update(t);
        cafe.update(t,j.past===past && j.dialog.length>0 && j.near()?.name==='cat');
        if(tram) {
          tram.group.position.set(carX,.024,-3.34);
          tram.update(t,j.flags.met || j.movie?.type==='meet');
        }
      }
    };
  }
  function kit(scene){
    return {...metalwork(scene),glow,panel,metalwork,point:(...p)=>new T.Vector3(...p)};
  }
  return {quay,bay,kit,glow,ready,textures};
})();
