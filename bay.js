'use strict';

window.createBay=(()=>{
  const T=THREE;
  const models=[];
  const sea=-2.9, eye=1.35;
  const cos=Math.cos,sin=Math.sin,tau=Math.PI*2;
  const point=(u,v,d)=>{
    const k=(d+9.5)/66.5;
    return new T.Vector3(((u-427)/12.7-4)*k,eye+((225-v)/13.4-2.6-eye)*k,-d);
  };
  const atSea=v=>66.5*(eye-sea)/(eye+2.6+(v-225)/13.4)-9.5;

  // На месте маяка, луча и лодки продолжаем небо, склон и воду.
  // Их собственные модели могут смещаться относительно берега.
  function backdrop(texture,past) {
    const canvas=document.createElement('canvas');
    canvas.width=679;canvas.height=258;
    const c=canvas.getContext('2d');
    c.drawImage(texture.image,0,0);
    const pixels=c.getImageData(0,0,679,258);
    const data=pixels.data;
    const mix=(x,y,a,b,t)=>{
      for(let i=0;i<3;i++)data[(y*679+x)*4+i]=data[a*4+i]*(1-t)+data[b*4+i]*t;
    };
    if(!past){
      for(let x=423;x<679;x++){
        const lo=Math.floor(80-(x-423)*.142),hi=Math.ceil(91+(x-423)*.146);
        const sky=Math.min(x,578);
        for(let y=lo;y<=hi;y++){
          const top=679*Math.floor(79-(sky-423)*.142)+sky;
          mix(x,y,top,679*(hi+1)+x,(y-lo)/(hi-lo));
        }
      }
    }else{
      for(let y=195;y<=246;y++)for(let x=347;x<390;x++)
        mix(x,y,y*679+693-x,y*679+779-x,(x-347)/43);
    }
    for(let y=65;y<=141;y++)for(let x=412;x<=436;x++)
      mix(x,y,679*y+411,679*y+437,(x-412)/24);
    c.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(canvas);
    map.magFilter=map.minFilter=T.NearestFilter;
    map.colorSpace=T.SRGBColorSpace;
    map.generateMipmaps=false;
    return map;
  }

  function build(past,textures) {
    const source=past?textures.sun:textures.blue;
    const group=new T.Group();
    group.name='Бухта';
    const uniforms={coast:{value:backdrop(source,past)},time:{value:0},past:{value:+past}};
    const wrap=u=>u<0?Math.abs(((u+4116)%392)-196):u>679?679-Math.abs((u-504)%350-175):u;
    const ridge=past?[58,59,86,117,127,162,165,144,157,175,186,170,190]:
      [20,39,65,87,99,93,119,128,135,159,175,160,184];
    const shore=past?[244,244,243,242,241,239,237,235,234,232,231,230,230]:
      [258,258,258,258,258,258,258,255,247,233,231,230,228];
    function profile(values,u) {
      const t=wrap(u)*12/679;
      const i=Math.min(11,Math.floor(t));
      return values[i]+(values[i+1]-values[i])*(t-i);
    }
    function slope(u,v) {
      const high=profile(ridge,u), low=profile(shore,u);
      const t=Math.max(0,Math.min(1,(v-high)/(low-high)));
      const distance=70+2.4*sin(u*.051);
      return distance+(atSea(low)-distance)*t+2.5*sin(t*tau)*cos(u*.028);
    }

    // В опорной точке камеры рельеф совмещается с рисунком до пикселя.
    // Ближние скалы и вершины движутся с разной скоростью при повороте.
    function grid(water) {
      const pos=[],uv=[],faces=[];
      const columns=[-2380,-870,-480,-263];
      for(let x=-206;x<=926;x+=water?22:14)columns.push(x);
      columns.push(996,1219,1510,1810,3220);
      const rows=water?[72,65,60,55,50,46,42,38,34,30,26,22,18,14,10,6,2,-1,-3,-5]:
        [-1340,-130,-48,0,34,60,84,108,126,140,153,167,182,196,211,222,230,238,244,250,258,276,1560];
      rows.forEach((v,j)=>columns.forEach((u,i)=>{
        const d=water?v:slope(u,v);
        const p=point(u,v,d);
        if(water)p.y=sea;
        const n=pos.length/3,m=columns.length;
        pos.push(p.x,p.y,p.z);
        uv.push(u,v);
        if(i && j)faces.push(n-m-1,n-1,n,n-m-1,n,n-m);
      }));
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(faces);
      const mat=new T.ShaderMaterial({
        uniforms,
        defines:water?{WATER:1}:{},
        vertexShader:`
          uniform float time;
          varying vec2 pixel;
          varying float height;
          void main(){
            vec3 p=position;
            pixel=uv;
            #ifdef WATER
              height=sin(p.x*.9+p.z*1.7+time*1.7)+sin(p.z*2.7-time*1.4);
              p.y+=height*.023;
              pixel.y=225.-(3.95-4.25*66.5/(9.5-p.z))*13.4;
            #endif
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          }`,
        fragmentShader:`
          uniform sampler2D coast;
          uniform float time,past;
          varying vec2 pixel;
          varying float height;
          vec3 ripples(float x,float y,float swell){
              float row=floor(y);
              float wave=sin(row*4.3+time*1.72)+sin(row*1.17-time*2.7);
              x+=wave*2.+swell*.64;
              y=max(228.,y);
              if(y>257.)y=245.+abs(mod(y-245.,24.)-12.);
              vec3 color=texture2D(coast,vec2(x/679.,1.-y/258.)).rgb;
              return color+vec3(.10,.066,.08)*max(0.,wave*.5+.11*swell);
          }
          void main(){
            float x=pixel.x,y=pixel.y;
            if(x<0.)x=abs(mod(x+196.,392.)-196.);
            if(x>679.)x=679.-abs(mod(x-504.,350.)-175.);
            #ifdef WATER
              vec3 color=ripples(x,y,height);
            #else
              if(y>257.){
                gl_FragColor=vec4(ripples(x,y,0.),1.);
                return;
              }
              vec2 tc=vec2(x,clamp(y,0.,257.));
              if(y<0.) {
                tc.x+=min(93.,-floor(y)*.71);
                tc.y=mod(-y,59.);
              }
              vec3 color=texture2D(coast,vec2(tc.x/679.,1.-tc.y/258.)).rgb;
              if(y<0.){
                vec3 upper=mix(vec3(.023,.026,.097),vec3(.152,.078,.247),past);
                color=mix(color,upper,smoothstep(0.,59.,-y));
                float ribbon=sin(floor(pixel.x*.2)*.036+floor(y*.5)*.11);
                color+=vec3(.125,.032,.006)*past*exp(-abs(y+90.+ribbon*12.)*.018);
                float s=fract(sin(dot(floor(pixel),vec2(31.67,4.271)))*9287.51);
                color+=step(.998,s)*smoothstep(27.,116.,-y)*(.24+.20*cos(time*2.+pixel.x));
              }
              float d=distance(pixel,vec2(424.,86.));
              color+=vec3(1.,.52,.23)*(.17+.55*pow(max(0.,cos(time*1.35)),9.))*exp(-d*.08)*(1.-past);
            #endif
            gl_FragColor=vec4(color,1.);
          }`
      });
      return new T.Mesh(geo,mat);
    }
    group.add(grid(false),grid(true));

    // Роспись фасадов и башни берём с прежнего берега. Стены уходят
    // в склон за коньком крыши, под карнизом остаётся глубокая тень.
    const positions=[],coords=[],colors=[],indices=[];
    function panel(corners,brightness=1){
      const n=positions.length/3;
      for(const [x,y,d,u=x,v=y] of corners){
        positions.push(...point(x,y,d).toArray());
        coords.push(wrap(u)/679,1-v/258);
        colors.push(brightness,brightness,brightness);
      }
      for(let i=2;i<corners.length;i++)indices.push(n,n+i-1,n+i);
    }
    function house(x,y,w,h,roof) {
      const bottom=y+h,d=slope(x+w*.5,bottom)-1.12;
      const right=x+w,back=d+2.12;
      panel([[x,y,d],[x,bottom,d],[right,bottom,d],[right,y,d]]);
      for(const [s,k] of [[x,1],[right,-1]]){
        panel([[s,y,d],[s,bottom,d],[s,bottom,back,s+k*w*.31],[s,y,back,s+k*w*.31]],.57);
        panel([[s,y,d-.23],[s+k,y-roof,d+.88],[s,y,back]],.73);
      }
      panel([[x,y,back],[right,y,back],[right,bottom,back],[x,bottom,back]],.42);
      panel([[x-1,y,d-.23],[right+1,y,d-.23],[right-1,y-roof,d+.88],[x+2,y-roof,d+.88]]);
      panel([[x+2,y-roof,d+.88],[right-1,y-roof,d+.88],[right,y,back],[x,y,back]],.65);
      panel([[x,y,d-.21],[x,y+1,d],[right,y+1,d],[right,y,d-.21]],.63);
    }
    const cottages=[[83,113,28,14,7],[119,124,23,11,5],[144,125,20,11,5],
      [34,157,33,19,10],[141,171,31,16,10],[178,178,25,25,7],[232,175,28,15,7],
      [275,168,39,19,8],[42,191,43,23,8],[6,189,25,25,9],[100,218,38,18,7],
      [472,207,36,11,6],[410,209,18,11,4]];
    for(const entry of cottages){
      const [x,y,w,h,roof]=entry;
      house(...entry);
      if(x+w<196)house(-x-w,y,w,h,roof);
    }
    const tower=slope(424,135)-2.15;
    function drum(top,base,r,s) {
      const p=(a,y,width)=>[424+width*cos(a),y,tower+width*.071*sin(a),424+(width-.8)*cos(a),y];
      for(let i=0;i<16;i++){
        const a=tau*i/16,b=tau*(i+1)/16;
        panel([p(a,top,r),p(b,top,r),p(b,base,s),p(a,base,s)],.98-.18*cos(a));
        panel([p(a,top,r),p(b,top,r),[424,top,tower]],1.08);
        panel([p(b,base,s),p(a,base,s),[424,base,tower]],.51);
      }
    }
    drum(72,77,1.3,1.4);
    drum(77,81,3,7);
    drum(81,93,6,6);
    drum(93,97,9,9);
    drum(97,139,6.1,8.6);
    const stone=new T.BufferGeometry();
    stone.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    stone.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
    stone.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    stone.setIndex(indices);
    const surface=new T.MeshBasicMaterial({map:source,vertexColors:true,side:T.DoubleSide});
    group.add(new T.Mesh(stone,surface));

    if(!past) {
      const cone=new T.CylinderGeometry(.22,2.5,18.8,12,1,true);
      cone.rotateZ(Math.PI/2).translate(9.4,0,0);
      const beam=new T.Mesh(cone,new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`
          varying float reach;
          void main(){
            reach=position.x/18.8;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader:`
          varying float reach;
          void main(){gl_FragColor=vec4(1.,.54,.21,.53*pow(max(0.,1.-reach),2.4));}`
      }));
      beam.position.copy(point(424,86,tower-.46));
      group.add(beam);
    }else{
      const boat=new T.Group(),d=atSea(242);
      boat.position.copy(point(369,242,d));
      boat.scale.set(1.13,1.1,1);
      const hull=new T.BoxGeometry(2.07,.23,.49);
      const v=hull.attributes.position;
      for(let i=0;i<v.count;i++)if(v.getY(i)<0)v.setX(i,v.getX(i)*.78);
      boat.add(new T.Mesh(hull,new T.MeshBasicMaterial({color:0x43213f})));
      const mast=new T.Mesh(new T.BoxGeometry(.076,2.73,.062),new T.MeshBasicMaterial({color:0x7f4039}));
      mast.position.set(.13,1.38,0);
      boat.add(mast);
      for(const s of [-1,1]){
        const fabric=new T.BufferGeometry();
        fabric.setAttribute('position',new T.Float32BufferAttribute([
          .14+s*.04,.28,0, .14+s*.04,s>0?2.54:2.08,0, .14+s*(s>0?.83:1.28),.25,0, .14+s*.37,.91,.18
        ],3));
        const shades=[];
        for(const [u,v] of [[371+s,235],[371+s,s>0?205:213],[s>0?383:355,235],[371+s*4,228]])
          shades.push(u/679,1-v/258);
        fabric.setAttribute('uv',new T.Float32BufferAttribute(shades,2));
        fabric.setIndex([0,1,3,1,2,3,2,0,3,0,2,1]);
        boat.add(new T.Mesh(fabric,new T.MeshBasicMaterial({map:source,side:T.DoubleSide})));
      }
      group.add(boat);
    }
    return {group,uniforms};
  }

  return function createBay(scene,past,textures){
    const model=models[+past]??=build(past,textures);
    const group=model.group.clone();
    const moving=group.children.at(-1),start=moving.position.x;
    scene.add(group);
    return t=>{
      model.uniforms.time.value=t;
      if(past){
        moving.position.x=start+.17*sin(.46*t);
        moving.position.y=sea+.037*sin(1.47*t);
        moving.rotation.z=.031*sin(1.47*t+.57);
      }else moving.rotation.y=-.63+.42*sin(t*.71);
    };
  };
})();
