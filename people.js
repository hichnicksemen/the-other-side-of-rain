'use strict';

// Единица длины равна одному пикселю модели. Соседние части тела
// поворачиваются вокруг собственных суставов, как звенья одной цепи.
const makeVoxelPerson=(()=>{
  const T=THREE;
  const shapes=new Map();
  const stride=[1,512,512*512];
  const origin=256*(1+512+512*512);
  const key=(x,y,z)=>origin+x+512*y+512*512*z;
  const round=Math.round;
  function sculpt(draw){
    const cells=new Map();
    function dot(x,y,z,c){
      const id=key(round(x),round(y),round(z));
      if(c===null)cells.delete(id);
      else if(c!==undefined)cells.set(id,c);
    }
    function fill(a,b,c,d,e,f,paint){
      for(let z=Math.ceil(c);z<=f;z++)for(let y=Math.ceil(b);y<=e;y++)for(let x=Math.ceil(a);x<=d;x++)
        dot(x,y,z,paint(x,y,z));
    }
    function box(x,y,z,w,h,d,c){
      const a=round(x-(w-1)/2),b=round(y-(h-1)/2),g=round(z-(d-1)/2);
      fill(a,b,g,a+w-1,b+h-1,g+d-1,()=>c);
    }
    function oval(x,y,z,a,b,d,c){
      fill(x-a,y-b,z-d,x+a,y+b,z+d,(i,j,k)=>{
        if(((i-x)/a)**2+((j-y)/b)**2+((k-z)/d)**2<=1)return typeof c==='function'?c(i,j,k):c;
      });
    }
    function line(p,q,r,color){
      const [x,y,z]=p,[a,b,d]=q, u=a-x,v=b-y,w=d-z;
      const l=u*u+v*v+w*w||1;
      fill(Math.min(x,a)-r,Math.min(y,b)-r,Math.min(z,d)-r,Math.max(x,a)+r,Math.max(y,b)+r,Math.max(z,d)+r,(i,j,k)=>{
        const t=Math.max(0,Math.min(1,((i-x)*u+(j-y)*v+(k-z)*w)/l));
        if((i-x-u*t)**2+(j-y-v*t)**2+(k-z-w*t)**2<=r*r)return color;
      });
    }
    draw({fill,box,oval,line,dot});
    const positions=[],colors=[],normals=[],indices=[];
    const corners=new Map(), tint=new T.Color(), n=new T.Vector3();
    // Сглаживаем только направление освещения, оставляя ступени силуэта.
    function normal(id){
      let result=corners.get(id);
      if(result)return result;
      n.set(0,0,0);
      for(let k=-2;k<2;k++)for(let j=-2;j<2;j++)for(let i=-2;i<2;i++){
        if(!cells.has(id+i+j*512+k*262144))continue;
        n.x-=i+.5;n.y-=j+.5;n.z-=k+.5;
      }
      result=n.normalize().toArray();
      corners.set(id,result);
      return result;
    }
    for(const [id,color] of cells){
      const x=id%512-256, y=(id>>9)%512-256, z=(id>>18)-256;
      let painted=false;
      for(let axis=0;axis<3;axis++)for(let s=-1;s<2;s+=2){
        if(cells.has(id+s*stride[axis]))continue;
        if(!painted){tint.set(color);painted=true;}
        const a=(axis+1)%3,b=(axis+2)%3;
        const first=positions.length/3, p=[x,y,z];
        if(s>0)p[axis]++;
        const level=axis===1?(s===1?1.06:.71):axis===2?.99:.93;
        for(let i=0;i<4;i++){
          const px=p[0],py=p[1],pz=p[2];
          positions.push(px-.5,py-.5,pz-.5);
          normals.push(...normal(key(px,py,pz)));
          colors.push(tint.r*level,tint.g*level,tint.b*level);
          p[i%2?b:a]+=i<2?1:-1;
        }
        if(s>0)indices.push(first,first+1,first+2,first,first+2,first+3);
        else indices.push(first,first+2,first+1,first,first+3,first+2);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(indices);
    const attr=array=>new T.Float32BufferAttribute(array,3);
    geo.setAttribute('position',attr(positions));
    geo.setAttribute('normal',attr(normals));
    geo.setAttribute('color',attr(colors));
    geo.computeBoundingSphere();
    return geo;
  }
  function ink(outline,fade,senior){
    return new T.ShaderMaterial({
      vertexColors:true,side:outline?T.BackSide:T.FrontSide,
      uniforms:{fade},
      vertexShader:`
      varying vec3 tint;
      varying float front;
      void main(){
        vec3 n=normalize(normalMatrix*normal);
        front=n.z;
        float light=dot(n,normalize(vec3(-.32,.68,.71)));
        float shade=floor((.72+.42*light)*9.)/9.;
        float rim=smoothstep(.45,.94,dot(n,normalize(vec3(.58,.68,-.44))));
        tint=${outline?'vec3(.022,.008,.032)':'color*max(.38,shade)+vec3(.29,.145,.05)*rim'};
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*${outline?'0.83':'0.'},1.);
      }`,
      fragmentShader:`
      varying vec3 tint;
      varying float front;
      uniform float fade;
      void main(){
        ${outline?'if(front>.32)discard;':''}
        if(fade<1.){
          float noise=fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984)));
          if(${senior?'1.-noise':'noise'}>=fade)discard;
        }
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
    });
  }
  window.voxelArt={sculpt,ink};
  return function makePerson(scene,who){
    const senior=who==='grandma';
    const mesh=new T.Group();
    mesh.name=senior?'Бабушка':who==='hero'?'Ася':'Маша';
    mesh.visible=false;
    scene.add(mesh);
    const fade={value:1};
    const surface=ink(false,fade,senior),border=ink(true,fade,senior);
    let count=0;
    function part(parent,x,y,z,draw){
      const id=who+':'+count++;
      let item;
      if(draw){
        if(!shapes.has(id))shapes.set(id,sculpt(draw));
        const shape=shapes.get(id);
        item=new T.Mesh(shape,surface);
        item.add(new T.Mesh(shape,border));
      }else item=new T.Group();
      item.position.set(x,y,z);
      (parent||mesh).add(item);
      return item;
    }
    const pose=senior?buildGrandma(part):buildChild(part,who==='hero');
    let boat;
    function set(x,y,z,h,face,frame,t,alpha=1){
      mesh.visible=alpha>.001;
      if(!mesh.visible)return;
      fade.value=alpha;
      const scale=h/(senior?120:96);
      mesh.scale.set(scale*face,scale,scale);
      mesh.position.set(x,y,z);
      mesh.rotation.y=0;
      boat=pose(frame,t);
    }
    return {mesh,set,get boat(){return boat;}};
  };
})();
