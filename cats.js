'use strict';

const makeVoxelCat=(()=>{
  const T=THREE;
  const {sculpt,ink}=voxelArt;
  const fade={value:1};
  const material=ink(false,fade,false),border=ink(true,fade,false);
  const red=0xe9783c, rust=0xab4633, dark=0x773245, amber=0xffac57;
  const cream=0xffedc4, peach=0xf8b78c, pupil=0x311e32, nose=0xd56a70;

  function head(closed) {
    return sculpt(({oval,dot:put})=>{
      oval(0,0,0,8.7,7.3,7.3,(x,y,z)=>{
        const a=Math.abs(x);
        if(y< -3 || z>3 && a<2-y*.66)return cream;
        if(y>1 && (x===0 || a===Math.round(1+y*.4)))return rust;
        if(a>5 && (y===0 || y===-2) && z<4)return rust;
        return z< -2?0xc85530:y>4?amber:red;
      });
      oval(0,-3,6,5.1,3.3,3,cream);
      for(const s of [-1,1]){
        // Розовая раковина внутри уха и рыжая кайма по краю.
        for(let y=3;y<=11;y++){
          const w=Math.ceil((11-y)*.74);
          for(let x=8-w;x<=8;x++)for(let z=-2;z<=2;z++){
            if(y>8 && Math.abs(z)>1)continue;
            const inside=x<8 && x>8-w && y>4 && z>0;
            put(s*x,y,z,inside?(z===2?0xffa690:nose):z<0||y===11?rust:red);
          }
        }
        oval(s*4,0,5.6,2.4,1.9,1.6,amber);
        if(closed){
          for(let a=2;a<=6;a++)put(s*a,a===2||a===6?0:-1,a===6?6:7,pupil);
        }else{
          oval(s*4,0,6.6,1.94,1.94,1.25,pupil);
          put(s*5,1,7,pupil);
          put(s*4,-1,7,0xa9d677);
          put(s*5,0,7,0x67965f);
          put(s*4,1,7,0xfff9d1);
        }
        put(s*2,-4,9,dark);put(s,-4,9,dark);
        put(s,-2,9,nose);put(s*3,-3,8,0xc58263);
        for(let a=5;a<=11;a++){
          put(s*a,-2,8,peach);
          put(s*a,-4-Math.floor((a-5)/4),7,peach);
        }
      }
      put(0,-2,9,nose);put(0,-3,9,pupil);
    });
  }

  function body(asleep) {
    return sculpt(({oval})=>{
      const striped=(x,y,z)=>{
        if(y<3)return dark;
        if(y<6 && Math.abs(x)<6)return peach;
        const band=Math.round(z-.33*y+32)%6;
        if(band<2 && y>7+Math.abs(x)*.25)return rust;
        return y<8?0xc95533:band===2?0xff984d:red;
      };
      oval(0,asleep?9:10,-4,8.9,asleep?8.7:10.4,11.3,striped);
      if(!asleep) {
        oval(0,16,1,7.7,10.3,9,striped);
        oval(0,21,5,7.5,9,7.7,(x,y,z)=>{
          if(z>6 && Math.abs(x)<(y-10)*.42)return y<17?peach:cream;
          return y>23?0xc55432:red;
        });
      }
      for(const s of [-1,1]){
        oval(s*5.6,7.3,-4.7,4.7,7.45,7.4,(x,y,z)=>{
          if(y<3)return rust;
          const a=Math.round(y-.27*z);
          return a===7||a===11||a===12?rust:a===13?amber:red;
        });
        oval(s*6,2,1.4,3.1,2.2,5.9,peach);
        if(!asleep){
          oval(s*3.5,10,7,2.65,8.9,3.3,(x,y)=>{
            if(y<6)return peach;
            return y===9||y===10||y===13?rust:red;
          });
        }
        oval(s*3.5,2,9,3,2.2,4.6,(x,y,z)=>y<1?dark:z>=12&&Math.abs(x)%2?peach:cream);
      }
    });
  }

  function tail(asleep) {
    return sculpt(({oval})=>{
      const path=[[0,5,-12],[4,3,-16],[9,3,-15],[12,3,-10],[12,3,-4],[11,3,0],
        asleep?[9,3,5]:[10,4,3],asleep?[7,3,8]:[8,5,4]];
      for(let i=0;i<path.length-1;i++){
        const [x,y,z]=path[i], [u,v,w]=path[i+1];
        for(let k=0;k<6;k++){
          const t=k/6, r=i<5?2.63:2.24;
          const c=i===6?cream:(6*i+k)%10<4?rust:red;
          oval(x+(u-x)*t,y+(v-y)*t,z+(w-z)*t,r,r,r,c);
        }
      }
    });
  }

  const shapes=[];
  let eyesClosed,eyesOpen;
  return function makeCat(scene,x,y,z,h,asleep=false,mirror=false) {
    const model=shapes[+asleep]??={body:body(asleep),tail:tail(asleep)};
    eyesClosed??=head(true);
    if(!asleep)eyesOpen??=head(false);
    const cat=new T.Group();
    cat.name=asleep?'Рыжий спит':'Рыжий';
    const scale=h/42;
    cat.scale.set(mirror?-scale:scale,scale,scale);
    cat.position.set(x,y+scale*.5,z);
    cat.rotation.y=mirror?1.27:-1.27;
    scene.add(cat);
    function part(shape) {
      const mesh=new T.Mesh(shape,material);
      mesh.add(new T.Mesh(shape,border));
      cat.add(mesh);
      return mesh;
    }
    const coat=part(model.body),curl=part(model.tail),face=part(eyesClosed);
    const phase=x*3+z;
    let response=-10,near=false;
    function update(t,called=false) {
      if(called && !near)response=t;
      near=called;
      const age=t-response;
      const listen=age<1.38?Math.sin(age*Math.PI/1.38):0;
      const u=t+phase;
      const breath=Math.sin(u*(asleep?2.43:2.84));
      coat.scale.y=1+.016*breath;
      curl.rotation.y=.045*Math.sin(u*1.48)+listen*.065;
      face.geometry=face.children[0].geometry=asleep || (t+Math.abs(phase))%4.6<.14?eyesClosed:eyesOpen;
      face.position.set(0,(asleep?7.3:30)+.27*breath+listen*.86,asleep?8:6.7);
      face.rotation.set((asleep?.09:-.069)+.019*breath-.12*listen,
        (asleep?1.09:.48)+.09*Math.sin(u*.87)+listen*.2,.04*Math.sin(u*.63)+.14*listen);
    }
    update(0);
    return update;
  };
})();
