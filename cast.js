'use strict';

const worldX=x=>(x-640)/100;
const worldY=(j,y)=>(j.ground-y)/100;
const castTextures={};
const castReady=Promise.all(Object.entries({...castArt,cafe:cafeArt}).map(async ([name,src])=>{
  const img=new Image();
  img.src=src;
  await img.decode();
  const map=new THREE.Texture(img);
  map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=false;
  map.minFilter=map.magFilter=THREE.NearestFilter;
  map.needsUpdate=true;
  castTextures[name]=map;
}));

function icon(c,name,x,y,w) {
  const size=w*192/(name==='key'?141:156);
  c.drawImage(castTextures[name].image,x-size/2,y-size*185/192,size,size);
  if(name==='letter'){
    c.save();
    c.translate(x+w*.292,y-w*.142);
    c.scale(w/48,w/48);
    c.fillStyle='#793d47';
    c.fillRect(-2.5,-1,5,3);
    for(let i=-1;i<=1;i++)c.fillRect(3*i-1,Math.abs(i)-5,2,2);
    c.restore();
  }
}

function castIn(scene,past,level) {
  const T=THREE;
  const girl=makePerson(scene,'hero'),friend=makePerson(scene,'friend');
  const grandma=level===0?makePerson(scene,'grandma'):null;
  const memoriesHere=['','photo','key','box','letter',''][level];
  const things=[];
  if(memoriesHere)things.push(worldProps.keepsake(scene,memoriesHere));
  if(level===1&&!past||level===4&&past){
    const park=level===1;
    const x=park?1.33:4.86,y=park?1.8:2.67;
    const {box,finish}=Harbour.kit(scene);
    box(x-.15,4.45+y/2,-.28,.222,6.8-y,.204,0x35405d);
    box(x-.18,4.45+y/2,-.17,.09,6.8-y,.019,0x72829c);
    for(let i=y+1.23;i<7.6;i+=.66){
      box(x-.15,i,-.28,.286,.10,.26,0x27354b);
      box(x-.15,i+.054,-.28,.295,.042,.27,0xd39869);
    }
    finish();
    things.push(worldProps.valve(scene,x,y,park));
  }
  if(level===2&&past)things.push(worldProps.seed(scene));
  if(level===3&&past)things.push(worldProps.lever(scene));
  if(level===5&&!past)things.push(worldProps.lantern(scene));
  const cat=past?null:level===2?makeCat(scene,-4.39,0,-.11,.57):level===3?makeCat(scene,-3.86,0,-.12,.54):null;
  const sailing=level===0||level===5?makeFoldedBoat(scene,1):null;
  if(sailing)sailing.visible=false;
  function sail(t,j){
    const home=j.flags.home&&!j.ending;
    const farewell=j.movie?.type==='farewell'&&!j.flags.home;
    sailing.visible=!!(home||farewell);
    if(!sailing.visible)return;
    const p=farewell?j.movie.age/j.movie.duration:0,dx=j.boatOffset||0;
    const origin=boatCourse(t,home,p,dx);
    sailing.position.set(origin.x,origin.y,origin.z);
    sailing.scale.setScalar((home?.49:.54)*(1-ramp(dx,391,463))/43);
    sailing.rotation.set(.04*Math.sin(t*3),.19*Math.sin(t*.94),.055*Math.cos(t*3));
  }
  const wave=(t,who)=>19+(Math.floor(t*(who==='hero'?11:10)*8/(2*Math.PI))%8);
  let tossAt;
  const hand=new T.Vector3();
  function passBoat(t){
    tossAt??=t;
    const p=Math.min(1,(t-tossAt)/.39);
    if(p===1)return;
    // У Маши и Аси разная высота рук. Вычисляем дугу между ладонями.
    const boat=girl.boat;
    friend.boat.getWorldPosition(hand);
    boat.parent.worldToLocal(hand);
    boat.position.lerp(hand,1-p);
    boat.position.y+=4*p*(1-p)*(useVoxelCast?10:10/96);
    boat.rotation.z=.16*Math.sin(2*Math.PI*p);
  }
  function update(t,j,yaw,player){
    const f=j.flags,m=j.movie, h=level?1.22:1.75;
    const {x,y,z,face,frame}=player;
    girl.set(x,y,z,h,face,frame,t);
    if(useVoxelCast)girl.mesh.rotation.y=f.home?.27:face*(frame<=12?j.turn||0:0);
    if(frame!==17)tossAt=undefined;
    friend.mesh.visible=false;
    if(grandma)grandma.mesh.visible=false;
    const set=j.objects(past);
    if(past && !f.home && (set.friend!=null || m?.type==='meet')){
      let fx=worldX(set.friend),fy=0,fz=level?.34:.068;
      let look=j.x<set.friend?-1:1, pose=12;
      if(m?.type==='meet') {
        const a=ease(m.age/.96);
        fx=.15-.26*a;
        fz=-2.41+2.48*a;
        fy=.41*(1-a)+.32*Math.sin(Math.PI*a);
        look=-1;
        pose=a<1?15:16;
      } else if(!level&&!f.boat) {
        look=-1;
        pose=j.dialog.length&&j.near()?.name==='boat'?18:16;
      } else if(m?.type==='snapshot'||m?.type==='farewell'||(Math.abs(set.friend-j.x)>215&&t%6<2)){
        pose=wave(t,'friend');
      }
      friend.set(fx,fy,fz,h,look,pose,t);
      if(frame===17&&pose===18)passBoat(t);
    }
    if(f.home&&grandma)grandma.set(-5.01,0,.084,2.25,1,t%4.23>4.07?2:+(Math.sin(t*2.45)>.4),t);
    for(const animate of things)animate(t,j,past);
    if(cat)cat(t);
    if(sailing)sail(t,j);
  }
  // В финале на том же месте в воде на миг остаётся Маша в детстве.
  function reflection(j,t,yaw,on){
    if(!grandma || !j.flags.home)return;
    const young=on ? j.young||0 : 0;
    grandma.set(-5.01,0,.084,2.25,1,t%4.23>4.07?2:+(Math.sin(t*2.45)>.4),t,1-young);
    friend.set(-5.01,0,.084,1.75,1,wave(t,'friend'),t,young);
  }
  return {update,reflection};
}
