'use strict';

function makeWonders(scene,level,past) {
  if(level!==0 && !(level===2&&!past) && !(level===3&&past) && !(level===4&&past))
    return ()=>{};
  const T=THREE;
  const {sin,cos,PI}=Math;
  const batches=[];
  const tint=new T.Color(),body=new T.Object3D(),part=new T.Object3D();
  // Все отпечатки, лепестки или взмахи одного вида рисуем за один проход.
  function copies(count,build) {
    const source=new T.Group();
    const kit=Harbour.kit(source);
    build(kit);
    kit.finish();
    const {geometry,material}=source.children[0];
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.frustumCulled=false;
    mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batches.push(mesh);
    scene.add(mesh);
    return (at,color=0xffffff)=>{
      mesh.setMatrixAt(mesh.count,at);
      mesh.setColorAt(mesh.count++,tint.set(color));
    };
  }
  function place(x,y,z,size,rx=0,ry=0,rz=0){
    body.position.set(x,y,z);
    body.scale.setScalar(size);
    body.rotation.set(rx,ry,rz,'YXZ');
    body.updateMatrix();
    return body.matrix;
  }
  function hinge(angle,side,fold=0){
    part.rotation.set(0,(side<0?PI:0)+side*fold,angle);
    part.updateMatrix();
    return part.matrix.premultiply(body.matrix);
  }
  let emit,signal,resetEffect;
  let started=-Infinity;

  if(level===0){
    // Стоит попрощаться с Рыжим, и по мостовой к луже побежит свет.
    const paw=copies(9,({box})=>{
      box(0,-.072,0,.149,.061,.024,0xffc867);
      box(0,-.044,0,.094,.069,.025,0xffdf8b);
      for(const s of [-1,1]){
        box(s*.051,-.099,0,.058,.042,.024,0xffd789);
        box(s*.109,.029,0,.043,.058,.017,0xffe698);
        box(s*.039,.088,0,.044,.059,.017,0xfff1b8);
      }
    });
    const halo=new T.InstancedMesh(new T.IcosahedronGeometry(.218),new T.MeshBasicMaterial({
      blending:T.AdditiveBlending,transparent:true,opacity:.18,color:0xff9f3c,depthWrite:false
    }),9);
    halo.frustumCulled=false;
    scene.add(halo);
    batches.push(halo);
    const stars=copies(18,({box})=>{
      box(0,0,0,.111,.032,.031,0xffd58f);
      box(0,0,0,.033,.145,.032,0xfff8b5);
    });
    signal=j=>!!j.dialog.length&&j.near()?.name==='cat';
    emit=t=>{
      for(let i=0;i<9;i++){
        const a=t-started-i*.177;
        if(a<0||a>1.86)continue;
        const x=-4.89+i*.478, z=.42+sin(i*.378)*.69+(i%2?.127:-.127);
        const size=ease(a/.14)*(1-ease((a-1.11)/.75));
        paw(place(x,.118+.041*size,z,size*1.19,-.414,.09,-1.47+.31*cos(i*.378)));
        halo.setMatrixAt(halo.count++,place(x,.104,z,size));
        for(const s of [-1,1]) {
          const u=a-.155-(s+1)*.178;
          if(u<0||u>.92)continue;
          stars(place(x+.112*s+.067*sin(6*u+i),.118+u*.44,z+.068*s,.81*sin(PI*u/.92),0,u,.3*s));
        }
      }
    };
  }
  if(level===2){
    // Каждое приземление встряхивает свою ветку. Лепестки продолжают падать
    // и после того, как Ася перепрыгнула на следующую.
    const petal=copies(156,({box})=>{
      box(0,0,0,.092,.069,.038,0xfffaf3);
      for(const s of [-1,1])box(s*.025,.042,0,.043,.039,.037,0xfff3ef);
      box(0,-.043,0,.048,.045,.032,0xff88a2);
    });
    const highlights=copies(39,({box})=>{
      box(0,0,0,.153,.022,.038,0xffdf95);
      box(0,0,0,.023,.163,.039,0xffffda);
    });
    const branches=[];
    signal=j=>j.flags.tree&&typeof j.floor==='number'?j.floor:-1;
    emit=(t,j,player,landed)=>{
      if(landed){
        const p=j.objects(false).floors[j.floor];
        const sign=p.x<650?-1:1;
        branches[j.floor]={start:t,x:worldX(p.x)+sign*(p.w/200+.08),y:player.y,sign};
      }
      for(const branch of branches){
        if(!branch||t-branch.start>2.65)continue;
        for(let i=0;i<52;i++){
          const a=t-branch.start-(i%10)*.021;
          if(a<0||a>2.45)continue;
          const angle=i*2.399;
          const drift=sin(angle)*1.91+branch.sign*.32;
          const x=branch.x+drift*(1-Math.exp(-a*3.1))+.36*sin(angle+4*a)*a;
          const wind=.84*cos(angle)*sin(a*1.39)+.24*sin(4*a+i);
          const z=drift*branch.sign<0?-.18-Math.abs(wind):wind-.08;
          const y=branch.y+.092+a*(1.68+sin(i*4.77)*1.12)-1.54*a*a;
          const size=(.954+.398*cos(i))*ease(a/.1)*ease(y/.34)*ease((2.45-a)/.49);
          if(size<.001)continue;
          petal(place(x,y,z,size,angle+4*a,2.7*a+i,angle-3*a),i%3?0xff99c7:0xffefd5);
          if(i%4===0)highlights(place(x+.107,y+.073,z,size*(.58+.45*sin(a*12+i)),0,.284,a*.6));
        }
      }
    };
    resetEffect=()=>{branches.length=0;};
  }
  if(level===3){
    const white=0xffefcf,blue=0x493654;
    const gull=copies(5,({box})=>{
      box(0,0,0,.171,.143,.383,white);
      box(0,.076,.172,.158,.152,.176,0xfffdda);
      box(0,.053,.299,.082,.061,.099,0xffaa41);
      box(0,-.009,-.224,.175,.057,.134,white);
      for(const s of [-1,1])box(.075*s,.094,.206,.029,.036,.047,blue);
    });
    const wing=copies(10,({rod,point})=>{
      rod(point(.065,0,0),point(.271,.044,-.039),.103,white);
      rod(point(.271,.044,-.039),point(.464,.016,-.11),.074,white);
      rod(point(.464,.016,-.11),point(.602,-.044,-.189),.051,blue);
    });
    const perches=[[2.93,2.58],[3.589,2.57],[4.76,2.583],[6.24,3.239],[7.095,3.239]];
    signal=j=>!!j.flags.power;
    emit=(t,j)=>{
      for(let i=0;i<perches.length;i++){
        const [px,py]=perches[i];
        const a=j.flags.power?Math.max(0,t-started-i*.117):0;
        if(a>3.74)continue;
        const fly=ease(a/.324);
        const x=px-a*(2.21+i*.201)+.167*sin(a*4);
        const y=py+fly*(.762+.216*sin(a*5+i))+a*(.24+i*.072)+.169*a*a;
        const z=-6.721+Math.min(4.85,a*2.416)+.226*sin(4*a+i);
        const flap=.72*sin(a*14.34-i*.68);
        gull(place(x,y,z,(.862+.088*cos(i))*ease((3.74-a)/.37),-.235*fly,-.83+.197*sin(3*a+i),.136*fly));
        for(const s of [-1,1])wing(hinge(flap*fly,s,(1-fly)*1.321));
      }
    };
  }
  if(level===4){
    // Книги вспархивают с правой полки и перелетают на левую.
    const leaf=copies(6,({box})=>{
      box(.199,-.044,0,.404,.031,.489,0x743c5e);
      box(.193,0,0,.374,.066,.452,0xffefb8);
      box(.186,.042,0,.359,.023,.451,0xfff8df);
      for(let i=0;i<4;i++)box(.174,.057,.121-.065*i,.196+.042*sin(i),.013,.019,0x995852);
      box(.028,.057,.017,.041,.021,.452,0xe96259);
    });
    const spark=copies(42,({box})=>box(0,0,0,.047,.048,.047,0xffd577));
    signal=j=>!!j.flags.pipe;
    emit=t=>{
      for(let i=0;i<3;i++){
        const a=t-started-i*.346;
        if(a<0||a>3.58)continue;
        const f=ease(a/3.58),rise=sin(PI*a/3.58);
        const x=5.748-11.467*f, y=2.156+.479*i+rise*(.933+.388*sin(a*4.755+i));
        const z=-3.45+rise*(2.76-.313*i);
        const flap=.416+.541*cos(a*11.74-i);
        const size=.98*ease(a/.27)*ease((3.58-a)/.38);
        place(x,y,z,size,.454+.199*sin(a*4),-.317+.279*cos(3*a),-.151*cos(6*a));
        for(const s of [-1,1])leaf(hinge(flap,s));
        for(let k=0;k<14;k++){
          const p=(a*1.52+k*.618)%1;
          spark(place(x+.291*sin(k)+p*1.56,y-.727*p+.117*cos(k*8),z+.29*cos(k),size*sin(PI*p),p*4,p*9));
        }
      }
    };
  }

  let previous,owner,clock=-Infinity;
  return (t,j,player)=>{
    for(const mesh of batches)mesh.count=0;
    const value=signal(j);
    const reset=owner!==j||t<clock||j.flags.home||j.movie?.type==='travel';
    if(reset){
      started=-Infinity;
      resetEffect?.();
      previous=value;
      owner=j;
    }
    const here=j.past===past&&!j.movie&&!j.flags.home;
    const triggered=here&&(level===0?previous&&!value:level===2?previous<0&&value>=0:!previous&&value);
    if(triggered)started=t;
    if(level===3 || t-started<4.4)emit(t,j,player,triggered);
    previous=value;
    clock=t;
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible){
        mesh.instanceMatrix.needsUpdate=true;
        if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      }
    }
  };
}
