'use strict';

window.makeStation = function makeStation(scene,past,kit) {
  const T=THREE;
  const {box,rod,curve,finish,glow,panel,point}=kit;
  const tau=Math.PI*2;
  let seed=547;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(random()*a.length)];
  const dark=0x201c33, ink=0x312238, iron=past?0x2d3f4b:0x30304b;
  const teal=past?0x24575d:0x435369, zinc=past?0x476d69:0x537989;
  const gold=past?0xffbe6c:0xca956b, brass=past?0xb87847:0x976456;
  const edge=past?0xffda83:0xffb179, wine=past?0x904047:0x592f49;
  const rust=past?0x673244:0x452a48, timber=past?0xa66656:0x6a4256;
  const temps=[];
  function art(name) {
    const src=new Image();
    src.src=stationArt[name+(name==='coach'?'':past?'Sun':'Blue')];
    const map=new T.Texture(src);
    map.magFilter=map.minFilter=T.NearestFilter;
    map.generateMipmaps=false;
    map.colorSpace=T.SRGBColorSpace;
    temps.push(src.decode().then(()=>{map.needsUpdate=true;}));
    return map;
  }

  // Круглые детали паровоза, оси колёс и корпус часов собираются в одну сетку.
  const pos=[],rgb=[],idx=[];
  function drum(x,y,z,axis,r,h,tint,sides=20) {
    const color=new T.Color(tint);
    const start=pos.length/3;
    for(let i=0;i<sides;i++){
      const a=i*tau/sides;
      const ci=Math.cos(a),si=Math.sin(a);
      for(const end of [-1,1]) {
        const d=end*h/2;
        if(axis==='x') pos.push(x+d,y+r*ci,z+r*si);
        else if(axis==='y') pos.push(x+r*si,y+d,z+r*ci);
        else pos.push(x+r*ci,y+r*si,z+d);
        const q=axis==='x'?.85+.45*ci:axis==='y'?.83+.26*ci:.91+.14*si;
        rgb.push(q*color.r,q*color.g,q*color.b);
      }
      const k=start+i*2,b=start+((i+1)%sides)*2;
      idx.push(k,b,k+1,k+1,b,b+1);
      if(i && i<sides-1)idx.push(start,b,k,start+1,k+1,b+1);
    }
  }
  function wheel(x,y,z,r,spokes,red) {
    drum(x,y,z,'z',r,.15,dark);
    drum(x,y,z+.082,'z',r*.92,.038,red?0xb94f43:brass);
    drum(x,y,z+.103,'z',r*.817,.021,iron);
    for(let i=0;i<spokes;i++){
      const a=tau*i/spokes;
      rod(point(x,y,z+.127),point(x+.84*r*Math.cos(a),y+.84*r*Math.sin(a),z+.127),
        .076*r,red?0xc5533f:brass);
    }
    drum(x,y,z+.145,'z',r*.21,.071,dark,12);
    drum(x,y,z+.188,'z',r*.14,.06,gold,12);
  }
  const lamps=[];
  function lamp(x,y,z) {
    drum(x,y,z,'y',.145,.306,0xffcf73,8);
    box(x,y,z+.142,.135,.234,.026,0xfffcd3);
    for(const a of [-1,1]){
      box(x+a*.113,y,z+.099,.034,.32,.034,ink);
      drum(x,y+.166*a,z,'y',.197,.052,ink,8);
      drum(x,y+.20*a,z,'y',.145,.04,brass,8);
      drum(x,y+.26*a,z,'y',a>0?.094:.057,.092,iron,8);
    }
    lamps.push(glow(scene,x,y,z+.18,1.56,1.56,0xff942f,.67));
  }

  // Фасад кассы с утопленными окнами, балками и черепичной крышей.
  const wall=past?0xb47572:0x6e5477, face=-2.18;
  box(-7.12,2.01,-3.82,4.78,4.02,3.28,wall);
  const win=art('window');
  function stationWindow(x,y,z,w,h,side=false){
    const glass=panel(scene,win,x,y,z,w,h,{},.086);
    if(side)glass.rotation.y=Math.PI/2;
    function frame(u,v,d,a,b,c,paint) {
      if(side)box(x+d,y+v,z-u,c,b,a,paint);
      else box(x+u,y+v,z+d,a,b,c,paint);
    }
    for(const u of [-.5,.5]){
      frame(u*w,0,.027,.063,h+.053,.129,rust);
      frame(u*w,0,.095,.023,h,.018,timber);
    }
    frame(-.062*w,0,.028,.078,h,.099,ink);
    frame(-.06*w,0,.083,.027,h,.023,timber);
    for(const v of [.293,.101,-.321]) {
      frame(0,v*h,.019,w,.046,.078,ink);
      frame(0,v*h+.021,.06,w,.009,.019,brass);
    }
    for(const u of [-.27,.138,.34]){
      frame(u*w,.397*h,.019,.027,.187*h,.053,rust);
      frame(u*w,.198*h,.019,.026,.172*h,.058,rust);
    }
    frame(0,-h/2,.039,w+.167,.078,.199,timber);
    frame(0,-h/2+.033,.063,w+.191,.027,.207,brass);
  }
  for(let r=0;r<17;r++) {
    for(let col=0;col<10;col++) {
      const px=-9.29+col*.487+(r%2)*.19;
      if(px> -4.92)continue;
      box(px,.167+r*.22,face+.012,.476,.207,.032,
        pick(past?[0xc6847d,0xc17b77,0xb97474]:[0x81637f,0x765873,0x87657f]));
    }
  }
  for(const x of [-8.67,-7.11,-5.56]) {
    const w=1.23;
    box(x,1.62,face+.065,w+.116,3.13,.14,rust);
    box(x,1.95,face+.132,w,2.35,.055,dark);
    stationWindow(x,1.95,face+.164,w-.104,2.24);
    for(const sign of [-1,1]){
      box(x+sign*.303,.422,face+.147,.547,.628,.073,timber);
      box(x+sign*.303,.422,face+.188,.456,.534,.029,rust);
      box(x+sign*.676,1.847,face+.12,.102,3.488,.17,iron);
    }
    for(const y of [.812,2.718,3.112]){
      box(x,y,face+.184,1.27,.065,.114,ink);
      box(x,y+.031,face+.253,1.26,.011,.036,brass);
    }
    curve(0,Math.PI,19,a=>point(x+.686*Math.cos(a),3.051+.465*Math.sin(a),face+.146),.111,rust);
    curve(0,Math.PI,19,a=>point(x+.686*Math.cos(a),3.051+.465*Math.sin(a),face+.214),.022,gold);
    for(let i=-5;i<=5;i++){
      const h=.353*Math.sqrt(1-i*i/36);
      box(x+i*.099,3.128+.5*h,face+.085,.095,h,.106,0xf09b60);
    }
    lamps.push(glow(scene,x,2.17,face+.27,2.7,2.4,0xff9154,.17));
  }
  for(const z of [-3.04,-4.59]){
    box(-4.711,1.98,z,.123,2.58,1.3,ink);
    stationWindow(-4.645,1.98,z,1.19,2.44,true);
    for(const y of [.75,2.8,3.24])box(-4.625,y,z,.14,.088,1.43,rust);
  }
  for(const y of [.1,3.72,3.91]){
    box(-7.12,y,-3.82,4.957,.164,3.54,ink);
    box(-7.12,y+.043,-3.82,4.987,.04,3.556,timber);
  }
  for(const sign of [-1,1]) {
    for(let i=0;i<7;i++) {
      const z=-3.82+sign*(1.964-i*.28),y=4.01+i*.125;
      box(-7.11,y,z,5.252,.139,.362,wine,sign*.354);
      for(let k=0;k<23;k++){
        box(-9.628+k*.227,y+.072,z,.067,.042,.352,k%3?timber:rust,sign*.354);
      }
    }
  }
  box(-7.11,4.895,-3.82,5.285,.195,.305,wine);
  lamp(-4.886,2.168,-1.85);
  box(-4.886,2.568,-2.026,.061,.071,.452,ink);
  box(-4.886,2.53,-1.85,.039,.159,.039,ink);

  // Плющ обвивает угол здания с обеих сторон.
  const greens=past?[0x53432a,0x827333,0xa5ad44,0x797432]:[0x334049,0x536244,0x424838,0x939344];
  for(let k=0;k<3;k++){
    const x=-4.764+k*.072;
    for(let i=0;i<55-k*13;i++){
      const y=4.214-i*.071;
      box(x+.047*Math.sin(i*.65),y,face+.152-k*.208,.128,.097,.14,pick(greens),random());
    }
  }
  for(const x of [-6.43,-5.896]) {
    drum(x,.221,-1.806,'y',.173,.44,timber,8);
    drum(x,.389,-1.806,'y',.214,.108,wine,8);
    for(let i=0;i<38;i++){
      const a=i*2.4,r=Math.sqrt(random())*.34;
      const y=.779-r+.086*random();
      box(x+Math.sin(a)*r,y,-1.806+Math.cos(a)*r,.106,.131,.15,pick(greens),a);
      if(i%3===0)box(x+Math.sin(a)*r,y+.153,-1.806+Math.cos(a)*r,.102,.124,.12,pick([0xffacd6,0xd6449f,0xef6c9e]),a);
    }
  }

  // В настоящем медь потускнела, а эмаль понемногу выкрашивается.
  for(const z of [-1.61,-4.83]){
    for(const x of [-7.93,-2.73]){
      box(x,1.884,z,.193,3.769,.192,iron);
      box(x,1.826,z+.077,.127,3.664,.074,zinc);
      for(const y of [.16,.265,1.11,2.964,3.621]){
        box(x,y,z,.309,.115,.294,teal);
        box(x,y+.068,z,.34,.031,.311,gold);
      }
      box(x,.65,z,.249,.67,.232,teal);
      box(x,.65,z+.121,.193,.604,.044,brass);
      box(x,.65,z+.15,.15,.54,.037,zinc);
      for(const sign of [-1,1]) {
        curve(0,Math.PI/2,10,a=>point(x+sign*(1-Math.cos(a)),2.802+.87*Math.sin(a),z),.074,iron);
        curve(0,Math.PI/2,10,a=>point(x+sign*(1-Math.cos(a)),2.802+.87*Math.sin(a),z+.046),.022,gold);
        curve(0,tau,12,a=>point(x+sign*(.259+.119*Math.sin(a)),3.48+.12*Math.cos(a),z),.038,teal);
      }
      if(!past)for(let k=0;k<16;k++)box(x+(random()-.5)*.084,1.27+1.6*random(),z+.119,.037,.058,.017,pick([0xa46155,0x594655]));
    }
    box(-4.979,3.749,z,7.495,.177,.217,iron);
    box(-4.979,3.748,z+.115,7.48,.083,.05,teal);
    box(-4.979,3.848,z+.133,7.513,.037,.069,gold);
  }
  for(let i=0;i<13;i++) {
    const x=-8.55+i*.568;
    box(x,4.119,-3.219,.564,.091,3.608,i%2?teal:zinc,.152);
    box(x-.264,4.166,-3.219,.067,.056,3.631,iron,.152);
    box(x-.272,4.196,-3.208,.023,.02,3.603,brass,.152);
    box(x-.251,3.893,-1.397,.092,.074,.136,brass);
    if(!past)for(let k=0;k<8;k++) {
      const z=-1.52-random()*3.39;
      box(x-.213+random()*.071,3.893-(z+1.414)*.153,z,
        .033+random()*.057,.034,.029+random()*.138,pick([0x704450,0x985e52,0xbd9074]),.152);
    }
  }
  for(const x of [-6.281,-3.702]){
    box(x,3.524,-1.576,.043,.359,.043,iron);
    lamp(x,3.069,-1.576);
  }
  const cx=-1.233,cy=2.946,cz=-1.647;
  box(-1.41,3.719,cz,.998,.084,.085,iron);
  box(-1.41,3.762,cz,.992,.018,.093,gold);
  box(cx,3.5,cz,.051,.451,.05,ink);
  curve(0,tau,14,a=>point(cx+.131*Math.sin(a),3.431+.087*Math.cos(a),cz),.044,brass);
  drum(cx,cy,cz,'z',.492,.166,ink,32);
  drum(cx,cy,cz+.089,'z',.457,.028,brass,32);
  // Глубокий латунный ободок, эмалевый диск, выпуклые деления и стрелки.
  const enamel=new T.CylinderGeometry(.443,.443,.071,32);
  enamel.rotateX(Math.PI/2);
  const {position,uv}=enamel.attributes;
  for(let i=0;i<position.count;i++)
    uv.setXY(i,.5+position.getX(i)/.886,.5+position.getY(i)/.886);
  const dial=new T.Mesh(enamel,new T.MeshBasicMaterial({map:art('clock')}));
  dial.position.set(cx,cy,cz+.084);
  if(past) dial.scale.x=-1;
  scene.add(dial);
  curve(0,tau,32,a=>point(cx+.439*Math.cos(a),cy+.439*Math.sin(a),cz+.131),.037,brass);
  curve(0,tau,32,a=>point(cx+.411*Math.cos(a),cy+.411*Math.sin(a),cz+.132),.025,ink);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const at=r=>point(cx+r*Math.sin(a),cy+r*Math.cos(a),cz+.128);
    rod(at(i%3?.324:.294),at(.357),i%3?.014:.022,dark);
  }
  const hand=past?1:-1;
  rod(point(cx,cy,cz+.154),point(cx+.218*hand,cy-.212,cz+.154),.029,dark);
  rod(point(cx,cy,cz+.181),point(cx+.17*hand,cy-.124,cz+.181),.037,ink);
  drum(cx,cy,cz+.186,'z',.049,.053,dark,12);
  drum(cx,cy,cz+.215,'z',.022,.028,gold,10);

  // Тележка у кассы и чемоданы с парными латунными застёжками.
  box(-3.921,.411,-1.71,1.565,.1,.646,timber);
  for(const x of [-4.399,-3.437])wheel(x,.192,-1.482,.196,7,false);
  for(const z of [-1.43,-1.94]){
    box(-4.659,.897,z,.044,1.028,.044,brass);
    curve(0,Math.PI/2,7,a=>point(-4.755+.096*Math.cos(a),1.393+.118*Math.sin(a),z),.05,gold);
  }
  box(-4.755,1.51,-1.685,.05,.05,.57,gold);
  for(const [x,y,w,c] of [[-4.244,.664,.742,wine],[-3.537,.664,.626,timber],[-4.146,1.081,.781,rust]]){
    box(x,y,-1.703,w,.398,.466,c);
    box(x,y+.127,-1.703,w+.01,.026,.478,ink);
    for(const side of [-1,1]){
      box(x+w*.33*side,y,-1.703,.036,.413,.48,brass);
      box(x+w*.33*side,y+.108,-1.448,.064,.035,.038,gold);
      box(x+.084*side,y+.201,-1.703,.022,.107,.041,ink);
    }
    box(x,y+.257,-1.703,.187,.035,.047,ink);
    box(x,y+.044,-1.451,.099,.085,.043,gold);
  }

  for(let i=-40;i<=40;i++) {
    box(i*.581,.037,-6.804,.237,.066,2.367,iron);
    for(const z of [-7.615,-5.993]) box(i*.581,.087,z,.241,.035,.313,brass);
  }
  for(const z of [-7.615,-5.993]) {
    box(0,.121,z,47,.083,.088,iron);
    box(0,.174,z,47,.061,.131,past?0xd69271:0x79637f);
  }
  for(let i=-12;i<=12;i++) {
    const x=i*1.921;
    box(x,.523,-8.713,.117,1.046,.117,iron);
    box(x,1.059,-8.713,.173,.088,.173,dark);
    box(x,1.115,-8.713,.107,.032,.107,gold);
    for(const s of [-1,1])curve(0,tau,12,a=>point(x+s*(.557+.304*Math.sin(a)),.52+.333*Math.cos(a),-8.713),.027,iron);
  }
  for(const y of [.176,.928])box(0,y,-8.713,46,.057,.063,iron);
  const cherry=createSakura(past);
  cherry.group.position.set(7.617,0,-1.882);
  cherry.group.scale.setScalar(1.158);
  scene.add(cherry.group);

  // Пассажирский состав и пар, который уносит с моря ветер.
  let smoke;
  const puffMatrix=new T.Matrix4();
  if(past){
    const boiler=0x263346,z=-6.807;
    box(4.817,.983,z,6.412,.306,1.658,iron);
    box(4.71,1.106,z,6.362,.06,1.708,brass);
    drum(3.916,1.875,z,'x',.637,4.193,boiler,24);
    for(const x of [1.907,2.172,3.144,4.086,5.211,5.898]) drum(x,1.875,z,'x',.656,.055,brass,24);
    for(const x of [2.171,3.144,4.086,5.211]){
      box(x,2.085,z+.647,.083,.167,.053,iron);
      box(x,2.113,z+.681,.058,.061,.041,edge);
      box(x,1.524,z+.568,.061,.219,.106,iron);
      box(x,1.553,z+.637,.049,.043,.039,brass);
    }
    box(3.811,2.096,z+.629,4.139,.043,.051,gold);
    box(3.861,1.559,z+.673,4.01,.028,.043,gold);
    box(3.861,1.517,z+.673,4.01,.048,.045,iron);
    box(3.891,2.426,z+.362,3.812,.022,.041,0xe3aa74);
    box(1.913,1.275,z+.74,.508,.729,.19,iron);
    box(1.913,1.283,z+.852,.426,.611,.084,brass);
    box(1.913,1.284,z+.908,.362,.563,.052,teal);
    for(const x of [1.787,2.042])for(const y of [1.064,1.501])box(x,y,z+.946,.036,.035,.038,gold);
    for(const x of [2.431,3.993,5.555]){
      drum(x,2.555,z,'y',.242,.496,iron,16);
      drum(x,2.737,z,'y',.286,.096,brass,16);
      drum(x,2.887,z,'y',.178,.23,x<3?boiler:gold,16);
    }
    drum(2.431,3.113,z,'y',.2,.515,iron);
    drum(2.431,3.355,z,'y',.299,.094,dark);
    drum(2.431,3.287,z,'y',.24,.037,gold);
    drum(1.804,1.875,z,'x',.557,.126,dark);
    drum(1.681,1.911,z,'x',.292,.275,gold);
    drum(1.522,1.911,z,'x',.217,.076,0xfffada);
    glow(scene,1.48,1.91,z+.24,1.72,1.72,0xffbb60,.81);
    for(let i=-5;i<=5;i++){
      rod(point(1.068,.339,z+i*.181),point(1.645,.887,z+i*.118),.068,0xc03c38);
    }
    box(1.064,.334,z,.117,.077,1.976,iron);
    box(1.642,.873,z,.135,.14,1.454,brass);
    box(6.676,1.876,z,1.605,1.99,1.787,teal);
    box(6.676,2.894,z,1.851,.18,2.07,iron);
    for(const x of [5.978,7.383]){
      box(x,1.984,z+.899,.094,1.837,.077,iron);
      box(x,1.984,z+.942,.033,1.801,.025,brass);
    }
    box(6.683,2.772,z+.937,1.781,.048,.049,brass);
    for(let i=-4;i<=4;i++)box(6.676,3.123-.014*i*i,z+.215*i,1.874,.091,.231,boiler,-i*.122);
    box(6.67,1.373,z+.897,1.264,.516,.041,brass);
    box(6.67,1.373,z+.922,1.206,.447,.031,teal);
    const glass=art('coach');
    function carriageWindow(x,y,front,h){
      panel(scene,glass,x,y,front,1.243,h,{},.081);
      for(const sign of [-1,1]){
        box(x+sign*.611,y,front+.027,.047,h+.053,.097,ink);
        box(x,y+sign*h*.5,front+.023,1.253,.041,.086,iron);
        box(x+sign*.316,y+h*.102,front+.025,.549,.036,.079,ink);
        box(x+sign*.316,y+h*.118,front+.069,.543,.009,.019,brass);
        box(x+sign*.316,y-.438*h,front+.036,.533,.044,.105,timber);
      }
      box(x-.031,y,front+.027,.093,h,.092,teal);
      box(x-.031,y,front+.076,.027,h,.016,brass);
      box(x,y-.5*h,front+.062,1.294,.037,.122,gold);
    }
    carriageWindow(6.687,2.234,z+.906,.743);
    for(const x of [2.903,4.287,5.671]){
      wheel(x,.867,z+.737,.669,14,true);
      wheel(x,.867,z-.757,.669,14,true);
    }
    for(const x of [1.923,6.654,7.137])wheel(x,.544,z+.768,.342,9,false);
    box(4.287,.813,z+.97,2.807,.116,.067,0xe5a472);
    rod(point(2.901,.819,z+.986),point(1.927,1.081,z+.986),.104,brass);
    for(let i=0;i<2;i++){
      const x=11.757+i*7.519;
      box(x,1.718,z,7.326,1.821,1.812,teal);
      box(x,2.677,z,7.433,.135,2.012,iron);
      box(x,2.768,z,7.43,.101,1.732,zinc);
      for(const y of [.922,1.361,2.497])box(x,y,z+.918,7.31,.04,.05,gold);
      for(let k=-2;k<=2;k++)carriageWindow(x+1.374*k,1.951,z+.919,.917);
      for(const shift of [-2.7,-1.89,1.89,2.7])wheel(x+shift,.611,z+.749,.412,9,false);
    }
    const puff=new T.IcosahedronGeometry(1,0);
    const vapour=new T.MeshBasicMaterial({color:0xffead8,transparent:true,opacity:.36,depthWrite:false});
    smoke=new T.InstancedMesh(puff,vapour,17);
    smoke.frustumCulled=false;
    scene.add(smoke);
  }
  finish();
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);
  scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})));
  return {ready:Promise.all(temps),update(t) {
    cherry.update(t);
    lamps.forEach((lamp,i)=>{lamp.material.opacity=(i<3?.14:.74)+.031*Math.sin(t*5.79+i*3.13);});
    if(!smoke)return;
    for(let i=0;i<smoke.count;i++){
      const q=(t*.216+i/smoke.count)%1, s=(.19+.45*q)*(1-q*q);
      puffMatrix.makeScale(s,s,s).setPosition(2.431+3.082*q*q+.091*Math.sin(16*q),3.388+2.268*q,-6.801+.108*Math.sin(i));
      smoke.setMatrixAt(i,puffMatrix);
    }
    smoke.instanceMatrix.needsUpdate=true;
  }};
};
