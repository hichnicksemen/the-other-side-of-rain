'use strict';

const worldProps=(()=>{
  const T=THREE;
  const {sculpt,ink}=voxelArt;
  const cache=new Map();
  const color=ink(false,{value:1},false),border=ink(true,{value:1},false);
  function shape(parent,name,draw,x=0,y=0,z=0){
    if(!cache.has(name))cache.set(name,sculpt(draw));
    const geometry=cache.get(name);
    const mesh=new T.Mesh(geometry,color);
    mesh.name=name;
    mesh.add(new T.Mesh(geometry,border));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function boat(parent,width){
    const paper=shape(parent,'Бумажный кораблик',v=>{
      v.fill(-21,0,-8,21,19,8,(x,y,z)=>{
        if(y>7&&Math.abs(x)<20-y&&Math.abs(z)<=1.25)
          return x+y>15?0xf5cdd1:x>0?0xffefdf:0xfffbea;
        if(y>9 || Math.abs(x)>14+.76*y)return;
        const side=(3+.57*y)*(1-Math.abs(x)/25);
        if(y>1&&Math.abs(z)<side-1.6 || Math.abs(z)>side)return;
        if(y===0||Math.abs(x)<1)return 0xc995a7;
        if(y<3)return 0xf0ced5;
        return x<0?0xfff3d9:0xfffafa;
      });
    });
    paper.scale.setScalar(width/43);
    return paper;
  }
  const {sin,cos,hypot,abs,PI}=Math;
  const gold=0xffac37,brass=0xb36a33,glint=0xffe6a3,dark=0x472033;
  const iron=0x574255,steel=0x82778a,shadow=0x302339;
  function group(parent,name,x=0,y=0,z=0){
    const root=new T.Group();
    root.name=name;
    root.position.set(x,y,z);
    parent.add(root);
    return root;
  }
  function ring(v,x,y,z,r,d,c){
    const edge=r+d;
    v.fill(x-edge,y-edge,z-d,x+edge,y+edge,z+d,(i,j,k)=>{
      if(hypot(hypot(i-x,j-y)-r,k-z)<=d)return c;
    });
  }
  function flower(v,x,y,z,c){
    for(let i=0;i<5;i++)v.oval(x+2*sin(1.257*i),y+2*cos(1.257*i),z,1.35,1.35,.96,c);
    v.dot(x,y,z+1,glint);
  }
  function key(root){
    shape(root,'Золотой ключик',v=>{
      v.line([0,-20,0],[0,6,0],2.65,gold);
      v.line([0,-20,2],[0,6,2],.91,glint);
      for(const y of [-20,-13]){
        v.box(4,y,0,9,5,4,gold);
        v.box(5,y+1,2,7,1,1,glint);
      }
      ring(v,0,14,0,8.7,3.2,gold);
      ring(v,0,14,2,8.5,1.4,glint);
      v.oval(-5,21,2,1.7,1.7,1.4,0xfffcde);
    }).rotation.z=-.66;
    root.scale.setScalar(.012);
  }
  function musicBox(root){
    shape(root,'Цветы на шкатулке',v=>{
      v.box(0,-11,0,41,20,28,dark);
      v.box(0,-11,0,42,16,29,0x904443);
      v.box(0,-11,0,38,12,30,0x75314a);
      for(const y of [-19,-17,-3,0])v.box(0,y,0,43,2,31,y===-3?brass:gold);
      v.box(0,0,0,37,8,25,null);
      for(const x of [-18,18]){
        for(const z of [-12,12])v.oval(x,-22,z,3.35,2.4,3.35,brass);
        v.box(x,-10,15,2,18,1,brass);
        v.dot(x,-6,16,glint);
      }
      flower(v,0,-10,16,0xffa4aa);
      for(const x of [-8,8])flower(v,x,-12,16,0xe2759c);
      v.line([-15,0,0],[15,0,0],4.6,gold);
      for(let x=-15;x<=15;x+=2){
        v.box(x,0,0,1,11,11,x%3?brass:glint);
        v.box(x,-1,8,1,2,7,steel);
      }
      v.line([19,-9,0],[27,-9,0],1.6,gold);
      ring(v,29,-6,0,2.45,1.4,gold);
      ring(v,29,-12,0,2.45,1.4,gold);
    });
    const lid=shape(root,'Звёзды под крышкой',v=>{
      v.box(0,13,0,43,27,4,brass);
      v.box(0,13,2,41,25,2,gold);
      v.box(0,13,3,39,23,2,0x452542);
      for(const [x,y,r] of [[0,14,6],[-11,8,2],[-14,20,1],[9,20,1],[13,10,2],[4,6,1]]){
        v.box(x,y,5,2*r+1,1,1,gold);
        v.box(x,y,5,1,2*r+1,1,glint);
        if(r>3)for(const d of [-1,1])v.line([-3,y+d*3,5],[3,y-d*3,5],.76,gold);
      }
      for(const x of [-14,14])v.box(x,0,3,6,3,4,brass);
    },0,0,-12);
    lid.rotation.x=-.24;
    root.scale.setScalar(.0127);
  }
  function paper(root,letter){
    const atlas=castTextures[letter?'letter':'photo'];
    const sheet=shape(root,letter?'Конверт':'Рамка снимка',v=>{
      if(letter){
        v.box(0,0,0,48,32,2,0xa1665a);
        v.box(0,0,0,46,30,3,0xffdaad);
        for(const s of [-1,1]){
          v.line([s*23,-15,2],[0,5,2],.72,0xc38963);
          v.line([s*23,15,2],[0,-3,2],1,0xc38963);
        }
        v.oval(0,-2,3,7,7,2,0xac2634);
        ring(v,0,-2,5,5.6,1.12,0xd64643);
        flower(v,0,-2,6,0xf07366);
        v.oval(16,-10,3,2.4,1.6,.6,0x793d47);
        for(let i=-1;i<=1;i++)v.oval(16+2.6*i,-6-Math.abs(i),3,.92,1.14,.6,0x793d47);
      }else{
        v.box(0,0,0,42,48,2,0x92657a);
        v.box(0,0,0,40,46,3,0xffedd7);
        v.line([-12,9,-2],[9,10,-2],.61,0xca9e86);
        v.line([-12,5,-2],[4,6,-2],.62,0xca9e86);
      }
    });
    const geo=new T.BoxGeometry(letter?46:40,letter?30:46,.64);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i);
      const x=letter?24+142*u:47+122*u-22*v;
      const y=letter?82+97*v:22+16*u+145*v;
      uv.setXY(i,x/192,1-y/192);
    }
    const print=new T.Mesh(geo,new T.MeshBasicMaterial({map:atlas,alphaTest:.5}));
    print.position.z=2;
    sheet.add(print);
    sheet.rotation.z=letter?.035:-.128;
    root.scale.setScalar(letter?.013:.0128);
  }
  function keepsake(parent,name){
    const root=group(parent,name);
    if(name==='key')key(root);
    else if(name==='box')musicBox(root);
    else paper(root,name==='letter');
    const scale=root.scale.x;
    return (t,j,past)=>{
      const item=j.objects(past).items.find(o=>o.name===name);
      const photo=name==='photo'&&j.movie?.type==='snapshot'?j.movie:null;
      const p=photo?photo.age/photo.duration:0;
      root.visible=!!item||p>=.22;
      if(!root.visible)return;
      const a=photo?ramp(p,.31,1):1,curve=sin(PI*a);
      const height=(item?worldY(j,item.y):2.54)+(name==='letter'?.33:.5)+.055*sin(t*3);
      root.position.set(mix(3.64,item?worldX(item.x):-4.76,a),mix(.96,height,a)+1.55*curve,
        mix(.95,.12,a)+.71*curve);
      root.rotation.set((name==='box'?.21:0)+curve*.3,.19*sin(t*2)+curve*.9,.58*sin(a*4*PI));
      root.scale.setScalar(scale*(1+.86*(1-a)));
    };
  }
  function valve(parent,x,y,park){
    const pipe=group(parent,'Водосток',x-.15,y,-.28);
    pipe.scale.setScalar(.017);
    shape(pipe,'Колено трубы',v=>{
      v.line([0,8,0],[0,67,0],7.45,steel);
      for(const h of [13,54]){
        v.box(0,h,0,17,5,17,iron);
        for(const i of [-6,0,6])v.oval(i,h,9,1.3,1.3,1,brass);
      }
      v.line([0,10,0],[4,5,2],7.5,steel);
      v.line([4,5,2],[17,5,3],7.55,steel);
      v.line([14,5,3],[20,1,6],7.55,steel);
      v.line([20,1,6],[20,-6,6],7.35,steel);
      v.oval(20,-6,6,9,2,9,brass);
      v.oval(20,-8,6,6,1,6,shadow);
      v.line([0,32,0],[8,32,15],4.5,iron);
      v.line([6,32,5],[8,32,18],3.05,brass);
    });
    const wheel=shape(pipe,'Вентиль',v=>{
      for(let i=0;i<3;i++){
        const a=i*PI/3;
        v.line([-13*cos(a),-13*sin(a),0],[13*cos(a),13*sin(a),0],1.45,0xc13e37);
      }
      ring(v,0,0,0,12.95,2.48,0xce2335);
      ring(v,0,0,2,13,.92,0xff7048);
      v.oval(0,0,0,4.3,4.3,3,0x8c2637);
      v.box(0,0,3,5,5,3,gold);
      v.box(0,12,2,4,4,2,glint);
    },8,32,16);
    const flow=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x9feaff,transparent:true,opacity:.8}),park?68:13);
    const drop=new T.Object3D();
    flow.frustumCulled=false;
    parent.add(flow);
    return (t,j)=>{
      const age=j.time-(park?j.pour:j.repaired);
      const turn=(park?j.flags.drain:j.flags.pipe)?ease(age/.72):0;
      wheel.rotation.z=(park?-1:1)*turn*PI*1.35;
      const running=park?!!j.flags.drain:!j.flags.pipe;
      flow.visible=running;
      if(!running)return;
      for(let i=0;i<flow.count;i++){
        const rate=(t*1.72+i*.618)%1;
        drop.position.set(x+.19+.086*cos(i*13.4)+rate*.12,(y-.136)*(1-rate*rate),-.15+.061*sin(i));
        drop.scale.set(.041,.045+.068*rate,.043);
        drop.updateMatrix();flow.setMatrixAt(i,drop.matrix);
      }
      flow.instanceMatrix.needsUpdate=true;
    };
  }
  function lever(parent){
    const root=group(parent,'Стрелка',-.53,1.92,-.17);
    root.scale.setScalar(.017);
    shape(root,'Стойка рычага',v=>{
      v.box(0,1,0,33,4,14,dark);
      v.box(0,4,0,30,2,12,brass);
      v.box(0,11,0,15,14,9,iron);
      v.oval(0,17,0,9,9,5,steel);
      v.oval(0,17,3,7,7,4,shadow);
      for(const x of [-12,12])v.box(x,5,0,3,3,3,gold);
    });
    const handle=shape(root,'Рычаг',v=>{
      v.line([0,0,0],[0,26,0],2.15,brass);
      for(let y=1;y<26;y+=6)v.box(0,y,0,5,3,5,gold);
      v.line([0,28,0],[0,35,0],3.6,0xe03426);
      v.oval(0,0,1,4,4,2.7,gold);
    },0,17,8);
    let at;
    return (t,j)=>{
      if(!j.flags.power)at=undefined;
      else at??=j.time;
      handle.rotation.z=j.flags.power?mix(-.81,.81,ease((j.time-at)/.4)):-.81;
    };
  }
  function lantern(parent){
    const root=group(parent,'Фонарь маяка',.53,2.55,-.19);
    root.scale.setScalar(.0165);
    shape(root,'Латунная оправа',v=>{
      for(const [y,r,d,c] of [[3,13,4,brass],[5,11,3,gold],[31,12,3,brass],[33,11,2,gold],[37,7,5,brass],[41,9,2,gold],[43,3,2,0xc64922]])
        v.oval(0,y,0,r,d,r,c);
      ring(v,0,43,0,10,1.1,brass);
      for(const s of [-1,1]){
        v.line([11*s,30,0],[15*s,10,0],1.36,brass);
        v.line([15*s,10,0],[10*s,4,0],1.35,brass);
        for(const d of [-1,1])v.line([8*s,29,6*d],[-10*s,6,7*d],.94,brass);
      }
    });
    const glass=new T.Mesh(new T.CylinderGeometry(8,10,24,16),new T.MeshBasicMaterial({color:0xff9a35,transparent:true,opacity:.6,depthWrite:false}));
    glass.position.y=18;
    root.add(glass);
    const flame=shape(root,'Фитиль',v=>{
      v.oval(0,0,0,6,8,5,0xffb427);
      v.oval(0,-1,3,4,5,4,0xffffbf);
      v.line([0,1,0],[1,11,0],2,0xfff49e);
    },0,16,0);
    const glow=Harbour.glow(parent,.53,2.93,.11,2.12,2.12,0xffad38,.99);
    return(t,j)=>{
      const on=!!j.flags.light;
      glow.visible=on;
      glow.material.opacity=.86+.06*sin(t*6.8);
      glass.material.color.set(on?0xffab37:0x987b9a);
      flame.visible=on;
      flame.scale.y=.98+.11*sin(t*8.6);
    };
  }
  function seed(parent){
    const root=group(parent,'Косточка',.1,.014,.2);
    root.scale.setScalar(.019);
    shape(root,'Земля',v=>{
      v.oval(0,0,0,21,2,12,0x553139);
      for(let i=0;i<23;i++)v.oval(18*sin(i),1,10*cos(i),3,1+sin(i*4)**2,2,i%3?0x845341:brass);
    });
    const leaf=shape(root,'Всход',v=>{
      v.line([0,0,0],[1,13,0],1,0x357749);
      v.oval(4,13,0,4,2,1.5,0x92be4d);
      v.oval(-3,10,1,4,2,2,0x74a355);
      v.oval(0,2,1,4,2,2,0xcd764b);
    });
    return(t,j)=>{
      leaf.visible=!!j.flags.tree;
      leaf.rotation.z=.08*sin(t*2.7);
    };
  }
  return {boat,keepsake,valve,lever,lantern,seed};
})();
const makeFoldedBoat=worldProps.boat;
