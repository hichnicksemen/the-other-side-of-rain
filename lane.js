'use strict';

window.makeLane=function(scene,past,kit) {
  const T=THREE;
  const {point,box,rod,metalwork}=kit;
  const street=Promenade.street(scene,past,kit);
  const lights=Promenade.halos(scene);
  let seed=9426;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const coal=past?0x372039:0x19162d, wood=past?0x763637:0x553047;
  const gild=past?0xffba57:0xd68160, trim=past?0x975249:0x77495d;
  const trees=[];
  function plant(x,z,s,flip,angle) {
    const tree=createSakura(past);
    tree.group.position.set(x,0,z);
    tree.group.rotation.y=angle;
    tree.group.scale.set(flip?-s:s,s,s);
    scene.add(tree.group);
    trees.push(tree);
    return tree.group;
  }

  // Две лавки открыты к общей террасе. Боковые окна видны из глубины переулка.
  function shop(side) {
    const bakery=side===1, group=new T.Group();
    group.position.set(side*6.86,0,-3.15);
    group.rotation.y=-side*.29;
    scene.add(group);
    const frame=metalwork(group), face=Promenade.surfaces(group,past);
    const shine=Promenade.halos(group);
    const {box,rod}=frame;
    const stone=past?(bakery?0xae6a63:0x99535a):(bakery?0x625279:0x614061);
    const panel=bakery?(past?0x2d5a5a:0x333650):wood;
    box(0,3.35,-2.36,5.25,6.7,4.72,stone);
    for(const y of [.09,3.016,4.051,6.379,6.667]){
      box(0,y,-2.36,5.46,.133,4.93,coal);
      box(0,y+.031,-2.36,5.54,.069,5.012,trim);
    }
    for(let i=0;i<18;i++)box(0,6.699+i*.13,-2.36,5.69,.16,5.33-.294*i,i%2?coal:wood);
    box(.59,8.52,-2.18,.529,1.81,.49,wood);
    box(.59,9.359,-2.18,.603,.216,.62,coal);
    for(let i=0;i<124;i++){
      const y=3.123+.157*Math.floor(rand()*21);
      const x=.33*Math.floor(rand()*15)-2.36;
      box(x,y,.012,.311,.117,.037,pick([stone,stone,trim,wood]));
    }
    // Короткие стойки и филёнки сохраняют глубину рядом с витриной.
    function facade(turn,width) {
      const wall=(x,y,z,w,h,d,c)=>turn?
        box(-side*(2.625+z),y,-2.36+side*x,d,h,w,c):box(x,y,z,w,h,d,c);
      const image=(x,y,z,w,h,r)=>turn?
        face.pane(-side*(2.625+z),y,-2.36+side*x,w,h,r,-side*Math.PI/2):face.pane(x,y,z,w,h,r);
      wall(0,1.532,.052,width,2.911,.109,coal);
      const step=width/3;
      for(let i=-1;i<=1;i++) {
        const x=i*step,door=!turn&&i===-side;
        const w=step-.11;
        const display=bakery?[126,155,140,130]:[4,166,115,117];
        image(x,1.709,.112,w,1.978,door?[65,164,45,119]:display);
        if(door){
          for(const d of [-1,1])wall(x+d*w*.435,1.71,.133,.043,1.972,.052,wood);
          wall(x-side*.43,1.22,.147,.117,.391,.042,coal);
          wall(x-side*.43,1.21,.183,.081,.303,.099,gild);
          wall(x-side*.43,1.212,.254,.049,.112,.058,0xffd18c);
        }else if(bakery) {
          // Подносы с пирожными стоят на двух деревянных полках.
          for(const y of [1.29,1.76]){
            wall(x,y,.158,w,.063,.151,wood);
            wall(x,y+.028,.225,w,.034,.027,gild);
            for(let k=-1;k<=1;k++){
              const cx=x+w*(k*.312+.06);
              wall(cx,y+.062,.173,.299,.021,.132,0xffdab1);
              wall(cx,y+.115,.164,.243,.089,.092,0xc67348);
              wall(cx,y+.169,.178,.249,.038,.102,0xffdfa6);
              wall(cx,y+.21,.181,.054,.047,.061,0xca4740);
            }
          }
        }else{
          const lx=x-w*.113;
          wall(lx,2.447,.146,.032,.217,.033,coal);
          wall(lx,2.329,.164,.327,.055,.167,wood);
          wall(lx,2.234,.169,.217,.159,.128,0xffce6e);
          wall(lx,2.256,.239,.116,.122,.025,0xffefb7);
          wall(lx,2.14,.176,.261,.027,.147,gild);
        }
        for(const k of [-1,1]){
          wall(x+k*step/2,1.501,.142,.094,2.924,.096,panel);
          wall(x+k*step/2,1.524,.192,.041,2.846,.018,trim);
          wall(x+k*w*.244,.423,.133,w*.475,.596,.059,panel);
          wall(x+k*w*.244,.443,.166,w*.366,.427,.019,coal);
          wall(x+k*w*.244,.434,.179,w*.327,.373,.012,panel);
        }
        for(const y of [.758,2.548,2.817]){
          wall(x,y,.132,w,.079,.095,wood);
          wall(x,y+.046,.196,w,.023,.024,trim);
        }
        if(!turn)shine.add(x-.061,2.323,.216,1.041,0xff9f58);
      }
      for(const i of [-1,1]){
        const x=i*width*.26;
        wall(x,5.202,.084,1.412,1.821,.132,coal);
        image(x,5.204,.161,1.237,1.719,[274,142,58,87]);
        wall(x,5.211,.18,.061,1.727,.084,wood);
        wall(x,5.027,.192,1.263,.059,.079,wood);
        wall(x,4.295,.114,1.57,.156,.371,panel);
        if(!turn && bakery){
          box(x,4.397,.253,1.51,.192,.317,wood);
          box(x,4.46,.257,1.55,.059,.342,panel);
          for(let k=-5;k<=5;k++){
            const u=x+k*.128,y=4.51+.065*Math.cos(k*2.7),d=.36+.049*Math.sin(k*2);
            box(u,y,d,.19,.137,.203,k%2?0x536132:0x847f33,k);
            box(u,y+.073,d+.064,.134,.078,.115,k%3?0xfa94cf:0xd7549b,k*.31);
            box(u,y+.082,d+.068,.068,.134,.104,0xffb3d2,-k*.68);
            box(u,y+.092,d+.121,.046,.048,.036,0xffda73);
          }
        }
      }
    }
    facade(false,4.684);facade(true,4.15);
    for(let i=0;i<25;i++){
      const x=(i-12)*.215;
      const fabric=i%2?(past?0xffcea1:0xd491b1):(past?0xcf4753:0x9a3e62);
      box(x,2.957,.72,.216,.075,1.543,fabric,.418);
      box(x,2.519,1.406,.218,.268,.065,fabric);
      box(x,2.373,1.405,.167,.077,.067,fabric);
      box(x,2.662,1.441,.216,.024,.021,i%2?0xffefb7:0xff9e8a);
    }
    for(const x of [-2.46,2.46])
      rod(point(x,2.066,.072),point(x,2.638,1.373),.061,coal);

    // Через полвека старые эмалированные вывески уступили место неону.
    const sx=-side*1.697;
    for(const i of [-1,1]){
      box(sx+i*.418,3.992,.224,.069,.668,.081,coal);
      box(sx+i*.418,4.061,.235,.091,.092,.102,gild);
    }
    box(sx,4.182,.232,1.57,.063,.071,coal);
    const rect=past?(bakery?[385,8,105,82]:[256,6,121,82]):(bakery?[390,5,64,101]:[257,4,91,93]);
    const sw=past?1.369:bakery?.78:1.021,sh=past?.887:.996;
    const base=new T.Mesh(new T.CylinderGeometry(.56,.56,.136,24),
      new T.MeshBasicMaterial({color:coal}));
    base.rotation.x=Math.PI/2;
    base.position.set(sx,3.59,.334);
    base.scale.set(sw,1,sh);
    group.add(base);
    face.pane(sx,3.59,.426,sw,sh,rect,0,.11,24);
    if(!past) {
      // Трубки неона повторяют линии эмали и отстоят от неё на два сантиметра.
      const [u,v,w,h]=rect;
      const neon=(path,color)=>{
        let last;
        for(const [a,b] of path){
          const p=point(sx+(sw-.05)*((a-u-.5)/(w-1)-.5),3.59+(sh-.05)*(.5-(b-v-.5)/(h-1)),.446);
          if(last)rod(last,p,.027,color);
          last=p;
        }
      };
      const pink=0xffceef;
      if(bakery) {
        neon([[402,47],[405,52],[403,96],[410,90],[433,56],[438,56]],0xaeffff);
        neon([[410,27],[413,20],[422,13],[430,12],[437,17],[440,24],[439,34],
          [442,40],[441,49],[436,54],[426,54],[419,46],[411,49],[403,45],
          [401,38],[405,30],[413,28],[417,32]],pink);
      }else{
        neon([[267,43],[270,40],[280,39],[301,39],[317,42],[316,54],[313,64],
          [308,71],[300,78],[283,78],[275,72],[269,61],[267,53],[267,43],[277,47],[303,47],[317,44]],pink);
        neon([[317,52],[322,49],[327,50],[331,54],[330,60],[325,66],[320,68],[312,67]],pink);
        neon([[274,73],[263,75],[271,81],[283,85],[301,85],[311,82],[318,76],[309,74]],pink);
        for(const a of [285,293,302])neon([[a,34],[a+1,29],[a-2,23],[a-2,19],[a+1,14]],pink);
      }
      shine.add(sx,3.59,.478,.936,bakery?0x4ab7f7:0xff2799);
    }

    box(0,.092,.435,5.347,.147,.792,panel);
    for(let i=-5;i<=5;i++){
      const x=i*.481;
      box(x,.181,.471,.468,.096,.792,stone);
      box(x,.221,.873,.471,.03,.021,trim);
    }
    frame.finish();face.finish();shine.finish();
  }
  shop(-1);shop(1);
  street.rail(-9.76,21);
  street.lamp(3.573,-2.786,2.829);
  street.lamp(-3.294,-6.214,2.686);
  street.strand(point(-6,4.28,-2.17),point(5.4,4.298,-2.28),.472,22,past);
  kit.curve(0,1,24,u=>point(-6+u*13.4,4.358-1.339*u*(1-u),-2.85),.028,coal);

  // Летнее кафе, плетёные спинки стульев и цветы у дверей.
  const tableX=-4.93, tableZ=-1.396;
  for(const [x,y,z,r,h,c] of [[tableX,.789,tableZ,.551,.081,coal],[tableX,.856,tableZ,.557,.067,0xe29d6d],
    [tableX,.059,tableZ,.223,.118,coal],[tableX,.421,tableZ,.054,.767,wood]]){
    const part=new T.Mesh(new T.CylinderGeometry(r,r,h,18),new T.MeshBasicMaterial({color:c}));
    part.position.set(x,y,z);scene.add(part);
  }
  box(tableX,.994,tableZ,.134,.193,.153,0xffd67c);
  for(const d of [-1,1])box(tableX,.996+d*.115,tableZ,.171,.044,.171,gild);
  lights.add(tableX,1.01,tableZ+.111,.391,0xff9641);
  for(const dir of [-1,1]){
    const x=tableX+dir*.795,z=tableZ+.08;
    box(x,.47,z,.504,.067,.494,wood);
    box(x,.504,z,.48,.043,.461,0xe59a50);
    for(const k of [-1,1]){
      for(const i of [-1,1])rod(point(x+i*.231,.016,z+k*.231),point(x+i*.17,.46,z+k*.172),.041,coal);
      rod(point(x+dir*.171,.481,z+k*.18),point(x+dir*.314,1.061,z+k*.217),.041,wood);
    }
    for(let i=-3;i<=3;i++)
      rod(point(x+dir*.186,.574,z+i*.065),point(x+dir*.306,1.063,z+i*.061),.037,i%2?0xbd6e45:0xffbd71);
    for(let i=0;i<5;i++)box(x+dir*(.186+i*.031),.627+i*.112,z,.034,.039,.423,gild);
    box(x+dir*.316,1.083,z,.084,.093,.526,wood);
  }
  for(const [x,z] of [[-6.343,-1.49],[-3.924,-1.783],[4.071,-1.765],[6.536,-1.33]]) {
    for(const [y,w,h,c] of [[.267,.482,.48,wood],[.512,.55,.084,trim],[.539,.56,.028,gild],[.055,.45,.071,coal]])
      box(x,y,z,w,h,w,c);
    for(let i=0;i<38;i++){
      const a=i*2.412,r=.32*Math.sqrt(rand());
      const u=x+r*Math.sin(a),v=z+r*Math.cos(a),y=.922-r+.084*rand();
      box(u,y-.035,v,.173,.221,.152,pick([0x456053,0x434732,0x727c37,0x362638]),a);
      const flower=pick([0xd76192,0xff9dca,0xd66eaf,0xe18fd4]);
      box(u,y+.098,v,.147,.073,.118,flower,a);
      box(u,y+.117,v,.084,.111,.14,flower,a+.72);
      box(u,y+.13,v+.061,.043,.032,.048,0xffdfac);
    }
  }
  const lamp=street.finish();
  lights.finish();kit.finish();

  for(const side of [-1,1]){
    plant(side*7.24,-1.415,1.202,side<0,.07);
    plant(side*3.79,-7.924,1.274,side<0,-side*.27);
    plant(side*5.86,-10.511,1.773,side<0,side*.18);
  }
  function matureTree() {
    const grown=plant(.262,-1.124,.917,false,.024);
    const newWood=metalwork(grown);
    for(const [h,dir,len] of [[1.43,-1,1.84],[2.16,1,1.52],[2.94,-1,1.76],[3.32,1,1.967]]) {
      const a=point(-.187,h-.646,.06),b=point(-.27+dir*len*.37,h-.24,.208);
      const c=point(dir*len,h-.068,.23),d=point(dir*(len+.367),h+.242,.446);
      newWood.rod(a,b,.137,0x311a34);newWood.rod(b,c,.114,0x3e2345);
      newWood.rod(c,d,.074,0x552c48);
      for(let i=0;i<47;i++){
        const p=c.clone().lerp(d,rand()*1.23);
        p.x+=rand()*.41-.207;p.y+=rand()*.26-.138;p.z+=rand()*.271-.146;
        const color=pick([0xa65c91,0xca609c,0xe88ec1,0xffabce,0xffc7d4]);
        newWood.box(p.x,p.y,p.z,.106,.066,.094,color,i);
        newWood.box(p.x,p.y+.022,p.z+.022,.065,.09,.08,color,-i);
      }
    }
    newWood.finish();
    return grown;
  }
  const tree=past?null:matureTree();
  return {
    ready:Promenade.ready,
    update(t,j) {
      lamp(t);
      if(tree)tree.visible=!!j.flags.tree;
      trees.forEach((tree,i)=>tree.update(t+i*.527));
    }
  };
};
