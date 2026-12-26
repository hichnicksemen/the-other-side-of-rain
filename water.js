'use strict';

// Камеры стоят по разные стороны уровня воды. Два буфера глубины позволяют
// сохранить перед лужей настоящие силуэты ног, перил и других предметов.
function createWater(renderer) {
  const T=THREE;
  const targets=[0,1,2].map(()=>new T.WebGLRenderTarget(1,1,{
    magFilter:T.NearestFilter,minFilter:T.NearestFilter,
    colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  }));
  const uniforms={
    now:{value:targets[0].texture},then:{value:targets[1].texture},
    nearDepth:{value:targets[0].depthTexture},farDepth:{value:targets[1].depthTexture},
    blue:{value:Harbour.textures.blueStone},sun:{value:Harbour.textures.sunStone},
    ordinary:{value:targets[2].texture},
    eye:{value:new T.Vector3()},toWorld:{value:new T.Matrix4()},
    puddle:{value:new T.Vector4()},gate:{value:new T.Vector2()},
    reveal:{value:1},rain:{value:1},level:{value:0},flood:{value:0},wet:{value:1},
    clock:{value:0},girl:{value:new T.Vector3()},car:{value:0},
    splash:{value:10},ring:{value:new T.Vector2()},submersion:{value:0},
    resolution:{value:new T.Vector2()}
  };
  const shader=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
    varying vec2 screen;
    varying vec3 ray;
    uniform mat4 toWorld;
    void main() {
      screen=uv;
      ray=(toWorld*vec4(position.xy,1.,1.)).xyz;
      gl_Position=vec4(position.xy,0.,1.);
    }`,
    fragmentShader:`
    uniform sampler2D now,then,blue,sun,nearDepth,farDepth,ordinary;
    uniform float reveal,rain,level,flood,wet;
    uniform vec4 puddle;
    uniform vec2 gate;
    uniform vec3 eye,girl;
    uniform vec2 resolution,ring;
    uniform float clock,car,splash,submersion;
    varying vec2 screen;
    varying vec3 ray;
    float hash(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float depth(float d){return (.06*245.)/(245.-d*(245.-.06));}
    float shadow(vec2 p,vec2 size){vec2 d=p/size;return exp(-dot(d,d));}
    float stripe(float d,float w){return 1.-smoothstep(w*.27,w,abs(d));}
    vec3 surface(vec2 p,float past,vec3 mirrored,float edge) {
      // Камни сохраняют свой масштаб в мире при поворотах камеры.
      vec2 uv=vec2(p.x/4.5,p.y*.45+pow(max(0.,p.y),2.)*.108);
      vec3 ground=mix(texture2D(blue,uv).rgb,texture2D(sun,uv).rgb,past);
      float glitter=hash(floor(p*vec2(15.,23.)));
      float fleck=hash(floor(p*vec2(7.,15.)));
      if(level<.5){
      vec2 lamp=p-mix(vec2(4.71,-2.),vec2(6.95,-4.48),past);
      float beam=shadow(lamp,vec2(.26+abs(lamp.y)*.055,4.1));
      beam+=shadow(p+vec2(4.65,.17),vec2(.52,3.8));
      beam+=past*shadow(p-vec2(car+3.46,-3.04),vec2(.47,3.8));
      ground*=.86+fleck*.21;
      ground+=vec3(.93,.43,.105)*beam*(.17+.9*step(.61,glitter));
      ground*=1.-.53*shadow(p-vec2(4.63,-2.46),vec2(1.63,.66))*(1.-past);
      ground*=1.-.56*shadow(p-vec2(car,-3.34),vec2(2.94,1.21))*past;
      ground*=1.-.52*shadow(p-vec2(6.19,-.94),vec2(1.48,.81));
      ground*=1.-.42*shadow(p+vec2(5.,1.05),vec2(2.6,1.11));
      }else{
        float streak=pow(max(0.,cos(p.x*1.72)),10.);
        ground+=vec3(.39,.17,.035)*streak*step(.5,glitter);
        if(level==1.)ground=mix(ground,ground.bgr,.17);
        if(level==2.)ground+=vec3(.075,.0,.04);
        if(level==3.)ground*=vec3(.95,.95,.90);
        if(level==4.){
          float seam=step(.93,fract(p.x*1.85));
          float grain=hash(vec2(floor(p.x*92.),floor(p.y*1.26)));
          vec3 board=mix(vec3(.24,.17,.20),vec3(.54,.32,.20),past);
          ground=mix(ground,board*(.91+.28*grain-.47*seam),.73);
        }
        if(level==5.)ground*=vec3(.7,.82,.98);
      }
      vec2 feet=p-girl.xz;
      ground*=1.-.64*shadow(feet,vec2(.42,.27))*exp(-abs(girl.y)*2.);
      float sparkles=step(.987,hash(floor(p*vec2(12.,17.))));
      ground+=sparkles*vec3(.28,.11,.14);
      vec2 cell=p/vec2(.61,.7);
      float seed=hash(floor(cell));
      float bloom=shadow(fract(cell)-.26-.48*vec2(seed,fract(seed*32.)),vec2(.115,.049));
      vec3 water=mix(mirrored,vec3(.20,.20,.43),.12);
      water+=vec3(.18,.125,.026)*max(0.,mirrored.r-.45)*(1.-past);
      water+=vec3(.10,.18,.21)*step(.972,glitter)*(.33+.3*sin(30.*p.y+clock*2.7))*(1.-submersion);
      float slope=1.-smoothstep(.0,.015,abs(edge));
      float light=step(.52,fleck)*.52+.20;
      float f=1.-smoothstep(-.012,.012,edge);
      vec3 color=mix(ground,water,f);
      color+=vec3(.42,.66,.72)*slope*light;
      // Лепестки собираются у кромки, на середине остаются редкие одиночные.
      if(seed>mix(.65,.975,smoothstep(.03,.38,-edge)) && bloom>.17){
        color=mix(mix(vec3(.82,.37,.59),vec3(1.,.79,.9),bloom),color,submersion);
      }
      // Кольца от дождя, шагов и прыжка.
      vec2 tile=p*1.35;
      float a=hash(floor(tile));
      float age=fract(clock*1.3+a*20.);
      float r=length(fract(tile)-.3-.35*vec2(a,fract(a*24.)));
      float drops=stripe(r-.28*age,.027)*(1.-age)*step(.61,a)*(1.-past)*rain;
      float walk=stripe(distance(ring,p)-splash*1.45,.036)*max(0.,1.-splash);
      color+=vec3(.57,.84,1.)*(drops*.51+walk*.86)*(1.-submersion);
      float d=distance(p,gate);
      float pulse=fract(clock*.73);
      float loop=stripe(d-.75*pulse,.025)*(1.-pulse*pulse);
      loop+=stripe(d-.64,.027)*.47;
      color+=vec3(.14,.86,1.)*(loop+.52*exp(-d*d*4.))*(1.-submersion)*wet*reveal;
      return color;
    }
    void main() {
      vec2 st=screen;
      vec2 back=vec2(st.x,1.-st.y);
      float past=step(eye.y,0.);
      float h=abs(eye.y);
      float dir=ray.y*(1.-2.*past);
      float distanceToFloor=h/max(.00001,-dir);
      vec2 p=eye.xz+ray.xz*distanceToFloor;
      vec2 pool=(p-puddle.xy)/puddle.zw;
      float edge=pow(abs(pool.x),2.6)+pow(abs(pool.y),2.8)-1.;
      edge+=.021*sin(p.x*5.7+p.y*11.)+.056*sin(p.x*2.12-p.y*6.53);
      edge+=.012*sin(clock*1.42+18.*p.x+12.*p.y)+.043*(hash(floor(p*9.))-.5);
      edge-=submersion*8.;
      if(level>.5 && wet==0.)edge=1.;
      vec3 a=sRGBTransferOETF(texture2D(now,st)).rgb;
      vec3 b=sRGBTransferOETF(texture2D(then,back)).rgb;
      vec3 color=mix(a,b,past);
      float z=depth(mix(texture2D(nearDepth,st).r,texture2D(farDepth,back).r,past));
      if(dir<0. && p.y> (level<.5?-5.68:-12.) && z+.0003>=distanceToFloor){
        float row=floor(st.y*resolution.y);
        float wave=sin(row*.42+clock*3.2)+.78*sin(row*.15-clock*3.9);
        float froth=hash(vec2(floor(row/2.),floor(clock*7.)));
        vec2 shift=vec2(wave*(.36+froth*.53)+step(.954,froth)*1.6, .29*wave)/resolution;
        float rd=distance(p,ring);
        shift+=vec2(.002,.003)*sin(27.*(rd-splash*1.86))*exp(-abs(rd-1.6*splash)*3.);
        shift*=1.+submersion*.80;
        vec3 reflected=sRGBTransferOETF(past>.5 ? texture2D(now,st+shift) : texture2D(then,back+shift)).rgb;
        if(reveal>0. && reveal<1.){
          vec3 ordinaryView=sRGBTransferOETF(texture2D(ordinary,back+shift)).rgb;
          float d=distance(p,gate)-reveal*8.;
          reflected=mix(reflected,ordinaryView,smoothstep(-.18,.18,d));
          reflected+=vec3(.23,.68,.9)*stripe(d,.055)*sin(reveal*3.14159);
        }
        color=surface(p,past,reflected,edge);
      }
      if(flood>0. && dir<0. && past<.5){
        float dist=(h-flood)/(-dir);
        vec2 s=eye.xz+dist*ray.xz;
        if(z>=dist && s.y>-.77 && s.y<7.){
          float glint=hash(floor(s*vec2(4.,38.)));
          float ripple=sin(21.*s.y+3.*clock+3.*s.x);
          float edgeFade=smoothstep(-.77,-.49,s.y)*smoothstep(0.,.16,flood);
          float open=1.-smoothstep(.75,1.17,length(pool));
          vec3 tint=vec3(.105,.32,.56)+step(.92,glint)*vec3(.32,.43,.48)*(.65+.35*ripple);
          color=mix(color,tint,edgeFade*(.57-.42*open));
        }
      }
      // На самой границе эпох видны оба горизонта, даже когда луч параллелен воде.
      float horizon=1.-smoothstep(.001,.21,h);
      vec3 skyline=mix(b,a,smoothstep(-.006,.006,ray.y));
      color=mix(color,skyline,horizon);
      color+=vec3(.28,.81,.97)*horizon*exp(-abs(ray.y)*64.);
      color*=1.-.135*pow(length((st-.5)*1.45),3.);
      gl_FragColor=vec4(color,1.);
    }`
  });
  const scene=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
  function resize(w,h){
    if(uniforms.resolution.value.equals(new T.Vector2(w,h)))return;
    targets.forEach(t=>t.setSize(w,h));
    uniforms.resolution.value.set(w,h);
    renderer.setSize(w,h,false);
  }
  function draw(worlds,j,t,player,carX,drop,submersion,yaw) {
    const [present,past]=worlds;
    const reveal=j.reveal??1;
    const pool=j.water();
    const x=pool?worldX(pool[0]):0;
    const opening=j.level===1?ease((j.time-j.pour)/1.17):1;
    const radius=pool ? (.95+3.46*j.rain)*opening : 0;
    const flood=j.level===4 ? .53*(1-ease((j.time-j.repaired)*.75)*Number(!!j.flags.pipe)) : 0;
    uniforms.flood.value=flood*(1-submersion);
    uniforms.gate.value.set(j.level?x:-1.06,j.level?.99:.53);
    uniforms.wet.value=pool?opening:0;
    uniforms.puddle.value.copy(poolShape(j,radius,submersion,player.x));
    uniforms.reveal.value=reveal;
    uniforms.level.value=j.level;
    uniforms.rain.value=j.level===4?0:j.rain;
    uniforms.eye.value.copy(present.cam.position);
    renderer.setRenderTarget(targets[0]);
    renderer.render(present.scene,present.cam);
    // У сухого водостока и погасшего маяка пока нечему отражаться.
    const reflection=pool||j.flags.home?targets[1]:targets[0];
    uniforms.then.value=reflection.texture;
    uniforms.farDepth.value=reflection.depthTexture;
    if(reflection===targets[1])renderer.setRenderTarget(reflection);
    if(j.flags.home){
      present.cast.reflection(j,t,yaw,true);
      renderer.render(present.scene,past.cam);
      present.cast.reflection(j,t,yaw,false);
    } else if(pool&&reveal>0) renderer.render(past.scene,past.cam);
    else if(pool) renderer.render(present.scene,past.cam);
    if(reveal>0 && reveal<1.) {
      renderer.setRenderTarget(targets[2]);
      renderer.render(present.scene,past.cam);
    }
    uniforms.clock.value=t;
    uniforms.girl.value.set(player.x,player.y,player.z);
    uniforms.car.value=carX;
    uniforms.ring.value.set(drop.x,drop.z);
    uniforms.splash.value=t-drop.t;
    uniforms.submersion.value=submersion;
    // Без смещения восстанавливаем направление луча для каждого пикселя.
    uniforms.toWorld.value.extractRotation(present.cam.matrixWorld)
      .multiply(present.cam.projectionMatrixInverse);
    renderer.setRenderTarget(null);
    renderer.render(scene,flat);
  }
  return {draw,resize};
}

function poolShape(j,radius,submersion=0,playerX=0) {
  const shape=new THREE.Vector4();
  if(j.flags.home)return shape.set(-3.56,2,4.29,2.72);
  if(!j.level)return shape.set(.38,1.98,4.53,2.85);
  const cx=j.water() ? worldX(j.water()[0]) : 0;
  const w=Math.min(1,radius+submersion);
  return shape.set(cx+(playerX-cx)*submersion,1.97,Math.max(.05,radius+2*submersion),.08+2.67*w);
}
