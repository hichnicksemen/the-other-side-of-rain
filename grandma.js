'use strict';

function buildGrandma(part) {
  const {sin,cos,abs,atan2,PI,sqrt}=Math;
  const skin=0xffd0ac, rose=0xf29382, peach=0xffdfbd, blush=0xffa586;
  const ivory=0xfff1de, pearl=0xfad8d7, seam=0xbd8f89;
  const navy=0x465180, sky=0x899fdb, blue=0x768bca;
  const yarn=0xffcb90, rib=0xe6a66f, wool=0xffdfae, knit=0xffedc2;
  const hair=0xb3a3b8, shade=0x76637c, streak=0xe0cbd2;
  const garnet=0x971234, red=0xe8203d, ruby=0xff3a42, scarlet=0xff7764;
  const leather=0x66383e, ink=0x392136, brass=0xe89b58, gold=0xffd787;
  const both=[-1,1];

  function legs(v) {
    for(const s of both) {
      const x=-s*2,z=s*6;
      v.line([x,6,z],[x*.5,36,z],4,skin);
      v.oval(x,12,z,4.2,3.8,4,blush);
      v.fill(x-4,4,z-4,x+4,13,z+4,(i,y,k)=>{
        const a=atan2(i-x,k-z);
        if((i-x)**2+(k-z)**2>16.5)return;
        return y===13||y===11?ivory:cos(10*a)>.23?pearl:ivory;
      });
      v.oval(x,13,z,4.6,1.3,4.6,pearl);
      v.oval(x,12,z,4.55,.9,4.55,ivory);
      v.box(x+3,1,z,13,2,8,ink);
      v.oval(x+3,2,z,8,1.8,4.9,ink);
      v.oval(x,4,z,4.6,3.5,4.6,leather);
      v.oval(x+6,3,z,5.3,2.4,4.5,leather);
      v.oval(x+3,6,z,3.6,1.7,3.4,ivory);
      v.oval(x+1,6,z,1.1,2.4,4.1,leather);
      v.box(x+1,5,z+4*s,2,2,1,brass);
      v.dot(x+1,6,z+4*s,gold);
      v.line([x+7,5,z-s],[x+8,5,z+s],.8,0xb67565);
    }
    // Складки расходятся от пояса, подол повторяет их изгибы.
    v.fill(-24,20,-24,24,71,24,(x,y,z)=>{
      const h=(y-23)/48;
      const u=x+2.4-5.3*h;
      const pleat=cos(14*atan2(u,z)+h*.72);
      const hem=y-22+Math.round(.76*pleat-.003*u*u);
      const r=20.7-11.2*h+pleat*(1-h*.82)-Math.min(1,Math.max(0,(y-44)/3))*2.36;
      if(hem<0||u*u+z*z*.87>r*r)return;
      if(hem===3||hem===4)return pleat<-.58?0xb6bad9:pearl;
      if(hem===0||pleat<-.84)return navy;
      if(pleat<-.45)return 0x667aba;
      return pleat>.3?sky:blue;
    });
  }

  function cardigan(v) {
    v.oval(7,21,0,5.6,8.5,6.6,skin);
    // Вязаная планка огибает вырез и расходится ниже пояса.
    v.fill(-16,-21,-19,23,21,19,(x,y,z)=>{
      const u=x-(y>0?y*.31:0), d=abs(z);
      const shoulder=y>12?sqrt(1-((y-12)/9)**2):1;
      const a=12.8+(y<0?-y*.133:1.55*sin(y*.19));
      const b=13.7+(y<0?-y*.147:.89*sin(y*.2));
      const angle=atan2(z,u);
      const cable=cos(angle*17+sin(y*.88)*.62);
      if(u*u/(a*a)+z*z/(b*b)>shoulder*shoulder+.019*cable)return;
      const gap=y>2?1+.51*(y-2):1.66-y*.13;
      if(u>0&&d<gap)return d>gap-1.1||cable<-.52?navy:blue;
      if(u<-7&&y<-1)return cos(15*angle)>.25?blue:sky;
      if(y<-17||u>0&&d<gap+2.5)return (y+z)%2?rib:yarn;
      if(cable>.53)return (y-x)%4?knit:wool;
      return cable<-.55?rib:yarn;
    });
    for(const s of both){
      v.line([3,18,s*9],[13,13,s*6],2.7,pearl);
      v.line([3,19,s*9],[14,14,s*6],2.4,ivory);
      v.oval(15,13,5*s,3.7,3.3,3.5,ivory);
      v.line([5,-18,15*s],[5,-10,15*s],.97,rib);
      v.box(1,-13,16*s,8,8,2,rib);
      v.box(1,-13,17*s,6,6,1,wool);
      v.box(1,-10,17*s,9,2,2,knit);
      for(let i=-1;i<=1;i++)v.box(1+i*2,-14,17*s,1,4,1,yarn);
      v.line([-9,3,7*s],[-13,-5,9*s],2.6,ivory);
      v.oval(-12,0,6*s,3.6,4.5,6.5,pearl);
      v.oval(-14,1,6*s,2.7,3.4,5.2,ivory);
      v.oval(-15,0,5*s,1.7,1.6,3.7,seam);
      v.line([-15,-2,3*s],[-18,-14,8*s],2.4,pearl);
      v.line([-17,-2,3*s],[-20,-13,8*s],1.3,ivory);
    }
    v.oval(-15,0,0,3.6,3.6,3.6,ivory);
    v.oval(18,12,0,2.6,2.8,2.3,leather);
    v.oval(19,12,0,2.3,2.3,1.9,brass);
    v.dot(21,13,0,gold);
    for(const [x,y,z] of [[15,5,4],[13,-3,5],[14,-10,5],[15,-17,6]]){
      v.oval(x,y,z,1.5,1.84,1.84,leather);
      v.dot(x+1,y+1,z,brass);
    }
  }

  function hairdo(v) {
    v.fill(-23,-13,-16,16,16,16,(x,y,z)=>{
      const wave=sin(y*1.17+.28*x-.013*x*x+.22*abs(z));
      const fall=cos(x*.69-.43*z);
      const cap=((x+2)/17)**2+((y-1.3)/14.6)**2+(z/15.3)**2;
      if(cap>1+.032*wave+.013*fall)return;
      const parting=9-.027*(z-3)**2+.8*cos(z*.45);
      if(x>0 && y<Math.min(parting,1.08*x-7.9+.068*(13-abs(z))))return;
      if(y<-8||wave<-.88&&y<6)return shade;
      if(y<-4||wave<-.67)return 0x98869f;
      if(y>11||y>6&&fall>.39||wave>.84&&y>2)return streak;
      return hair;
    });
    v.fill(-21,-14,-12,-6,5,12,(x,y,z)=>{
      const a=atan2(y+5,z);
      const r=cos(8*a+x*.52);
      if(((x+13)/8.5)**2+((y+5)/8.3)**2+(z/11.9)**2>1+.086*r)return;
      return y<-9||r<-.47?shade:r>.84?streak:hair;
    });
    for(const s of both) {
      v.line([9,10,7*s],[5,7,12*s],1.74,streak);
      v.line([6,7,12*s],[0,6,14*s],1.56,streak);
      v.line([4,8,12*s],[2,8,13*s],1,ivory);
      v.line([-3,8,13*s],[-7,6,13*s],1,streak);
      v.line([-7,-3,13*s],[-2,-6,12*s],1.68,shade);
      v.line([-6,-2,13*s],[-2,-4,13*s],1.1,hair);
      v.line([2,-6,12*s],[3,-2,13*s],1.46,hair);
      v.line([3,-2,13*s],[6,1,13*s],1.3,hair);
    }
  }

  function ribbon(v,s) {
    const p=(x,y,z)=>[x-12,y+1,s*(12+z)];
    for(let i=0;i<13;i++) {
      const a=i/12;
      const x=-19.5+7*a*a;
      v.oval(x,1,s*i,1.34,1.67,1.36,garnet);
      v.dot(x-1,2,i*s,ruby);
    }
    v.line(p(-1,0,0),p(-6,-7,-3),1.96,garnet);
    v.line(p(-1,1,1),p(-6,-6,-2),1.6,ruby);
    v.line(p(0,0,1),p(1,-7,0),2.02,garnet);
    v.line(p(0,0,2),p(0,-6,1),1.52,red);
    for(const k of both) {
      v.oval(...p(k*3,-k,1),3.7,3.6,2.64,garnet);
      v.oval(...p(k*4,-k+1,2),3.47,3.34,2,red);
      v.line(p(k*3,1-k,3),p(k*5,2-k,3),1.29,ruby);
      v.line(p(k*2,-k,4),p(k*4,1-k,4),.84,garnet);
      v.dot(...p(k*4,3-k,4),scarlet);
    }
    v.oval(...p(0,0,4),2.4,2.5,2.5,garnet);
    v.oval(...p(0,.5,5),1.9,1.7,1.8,red);
    v.dot(...p(0,1,7),scarlet);
  }

  function face(v) {
    v.oval(0,0,0,13.8,13,13.2,skin);
    v.oval(4,-4.5,0,10.36,8.45,11.9,skin);
    v.oval(8,-10,0,5,3.8,7.3,skin);
    for(const s of both) {
      v.oval(6,-6,s*5.5,6.6,5.5,6.5,skin);
      v.oval(8.7,-6.7,s*10.4,3.23,1.8,1.31,blush);
      v.line([9,-6,12*s],[8,-7,12*s],.72,rose);
      v.oval(-1,-5,12*s,3.3,4.05,2.68,blush);
      v.oval(0,-5,14*s,2,2,1,rose);
      v.oval(-1,-8,14*s,1.42,1.65,1.58,gold);
      v.dot(-1,-7,15*s,ivory);
      v.line([11,1,s*9],[13,2,s*6],.83,shade);
      v.line([13,2,s*6],[13,1,s*4],.85,shade);
      v.line([12,-4,8*s],[11,-4,10*s],.85,ink);
      v.line([13,-11,0],[13,-11,s*2],.79,0xb94f59);
      v.line([13,-10,s*3],[12,-10,s*5],.86,0x923f4a);
      v.dot(12,-9,s*6,0xb94f59);
    }
    v.oval(14,-6,0,2.68,2.13,2,blush);
    v.oval(15,-5,0,1.8,1.47,1.7,peach);
    hairdo(v);
    for(const s of both) {
      ribbon(v,s);
      // Оправа изогнута по форме лица. За ней остаётся место для век.
      const lens=a=>[12.6+2.4*cos(a),-3.85+3.89*sin(a),s*(8.4-3.85*cos(a))];
      for(let i=0;i<26;i++) {
        const a=i*PI/13;
        v.line(lens(a),lens(a+PI/13),.74,sin(a)>-.48?0x794139:0xe49b57);
      }
      v.line([15,-3,4*s],[15,-3,0],.85,0xab6443);
      v.line([10,-3,12*s],[0,-3,s*14],.82,leather);
      v.box(10,-3,12*s,2,2,2,brass);
      v.dot(10,-2,s*13,gold);
      v.dot(13,0,s*7,gold);
    }
  }

  function eyes(v) {
    for(const s of both) {
      v.oval(12,-3,s*8,1.87,2.72,2.56,ivory);
      v.oval(13,-3.5,s*8.45,1.46,2.41,1.78,ink);
      v.line([11,-2,s*10],[13,-1,7*s],.93,ink);
      v.dot(13,-5,s*9,0x783c3a);
      v.dot(14,-3,s*9,ivory);
    }
  }

  function sleeve(v,s) {
    const end=[13,-11,s*8];
    v.line([0,0,0],end,5.32,yarn);
    v.oval(0,0,0,6.6,6.4,5.89,wool);
    for(let i=0;i<7;i++) {
      const x=2*i,y=-1.63*i,z=1.19*s*i;
      v.oval(x,y,z,5.64,5.67,5.52,i%3?wool:yarn);
      for(const j of both) {
        v.line([x-1,y+1,z+j*5.4],[x+1,y,z+j*5.4],1.02,i%2?knit:rib);
      }
    }
    v.oval(...end,5.89,5.23,5.73,yarn);
  }

  function forearm(v,s) {
    for(let i=0;i<13;i++) {
      const y=-i*.29,z=i*.42*s;
      const r=i>8?4.12:5.53-i*.17;
      v.oval(i,y,z,2.75,r,r,i>8?(i%2?rib:wool):(i%3?yarn:wool));
    }
    v.oval(9,-2.5,4*s,1.7,5.1,4.89,yarn);
    v.oval(11,-3,5*s,1.3,4.8,4.6,wool);
    v.line([13,-4,5*s],[18,-4,6*s],2.48,skin);
    v.oval(18,-4.5,6*s,4.54,2.7,3.63,skin);
    v.line([17,-4,5*s],[20,-2,4*s],1.4,blush);
    v.line([19,-2,4*s],[22,-1.7,3*s],1.19,skin);
    for(let i=0;i<4;i++) {
      const x=[25,26,25,23][i],z=(3+i*2)*s;
      v.line([19,-5,z],[x,-4.6-i*.31,z],1.11,blush);
      v.line([20,-5,z],[x,-4-i*.38,z],.97,skin);
    }
  }

  part(null,0,0,0,legs);
  const torso=part(null,2,68,0,cardigan);
  const head=part(torso,10,36,0,face);
  const look=part(head,0,0,0,eyes);
  const arms=both.map(s=>{
    const arm=part(torso,4,14,s*12,v=>sleeve(v,s));
    const hand=part(arm,13,-11,8*s,v=>forearm(v,s));
    return {arm,hand,s};
  });

  return (frame,t)=>{
    const breath=sin(t*2.45), lift=sin(t*2.45-.48);
    const reach=frame===1?.018:frame===0?-.009:0;
    torso.position.y=68+.39*breath;
    torso.rotation.z=-.035+.014*breath;
    head.rotation.z=-.155+.022*lift;
    head.rotation.y=-.24+.029*sin(t*.91);
    look.visible=frame!==2;
    for(const {arm,hand,s} of arms) {
      arm.rotation.z=-s*.093+reach+.033*lift;
      arm.rotation.y=-.026*s+.043;
      hand.rotation.z=.093+.035*sin(2.45*t-.9)-.014*s;
      hand.rotation.y=.176*s+.054;
    }
  };
}
