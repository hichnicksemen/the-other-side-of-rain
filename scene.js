'use strict';

const W=1280, tau=2*Math.PI;
let H=720, aspect=16/9, portrait=false;
const canvas=document.getElementById('ui'), ctx=canvas.getContext('2d');
const view=document.getElementById('world');
const mix=(a,b,k)=>a+(b-a)*k;
const ramp=(t,a,b)=>ease((t-a)/(b-a));
const scenes=[];
const cameraView={yaw:.022,goal:.022,zoom:1,goalZoom:1,follow:0,lift:0,level:-1};
const splash={t:-10,x:0,z:0,event:-10};
let renderer,water,current,carX=2.41,tilt=0,sceneTime=0;
function resetView(){
  cameraView.goal=.022;
  cameraView.goalZoom=1;
}
function zoomLimit(){
  return mix(.97,.78,ramp(aspect,.5,.75));
}
function resize(){
  const rect=canvas.getBoundingClientRect();
  aspect=rect.width/rect.height;
  portrait=aspect<1;
  cameraView.goalZoom=Math.max(cameraView.goalZoom,zoomLimit());
  H=Math.round(W/aspect);
  const density=clamp(rect.width*(window.devicePixelRatio||1)/W,1,2);
  const width=Math.round(W*density),height=Math.round(H*density);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  ctx.setTransform(width/W,0,0,height/H,0,0);
  const h=Math.round(Math.min(620,Math.max(360,rect.height*.75),1060/aspect));
  water.resize(Math.round(h*aspect),h);
  for(const pair of scenes)for(const {cam} of pair){
    cam.aspect=aspect;
    const fov=aspect<1?44+16*(1-aspect):44;
    cam.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,.46/aspect))*180/Math.PI;
    cam.updateProjectionMatrix();
  }
}
function uiTransform(){
  const m=ctx.getTransform();
  return {a:m.a*W/canvas.width,d:m.d*H/canvas.height,e:m.e*W/canvas.width,f:m.f*H/canvas.height};
}
function createWorld(level,past){
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(past?0xd08996:0x373760);
  const cam=new THREE.PerspectiveCamera(44,aspect,.06,245);
  const coast=level===5 ? null : Harbour.bay(scene,past);
  const create=[null,makePark,makeLane,makeStation,makeLibrary,makeLighthouse][level];
  const set=level?create(scene,past,Harbour.kit(scene)):Harbour.quay(scene,past);
  const floors=level?makePlatforms(scene,past,Harbour.kit(scene),level):null;
  const cast=castIn(scene,past,level);
  const wonders=makeWonders(scene,level,past);
  const breeze=makeBreeze(scene,level);
  return {scene,cam,cast,ready:Promise.all([set.ready,floors?.ready]),update(t,j,yaw,player){
    coast?.(t);set.update(t,j,carX);floors?.update(t,j);
    cast.update(t,j,yaw,player);
    wonders(t,j,player);
    breeze(t);
  }};
}
async function prepare(){
  renderer=new THREE.WebGLRenderer({canvas:view,alpha:false,antialias:false,powerPreference:'high-performance'});
  await Promise.all([Harbour.ready,castReady]);
  water=createWater(renderer);
  for(let n=0;n<places.length;n++)scenes[n]=[createWorld(n,false),createWorld(n,true)];
  resize();
  addEventListener('resize',resize);
  await Promise.all(scenes.flat().map(w=>w.ready));
}
function actorPose(j,t,progress) {
  const m=j.movie?.type;
  let x=worldX(j.x), y=worldY(j,j.y), z=j.z, face=j.face,frame=12;
  if(m==='dive'){
    const a=Math.min(progress,1-progress);
    z=mix(j.z,j.level?1.13:.76,ease(a/.4));
    y=a<.29 ? .56*4*(a/.29)*(1-a/.29) : -1.86*ramp(a,.29,.49);
    frame=progress<.145||(progress>.5&&progress<.855)?14:15;
  } else if(j.floor===null)frame=j.vy<-40?14:15;
  else if(Math.abs(j.vx)>6 || j.walkDepth)frame=Math.floor(j.stride*1.65*237/15)%12;
  else if(!j.level && !j.past && j.atWater() && !j.flags.boat && j.reveal!==0){frame=13;face=1;}
  else if(!j.level && j.past && !j.flags.boat && (j.flags.met||m==='meet'&&j.movie.age>.71) && Math.abs(j.x-455)<43){
    frame=j.dialog.length?17:16;face=1;
  } else if(m==='farewell'||m==='snapshot')frame=19+Math.floor(t*14)%8;
  return {x,y,z,face,frame};
}
function moveCameras(j,player,turn,immersed,dt,opening=0,angle=0){
  const v=cameraView;
  const cinematic=j.reveal!==undefined||j.boatOffset!==undefined;
  const home=!!j.flags.home;
  const phone=1-ramp(aspect,.61,1.52);
  const tall=worldY(j,j.y);
  const focus=home?(cinematic?-1.35:-3.2):j.level?player.x*.20:(player.x+2.11)*.40+.33;
  const lead=j.floor==='ground'?.47*j.face:0;
  const close=home?-4.46:player.x+(j.level?lead:1.13);
  const tx=mix(focus,close,phone);
  const ty=clamp((tall-1.42)*.48,0,1.45);
  if(v.level!==j.level || v.mode!==cinematic || v.home!==home) {
    v.follow=tx;v.lift=ty;v.level=j.level;v.mode=cinematic;v.home=home;
    v.yaw=v.goal=.022;v.zoom=v.goalZoom=1;
    v.photoEnd=-Infinity;
  }
  v.follow=mix(v.follow,tx,1-Math.exp(-dt*5));
  v.lift=mix(v.lift,ty,1-Math.exp(-dt*6));
  v.yaw=mix(v.yaw,v.goal,1-Math.exp(-dt*9));
  v.zoom=mix(v.zoom,v.goalZoom,1-Math.exp(-dt*9));
  const phi=v.yaw-.19*immersed+opening*angle;
  const distance=mix(((j.level?10.25:8.73)+phone*(j.level?2.45:3.1))*v.zoom,4.86,immersed);
  const tz=mix(0,player.z,immersed);
  const axis=player.x-(player.z-tz)*Math.tan(phi);
  const sweep=opening*ramp(angle,-.31,.66);
  const pan=sweep*(1-phone);
  const reach=(distance-Math.abs(player.z-tz)-.5)*Math.tan(current[0].cam.fov*Math.PI/360)*aspect*(.59+.24*pan);
  const focusX=v.follow+1.18*pan;
  let center=mix(clamp(focusX,axis-reach,axis+reach),player.x,immersed);
  // На узком экране камера провожает снимок до колеса и возвращается к Асе.
  if(j.movie?.type==='snapshot')v.photoEnd=j.time+j.movie.duration-j.movie.age;
  const sincePhoto=j.time-v.photoEnd;
  if(sincePhoto<1.38 && phone>0){
    const pan=ramp(sincePhoto,-1.76,-.07)*(1-ramp(sincePhoto,.25,1.38));
    center=mix(center,-4.16,pan*phone*(1-immersed));
  }
  const sign=Math.cos(Math.PI*turn);
  const rise=opening*(1.15+1.6*angle);
  const y=mix((j.level?2.4:2.07)*v.zoom+.69*phone+v.lift+rise,.7,immersed)*sign;
  const aim=mix((j.level?1.02:.74)*v.zoom+.31*phone+v.lift+.99*sweep,.08,immersed)*sign;
  for(let i=0;i<2;i++){
    const cam=current[i].cam,up=i===0?1:-1;
    cam.position.set(center+distance*Math.sin(phi),up*y,tz+distance*Math.cos(phi));
    cam.lookAt(center,up*aim,tz);
    cam.rotateZ(up*Math.PI*turn);
    cam.updateMatrixWorld();
  }
  return phi;
}
const point3D=new THREE.Vector3();
function project(x,y,z=0,past=journey.past) {
  point3D.set(x,past?-y:y,z).project(current[0].cam);
  return {x:(1+point3D.x)*W/2,y:(1-point3D.y)*H/2};
}
function fromScreen(x,y){
  const ray=new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/H*2),current[0].cam);
  const floor=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());
  const path=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,0,1),-journey.z),new THREE.Vector3());
  return {floor,x:640+100*(path?.x??0)};
}
function marker(j,o){
  const {name}=o;
  if(name==='meet')return project(carX-1.35,1.48,-2.49);
  if(name==='cat')return project(-4.99,.23,-.33);
  if(name==='home')return project(-5.01,1.18,.08);
  if(name==='boat')return project(-.11,1.05,.068);
  if(['bye','talk','seed'].includes(name))return project(worldX(o.x),j.level?.73:1.05,.33);
  if(['exit','back'].includes(name))return project(worldX(o.x),.61,.3);
  return project(worldX(o.x),worldY(j,o.y)+(name==='tree'?.09:.52),.12);
}

function glow(c,x,y,r,color,strength) {
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color); grad.addColorStop(1,'transparent');
  c.save();
  c.globalAlpha*=strength;
  c.globalCompositeOperation='lighter';
  c.fillStyle=grad;
  c.fillRect(x-r,y-r,2*r,2*r);
  c.restore();
}
function star(c,x,y,size,color='#fffecc') {
  x=Math.round(x); y=Math.round(y); size=Math.round(size);
  c.fillStyle=color;
  c.fillRect(x-1,y-size,2,size*2);
  c.fillRect(x-size,y-1,size*2,2);
  if(size>4) c.fillRect(x-2,y-2,4,4);
}
function ring(c,x,y,r,alpha,bright=false) {
  if (alpha<=0) return;
  c.save();
  c.globalAlpha*=alpha;
  c.fillStyle=bright?'#b8ffff':'#bfdaff';
  const n=Math.ceil(r*1.1);
  for(let i=0;i<n;i++) {
    const a=tau*i/n;
    if (i%9===1) continue;
    c.fillRect(Math.round(x+r*Math.cos(a)),Math.round(y+r*.148*Math.sin(a)),r>30?6:3,bright?2:1);
  }
  c.restore();
}
function sparkles(c,x,y,t,bright=false) {
  const color=bright?'#96faff':'#ffce68';
  glow(c,x,y,47,color,.34+.12*Math.sin(3*t));
  for (let i=0;i<5;i++) {
    const p=(t*.56+i*.213)%1;
    const dx=Math.cos(i*7.5+p)*33, dy=18-p*65;
    star(c,x+dx,y+dy,Math.sin(p*Math.PI)*5,bright?'#d4ffff':'#fff4b6');
  }
}
function makeBreeze(scene,level){
  const count=[98,36,154,18,55,0][level];
  if(!count)return ()=>{};
  const T=THREE;
  const dust=level===4;
  const shape=new T.Group();
  const {box,finish}=Harbour.kit(shape);
  if(dust)box(0,0,0,.026,.026,.026,0xffedb5);
  else {
    box(0,0,0,.046,.026,.014,0xffecf3);
    box(.019,.011,-.005,.024,.021,.014,0xffd5ec);
  }
  finish();
  const {geometry,material}=shape.children[0];
  const petals=new T.InstancedMesh(geometry,material,count);
  petals.frustumCulled=false;
  petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const part=new T.Object3D();
  const color=new T.Color();
  const random=i=>Math.abs(Math.sin(i*1398.87)*43758.54)%1;
  const paths=Array.from({length:count},(_,i)=>{
    petals.setColorAt(i,color.set(dust?0xffdda1:i%2?0xffbcdb:0xfa86be));
    return {start:random(i+14),speed:.052+.051*random(i),x:12-20*random(i+8),
      z:4.4-8*random(i+4),size:.54+.81*random(i+32)};
  });
  scene.add(petals);
  return t=>{
    for(let i=0;i<count;i++){
      const path=paths[i],progress=(path.start+t*path.speed)%1;
      const x=path.x-progress*(dust?2:6)+.52*Math.sin(i+progress*17);
      const y=(1-progress)*8.5;
      const z=path.z+.48*Math.sin(progress*12+i);
      part.position.set(x,y,z);
      part.rotation.set(i+t*2.7,t*4.2-i,i+t*2);
      part.scale.setScalar(path.size*ease(y/.4));
      part.updateMatrix();
      petals.setMatrixAt(i,part.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;
  };
}
function weather(j,t,turn,amount){
  const size=H/460;
  const random=i=>Math.abs(Math.sin(i*1398.87)*43758.54)%1;
  const width=Math.ceil(W/size);
  ctx.save();
  ctx.translate(W*.5,H*.5);
  ctx.rotate(turn*Math.PI);
  ctx.scale(size,size);
  if(j.level!==4){
    ctx.lineWidth=.85;
    ctx.strokeStyle='rgba(190,219,255,.52)';
    ctx.globalAlpha=1-turn;
    ctx.beginPath();
    for(let i=0;i<width*.35*j.rain;i++){
      const x=(random(i+32)*width+width-t*(52+23*random(i))%width)%width-width*.5;
      const y=(random(i+8)*520+t*(299+136*random(i)))%520-260;
      const l=random(i*3)*11+3;
      ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(x-l*.2),Math.round(y+l));
    }
    ctx.stroke();
  }
  ctx.restore();
  const pool=j.water();
  if(pool&&j.reveal!==0){
    const p=project(j.level?worldX(pool[0]):-1.06,0,j.level?.99:.53);
    ctx.save();ctx.globalAlpha=(1-amount)*(j.reveal??1);
    sparkles(ctx,p.x,p.y,t,true);ctx.restore();
  }
  for(const particle of j.particles) {
    const a=1-particle.age/particle.duration;
    const {x,y}=project(worldX(particle.x),worldY(j,particle.y),j.z);
    ctx.globalAlpha=a;
    if(particle.bright)star(ctx,x,y,6*a);
    else {ctx.fillStyle='#b4fdff';ctx.fillRect(x,y,3,7);}
  }
  ctx.globalAlpha=1;
  if(j.movie?.type==='dive'){
    for(let i=0;i<114;i++){
      const age=(j.movie.age/j.movie.duration-.245-random(i)*.25)*2.1;
      if(age<=0||age>=1)continue;
      const a=i*2.399,r=(.32+age*3.41)*random(i+15);
      const p=project(worldX(j.x)+r*Math.cos(a),Math.sin(age*tau)*(1+random(i))*Math.sin(i),j.z+.58+r*Math.sin(a),false);
      ctx.globalAlpha=Math.sin(age*Math.PI);star(ctx,p.x,p.y,random(i)*5,j.past?'#ffe99d':'#93faff');
    }
    ctx.globalAlpha=1;
  } else if(!j.movie){
    for(const o of j.objects().items){
      if(!['tree','key','letter','photo','box','drain','pipe','power','light'].includes(o.name))continue;
      const p=marker(j,o);sparkles(ctx,p.x,p.y,t);
    }
  }
}

function boatCourse(t,home,p,dx){
  const bob=.019+.016*Math.sin(t*3.1);
  return home?{x:-4.71+dx*.008+.09*Math.sin(t*.8),y:bob,z:1.83}:
    {x:1.63-3.4*ease(p/.85),y:.62*(1-ease(p/.32))+bob,z:.49+3.46*ease(p/.51)};
}
function storyMoments(j,t,p){
  const kind=j.movie?.type;
  if(kind==='snapshot'){
    const center=project(3.64,.76,.44);

    if(p<.44){
      ctx.save();
      ctx.translate(center.x,center.y);
      ctx.fillStyle='#ffedcd';
      for(let i=0;i<4;i++){
        ctx.fillRect(-120,-120,35,3);ctx.fillRect(-120,-120,3,35);
        ctx.rotate(Math.PI/2);
      }
      ctx.restore();
      ctx.fillStyle='rgba(255,244,218,'+(.87*(1-ramp(p,.22,.42))*(p>=.22))+')';
      ctx.fillRect(0,0,W,H);
    }
  }
  if(kind==='farewell'){
    if(!j.flags.home){
      const {x,y,z}=boatCourse(t,false,p,0);
      const b=project(x,y,z);
      ring(ctx,b.x,b.y,45,.8,true);

    }
    ctx.fillStyle='rgba(255,239,213,'+(p>.83?1-ramp(p,.83,1):ramp(p,.54,.83))+')';
    ctx.fillRect(0,0,W,H);
  }
  if(kind==='travel'){
    ctx.fillStyle='rgba(19,16,42,'+ease(1-Math.abs(2*p-1))+')';
    ctx.fillRect(0,0,W,H);
  }
  if(j.flags.home&&!j.ending){
    const dx=j.boatOffset||0;
    const {x,y,z}=boatCourse(t,true,0,dx);
    const b=project(x,y,z);
    ctx.save();
    ctx.globalAlpha=1-ramp(dx,391,463);
    ring(ctx,b.x,b.y,38,.78,true);

    ctx.restore();
  }
}
function paintScene(j,t,opening=0,angle=0){
  current=scenes[j.level];
  const movie=j.movie;
  const p=movie?clamp(movie.age/movie.duration,0,1):0;
  const dive=movie?.type==='dive';
  const turn=dive?(movie.wasPast?1-ramp(p,.143,.875):ramp(p,.143,.875)):+j.past;
  const amount=dive?Math.sin(Math.PI*ease(p))**2:0;
  const player=actorPose(j,t,p);
  const dt=clamp(t-sceneTime,0,.09);sceneTime=t;
  tilt=moveCameras(j,player,turn,amount,dt,opening,angle);
  carX=2.41+(j.flags.met?1.21:movie?.type==='meet'?1.21*ramp(p,.08,.87):0);
  if(j.flags.boat)carX+=24*ease((j.time-(j.depart??-5))/4);
  if(!j.level&&j.reveal!==undefined)carX+=1.34*(1-j.reveal);
  if(j.particles.length&&j.particles.at(-1)!==splash.event){
    splash.event=j.particles.at(-1);
    splash.x=player.x;splash.z=player.z;splash.t=t;
  }
  current[0].update(t,j,tilt,player);
  if(j.water()&&j.reveal!==0)current[1].update(t,j,tilt,player);
  water.draw(current,j,t,player,carX,splash,amount,tilt);
  weather(j,t,turn,amount);
  storyMoments(j,t,p);
}
