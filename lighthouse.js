'use strict';

window.makeLighthouse = function makeLighthouse(scene,past,kit) {
  const T=THREE;
  const {box,rod,curve,finish,glow,panel,point}=kit;
  const tau=Math.PI*2;
  let seed=5013;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(random()*a.length)];
  const ready=[];
  function pixel(map) {
    map.colorSpace=T.SRGBColorSpace;
    map.magFilter=map.minFilter=T.NearestFilter;
    map.generateMipmaps=false;
    return map;
  }
  function art(name) {
    const source=new Image();
    source.src=lighthouseArt[name+(past?'Sun':'Blue')];
    const map=pixel(new T.Texture(source));
    ready.push(source.decode().then(()=>{map.needsUpdate=true;}));
    return map;
  }

  // Дальний берег, море и прибой движутся на разной глубине.
  const clock={value:0},coast={value:art('coast')};
  function shore(ocean) {
    const material=new T.ShaderMaterial({
      uniforms:{clock,coast,sunset:{value:+past}},
      defines:{SEA:Number(ocean)},
      side:ocean?T.FrontSide:T.BackSide,
      vertexShader:`
        varying vec3 pos;
        void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          pos=p.xyz;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,
      fragmentShader:`
        varying vec3 pos;
        uniform float clock,sunset;
        uniform sampler2D coast;
        float hash(vec2 p){
          vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        vec3 sampleBay(float x,float y) {
          if(x<0.)x=abs(mod(x+320.,640.)-320.);
          if(x>751.)x=751.-abs(mod(x-751.+107.,214.)-107.);
          return texture2D(coast,vec2(x/753.,1.-y/372.)).rgb;
        }
        void main(){
          vec3 tint;
          #if SEA
          vec3 d=pos-cameraPosition;
          float farX=cameraPosition.x+d.x*(-57.-cameraPosition.z)/d.z;
          float row=floor(4.*pos.z);
          float drift=sin(row*4.52+clock*2.7)+sin(row+clock*1.74);
          float x=floor(458.+farX*10.4+drift*4.);
          float y=346.+abs(mod(row+clock*1.7,24.)-12.);
          if(x>580.&&x<640.) y=max(y,354.);
          if(x>670.)x=639.+abs(mod(x,68.)-34.);
          float noise=hash(floor(pos.xz*vec2(4.,15.)));
          float waves=noise+.12*drift+.04*sin(clock*1.79+x);
          tint=sampleBay(x,y);
          tint=mix(tint,vec3(.045,.065,.232),.21*smoothstep(-43.,-4.,pos.z));
          tint+=vec3(.13,.21,.33)*smoothstep(.88,1.14,waves);
          tint+=vec3(.94,.38,.04)*sunset*smoothstep(.35,.91,waves)*exp(-abs(x-434.)*.032);
          #else
          vec3 dir=normalize(pos);
          vec2 uv=vec2(458.+622.*atan(dir.x,-dir.z),330.-757.*asin(dir.y));
          float y=uv.y;
          if(y>333.)y=354.+abs(mod(y-354.,24.)-12.);
          if(y<0.) y=mod(-y,71.);
          float x=uv.x;
          if(x>580.&&x<640.&&y>297.)x+=61.;
          tint=sampleBay(x,y);
          if(x>450.&&x<586.&&y>103.&&y<152.)
            tint=mix(sampleBay(x,103.),sampleBay(x,152.),(y-103.)/49.);
          float line=217.+.196*max(x,0.);
          if(y>line-19.&&y<334.&&x<550.){
            float k=smoothstep(line-19.,line,y)*(1.-smoothstep(513.,550.,x));
            float sun=length(vec2(x-432.,y-282.));
            k*=mix(1.,smoothstep(26.,34.,sun),sunset);
            vec3 sky=sampleBay(561.+16.*sin(x*.012),min(y,328.));
            sky+=sunset*vec3(.39,.118,.008)*exp(-sun*.013);
            tint=mix(tint,sky,k);
          }
          if(uv.y<0.) {
            float k=smoothstep(0.,71.,-uv.y);
            vec3 zenith=mix(vec3(.023,.026,.097),vec3(.16,.08,.263),sunset);
            tint=mix(tint,zenith,k);
            tint+=step(.998,hash(floor(uv)))*k*(.21+.14*sin(clock*3.+uv.x));
          }
          #endif
          gl_FragColor=vec4(tint,1.);
        }`
    });
    const shape=ocean?new T.PlaneGeometry(270,122):new T.SphereGeometry(123,64,32);
    const surface=new T.Mesh(shape,material);
    if(ocean) {
      surface.rotation.x=-Math.PI/2;
      surface.position.set(0,.024,-65.08);
    }
    scene.add(surface);
  }
  shore(false);shore(true);
  const dark=0x221b36, charcoal=past?0x3e2940:0x342942;
  const slate=past?0x775261:0x514561, brick=past?0xb25249:0x763c51;
  const mortar=past?0xc68a80:0x876f88, stone=past?0xe6a682:0xa28898;
  const brass=past?0xffbe66:0xcc8050, gold=past?0xffdb8b:0xf9ad69;
  const iron=past?0x603341:0x46364c, zinc=past?0x976151:0x5d5773;
  const air=past?0xff8570:0xff9a35;

  // Камни на мысу темнеют у самой воды. Мелкие грани подхватывают цвет неба.
  const geo=new T.IcosahedronGeometry(1,0), normals=geo.attributes.normal;
  const colors=[];
  for(let i=0;i<normals.count;i++){
    const up=normals.getY(i),left=-normals.getX(i);
    const k=.74+.59*up+.25*left;
    colors.push(k*1.01,k*.96,k+.083);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const boulders=[];
  function rock(x,y,z,w,h,d){
    const m=new T.Matrix4().makeRotationY(random()*tau);
    m.scale(point(w,h,d)).setPosition(x,y,z);
    boulders.push([m,pick(past?[0x4e3a58,0x775166,0x393049,0x886578,0x5c465a]:
      [0x434161,0x60577c,0x3d3551,0x363655,0x736284])]);
  }
  for(let i=0;i<218;i++){
    const x=2.84+10.1*random(),z=-10.64+7.13*random();
    const h=Math.min(1,Math.max(.06,(x-3.114)*.323));
    if(z> -4.92 && x<6.87 && x>5.04)continue;
    rock(x,.108*h,z,.302+random()*.81,(.88+.77*random())*h,.41+random()*.74);
  }
  for(let i=0;i<123;i++){
    const x=-12.157+17.018*random(),z=-4.608+.771*random();
    const s=.114+(.215+Math.abs(x)*.097)*random();
    rock(x,.082,z,.78*s+.117,s,.37+s*.52);
  }
  const grain=document.createElement('canvas');
  grain.width=64;grain.height=64;
  const brush=grain.getContext('2d');
  brush.fillStyle='#eee6ff';
  brush.fillRect(0,0,64,64);
  for(let i=0;i<640;i++){
    brush.fillStyle=pick(['#b9b0da','#f7f5ff','#b3accc','#a097c6','#ccc2ec']);
    brush.fillRect(random()*64|0,random()*64|0,1+(i%3),1+(i%5));
  }
  const cliff=new T.InstancedMesh(geo,new T.MeshBasicMaterial({vertexColors:true,map:pixel(new T.CanvasTexture(grain))}),boulders.length);
  boulders.forEach(([m,tint],i)=>{
    cliff.setMatrixAt(i,m);cliff.setColorAt(i,new T.Color(tint));
  });
  scene.add(cliff);
  // Ветер сносит водяную пыль, когда волна разбивается о камни.
  const spray=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:past?0xffddbe:0xc2cef9}),117);
  const droplet=new T.Matrix4();
  const breakers=[-8.06,-.37,3.407];
  spray.frustumCulled=false;
  scene.add(spray);
  function splash(t){
    for(let i=0;i<spray.count;i++){
      const patch=i%3, wave=t*.34+patch*.47;
      const a=i*4.178, q=(1+wave+.16*Math.cos(a)+.11*Math.sin(a*7))%1;
      const x=breakers[patch]+.447*Math.cos(a)-q*.58;
      const y=4*q*(1-q)*(.512+.278*Math.sin(a*3));
      const size=.018+.024*(1-q);
      droplet.makeScale(size,size*1.521,size).setPosition(x,y,-4.763-.43*Math.sin(a));
      spray.setMatrixAt(i,droplet);
    }
    spray.instanceMatrix.needsUpdate=true;
  }
  const greens=past?[0x424435,0x637439,0xc0ad39,0x9a8b30]:[0x393b40,0x666739,0x82743f,0x403858];
  function flowers(x,y,z,s) {
    for(let i=0;i<38;i++) {
      const px=x+(random()-.5)*s,pz=z+(random()-.5)*s*.68;
      const h=.085+random()*.34;
      box(px,y+h*.38,pz,.094,h,.127,pick(greens),random());
      if(i%3===0) {
        const color=pick([0xffcc79,0xffdbd7,0xf387b2,0xe84a86,0xfbc5dd]);
        box(px,y+h*.93,pz,.121,.064,.076,color);
        box(px,y+h*.93,pz,.073,.118,.089,color);
        box(px,y+h*.93,pz+.042,.047,.048,.036,0xffbe58);
      }
    }
  }
  for(const x of [-7.97,-7.12,-6.14,4.59,6.69,7.77,9.114])flowers(x,0,-2.974,.93);

  // Кнехты и провисающие витые канаты вдоль края набережной.
  const line=-3.27;
  for(let i=-12;i<=12;i++){
    const x=i*1.512;
    if(i===4)continue;
    box(x,.35,line,.127,.698,.132,charcoal);
    box(x-.022,.358,line+.063,.047,.617,.022,zinc);
    for(const y of [.081,.626]){
      box(x,y,line,.196,.137,.199,dark);
      box(x,y+.046,line,.201,.026,.208,slate);
      box(x-.023,y+.058,line+.107,.044,.023,.02,brass);
    }
    box(x,.723,line,.129,.072,.126,charcoal);
    if(i===3)continue;
    const cable=t=>point(x+1.512*t,.659-.792*t*(1-t),line);
    curve(0,1,12,cable,.049,iron);
    for(let k=0;k<15;k++){
      const p=cable(k/15);
      box(p.x,p.y+.006,p.z+.022,.051,.041,.018,k%2 ? brass : mortar,.36);
    }
  }
  const lx=-6.93, lz=-2.552;
  box(lx,1.676,lz,.103,3.349,.113,dark);
  box(lx-.02,1.676,lz+.054,.041,3.274,.026,brass);
  for(const [y,width,h] of [[.07,.354,.14],[.216,.267,.151],[.521,.178,.56],[.833,.234,.076],[1.25,.148,.096],[2.872,.163,.111],[3.307,.135,.141]]){
    box(lx,y,lz,width,h,width,charcoal);
    box(lx,y+h*.348,lz,width+.006,.021,width+.006,brass);
  }
  curve(0,Math.PI,19,a=>point(lx+.353+.35*Math.cos(a),3.161+.331*Math.sin(a),lz),.063,iron);
  curve(0,Math.PI,19,a=>point(lx+.353+.35*Math.cos(a),3.183+.325*Math.sin(a),lz+.031),.018,brass);
  const lampX=lx+.702;
  box(lampX,2.799,lz,.304,.414,.304,0xffbe4e);
  box(lampX,2.788,lz+.16,.17,.312,.035,0xffffbf);
  for(const s of [-1,1]){
    box(lampX,2.8+s*.222,lz,.428,.079,.428,dark);
    box(lampX+s*.157,2.8,lz+.172,.041,.454,.039,iron);
    box(lampX,2.8+s*.302,lz,.192,.094,.194,iron);
  }
  const lantern=glow(scene,lampX,2.813,lz+.199,2.04,2.04,air,.72);

  // Крыльцо и дом смотрителя.
  for(let i=0;i<9;i++){
    const x=5.59+i*.104, z=-2.804-i*.258;
    box(x,.074+i*.144,z,1.128,.162,.302,slate);
    box(x,.13+i*.144,z+.055,1.151,.074,.267,mortar);
    box(x,.153+i*.144,z+.193,1.131,.019,.018,stone);
    for(const s of [-1,1])box(x+s*.531,.18+i*.144,z,.115,.269,.281,zinc);
  }
  const X=6.918,Z=-6.19;
  box(X+.845,.622,Z,4.083,1.247,2.817,slate);
  box(X+.885,1.212,Z,4.16,.146,2.917,zinc);
  const wallX=X+1.834;
  box(wallX,1.972,Z,2.026,1.477,1.913,stone);
  for(const sign of [-1,1]) {
    const z=Z+.553*sign;
    box(wallX,2.897,z,2.293,.106,1.34,dark,sign*.514);
    for(let i=0;i<10;i++)for(let r=0;r<4;r++) {
      box(wallX-1.024+i*.23,2.748+.147*r,Z+(.985-.257*r)*sign,.214,.131,.329,pick([brick,iron,brick,0xba634d]),sign*.453);
    }
  }
  for(let i=0;i<6;i++)box(wallX,2.713+.103*i,Z,1.993,.117,1.934-.314*i,mortar);
  box(wallX+.496,3.313,Z+.261,.324,.796,.351,slate);
  box(wallX+.496,3.695,Z+.261,.435,.144,.423,brick);
  const win=art('window');
  box(wallX,2.032,Z+.956,.583,.741,.108,iron);
  panel(scene,win,wallX,2.032,Z+1.015,.498,.664,{},.073);
  for(const s of [-1,1]){
    box(wallX+s*.256,2.032,Z+1.043,.051,.725,.122,iron);
    box(wallX,2.032+s*.346,Z+1.053,.662,.058,.191,slate);
    box(wallX+s*.261,2.032,Z+1.106,.013,.688,.013,mortar);
  }
  box(wallX,2.032,Z+1.043,.033,.669,.073,iron);
  box(wallX,2.026,Z+1.044,.492,.039,.079,iron);
  box(wallX,1.681,Z+1.118,.728,.051,.22,mortar);
  glow(scene,wallX,2.032,Z+1.067,1.24,1.24,air,.41);
  flowers(X+1.132,1.262,Z+1.264,.882);
  flowers(X+2.617,1.262,Z+1.266,.674);

  // Полосатая кладка с выбоинами на старой штукатурке.
  const cloth=document.createElement('canvas');
  cloth.width=384;cloth.height=192;
  const c=cloth.getContext('2d');
  for(let i=0;i<4;i++){
    const light=i%2;
    c.fillStyle=light?(past?'#ffdab9':'#d2bad2'):(past?'#d75a50':'#a93e55');
    c.fillRect(0,i*48,384,48);
    for(let n=0;n<408;n++){
      c.fillStyle=n%2?'#59294b23':'#fff4c42c';
      c.fillRect(Math.floor(random()*384),Math.floor(i*48+random()*48),1+random()*6,1+random()*3);
    }
    if(!past)for(let n=0;n<18;n++){
      const x=Math.floor(random()*384),y=Math.floor(i*48+random()*48);
      for(let k=0;k<13;k++){
        c.fillStyle=pick(['#66396577','#804a5d97','#ffe5b85c']);
        c.fillRect(x+Math.floor(random()*9),y+Math.floor(random()*7),1+random()*4,1+random()*4);
      }
    }
  }
  const tower=new T.CylinderGeometry(.797,1.075,3.611,20);
  const shades=[];
  for(let i=0;i<tower.attributes.position.count;i++){
    const n=tower.attributes.normal;
    const b=.72+.27*n.getZ(i)-.41*n.getX(i);
    shades.push(b,b,b+.084);
  }
  tower.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  const wall=new T.Mesh(tower,new T.MeshBasicMaterial({map:pixel(new T.CanvasTexture(cloth)),vertexColors:true}));
  wall.position.set(X,3.109,Z);scene.add(wall);
  function course(y,r1,r2,h,tint) {
    const mesh=new T.Mesh(new T.CylinderGeometry(r1,r2,h,20),new T.MeshBasicMaterial({color:tint}));
    mesh.position.set(X,y,Z);
    scene.add(mesh);
    return mesh;
  }
  course(1.553,1.113,1.16,.533,zinc);
  for(let i=0;i<16;i++){
    const a=i/16*tau;
    const x=X+1.116*Math.sin(a),z=Z+1.116*Math.cos(a);
    const q=new T.Quaternion().setFromAxisAngle(point(0,1,0),a);
    for(let k=0;k<3;k++) box(x,1.381+k*.176,z,.412,.161,.114,pick([stone,mortar,slate]),q);
  }
  const doorX=X-.248, doorZ=Z+1.135;
  box(doorX,1.861,doorZ,.78,1.126,.134,mortar);
  box(doorX,1.809,doorZ+.087,.669,1.044,.092,iron);
  panel(scene,art('door'),doorX,1.793,doorZ+.141,.59,.997,{},.087);
  for(const s of [-1,1]){
    box(doorX+.313*s,1.797,doorZ+.143,.061,1.069,.128,iron);
    box(doorX+.304*s,1.797,doorZ+.208,.014,.991,.017,slate);
    for(const y of [1.441,1.839,2.162]){
      box(doorX+.213*s,y,doorZ+.155,.156,.036,.046,dark);
      box(doorX+.24*s,y,doorZ+.173,.038,.057,.032,brass);
    }
  }
  box(doorX,1.79,doorZ+.152,.023,.984,.043,0x243151);
  box(doorX+.221,1.757,doorZ+.197,.042,.147,.045,dark);
  box(doorX+.226,1.758,doorZ+.241,.052,.086,.057,brass);
  box(doorX,1.289,doorZ+.142,.898,.081,.294,stone);
  curve(0,Math.PI,12,a=>point(doorX+.401*Math.cos(a),2.286+.229*Math.sin(a),doorZ+.142),.103,iron);
  curve(0,Math.PI,12,a=>point(doorX+.417*Math.cos(a),2.318+.238*Math.sin(a),doorZ+.201),.042,brass);
  for(const [y,side] of [[2.99,-1],[4.336,1]]) {
    const x=X+side*.352,z=Z+(side<0?.898:.763);
    box(x,y,z,.29,.493,.14,iron);
    box(x,y,z+.082,.185,.347,.046,0xffba57);
    box(x,y,z+.107,.094,.271,.022,0xffefb7);
    box(x,y,z+.12,.227,.029,.023,past?0x643343:0x37203b);
    box(x,y-.24,z+.02,.376,.052,.203,slate);
    glow(scene,x,y,z+.167,.866,.866,air,.39);
  }

  // Балкон и оптика маяка. При зажигании луч находит лужу на мостовой.
  course(4.882,1.025,.822,.183,dark);
  course(4.983,1.081,1.077,.116,slate);
  course(5.041,1.051,1.05,.036,brass);
  const bulb=course(5.438,.495,.497,.718,0xffce65);
  course(5.827,.667,.679,.094,dark);
  course(5.996,.088,.671,.278,charcoal);
  course(6.136,.056,.075,.333,dark);
  course(6.274,.111,.111,.127,iron);
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    const x=Math.sin(a),z=Math.cos(a);
    box(X+x,5.207,Z+z,.031,.388,.031,dark);
    if(i%2===0) box(X+x*.544,5.429,Z+z*.544,.046,.832,.042,dark);
    rod(point(X+.801*x,4.631,Z+.801*z),point(X+x,4.912,Z+z),.073,iron);
  }
  for(const h of [5.161,5.391])curve(0,tau,32,a=>point(X+Math.sin(a),h,Z+Math.cos(a)),.044,dark);
  const beacon=glow(scene,X,5.429,Z+.74,2.78,2.78,0xffce6b,.88);
  const focus=glow(scene,X,5.457,Z+.619,1.127,1.127,0xffffd6,1.28);
  const start=point(X,5.466,Z), target=point(-.14,.033,.99);
  const delta=target.clone().sub(start);
  const light={value:0};
  const cone=new T.Mesh(new T.CylinderGeometry(.146,1.118,delta.length(),24,1,true),
    new T.ShaderMaterial({
      uniforms:{light},depthWrite:false,transparent:true,side:T.FrontSide,blending:T.AdditiveBlending,
      vertexShader:`
        varying float rise;
        void main(){
          rise=uv.y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying float rise;
        uniform float light;
        void main(){
          gl_FragColor=vec4(1.,.51,.155,light*(.097+.297*rise*rise*rise));
        }`
    }));
  cone.position.addVectors(start,target).multiplyScalar(.5);
  cone.quaternion.setFromUnitVectors(point(0,-1,0),delta.normalize());
  scene.add(cone);

  // От дальней гряды к домикам у воды берег спускается террасами.
  const hill=[],tints=[],triangles=[];
  const rowLength=149;
  const ridges=past?[0x73557d,0x765983,0x604e78,0x584c75,0x664e70,0x59496d,0x514367]:
    [0x434a84,0x45457c,0x363e70,0x353964,0x323562,0x2d3157,0x393561];
  const levels=[-.15,1,.91,.72,.49,.21,-.19];
  function height(x){
    return Math.max(.11,Math.min(7.81,(6.4-x)*.157))*(.968+.053*Math.cos(x*.43)+.046*Math.sin(x*.171));
  }
  for(let i=0;i<levels.length;i++){
    const hue=new T.Color(ridges[i]);
    for(let k=0;k<rowLength;k++){
      const x=-76+.56*k, h=height(x);
      const y=h*levels[i]+(random()-.5)*Math.min(.5,h*.14);
      const z=-60+3.89*i+random()*.81;
      const shade=.862+random()*.238;
      hill.push(x,y,z);
      tints.push(hue.r*shade,hue.g*shade,hue.b*shade);
      const v=i*rowLength+k;
      if(i&&k)triangles.push(v-rowLength-1,v-1,v,v,v-rowLength,v-rowLength-1);
    }
  }
  const land=new T.BufferGeometry();
  land.setAttribute('position',new T.Float32BufferAttribute(hill,3));
  land.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  land.setIndex(triangles);
  scene.add(new T.Mesh(land,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  for(let i=0;i<384;i++){
    const x=-68+72*random(), terrace=Math.floor(4*random())+1;
    const h=height(x)*levels[terrace],z=-59.6+3.89*terrace;
    const s=Math.min(.99,h*.35)*(.35+random()*.83);
    box(x,h,z,s,s*.8,s,ridges[terrace]);
    box(x,h+.37*s,z,s*.476,s*.414,s*.721,ridges[terrace-1]);
  }
  const village=past?[0x796082,0x785677,0x946583,0xa46e77]:[0x534e77,0x595482,0x685b85,0x765983];
  for(let i=0;i<3;i++){
    for(let x=-54;x<5-i*11;x+=2.42+random()*1.97){
      const y=height(x)*[0,.201,.491][i], z=-36.03-i*4.04+random()*.4;
      const s=.34+Math.min(.41,height(x)*.071)+random()*.384;
      const floors=i<2&&random()>.72?2:1, rise=(floors-1)*.517*s;
      box(x,y-.43*s,z,2.062*s,2.161*s,1.462*s,pick(village));
      if(rise)box(x,y+.791*s,z,2.096*s,.579*s,1.501*s,pick(village));
      for(const side of [-1,1])
        box(x,y+rise+.809*s,z+side*.411*s,2.255*s,.171*s,.982*s,ridges[i+2],side*.362);
      box(x-.608*s,y+rise+.938*s,z,.243*s,.514*s,.23*s,ridges[1]);
      for(let f=0;f<floors;f++)for(let j=-1;j<=1;j++){
        const tint=pick([0xffae6d,0xffd99c,0xffc284,0xc5827f,ridges[2]]);
        const py=y+(.316+f*.509)*s,px=x+j*.547*s;
        box(px,py,z+.744*s,.265*s,.335*s,.065*s,tint);
        box(px,py-.183*s,z+.77*s,.363*s,.073*s,.096*s,ridges[2]);
      }
    }
  }

  // Облака вытянуты вдоль берега, чайки планируют над проливом.
  const haze=past?[0xeb9486,0xf79c80,0xffbf89]:[0x645fa6,0x786eb8,0x9383c9];
  const banks=[[-21,9.84,-51,.89],[-6.3,11.1,-49,.76],[18.2,8.3,-46,.8]];
  const mist=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
    transparent:true,opacity:.32,depthWrite:false
  }),banks.length*67);
  let cloud=0;
  for(const [x,y,z,s] of banks){
    for(let n=-33;n<=33;n++){
      const h=(.13+random()*.35+1.24*Math.exp(-n*n*.01))*s;
      const k=random();
      const shape=new T.Matrix4().makeScale((.6+random())*s,(.16+random()*.32)*s,.98*s);
      shape.setPosition(x+n*.27*s,y+k*h+.26*Math.cos(n*.22),z+random());
      mist.setMatrixAt(cloud,shape);
      mist.setColorAt(cloud++,new T.Color(haze[Math.floor(k*3)]));
    }
  }
  scene.add(mist);
  function gull(size) {
    const bird=new T.Group();
    const shape=kit.metalwork(bird);
    const white=past?0xffefc6:0xffe6d9;
    shape.box(0,0,0,.343,.215,.82,white);
    shape.box(0,.093,.354,.193,.173,.322,white);
    shape.box(0,.093,.552,.099,.075,.147,brass);
    for(const s of [-1,1]){
      shape.rod(point(0,0,0),point(.58*s,.458,0),.166,white);
      shape.rod(point(.58*s,.458,0),point(1.143*s,.559,-.157),.133,white);
      shape.rod(point(1.143*s,.559,-.157),point(1.528*s,.464,-.347),.106,past?0x492f4e:0x493861);
    }
    shape.finish();
    bird.scale.setScalar(size);
    scene.add(bird);
    return bird;
  }
  const birds=[gull(1.22),gull(.916)];
  let boat;
  if(past){
    boat=new T.Group();
    const hull=kit.metalwork(boat);
    for(let i=0;i<4;i++)hull.box(0,.075+i*.072,0,2.22+i*.147,.087,.614+i*.072,i===2?gold:charcoal);
    hull.box(.096,1.56,0,.066,2.683,.08,iron);
    hull.box(0,.437,0,2.65,.084,.093,brick);
    for(let k=0;k<22;k++){
      const w=1.171*(1-k/22);
      hull.box(.015-w*.5,.544+k*.102,.032,w,.109,.116,0xffdf9a);
      if(k<18)hull.box(.15+w*.491,.544+k*.102,-.135,w*.961,.109,.137,0xffbc8b);
    }
    hull.box(.313,2.813,0,.441,.139,.08,brick);
    hull.finish();
    scene.add(boat);
  }
  finish();
  const on=new T.Color(0xffdd85),off=new T.Color(0x443b5c);
  let turnedOn=null;
  return {ready:Promise.all(ready),update(t,j) {
    clock.value=t;
    splash(t);
    birds.forEach((gull,i)=>{
      const a=.363*t+2.442*i;
      gull.position.set(1.874+3.38*i+.871*Math.sin(a),12.78-2.057*i+.245*Math.cos(a*1.63),-37+4*i);
      gull.rotation.set(-.071,.35*Math.cos(a),.156*Math.sin(a*1.264));
    });
    if(boat){
      boat.position.set(10.773+.464*Math.cos(.213*t),.072+.043*Math.sin(1.241*t),-38.72);
      boat.rotation.set(.047*Math.sin(t*.732),.135,.045*Math.cos(1.094*t));
    }
    lantern.material.opacity=.732+.063*Math.sin(t*4.14);
    if(!j.flags.light)turnedOn=null;
    else if(turnedOn===null)turnedOn=t;
    const amount=turnedOn===null?0:Math.min(1,Math.max(0,(t-turnedOn)*1.631));
    const bright=amount*(.91+.084*Math.sin(1.879*t));
    light.value=bright;
    cone.visible=amount>0;
    bulb.material.color.copy(off).lerp(on,bright);
    beacon.material.opacity=bright*.87;
    focus.material.opacity=bright*1.21;
  }};
};
