'use strict';

function buildChild(part,hero){
  const skin=0xffc399,rose=0xf68b73,peach=0xffd5a4;
  const brown=0x311e2c,black=0x221428,cream=0xfff0d7;
  const red=0xcc122b, wine=0x64162d, cherry=0xf32836;
  const gold=0xffbd11,lemon=0xffdc33,ochre=0xd17109;
  const blue=0x92a6de,sky=0xb6cbf2,indigo=0x47568f;
  const {sin,cos,abs,hypot,atan2,PI}=Math;
  const signs=[-1,1];
  function ribbon(v,x,y,z,color,bright,dark){
    for(const s of signs){
      v.line([x,y,z],[x+s*4,y+s*2,z],2.2,color);
      v.oval(x+4*s,y+1.5*s,z,2.4,3.8,1.8,color);
      v.line([x+2*s,y,z+1],[x+5*s,y+s,z+1],.91,dark);
      v.line([x+2*s,y+1,z+1],[x+4*s,y+2*s+1,z+1],.95,bright);
      v.line([x,y-1,z],[x+3*s,y-6+s,z],1.3,color);
    }
    v.oval(x,y,z+1,1.7,1.9,1.6,dark);
    v.box(x,y+1,z+2,2,2,1,bright);
  }
  function locks(v){
    v.fill(-17,-14,-15,14,15,15,(x,y,z)=>{
      const side=abs(z),a=x+2.6;
      const r=hypot(a/14.3,(y-1)/(y>0?13.5:15),z/13.7);
      const edge=4.8+1.3*sin(1.3*z)+.8*cos(.75*z);
      if(r>1 || (x>0 && side<10 && y<edge))return;
      if(r<.85 && x>1 && y<4)return;
      if(y>9 && ((x+z*2)%7===0 || y===10))return 0x784353;
      if(y< -7 || x>8&&y<6)return 0x211522;
      if((x+side)%5===0 && y>0)return 0x553243;
      return y>6?0x492b3c:brown;
    });
    for(const s of signs){
      v.oval(-5,-6,9*s,7.7,7.5,4.7,brown);
      v.oval(-10,-5,5*s,5.6,8.5,6.6,0x2a1929);
      v.oval(-1,-9,10*s,4.7,4.5,3.1,0x402438);
      v.line([5,6,11*s],[4,-9,11*s],1.48,brown);
      v.line([6,6,10*s],[6,2,10*s],1.3,brown);
      v.line([-9,2,12*s],[-10,-4,12*s],1.1,0x553244);
      v.line([10,7,5*s],[12,4,6*s],1.52,0x392232);
      v.oval(2,-4,11*s,2.3,2.9,1.5,skin);
      v.dot(2,-4,12*s,rose);
    }
    v.oval(12,6,1,2.4,3.8,2.7,brown);
    if(!hero)ribbon(v,-3,6,14,red,cherry,wine);
    if(!hero)return;
    // Передняя кромка капюшона выдвинута над чёлкой и открывает лицо.
    v.fill(-20,-14,-17,16,16,17,(x,y,z)=>{
      const r=hypot((x+2.7)/17,(y-1)/15.4,z/16.2);
      const edge=-.3+Math.max(0,y+3)*.84+Math.max(0,-y-5)*.54;
      if(r>1 || x>edge || (r<.84 && x>-7 && y<9))return;
      if(edge-x<1.6)return y>1?0xfff084:0xf99719;
      if(y>11&&x+z>2 || (x+z*2)%17===1&&y>9)return 0xffe969;
      if(y< -7 || (x< -12&&y<1))return 0xe58206;
      return y<3?0xffad00:gold;
    });
    v.oval(-11,-9,0,8.7,5.8,12,0xfa9a07);
    v.line([-11,12,0],[-4,16,0],.95,lemon);
    for(const s of signs){
      v.line([-13,6,10*s],[-9,9,10*s],.85,lemon);
      v.line([-4,8,14*s],[-1,8,14*s],.84,0xffed89);
      v.dot(-8,7,14*s,0xfffcab);
    }
  }
  function complexion(v,blink){
    v.fill(-8,-12,-12,14,11,12,(x,y,z)=>{
      const side=abs(z);
      const brow=side<=9&&x>8&&y>=-5&&y<=3;
      if(hypot((x-2.5)/(brow?12.3:11.6),(y+1)/11.3,z/11.9)>1)return;
      if(x>7&&side>=5&&side<=9&&y>=-3&&y<=2){
        if(blink)return y===-2?brown:peach;
        if(y===2)return side>=6 && side<=8?brown:peach;
        if(side===9)return y===1?brown:peach;
        if(side===5)return y<1?cream:peach;
        if(y===0&&side===7)return 0xfff6d5;
        return y===-3?0x733738:black;
      }
      if(x>6&&y<=-4&&y>=-6&&side>=6&&side<=10)return y===-5?0xff8667:0xff9d79;
      if(x>8&&(y===-7&&side<=1||y===-6&&side===2))return 0x9b3632;
      if(y< -8||y>3)return skin;
      return peach;
    });
    v.box(14,-4,0,1,2,2,skin);
    for(const s of signs)v.line([10,4,8*s],[12,4,5*s],.8,brown);
  }

  const body=part(null,0,34,0);
  const head=part(body,0,46,0,locks);
  const eyes=[false,true].map(shut=>part(head,0,0,0,v=>complexion(v,shut)));
  const smile=part(head,0,0,0,v=>{
    v.box(13,-7,0,1,2,5,0x982443);
    v.box(13,-8,0,1,1,3,0xff7668);
    v.box(13,-6,0,1,1,7,cream);
    for(const s of signs)v.dot(13,-6,4*s,0x992d36);
  });
  part(body,0,0,0,v=>{
    v.oval(0,30,0,4.7,6,5,skin);
    v.fill(-13,6,-13,13,31,13,(x,y,z)=>{
      const width=8.3+Math.max(0,y-18)*.21;
      if(hypot(x/(width-.8),z/width)>1||y>29-abs(z)*.21)return;
      if(hero){
        if(x>6&&abs(z)<=1)return ochre;
        return x< -3?gold:lemon;
      }
      if(y<17)return y<15?indigo:cream;
      return x<2?blue:sky;
    });
    if(hero){
      v.oval(-4,28,0,11,4.1,12.2,0xfea70a);
      v.oval(-3,30,0,10,3.6,11.4,gold);
      for(const s of signs){
        v.line([4,30,6*s],[10,25,3*s],2.2,0xffd51b);
        v.line([9,26,4*s],[11,19,3*s],.8,cream);
      }
      for(const y of [10,16,22])v.oval(y===22?9:8,y,2,1.25,1.35,1.4,0x783635);
      v.line([-6,11,10],[6,26,10],1.43,0x672235);
      v.line([5,26,10],[6,29,-5],1.2,0x702433);
    }else{
      for(const s of signs){
        v.oval(5,27,s*4,5.4,2.2,4.3,cream);
        v.line([7,27,6*s],[10,23,s],1.55,cream);
      }
      v.oval(10,23,0,1.7,1.7,2,indigo);
      v.oval(9,19,0,1.1,1.1,1.1,cream);
    }
  });
  const hem=part(body,0,hero?10:15,0,v=>{
    const height=hero?18:24;
    v.fill(-24,-height,-23,18,3,23,(x,y,z)=>{
      const k=Math.max(0,-y/height),u=x+(hero?3.5:1.1)*k;
      const angle=atan2(z,u);
      const fold=cos(angle*(hero?8:14)+.18);
      const width=8.6+k*(hero?8.2:10)+k*fold*.73;
      const r=hypot(u,z);
      if(r>width||k>.48&&r<width-3.1)return;
      if(hero){
        if(y===-height)return 0xaf5107;
        if(y===2-height)return 0xffe973;
        if(z===0&&x>5)return ochre;
        if(fold<-.66&&k>.5)return 0xf6a20a;
        return u<0?gold:0xffcf13;
      }
      if(y===-height)return indigo;
      if(y===1-height || y===2-height)return cream;
      if(y>=-2)return y===-1?cream:0x647cb3;
      return fold<-.68?0x6a80bd:fold>.72?sky:blue;
    });
    if(hero){
      v.fill(-20,-21,-17,13,-17,17,(x,y,z)=>{
        const r=hypot(x+3.5,z);
        if(r>12.2&&r<16)return (x+z)%4===0?0x50659a:0x34446f;
      });
      v.oval(13,-13,2,1.25,1.4,1.45,0x843622);
    }else{
      for(const s of signs){
        v.oval(-10,0,s*5,3.5,3.7,4.3,cream);
        v.line([-11,-1,s*3],[-17,-9,s*6],1.8,0xe8e3f7);
      }
      v.oval(-12,0,0,2,2,2.5,0xd4cde4);
    }
  });
  const bag=hero?part(body,-6,6,13,v=>{
    v.line([0,5,1],[3,12,-2],1.15,0x632035);
    v.box(0,0,0,15,11,5,0x50142b);
    v.box(0,0,1,13,9,5,0x921733);
    v.box(0,3,1,15,5,6,0x771b33);
    v.box(0,2,4,13,3,1,0xb72c3a);
    v.box(0,0,4,13,1,1,0x401124);
    v.box(0,0,5,3,3,1,0xeeb347);
    v.dot(0,1,6,cream);
    v.box(-5,-4,4,2,1,1,0xd13938);
  }):null;
  // Каркас конечностей строится по точкам исходного шага.
  const down=new THREE.Vector3(0,-1,0),dir=new THREE.Vector3();
  function link(parent,draw){
    const limb=part(parent,0,0,0,draw);
    return (p,q)=>{
      limb.position.fromArray(p);
      dir.fromArray(q).sub(limb.position);
      limb.scale.y=dir.length()/12;
      limb.quaternion.setFromUnitVectors(down,dir.normalize());
    };
  }
  function leg(side){
    const flesh=side<0?0xce8979:skin;
    const thigh=link(null,v=>v.line([0,0,0],[0,-12,0],3.54,flesh));
    const shin=link(null,v=>{
      v.line([0,0,0],[0,-12,0],3.04,flesh);
      v.line([0,-8,0],[0,-12,0],3.08,cream);
    });
    const boot=part(null,0,0,0,v=>{
      if(hero){
        v.oval(0,8,0,4.35,7.6,4.15,red);
        v.box(0,11,0,7,9,7,red);
        v.box(0,15,0,9,3,9,wine);
        v.box(0,16,0,9,2,9,cherry);
        v.box(0,18,0,6,3,6,cream);
        v.line([3,8,3],[3,12,3],.8,0xf86236);
      }else{
        v.box(0,10,0,6,14,6,cream);
        v.box(0,16,0,8,2,8,0xd4bcd7);
        v.box(0,17,0,8,2,8,cream);
        v.box(-2,4,0,4,5,7,0x52253a);
      }
      v.oval(3,3,0,7.7,3.55,4.39,hero?red:0x502535);
      v.box(2,1,0,14,2,8,hero?wine:0x351e2b);
      v.box(3,0,0,13,1,7,black);
      v.box(2,2,4,12,1,1,hero?0xe71932:0x743c39);
      if(!hero){
        v.box(2,6,0,3,3,8,0x622b34);
        v.dot(2,6,4,0xffcb7a);
      }
      v.box(7,6,1,3,1,3,hero?0xff7962:0xac6f56);
      v.dot(9,5,2,cream);
    });
    return (step,lift,still)=>{
      const [foot,y,tilt]=step;
      const x=(foot-side*4)*96/237;
      const ground=still?.5:Math.max(-y*96/237,.4+Math.max(tilt*7,-tilt*4));
      const z=4.75*side;
      boot.position.set(x,ground,z);
      boot.rotation.z=-tilt;
      const ankle=[x+sin(tilt)*13,ground+cos(tilt)*13,z];
      const knee=[ankle[0]*.76+1.6+Math.max(0,-y)*.11,21-y*.255+lift*.63,z];
      thigh([-side*1.1,34+lift,z],knee);shin(knee,ankle);
    };
  }
  const nearLeg=leg(1),farLeg=leg(-1);
  function arm(s){
    const upperArm=link(body,v=>{
      if(hero){
        v.line([0,0,0],[0,-12,0],4.35,gold);
        v.line([-2,-2,3],[-2,-6,3],1,lemon);
      }else{
        v.line([0,0,0],[0,-12,0],2.08,skin);
        v.oval(0,-2,0,4.6,5.3,4.5,blue);
        v.oval(0,-.8,1,4.3,3.6,3.7,sky);
        v.oval(0,-6,0,4,1.96,4,cream);
      }
    });
    const forearm=link(body,v=>{
      if(hero){
        v.line([0,0,0],[0,-10,0],3.87,gold);
        v.line([-2,-2,3],[-2,-8,3],.9,lemon);
        v.box(0,-10,0,8,2,8,ochre);
        v.box(0,-12,0,8,2,8,lemon);
      }else v.line([0,0,0],[0,-12,0],1.92,skin);
    });
    const palm=part(body,0,0,0,v=>{
      v.oval(2,0,0,3.44,1.7,2.4,skin);
      for(let d=-1;d<=1;d++)v.line([3,0,d],[d?6:7,d,2*d],.86,peach);
      v.line([2,0,1],[4,3,2],1,peach);
    });
    const fist=hero&&s>0?part(body,0,0,0,v=>{
      v.oval(0,0,0,2.98,3.05,2.58,peach);
      v.line([-1,-1,2],[2,-1,2],.66,rose);
      v.line([-2,0,1],[-1,2,1],1.33,skin);
    }):null;
    return (swing,give,wave,jump,fall,look,t)=>{
      const shoulder=[1,24,s*8];
      let elbow,wrist,angle;
      const hold=fist&&!give;
      if(give){
        elbow=[12,hero?15:16,s*10];
        wrist=[hero?24:27,hero?16:21,s*4];
        angle=.06;
      }else if(hold){
        elbow=[-3,13,14];wrist=[6,20,13];
      }else if(wave&&s<0){
        const a=sin(t)*.29;
        elbow=[16,22,-4];wrist=[20+11*sin(a),34+11*(cos(a)-1),0];
        angle=1.35-a;
      }else if(hero){
        const a=look?1.06:jump?-.22:fall?-.44:1.09-swing*.78;
        const b=look?-1.31:jump?-.82:fall?-.41:.78-swing*.64;
        elbow=[3+5.25*cos(a)-9.32*sin(a),25-5.25*sin(a)-9.32*cos(a),-10];
        if(look)elbow=[-2,14,-12];
        wrist=[elbow[0]+13*cos(b),elbow[1]-13*sin(b),-10];
        angle=-b;
      }else{
        const a=wave?-1.88:fall?(s>0?-2.63:-.18):s>0?-1.53-swing*.78:-1.32+swing*.8;
        elbow=[1+12*cos(a-.11),24+12*sin(a-.11),s*11];
        wrist=[elbow[0]+10*cos(a+.12),elbow[1]+10*sin(a+.12),s*12];
        angle=a;
      }
      upperArm(shoulder,elbow);
      forearm(elbow,wrist);
      palm.visible=!hold;
      palm.position.fromArray(wrist);
      palm.rotation.set(wave&&s<0?1.37:0,0,angle||0,'ZXY');
      if(fist){fist.visible=!!hold;fist.position.fromArray(wrist);}
    };
  }
  const arms=signs.map(arm);
  const boat=part(body,0,0,0,v=>{
    v.fill(-10,0,-4,10,10,4,(x,y,z)=>{
      if(y>4&&abs(x)<11-y&&abs(z)<2)return z<0||x<0?0xfff9f1:0xe9ddee;
      if(y<=4 && abs(x)<7+y && abs(z)<=1.1+y*.69)return y===4?0xfff7db:x>y*2-4?0xffecdf:0xd9c7e5;
    });
  });
  const steps=[
    [39,-3,-.24],[24,0,-.04],[9,0,0],[-6,0,0],[-21,-1,.07],[-36,-4,.21],
    [-47,-11,.52],[-47,-24,.93],[-33,-29,1.12],[-9,-23,.79],[17,-17,.24],[36,-11,-.15]
  ];
  const bounce=[0,4,5,3,0,-3];
  return (frame,t)=>{
    const walk=frame<12,look=frame===13,jump=frame===14,fall=frame===15;
    const give=frame===16||frame===(hero?17:18),wave=frame>=19;
    const swing=walk?cos(frame*PI/6):jump?.78:fall?.95:0;
    const lift=(walk?-bounce[frame%6]:jump?-3:fall?1:-sin(t*2.85)*1.3)*96/237;
    const lean=look?(hero?-.52:-.17):walk?-.066:jump?-.08:fall?.035:give&&hero?-.11:0;
    const still=!(walk||jump||fall);
    nearLeg(walk?steps[frame]:jump?[28,-26,.07]:fall?[-23,-10,.45]:[-1,0,0],lift,still);
    farLeg(walk?steps[(frame+6)%12]:jump?[-43,-30,1.06]:fall?[21,-3,.11]:[1,0,0],lift,still);
    body.position.y=34+lift;
    body.rotation.z=lean;
    head.rotation.set(0,wave&&!hero?-1.32:-.24,look?-.19:give?-.11:-.012,'YZX');
    head.position.x=hero?(give?1:-1):0;
    hem.rotation.z=-lean*.87+(walk?swing*.035:fall?-.12:jump?-.085:0);
    if(bag)bag.rotation.z=-.16-lean*.7+swing*.084;
    const blink=!wave&&(t+(hero?.35:1.84))%4.65<.14;
    eyes[0].visible=!blink;eyes[1].visible=blink;
    smile.visible=wave&&!hero;
    boat.visible=frame===(hero?17:16);
    boat.position.set(30,hero?19:24,0);
    boat.rotation.z=0;
    for(const move of arms)move(swing,give,wave,jump,fall,look,(frame-19)*PI/4);
    return boat;
  };
}
