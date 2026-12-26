'use strict';

const Promenade = (() => {
  const T=THREE;
  const source=new Image();
  source.src=parkArt;
  const ready=source.decode();

  // Одна роспись на обе эпохи. Оттенки лака меняются на фаске и снизу.
  const map=new T.Texture(source);
  map.colorSpace=T.SRGBColorSpace;
  map.minFilter=map.magFilter=T.NearestFilter;
  map.generateMipmaps=false;
  ready.then(()=>map.needsUpdate=true);
  const enamel=new T.MeshBasicMaterial({map,vertexColors:true});

  function surfaces(group,past) {
    const positions=[],coords=[],colors=[],indices=[];
    function vertex(x,y,z,u,v,light) {
      positions.push(x,y,z);
      coords.push(u/512,1-(v+(past?320:0))/640);
      colors.push(light,light,light);
    }
    function cap(first,n,reverse) {
      for(let i=1;i<n-1;i++){
        const a=first+i, b=a+1;
        indices.push(first,reverse?b:a,reverse?a:b);
      }
    }
    function sides(first,n) {
      for(let i=0;i<n;i++){
        const a=first+i,b=first+(i+1)%n;
        indices.push(a,a+n,b, b,a+n,b+n);
      }
    }

    // Глухая створка или овальная вывеска. Передняя грань остаётся на месте.
    function pane(x,y,z,w,h,rect,angle=0,depth=.084,sidesCount=4) {
      const [u,v,r,s]=rect,dx=Math.cos(angle),dz=Math.sin(angle);
      const points=sidesCount===4?[[-1,-1],[1,-1],[1,1],[-1,1]]:
        Array.from({length:sidesCount},(_,i)=>[Math.cos(i*Math.PI*2/sidesCount),Math.sin(i*Math.PI*2/sidesCount)]);
      const n=positions.length/3,bevel=Math.min(w*.037,h*.05,depth*.23);
      for(const [d,b,light] of [[0,bevel,1],[-bevel,0,.68],[-depth,0,.4]]){
        for(const [a,c] of points){
          const q=a*(w*.5-b);
          vertex(x+q*dx+d*dz,y+c*(h*.5-b),z-q*dz+d*dx,
            u+r*.5+a*(r-1)*.5,v+s*.5-c*(s-1)*.5,light);
        }
      }
      cap(n,sidesCount,false);
      sides(n,sidesCount);
      sides(n+sidesCount,sidesCount);
      cap(n+2*sidesCount,sidesCount,true);
    }

    // Поперечные сечения вырезанной из дерева детали. Ось лежит в рисунке
    // лошадки, а ширина каждого сечения задаётся независимо от его высоты.
    function carving(path,count=8) {
      const start=positions.length/3;
      path.forEach(([x,y,r,d,z=0],i)=>{
        const prev=path[i-1]||path[i], next=path[i+1]||path[i];
        const angle=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
        for(let k=0;k<count;k++){
          const a=k*Math.PI*2/count,l=r*Math.cos(a);
          const du=-l*Math.sin(angle),dv=l*Math.cos(angle);
          const shade=.77+.24*Math.abs(Math.sin(a))-.25*dv/r;
          vertex((x+du-55)*.0106,(49-y-dv)*.0106,(z+d*Math.sin(a))*.0106,
            x+du*.86,y+dv*.86,shade);
        }
        if(i)sides(start+(i-1)*count,count);
      });
      cap(start,count,false);
      cap(start+(path.length-1)*count,count,true);
    }
    function finish(count=0) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);
      const mesh=count?new T.InstancedMesh(geo,enamel,count):new T.Mesh(geo,enamel);
      group.add(mesh);
      return mesh;
    }
    return {pane,carving,finish};
  }

  function horses(group,past) {
    const skin=surfaces(group,past);
    const carve=skin.carving;
    // Круп, грудь, изогнутая шея и морда.
    carve([[21,49,6,6],[25,48,11,10],[34,47,14,13],[47,49,13,12],[61,50,12,11],
      [73,48,14,12],[82,46,11,9],[87,46,5,5]],10);
    carve([[75,47,12,10],[76,37,11,10],[79,25,9,8],[85,16,7,6],[89,13,4,4]]);
    carve([[82,17,5,5],[88,15,7,7],[94,18,6,6],[98,23,4,4],[101,26,3,3]]);
    for(const s of [-1,1])carve([[90,12,2.4,2,s*3],[s>0?89:96,8,.6,.7,s*3]],5);
    // Грива, хвост и седло выступают над корпусом.
    carve([[67,36,2,4],[69,29,3.8,5],[74,20,4,5],[80,14,4,5],[86,11,2.6,4]]);
    carve([[26,42,5,5],[20,38,5,5],[13,41,6,5],[11,48,5,5],[12,56,5,4],[8,64,3,3],[5,68,1,1]]);
    carve([[39,39,4,13],[43,42,7,14],[57,46,7,13.4],[66,42,7,13],[68,39,5,12]]);
    // Дальняя пара ног согнута сильнее. Копыта имеют отдельные сечения.
    carve([[30,51,9,6,6],[31,60,8,6,6],[25,69,6,5,6],[17,74,4,4,6],
      [15,87,3,3,6],[12,91,3.4,3.4,6],[11,93,2,3,6]]);
    carve([[30,52,8,6,-6],[24,60,6,5,-6],[21,69,4.2,4,-6],[31,82,3,3,-6],[33,86,3,3,-6]]);
    carve([[76,48,8,6,6],[78,57,7,5,6],[90,62,4,4,6],[94,66,4,4,6],
      [91,78,3,3,6],[88,82,3.3,3.3,6],[86,84,2,3,6]]);
    carve([[77,49,8,6,-6],[87,56,5,4,-6],[98,58,4,4,-6],
      [101,65,3,3,-6],[103,73,3,3,-6],[103,77,2,2,-6]]);
    return skin.finish(8);
  }
  // У гирлянды одна сетка. Тёплые ореолы сгруппированы отдельно от лампочек.
  function halos(group) {
    const pos=[],uv=[],colors=[],index=[];
    function add(x,y,z,r,color) {
      const n=pos.length/3;
      const col=new T.Color(color);
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(x+r*(i*2-1),y+r*(j*2-1),z);
        uv.push(i,j);colors.push(col.r,col.g,col.b);
      }
      index.push(n,n+1,n+2,n,n+2,n+3);
    }
    function finish() {
      if(!pos.length)return;
      const tex=document.createElement('canvas');
      tex.width=tex.height=32;
      const c=tex.getContext('2d');
      const g=c.createRadialGradient(16,16,0,16,16,16);
      g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff8e');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(0,0,32,32);
      const geo=new T.BufferGeometry();
      for(const [name,v,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
        geo.setAttribute(name,new T.Float32BufferAttribute(v,n));
      geo.setIndex(index);
      const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),vertexColors:true,
        blending:T.AdditiveBlending,opacity:.65,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
      group.add(new T.Mesh(geo,mat));
      return mat;
    }
    return {add,finish};
  }

  function street(scene,past,kit) {
    const {point,box,rod,curve}=kit;
    const lights=halos(scene);
    const iron=past?0x36233b:0x151730,edge=past?0x985e55:0x444567;
    const gold=past?0xffbe66:0xcc8050;
    function rail(z,span) {
      for(const y of [.14,.98])box(0,y,z,2*span,.052,.061,iron);
      box(0,1.016,z,2*span,.019,.071,edge);
      box(0,.034,z,2*span,.072,.28,edge);
      const count=Math.floor(span/1.49);
      for(let i=-count;i<=count;i++){
        const x=i*1.49;
        box(x,.59,z,.084,1.1,.089,iron);
        for(const y of [.2,.94,1.07]) box(x,y,z,.139,.082,.14,iron);
        box(x,1.135,z,.086,.051,.086,edge);
        if(i===count)continue;
        box(x+.745,.568,z,.031,.823,.029,iron);
        for(const s of [-1,1]){
          const center=x+.745+s*.193;
          curve(-.58*Math.PI,Math.PI,11,
            a=>point(center+s*.19*Math.cos(a),.674+.202*Math.sin(a),z),.03,iron);
          rod(point(center+.19*s,.708,z),point(center+.32*s,.14,z),.029,iron);
        }
      }
    }
    function lamp(x,z,y) {
      box(x,(y-.18)*.5,z,.081,y-.18,.081,iron);
      for(const [h,w,d] of [[.06,.27,.12],[.19,.19,.29],[.51,.138,.42],[.73,.168,.08],
        [y-.4,.13,.084],[y-.278,.215,.062],[y+.233,.416,.072],[y+.293,.307,.06],
        [y+.343,.195,.065],[y+.411,.089,.111]])box(x,h,z,w,d,w,iron);
      for(const h of [.255,.694,y-.38,y-.28,y+.193,y+.327])
        box(x,h,z,.136,.021,.148,gold);
      box(x,y-.04,z,.23,.412,.23,0xffbb4b);
      box(x,y-.04,z+.121,.147,.31,.022,0xfff8b5);
      for(const i of [-1,1])for(const j of [-1,1])
        rod(point(x+.112*i,y-.243,z+.112*j),point(x+.172*i,y+.22,z+.172*j),.032,iron);
      lights.add(x,y,z+.23,.92,0xff7c28);
      lights.add(x,y,z+.225,.45,0xffc054);
    }
    function strand(a,b,dip,n,on) {
      const at=u=>point(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-dip*4*u*(1-u),a.z+(b.z-a.z)*u);
      curve(0,1,24,at,.023,iron);
      for(let i=1;i<n;i++) {
        const {x,y,z}=at(i/n);
        const drop=on?.086:.07+.025*(i%3);
        box(x,y-drop/2,z,.046,drop,.039,iron);
        if(on){
          box(x,y-drop-.052,z,.094,.108,.073,0xffbb55);
          box(x,y-drop-.049,z+.026,.064,.066,.052,0xffffbf);
          lights.add(x,y-drop-.058,z+.068,.225,0xff8440);
        } else if(i%4===2)box(x,y-drop-.025,z,.065,.067,.067,edge);
      }
    }
    function finish() {
      const halos=lights.finish();
      return t=>{if(halos)halos.opacity=.62+.047*Math.sin(t*5.7)+.018*Math.cos(t*14.14);};
    }
    return {strand,lamp,rail,finish};
  }
  return {surfaces,horses,halos,street,ready};
})();

window.makePark=function(scene,past,kit) {
  const T=THREE, tau=2*Math.PI;
  const {box,rod,point,metalwork}=kit;
  const steel=past?0x8c3541:0x3e3959, iron=past?0x401e35:0x1e1b34;
  const gold=past?0xffb94f:0xae6753, rim=past?0xde5649:0x686380;
  const trim=past?0xffe6a3:0x92859a;
  let seed=339;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const street=Promenade.street(scene,past,kit);
  street.rail(-9.13,21);
  const cafe=createCafe(past), cherry=createSakura(past);
  cafe.group.position.set(-9.34,0,-2.61);
  cafe.group.rotation.y=.27;
  cherry.group.position.set(7.59,0,-1.23);
  cherry.group.scale.setScalar(1.28);
  scene.add(cafe.group,cherry.group);

  // Лианы цепляются за проржавевшие опоры колеса и спускаются с карниза.
  function ivy(x,y,z,d) {
    const leaves=[0x302b3d,0x354037,0x676633,0x879149,0x495233,0x493f3a];
    for(let i=0;i<d*14;i++){
      const a=i/14;
      const u=x+Math.sin(a*7)*.07+random()*.066;
      const sign=i%2?1:-1;
      box(u,y-a,z,.046,.16,.045,0x403128);
      box(u+.064*sign,y-a+.02,z+.03,.128,.077,.054,leaves[Math.floor(random()*6)],i*.95);
      box(u+.105*sign,y-a-.019,z+.048,.083,.061,.049,leaves[Math.floor(random()*6)]);
    }
  }

  // Каждая кабина свободно подвешена к ободу. Центр тяжести остаётся ниже оси.
  const wheel=new T.Group();
  wheel.position.set(-4.89,3.48,-6.47);
  wheel.rotation.y=.16;
  scene.add(wheel);
  const spokes=new T.Group();
  wheel.add(spokes);
  const support=metalwork(wheel), turn=metalwork(spokes);
  const bulbs=Promenade.halos(spokes);
  const station=new T.Group();
  const cab=metalwork(station);
  cab.box(0,-.441,0,.62,.307,.481,iron);
  cab.box(0,-.441,.007,.628,.225,.488,rim);
  cab.box(0,-.526,.005,.644,.043,.497,steel);
  cab.box(0,-.341,0,.65,.247,.322,past?0xffbd5e:0x34304c);
  for(const s of [-1,1]){
    for(const k of [-1,0,1]){
      cab.box(k*.286,-.295,s*.213,.034,.435,.032,iron);
      cab.box(k*.196,-.458,s*.25,.019,.125,.021,gold);
    }
    cab.rod(point(s*.23,-.111,.01),point(0,.027,.02),.043,iron);
  }
  cab.box(0,-.119,0,.696,.071,.541,iron);
  cab.box(0,-.078,0,.572,.043,.426,rim);
  cab.box(0,-.309,.245,.624,.032,.029,trim);
  cab.box(0,-.213,.171,.554,.136,.022,past?0xffee97:0x756074);
  cab.finish();
  const chassis=station.children[0];
  const cabins=new T.InstancedMesh(chassis.geometry,chassis.material,12);
  cabins.frustumCulled=false;
  wheel.add(cabins);
  const pivot=new T.Object3D();
  const R=2.39;
  const radial=(a,r,z)=>point(r*Math.cos(a),r*Math.sin(a),z);
  for(const side of [-1,1]){
    const z=side*.342;
    for(const radius of [R,1.47])turn.curve(0,tau,52,a=>radial(a,radius,z),.069,iron);
    turn.curve(0,tau,52,a=>radial(a,R+.059,z),.033,rim);
    for(const k of [-1,1]){
      for(const [w,color,offset] of [[.249,iron,0],[.18,rim,.095]]){
        support.rod(point(0,0,z*1.35),point(k*1.36,-3.49,z*2.83+offset),w,color);
      }
      support.box(k*1.36,-3.40,z*2.83,.491,.269,.532,steel);
      if(side>0)for(let i=1;i<14;i++){
        const f=i/14;
        support.box(k*1.36*f,-3.48*f,z*(1.35+f*1.48)+.193,.083,.077,.046,past?0xffdd85:0x9b5942);
      }
    }
  }
  const colors=[0xff427d,0xff9f36,0xefe93c,0x36ede1,0x9592ff,0xd951ff];
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    for(const z of [-.342,.342]){
      turn.rod(radial(a,.04,z),radial(a,R+.075,z),.084,steel);
      turn.rod(radial(a,.16,z+.045),radial(a,R+.03,z+.045),.027,rim);
    }
    turn.rod(radial(a,R,-.401),radial(a,R,.401),.06,iron);
    for(let k=0;k<8;k++){
      const p=radial(a+k*tau/96,R+.02,.396);
      const color=colors[Math.floor((i+k/8)*1.5)%colors.length];
      turn.box(p.x,p.y,p.z,.076,.084,.061,past?(k%3?color:0xffffb1):k%3?rim:gold);
      if(past)bulbs.add(p.x,p.y,p.z+.05,.154,color);
      if(k<6){
        const q=radial(a+k*tau/72,1.48,.404);
        turn.box(q.x,q.y,q.z,.058,.068,.041,past?color:rim);
        if(past)bulbs.add(q.x,q.y,q.z+.045,.136,color);
      }
      const m=radial(a,.53+k*.215,.403);
      turn.box(m.x,m.y,m.z,.05,.06,.021,past?0xffebad:gold);
    }
  }
  for(const [r,z,d,c] of [[.42,.37,.45,iron],[.35,.61,.13,gold],[.29,.68,.045,steel]]) {
    const hub=new T.Mesh(new T.CylinderGeometry(r,r,d,24),new T.MeshBasicMaterial({color:c}));
    hub.rotation.x=Math.PI/2;
    hub.position.z=z;wheel.add(hub);
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5+Math.PI*.5;
    support.rod(radial(a,.236,.72),radial(a+tau*.4,.236,.72),.046,past?0xfffbb3:trim);
  }
  const glowRing=bulbs.finish();
  turn.finish();support.finish();

  // Карусель. Чередующиеся полотнища сходятся к медной маковке.
  const roundabout=new T.Group(), horses=new T.Group();
  roundabout.position.set(5.65,0,-3.49);
  scene.add(roundabout);roundabout.add(horses);
  const trimKit=metalwork(roundabout), moving=metalwork(horses);
  const gilt=Promenade.surfaces(roundabout,past), animals=Promenade.horses(horses,past);
  const bulbs2=Promenade.halos(roundabout);
  const tor=(a,r,y)=>point(Math.sin(a)*r,y,Math.cos(a)*r);
  const rings=[
    [2.28,.136,.27,iron],[2.25,.36,.25,steel],[2.25,.519,.084,gold],
    [.613,1.715,2.38,iron],[2.31,2.944,.45,steel],[2.25,3.169,.065,gold],
    [.169,4.504,.256,gold],[.061,4.679,.172,iron]
  ];
  for(const [r,y,h,c] of rings){
    const drum=new T.Mesh(new T.CylinderGeometry(r,r,h,32),new T.MeshBasicMaterial({color:c}));
    drum.position.y=y;roundabout.add(drum);
  }
  const stripes=[], shades=[];
  for(let k=0;k<32;k++){
    const a=tau*k/32,b=tau*(k+1)/32;
    const color=new T.Color(k%2?(past?0xc4404f:0x7d475f):(past?0xffc991:0x98758a));
    color.multiplyScalar(.81+.22*Math.cos(a+1.12));
    const p=tor(a,2.25,3.184),q=tor(b,2.25,3.184);
    const u=tor(a,2.25,3.126),v=tor(b,2.25,3.126);
    for(const [light,points] of [[1,[p,q,point(0,4.5,0)]],[.58,[v,u,point(0,4.442,0)]],[.81,[p,u,v,p,v,q]]]){
      for(const pt of points){
        stripes.push(pt.x,pt.y,pt.z);
        shades.push(color.r*light,color.g*light,color.b*light);
      }
    }
    trimKit.rod(tor(a,2.25,3.186),point(0,4.5,0),.035,k%2?rim:gold);
    trimKit.rod(tor(a,2.09,2.694),tor(a,.15,2.587),.073,k%2?steel:rim);
    trimKit.box(Math.sin(a)*.59,1.63,Math.cos(a)*.59,.094,2.17,.094,k%2?steel:gold);
  }
  const canopy=new T.BufferGeometry();
  canopy.setAttribute('position',new T.Float32BufferAttribute(stripes,3));
  canopy.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  roundabout.add(new T.Mesh(canopy,new T.MeshBasicMaterial({vertexColors:true})));
  for(const [y,r,d,c] of [[.063,2.303,.088,steel],[.487,2.264,.081,gold],[.919,2.286,.044,iron],
      [2.673,2.32,.074,gold],[3.157,2.322,.074,gold]])trimKit.curve(0,tau,32,a=>tor(a,r,y),d,c);
  for(let i=0;i<16;++i){
    const a=tau*(i+.5)/16,p=tor(a,2.31,0),edge=tor(a+tau/32,2.337,0);
    gilt.pane(p.x,.332,p.z,.91,.26,[117,66,77,32],a);
    gilt.pane(p.x,2.938,p.z,.96,.526,[118,0,120,59],a);
    gilt.pane(edge.x,2.935,edge.z,.235,.529,[203,66,25,61],a+tau/32);
    for(const s of [-1,1]){
      trimKit.rod(tor(a,2.331,3.183),tor(a+s*.156,2.365,3.06),.039,gold);
      trimKit.rod(tor(a,2.33,2.692),tor(a+s*.156,2.365,2.757),.029,rim);
    }
    trimKit.box(edge.x,.493,edge.z,.073,.93,.073,iron);
    trimKit.box(edge.x,.975,edge.z,.103,.08,.102,gold);
    trimKit.rod(tor(a,2.014,.507),tor(a,2.014,2.68),.065,i%2?gold:iron);
    if(past)for(let j=0;j<5;j++){
      const q=tor(a+(j-2)*tau/80,2.358,3.14+.078*Math.cos(j*1.57-Math.PI));
      trimKit.box(q.x,q.y,q.z,.075,.075,.075,0xffedb5);
      bulbs2.add(q.x,q.y,q.z+.042,.171,0xff8d20);
    }
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8,r=1.462,p=tor(a,r,1.48+(i%2?.13:-.11));
    pivot.position.copy(p);
    pivot.rotation.set(0,a,0);
    pivot.updateMatrix();
    animals.setMatrixAt(i,pivot.matrix);
    moving.rod(tor(a,r,.524),tor(a,r,2.69),.047,gold);
  }
  trimKit.finish();moving.finish();gilt.finish();
  const glowCarousel=bulbs2.finish();
  let balloons;
  if(past){
    balloons=new T.Group();
    balloons.position.set(6.93,1.14,-1.69);
    scene.add(balloons);
    box(6.93,.577,-1.69,.105,1.155,.109,gold);
    box(6.93,.133,-1.69,.347,.279,.325,steel);
    const cords=metalwork(balloons);
    const shell=new T.SphereGeometry(1,10,8);
    const tones=[];
    for(let i=0;i<shell.attributes.normal.count;i++){
      const n=point(0,0,0).fromBufferAttribute(shell.attributes.normal,i);
      const light=.71+.53*Math.max(0,n.y*.72+n.z*.55-n.x*.41);
      tones.push(light,light,light+.032);
    }
    shell.setAttribute('color',new T.Float32BufferAttribute(tones,3));
    for(const [x,y,z,tint] of [[-.27,.554,0,0xf44257],[.019,.771,-.11,0xf89f39],
      [.247,.487,-.02,0xff739b],[-.046,.347,.11,0x337ff4]]){
      const balloon=new T.Mesh(shell,new T.MeshBasicMaterial({color:tint,vertexColors:true}));
      balloon.position.set(x,y,z);
      balloon.scale.set(.176,.237,.17);
      balloons.add(balloon);
      cords.rod(point(0,0,0),point(x,y-.22,z),.014,gold);
      cords.box(x,y-.233,z,.054,.038,.061,tint);
      cords.box(x-.08,y+.108,z+.114,.047,.058,.021,0xffecd3);
    }
    cords.finish();
  } else {
    for(const [x,d] of [[4.13,1.434],[4.32,.87],[4.53,.39],[6.68,1.19],[6.5,.74],[6.89,.8]])
      ivy(x,3.255,-3.49+Math.sqrt(5.6-(x-5.65)**2),d);
    for(const [x,d] of [[-6.08,1.81],[-5.84,1.44],[-5.45,.59],[-3.59,.83]])
      ivy(x,3.45+Math.sqrt(5.81-(x+4.89)**2),-5.56,d);
  }
  street.lamp(2.94,-2.42,2.581);
  for(const x of [-7.519,3.28]){
    box(x,2.397,-2.51,.094,4.794,.102,iron);
    for(const y of [.17,3.964,4.612,4.787])box(x,y,-2.51,.165,.086,.168,steel);
  }
  street.strand(point(-7.519,4.717,-2.51),point(3.28,4.506,-2.51),1.04,21,past);
  street.strand(point(3.28,4.566,-2.51),point(10,4.943,-2.46),.619,15,past);
  const lights=street.finish();
  kit.finish();
  return {
    ready:Promise.all([cafe.ready,Promenade.ready]),
    update(t) {
      lights(t);cafe.update(t);cherry.update(t);
      const alpha=past?t*.131:.036;
      spokes.rotation.z=alpha;
      for(let i=0;i<cabins.count;i++){
        const a=tau*i/cabins.count;
        pivot.position.set(R*Math.cos(a+alpha),R*Math.sin(a+alpha),0);
        pivot.rotation.set(0,0,.047*Math.sin(a*2.46+t*1.835));
        pivot.updateMatrix();
        cabins.setMatrixAt(i,pivot.matrix);
      }
      cabins.instanceMatrix.needsUpdate=true;
      if(past){
        horses.rotation.y=t*.324;
        balloons.rotation.z=.085*Math.sin(1.86*t);
        glowRing.opacity=.61+.117*Math.cos(4.278*t);
        glowCarousel.opacity=.69+.055*Math.sin(5.112*t);
      }
    }
  };
};
