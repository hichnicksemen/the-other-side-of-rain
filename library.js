'use strict';

window.makeLibrary = function makeLibrary(scene,past,kit) {
  const T=THREE;
  const {box,rod,curve,point,glow,finish}=kit;
  const pi=Math.PI;
  let seed=1209;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const dark=past?0x351b34:0x1b1730, shadow=past?0x56243b:0x2d233e;
  const oak=past?0x904948:0x503753, ash=past?0xbc6955:0x78495d;
  const light=past?0xffab68:0xcc7d68, brass=past?0xd48141:0x996145;
  const gold=past?0xffdb77:0xf9b978;
  const covers=past ? [0xa34245,0x76575b,0x693340,0xbd6e4b,0x453850,0x336068,0x462e43,0x9a4755] :
    [0x6a364d,0x463045,0x9e5457,0x344163,0x745065,0x316078,0x39263c,0x653a55];

  // Многократно повторяющиеся корешки, оклады и полки рисуются одной партией.
  const blocks=[],spines=[];
  const transform=new T.Object3D();
  function piece(x,y,z,w,h,d,color,angle=0,parts=blocks) {
    transform.position.set(x,y,z);
    transform.rotation.set(0,angle,0);
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    parts.push([transform.matrix.clone(),color]);
  }
  function bindShelves(parts) {
    const grain=document.createElement('canvas');
    grain.width=24;grain.height=40;
    const c=grain.getContext('2d');
    c.fillStyle='#fffbfa';c.fillRect(0,0,24,40);
    for(let i=0;i<93;i++){
      c.fillStyle=pick(['#40273d27','#86527c18','#34153425','#130d1d19']);
      c.fillRect(Math.floor(rand()*24),Math.floor(rand()*40),1+Math.floor(rand()*3),1+Math.floor(rand()*6));
    }
    if(parts===spines){
      c.fillStyle='#160b294f';c.fillRect(0,0,4,40);c.fillRect(18,0,6,40);
      c.fillStyle='#0c11254a';c.fillRect(0,0,24,7);c.fillRect(0,35,24,5);
      c.fillStyle='#19091b68';c.fillRect(2,10,20,9);
    }
    const texture=new T.CanvasTexture(grain);
    texture.magFilter=T.NearestFilter;
    texture.colorSpace=T.SRGBColorSpace;
    const cube=new T.BoxGeometry();
    const shading=[];
    for(let i=0;i<24;i++){
      const n=cube.attributes.normal.getY(i);
      const q=n>0?1.52:n<0?.39:cube.attributes.normal.getZ(i)>.1?1:.64;
      const gain=q*(i%4<2?1.18:.82);
      shading.push(gain,gain,gain);
    }
    cube.setAttribute('color',new T.Float32BufferAttribute(shading,3));
    const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({map:texture,vertexColors:true}),parts.length);
    parts.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    scene.add(mesh);
    parts.length=0;
  }
  function bookcase(x,z,width,angle) {
    function unit(u,y,v,w,h,d,color,parts) {
      piece(x+Math.cos(angle)*u+Math.sin(angle)*v,y,z-Math.sin(angle)*u+Math.cos(angle)*v,w,h,d,color,angle,parts);
    }
    unit(0,4,-.31,width,8,.21,dark);
    unit(0,.63,.03,width,1.26,.59,shadow);
    for(let i=-1;i<=1;i++) {
      const u=i*width/3;
      unit(u,.61,.31,width/3-.16,.84,.072,ash);
      unit(u,.61,.352,width/3-.22,.76,.04,shadow);
      unit(u,.95,.385,.056,.055,.047,brass);
      unit(u,.96,.41,.035,.02,.03,gold);
    }
    for (const y of [.14,1.18,7.77]) {
      unit(0,y,.09,width+.075,.17,.7,oak);
      unit(0,y+.045,.445,width+.081,.03,.025,light);
    }
    for(let i=0;i<10;i++) {
      const y=1.29+i*.637;
      unit(0,y,.019,width,.073,.636,oak);
      unit(0,y+.033,.337,width-.065,.019,.012,light);
      let u=-width/2+.088;
      while(u<width/2-.157){
        const w=.074+rand()*.094, h=.355+rand()*.19;
        const v=.151+.077*rand();
        const color=pick(covers);
        const mid=u+w/2;
        unit(mid,y+.036+h/2,v-.185,w-.01,h,.37,color,spines);
        if(rand()<.64)unit(mid,y+.046+h*.76,v+.008,w*.86,.021,.009,rand()<.21 ? gold : brass);
        if(rand()<.13)unit(mid,y+.094,v+.008,w*.83,.019,.009,brass);
        u+=w+(rand()<.05?.091:0);
      }
    }
    for(const s of [-1,1]) {
      const u=s*(width/2-.036);
      unit(u,4.13,.052,.118,7.67,.67,shadow);
      unit(u,4.16,.374,.108,7.61,.12,oak);
      unit(u-.015,4.16,.437,.028,7.61,.01,ash);
      for(const y of [1.32,4.61,7.63]) {
        unit(u,y,.427,.185,.092,.062,brass);
        unit(u,y+.041,.461,.17,.024,.016,gold);
      }
    }
  }

  // За окнами видна та же бухта, что и на набережной.
  const wall=-6.62;
  const facets=[],colors=[],indices=[];
  const clear=new T.Color(past?0xff9a5d:0x6773ca);
  // Передняя, задняя грани и торцы каждой вставки образуют замкнутое стекло.
  function glass(outline,front,depth,tint=clear,opacity=.11) {
    const first=facets.length/3, n=outline.length;
    for(const z of [front,front-depth]){
      for(const p of outline) {
        facets.push(p.x,p.y,z);
        colors.push(tint.r,tint.g,tint.b,opacity);
      }
    }
    const path=outline.map(p=>new T.Vector2(p.x,p.y));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(path,[])){
      indices.push(first+a,first+b,first+c,first+n+a,first+n+c,first+n+b);
    }
    for(let i=0;i<n;i++){
      const a=first+i,b=first+(i+1)%n;
      indices.push(a,a+n,b,b,a+n,b+n);
    }
  }
  for(const s of [-1,1]){
    box(18*s,4,-2.61,8.5,8,.35,shadow);
    box(14.03*s,4,-.78,.31,8,3.8,shadow);
    for(let b=0;b<3;b++){
      const z=1.1*b-1.6;
      box(13.865*s,4,z,.096,8,.084,oak);
      box(13.805*s,4,z,.029,8,.027,ash);
    }
    for(const y of [1.1,4.7,6.42]){
      box(13.86*s,y,-.76,.141,.129,3.8,oak);
      box(13.79*s,y+.04,-.76,.042,.024,3.8,light);
    }
    for(let i=0;i<5;i++){
      box((14.61+i*1.72)*s,4,-2.38,.26,8,.26,oak);
      box((14.68+i*1.72)*s,4,-2.22,.04,8,.09,ash);
    }
    for(let i=0;i<3;i++)box(17.5*s,1.19+i*2.7,-2.32,7.4,.15,.25,oak);
  }
  box(0,.55,wall,42,1.1,.62,shadow);
  box(0,1.09,wall+.09,42,.108,.82,oak);
  box(0,1.14,wall+.5,42,.024,.053,light);
  box(0,8.35,wall,42,4.36,.71,shadow);
  box(0,7.92,-3.3,42,.45,7.1,dark);
  function arch(x,r,h,scale) {
    const radius=r*scale;
    const center=wall+.27;
    const arc=(a,d=0)=>point(x+r*Math.cos(a),h+radius*Math.sin(a),center+d);
    // Веерное окно замыкается полукруглым резным наличником.
    for(let i=0;i<40;i++){
      const u=(i+.5)*(2*r/40)-r;
      const y=h+radius*Math.sqrt(1-(u*u)/(r*r));
      box(x+u,(6.67+y)*.5,wall,r/20+.002,6.67-y,.38,shadow);
    }
    for(const [rad,w,c,z] of [[.102,.155,oak,.037],[.207,.065,ash,.06],[.035,.04,light,.12],[0,.077,dark,.08]]) {
      curve(0,pi,32,a=>point(x+(r+rad)*Math.cos(a),h+(radius+rad)*Math.sin(a),center+z),
        w,c);
    }
    const inner=a=>point(x+r*.51*Math.cos(a),h+radius*.51*Math.sin(a),center+.02);
    curve(0,pi,18,inner,.05,dark);
    // У арочных окон тёплые и холодные стёкла поочерёдно ловят свет бухты.
    const hues=[0xd76957,0xffbb50,0x446ebf,0x5ca7a9];
    const fan=[];
    for(let i=0;i<=32;i++)fan.push(inner(i*pi/32));
    glass(fan,center-.013,.054);
    for(let i=0;i<8;i++){
      const outline=[];
      const shade=new T.Color(hues[3-Math.min(i,7-i)]).lerp(clear,.19);
      for(let j=0;j<=4;j++){
        const a=(i*4+j)*pi/32;
        outline.push(arc(a));
        outline.unshift(inner(a));
      }
      glass(outline,center-.011,.072,shade,.395);
    }
    for(let i=1;i<8;i++){
      const a=i*pi/8, v=arc(a), u=inner(a);
      rod(u,v,.049,dark);
      const ring=v.clone().lerp(u,.46);
      box(ring.x,ring.y,ring.z+.035,.086,.084,.041,brass);
      box(ring.x,ring.y,ring.z+.064,.029,.119,.024,gold);
      box(ring.x,ring.y,ring.z+.064,.119,.029,.024,gold);
    }
    const centre=r>2?.4:.53;
    for(const v of [-1,-centre,centre,1]) {
      box(x+r*v,(h+1.11)*.5,center,.068,h-1.11,.071,dark);
      box(x+r*v-.024,(h+1.11)*.5,center+.038,.011,h-1.11,.016,ash);
    }
    for(const y of [h,h-.52,1.47])box(x,y,center,2*r,.057,.082,dark);
    for(const u of [-.25,.25])box(x+r*u,h-.26,center,.038,.52,.041,dark);
    const rails=[1.13,1.47,h-.52,h];
    for(let i=0;i<3;i++){
      const a=rails[i],b=rails[i+1];
      const panes=i===2?[-1,-centre,-.25,.25,centre,1]:[-1,-centre,centre,1];
      for(let j=1;j<panes.length;j++){
        const left=x+panes[j-1]*r,right=x+panes[j]*r;
        glass([point(left,a),point(right,a),point(right,b),point(left,b)],center-.012,.048);
      }
    }
  }
  arch(0,2.1,4.57,.733);
  for(const s of [-1,1]) {
    arch(s*4.07,1.35,4.57,1.04);
    box(s*12.69,3.8,wall,14.54,7.6,.6,shadow);
    for(const x of [2.41,5.67]) {
      box(s*x,3.8,wall,.616,7.6,.83,shadow);
      box(s*x,3.651,wall+.441,.43,7.3,.24,oak);
      for(let i=-2;i<=2;i++)box(s*x+i*.07,2.78,wall+.579,.023,3.3,.024,ash);
      for(const y of [1.2,4.47,4.7,5.95,6.45]){
        box(s*x,y,wall+.36,.599,.183,.53,oak);
        box(s*x,y+.075,wall+.36,.67,.062,.61,ash);
        box(s*x,y+.104,wall+.68,.665,.023,.056,light);
      }
      for(const i of [-1,0,1])box(s*x+i*.105,4.265+.04*Math.abs(i),wall+.591,.066,.094,.035,brass);
    }
    bookcase(s*6.37,-4.21,3.93,-s*.97);
    bookcase(s*8.92,-2.36,3.2,-s*.13);
    bookcase(s*12.18,-2.16,3.28,0);
    // Лесенка опирается на пол и верхнюю рейку секции.
    const bottom=point(s*5.33,.106,-2.19),top=point(s*5.99,4.36,-3.68);
    for(const k of [-1,1]){
      const a=bottom.clone().add(point(k*.247,0,0));
      const b=top.clone().add(point(k*.247,0,0));
      rod(a,b,.086,oak);
      rod(a.clone().add(point(-.029,0,.043)),b.clone().add(point(-.029,0,.043)),.016,light);
      box(a.x,.097,a.z,.147,.162,.151,brass);
      box(a.x,.097,a.z+.079,.062,.062,.015,gold);
    }
    for(let i=1;i<=11;i++){
      const p=bottom.clone().lerp(top,i/11.2);
      box(p.x,p.y,p.z,.49,.065,.109,ash);
      box(p.x,p.y+.03,p.z+.055,.433,.017,.024,light);
      for (const k of [-1,1]) box(p.x+.249*k,p.y,p.z+.062,.045,.045,.028,brass);
    }
    const leaf=past ? [0x455524,0x67642a,0x88a038,0xd1bb3f] : [0x283346,0x424632,0x69723b,0x929340];
    for(let i=0;i<7;i++){
      const x=s*(4.97+i*.128);
      const z=-4.57+i*.143;
      const length=11+Math.floor(rand()*18);
      const stem=point(x,6.12,z+.04);
      rod(stem,point(x,6.02-(length-1)*.091,z+.04),.038,leaf[1]);
      rod(stem,point(s*(5.34+i*.113),6.12,z-.43),.055,leaf[0]);
      for(let k=0;k<length;k++){
        piece(x+.077*Math.sin(1.38*k),6.02-k*.091,z+.08*rand(),.105+rand()*.07,.137,.106,pick(leaf),rand()*pi);
      }
    }
  }
  const pane=new T.BufferGeometry();
  pane.setAttribute('position',new T.Float32BufferAttribute(facets,3));
  pane.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  pane.setIndex(indices);
  scene.add(new T.Mesh(pane,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true
  })));

  // Зелёные лампы с латунными ножками и кресла перед читальными столами.
  const lamps=[];
  function lamp(x,z) {
    const y=1.126;
    for(const [off,w,h,c] of [[.021,.312,.046,dark],[.065,.219,.067,brass],[.265,.046,.446,brass],[.193,.084,.093,light],[.50,.061,.056,gold]]){
      box(x,y+off,z,w,h,w,c);
    }
    for(let i=0;i<4;i++){
      box(x,y+.537+i*.052,z,.61-i*.056,.056,.328-i*.031,i===3?0x418664:0x194643);
    }
    box(x,y+.515,z,.634,.039,.34,brass);
    box(x,y+.49,z,.55,.027,.275,past?0xffef9c:0x69546b);
    box(x-.17,y+.624,z+.15,.061,.08,.019,0x6fa56f);
    if(past)lamps.push(glow(scene,x,y+.472,z+.18,1.01,.92,0xffad39,.63));
  }
  function chair(x,z) {
    box(x,.62,z,.625,.102,.557,shadow);
    box(x,.691,z,.57,.047,.527,past?0x9d4246:0x763549);
    for(const k of [-1,1]){
      box(x+k*.264,.33,z-.231,.065,.66,.059,oak);
      box(x+k*.286,.69,z+.231,.067,1.38,.064,oak);
      box(x+k*.278,.7,z+.265,.023,1.23,.016,ash);
    }
    for(let i=-1;i<=1;i++)box(x+i*.114,1.041,z+.227,.054,.691,.047,oak);
    curve(-1,1,7,u=>point(x+.342*u,1.435-u*u*.061,z+.231),.1,oak);
    curve(-1,1,7,u=>point(x+.342*u,1.483-u*u*.061,z+.264),.021,light);
  }
  function books(x,y,z,count) {
    for(let i=0;i<count;i++){
      const h=.29+rand()*.254;
      box(x+i*.126,y+h*.5,z,.12,h,.219,pick(covers));
      for(const y0 of [.051,h-.092])box(x+i*.126,y+y0,z+.118,.094,.02,.023,brass);
    }
  }
  function stack(x,y,z) {
    for(let i=0;i<3;i++){
      const a=rand()*.6-.3, h=y+.047+i*.102;
      const cover=pick(covers);
      piece(x,h,z,.391,.089,.29,past?0xf9ce88:0x9e8190,a);
      for(const s of [-1,1])piece(x,h+s*.041,z,.432,.022,.314,cover,a);
    }
  }
  for(const s of [-1,1]){
    const x=s*2.39,z=-3.76;
    piece(x,1.05,z,4.51,.14,.924,oak);
    piece(x,1.115,z,4.58,.033,.943,light);
    box(x,1.02,z+.461,4.55,.054,.04,shadow);
    box(x,1.081,z+.472,4.52,.021,.015,ash);
    for(const u of [-1.52,-.65,.83,1.61]){
      box(x+u,1.083,z+.484,.27,.014,.017,light);
    }
    box(x,.901,z,4.38,.196,.8,dark);
    for(let i=-1;i<=1;i++) {
      piece(x+1.42*i,.898,z+.408,1.33,.159,.05,oak);
      box(x+1.42*i,.951,z+.446,1.27,.013,.024,ash);
      box(x+1.42*i,.835,z+.446,1.27,.013,.024,shadow);
      box(x+1.42*i,.898,z+.46,.127,.067,.086,brass);
      box(x+1.42*i,.911,z+.497,.079,.03,.019,gold);
    }
    for(const u of [-2.108,0,2.108]) {
      for(const v of [-.35,.35]) {
        const xx=x+u,zz=z+v;
        box(xx,.44,zz,.096,.88,.102,oak);
        box(xx-.034,.48,zz+.05,.019,.718,.025,ash);
        for(const y of [.076,.69,.764]){
          box(xx,y,zz,.148,.062,.156,ash);
          box(xx,y+.023,zz,.151,.018,.161,brass);
        }
      }
    }
    for(const u of [-1.76,-.38,1.59])chair(x+u,z+.865);
    lamp(s*1.08,z);lamp(s*3.47,z);
    books(x-.42,1.131,z,5);
    stack(x+.61,1.133,z+.103);
  }
  // Небольшой глобус с медным меридианом.
  const globeX=-4.11,globeY=1.57,globeZ=-3.73;
  box(globeX,1.168,globeZ,.303,.073,.228,brass);
  box(globeX,1.25,globeZ,.051,.157,.052,light);
  const ball=new T.IcosahedronGeometry(.272,5);
  const hues=[];
  for(let i=0;i<ball.attributes.position.count;i+=3) {
    const p=new T.Vector3().fromBufferAttribute(ball.attributes.normal,i);
    const c=new T.Color(Math.cos(7*p.x+3*p.y)+Math.sin(7*p.y+5*p.z)>.17 ? 0x7d5842:0xe69759);
    c.multiplyScalar((past?1:.64)*(.8+.41*p.y+.29*p.x));
    for(let k=0;k<3;k++)hues.push(c.r,c.g,c.b);
  }
  ball.setAttribute('color',new T.Float32BufferAttribute(hues,3));
  const globe=new T.Mesh(ball,new T.MeshBasicMaterial({vertexColors:true}));
  globe.position.set(globeX,globeY,globeZ);scene.add(globe);
  curve(0,2*pi,26,a=>point(globeX+.303*Math.cos(a),globeY+.303*Math.sin(a),globeZ+.016),
    .028,brass);
  // В фарфоровом горшке стебли расходятся от земли к бутонам.
  const china=past?0x99a9b5:0x58668d;
  for(let i=0;i<4;i++){
    const w=.207+i*.024;
    box(4.09,1.17+.067*i,-3.77,w,.071,w*.85,china);
  }
  box(4.09,1.246,-3.77,.261,.031,.218,brass);
  box(4.09,1.416,-3.77,.321,.057,.277,china);
  box(4.09,1.438,-3.77,.287,.024,.242,dark);
  for(let i=0;i<33;i++){
    const a=2.39*i,r=Math.sqrt(rand())*.284;
    const x=4.09+r*Math.cos(a),z=-3.77+r*Math.sin(a);
    const leaf=pick([0x758239,0x435738,0x214746]);
    const y=1.731-r*.62+rand()*.078;
    const petals=pick([0x99438a,0xd6639e,0xff98c3,0xffcbd8]);
    const mid=point(x,1.483-r*.088,z);
    rod(point(4.09,1.413,-3.77),mid,.038,leaf);
    box(x,mid.y,z,.13,.104,.121,leaf,a);
    if(i%2)continue;
    rod(mid,point(x,y,z),.024,leaf);
    box(x,y,z,.086,.093,.092,0xffc56f);
    for(let j=0;j<5;j++){
      const u=a+2*pi*j/5;
      piece(x+.069*Math.cos(u),y+.041*Math.sin(u),z+.056*Math.sin(u),.083,.076,.085,petals,u);
    }
  }
  function pendant(x,y,z,r) {
    box(x,(7.8+y)*.5,z,.039,7.8-y,.044,dark);
    for(let h=y+.35;h<7.8;h+=.162) box(x,h,z,.053,.092,.07,brass);
    for(let i=0;i<6;i++) {
      const width=r*(1-i*.115);
      piece(x,y+.044*i,z,width,.064,width*.927,i%2 ? shadow : oak);
      box(x-width*.21,y+.044*i,z+width*.47,.041,.045,.021,i%2 ? brass : light);
    }
    box(x,y+.302,z,.133,.192,.131,brass);
    box(x,y,z,r*1.041,.051,r*.953,brass);
    box(x,y-.023,z+.015,r*1.042,.016,r*.961,gold);
    for(let i=0;i<4;i++) {
      const w=r*(.694-i*i*.033);
      box(x,y-.058-i*.053,z,w,.069,w,past ? (i>1?0xffcd6a:0xfffcca) : (i>1?0x55435b:0x74617a));
    }
    for(const s of [-1,1]){
      rod(point(x+s*r*.33,y,z+r*.36),point(x+s*r*.154,y-.266,z+r*.215),.027,shadow);
    }
    box(x,y-.252,z,r*.44,.054,r*.44,brass);
    box(x-.056,y-.09,z+r*.354,.056,.117,.014,past?0xffffff:0xc49178);
    box(x,y-.324,z,.087,.102,.081,brass);
    if(past)lamps.push(glow(scene,x,y-.123,z+.399,r*3.66,r*3.26,0xff9337,.81));
  }
  pendant(0,4.343,-3.31,.807);
  for(const s of [-1,1]) pendant(3.55*s,4.026,-3.31,.614);
  bindShelves(blocks);
  bindShelves(spines);
  finish();

  // У воды на глубине отражаются окна. По мере осушения книги опускаются на пол.
  let flood;
  const floating=[];
  if(!past) {
    const wet=new T.ShaderMaterial({
      uniforms:{time:{value:0},level:{value:.53}},
      vertexShader:`
      varying vec3 pos;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
      fragmentShader:`
      uniform float time,level;
      varying vec3 pos;
      float hash(vec2 p){return fract(sin(dot(p,vec2(23.17,71.399)))*9524.56);}
      void main(){
        vec2 p=pos.xz;
        float z=floor(p.y*26.);
        float wave=sin(z*1.78+time*2.16)*.16+sin(z*.69-time)*.13;
        float r=hash(floor(vec2(5.*p.x+wave,z)));
        float glimmer=exp(-abs(abs(p.x+wave)-3.4)*4.)+exp(-abs(p.x-wave)*5.);
        vec3 col=mix(vec3(.026,.036,.14),vec3(.076,.171,.46),r*.69+.22);
        col+=vec3(.135,.112,.13)*glimmer*(.41+r);
        col+=step(.944,r)*vec3(.18,.28,.39);
        col+=step(.758,r)*glimmer*vec3(.92,.44,.17);
        gl_FragColor=vec4(col,min(1.,level*12.)*.84);
      }`,
      transparent:true,depthWrite:true
    });
    flood=new T.Mesh(new T.PlaneGeometry(33,10.25),wet);
    flood.rotation.x=-pi/2;
    flood.position.z=-5.875;scene.add(flood);
    for(const x of [-4.54,-2.91,2.77,4.69]){
      const group=new T.Group();
      const book=kit.metalwork(group);
      const cover=pick(covers);
      book.box(0,.041,0,.431,.057,.261,0xc3ac99);
      for(const y of [.012,.071])book.box(0,y,0,.455,.027,.29,cover);
      book.box(0,.084,.098,.421,.009,.014,brass);
      book.finish();
      group.position.set(x,0,-1.47+rand()*.41);
      group.rotation.y=rand()*1.14;
      floating.push(group);scene.add(group);
    }
  }
  return {update(t,j) {
    for(let i=0;i<lamps.length;i++)lamps[i].material.opacity=.78+Math.sin(t*5+i)*.064;
    if(flood) {
      const k=j.flags.pipe ? Math.max(0,Math.min(1,(j.time-j.repaired)*.75)) : 0;
      const m=j.movie;
      const f=m?.type==='dive'?Math.min(1,m.age/m.duration):0;
      const y=.53*(1-k*k*(3-2*k))*Math.cos(pi*f*f*(3-2*f))**2;
      flood.visible=y>.001;
      flood.position.y=y;
      flood.material.uniforms.level.value=y;
      flood.material.uniforms.time.value=t;
      for(let i=0;i<floating.length;i++){
        const f=floating[i];
        f.position.y=y*(1+.025*Math.sin(t*2.45+i));
        f.rotation.x=.151*y*Math.cos(t*2+i);
        f.rotation.z=.092*y*Math.sin(t*2.45+i*.5);
      }
    }
  }};
};
