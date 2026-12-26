'use strict';

let useVoxelCast=false;
try {useVoxelCast=localStorage.getItem('rain3d.cast')==='3d';} catch {}

const portraitPlane=new THREE.PlaneGeometry();
function cutout(parent,map){
  const paint=new THREE.MeshBasicMaterial({map,alphaTest:.32,side:THREE.DoubleSide});
  const image=new THREE.Mesh(portraitPlane,paint);
  parent.add(image);
  return image;
}

function makePerson(scene,who){
  const T=THREE;
  const mesh=new T.Group();
  scene.add(mesh);
  mesh.visible=false;
  const senior=who==='grandma';
  const girl=who==='hero';
  mesh.name=senior?'Бабушка':girl?'Ася':'Маша';
  const frameMap=castTextures[who].clone();
  const cols=senior?3:9, rows=senior?1:3;
  frameMap.repeat.set(1/cols,1/rows);
  const painted=new T.Group();
  const picture=cutout(painted,frameMap);
  picture.position.y=88/159;
  picture.scale.setScalar(192/159);
  mesh.add(painted);
  let solid,boat;
  function set(x,y,z,h,face,frame,t,alpha=1){
    mesh.visible=alpha>.001;
    if(!mesh.visible)return;
    mesh.rotation.set(0,0,0);
    painted.visible=!useVoxelCast;
    if(useVoxelCast){
      solid??=makeVoxelPerson(mesh,who);
      mesh.position.set(x,y,z);
      solid.set(0,0,0,h,face,frame,t,alpha);
      return;
    }
    if(solid)solid.mesh.visible=false;
    mesh.position.set(x,y,z);
    painted.rotation.y=tilt;
    painted.scale.set(h*face,h,h);
    const mat=picture.material;
    mat.transparent=alpha<1;
    mat.opacity=alpha;
    mat.alphaTest=alpha<1?.01:.32;
    // Для передачи берём кадр с пустыми ладонями. Кораблик летит отдельно.
    const holding=!senior && frame===(girl?17:16);
    if(holding||(!girl&&!senior&&frame===18)){
      if(!boat)boat=makeFoldedBoat(painted,52/237);
      boat.position.set((girl?78:74)/237,(girl?126:148)/237,.012);
      boat.rotation.set(0,0,0);
      if(holding)frame=girl?16:18;
    }
    if(boat)boat.visible=holding;
    frameMap.offset.set((frame%cols)/cols,(rows-1-Math.floor(frame/cols))/rows);
  }
  return {mesh,set,get boat(){return useVoxelCast?solid?.boat:boat;}};
}

function makeCat(scene,x,y,z,h,asleep=false,atCafe=false){
  const group=new THREE.Group();
  scene.add(group);
  const map=atCafe?castTextures.cafe.clone():castTextures.cat;
  const image=cutout(scene,map);
  if(atCafe){
    const w=asleep?68:63, height=asleep?36:72;
    const {width:W,height:H}=map.image;
    map.repeat.set(w/W,height/H);
    map.offset.set(116/W,1-((asleep?78:2)+height)/H);
    image.rotation.y=.275;
    image.scale.set(asleep?.685:.635,asleep?.365:.721,1);
    image.position.set(x,y+image.scale.y/2,.706);
  }else{
    image.scale.set(h*1.22,h*1.22,1);
    image.position.set(x,y+h*.53,z);
  }
  let animate;
  return (t,called)=>{
    group.visible=useVoxelCast;
    image.visible=!useVoxelCast;
    if(useVoxelCast){
      animate??=makeVoxelCat(group,x,y,z,h,asleep,atCafe);
      animate(t,called);
    }else if(!atCafe)image.rotation.y=tilt;
  };
}
