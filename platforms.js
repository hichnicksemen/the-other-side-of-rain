'use strict';

window.makePlatforms = function makePlatforms(scene, past, kit, level) {
  const T = THREE;
  const {point, metalwork} = kit;
  const slots = [];
  const edge = 0x251a32, wood = past ? 0x9e5140 : 0x754459;
  const grain = past ? 0xec9264 : 0xc0776a, dark = past ? 0x65313b : 0x48273f;
  const brass = past ? 0xe9a249 : 0xb77a58, iron = 0x37314a;
  const light = past ? 0xffec94 : 0xffda87;

  function make(p, top) {
    const group = new T.Group();
    group.name = 'Опора ' + (p.id+1);
    const {box,rod,finish} = metalwork(group);
    const w=p.w/100, rim=w/2, z=.38;
    function bolt(x,y,front) {
      box(x,y,front,.045,.045,.02,edge);
      box(x-.006,y+.006,front+.011,.024,.024,.012,light);
    }
    function post(x, z, h) {
      box(x,-(h+.15)*.5,z,.127,h-.15,.122,dark);
      box(x-.016,-(h+.15)*.5,z+.064,.059,h-.15,.016,wood);
      box(x+.029,-(h+.15)*.5,z+.065,.018,h-.15,.019,grain);
      for(const y of [-.235,.06-h]){
        box(x,y,z,.157,.109,.159,iron);
        box(x,y+.046,z,.164,.021,.167,brass);
        bolt(x,y,z+.08);
      }
    }
    function board() {
      box(0,-.116,0,w,.137,z*2,edge);
      const n = Math.round(w/.26);
      for(let i=0;i<n;i++) {
        const x=-rim+(i+.5)*w/n;
        box(x,-.068,0,w/n-.011,.135,z*2+.009,i%2 ? wood : dark);
        box(x,-.059,z+.005,w/n-.017,.116,.01,i%2 ? grain : wood);
        box(x,-.06,z+.012,w/n-.024,.059,.009,i%2 ? wood : dark);
        box(x-.026,-.036,z+.016,w/n*.62,.018,.009,grain);
        box(x+.033,-.074,z+.017,w/n*.37,.016,.01,grain);
        box(x,-.011,z+.018,w/n-.019,.022,.009,light);
        for(let k=0;k<3;k++){
          box(x-.06+.055*k,-.007,.15*Math.sin(i+k),.012,.013,.26,grain);
        }
      }
      for(const sign of [-1,1]) {
        const x=sign*(rim-.083);
        box(x,-.112,0,.146,.152,.807,brass);
        box(x,-.056,0,.18,.033,.814,light);
        box(x,-.178,0,.104,.096,.815,brass);
        bolt(x,-.118,.404);
      }
    }
    function crate() {
      box(0,-top*.5,0,w,top-.037,.76,edge);
      for(let i=-2;i<=2;i++) {
        const x=i*(w-.12)/5;
        box(x,-top*.5,0,(w-.12)/5-.011,top-.1,.773,i%2 ? wood : dark);
        box(x-.048,-top*.45,.388,.014,top*.58,.011,grain);
        box(x+.047,-top*.54,.388,.029,top*.45,.011,wood);
      }
      for(const s of [-1,1]) {
        box(s*(rim-.05),-top/2,0,.1,top-.05,.79,wood);
        box(s*(rim-.084),-top/2,.397,.018,top-.139,.009,grain);
        box(0,s>0 ? -.044 : .044-top,0,w,.088,.796,wood);
        for(const y of [-.087,.087-top]) {
          box(s*(rim-.089),y,0,.175,.162,.797,brass);
          bolt(s*(rim-.069),y,.404);
        }
        rod(point(s*(rim-.013),-.128,-.33),point(s*(rim-.013),.128-top,.33),.061,grain);
      }
      box(0,-.014,.4,w,.028,.021,light);
      rod(point(.154-rim,.118-top,.342),point(rim-.154,-.118,.342),.103,grain);
      rod(point(.162-rim,.104-top,.355),point(rim-.146,-.132,.355),.098,wood);
    }
    function branch() {
      const s=p.x<650 ? -1 : 1;
      const trunk=point([.119,-.027,-.09][p.id]-(p.x-640)/100,-.38,-1.11);
      const elbow=point(-s*(rim-.47),-.154,-.22);
      rod(trunk,elbow,.22,dark);
      rod(elbow,point(s*.39,-.143,.047),.16,wood);
      box(0,-.087,0,w,.174,.47,dark);
      box(0,-.057,0,w-.047,.1,.51,wood);
      for(let i=0;i<13;i++) {
        const x=(i-6)*w/13;
        box(x,-.045,.262,.074,.038,.033,i%3 ? grain : wood);
        box(x,-.013,.27,.078,.025,.023,light);
        box(x,-.157,.195,.093,.076*(i%3+1),.064,i%2 ? dark : wood);
      }
      rod(point(s*(rim-.3),-.12,-.14),point(s*(rim+.083),.118,-.27),.066,dark);
      for(let i=0;i<15;i++){
        const a=i*2.39;
        const tint=[0xa7457d,0xc45c96,0xff9aba,0xffc7cf,0xff80b8][i%5];
        box(s*(rim+.11+.113*Math.cos(a)),.067+.093*Math.sin(a),-.2+.014*i,.094,.084,.085,tint,a);
      }
    }
    if(p.kind==='crate') crate();
    else if(p.kind==='branch') branch();
    else {
      board();
      if(p.kind==='swing' || p.kind==='cart') {
        // Тросы позади девочки. Качели ходят в вертикальных направляющих.
        const cart=p.kind==='cart', span=cart ? 2.43 : rim+.21;
        const rail=4.53, max=rail-top;
        const support=new T.Group();
        const rig=metalwork(support);
        const mid=cart ? .66 : (p.x-640)/100;
        rig.box(mid,rail,-.281,span*2+.22,.118,.165,iron);
        rig.box(mid,rail+.029,-.19,span*2+.22,.021,.039,grain);
        for(const s of [-1,1]) {
          const x=s*(rim-.122);
          const anchor=mid+s*span;
          rig.box(anchor,rail/2,-.69,.105,rail,.142,dark);
          rig.box(anchor-.011,rail/2,-.609,.029,rail,.013,wood);
          rig.box(anchor,rail,-.47,.146,.117,.59,brass);
          rig.rod(point(anchor,rail-.72,-.69),point(anchor-s*.59,rail,-.28),.079,iron);
          box(x,.004,-.29,.135,.125,.141,iron);
          bolt(x,.017,-.209);
          if(cart) {
            box(x,max*.5,-.294,.047,max,.062,edge);
            box(x+.01,max*.5,-.258,.014,max,.019,brass);
            box(x,max,-.277,.19,.228,.273,iron);
            box(x,max,-.131,.124,.111,.036,brass);
            bolt(x,max,-.109);
          } else {
            rig.box(mid+x,rail*.5,-.3,.051,rail,.061,iron);
            rig.box(mid+x+.014,rail*.5,-.259,.017,rail,.013,brass);
            box(x,.087,-.29,.113,.197,.133,brass);
            bolt(x,.11,-.212);
          }
        }
        rig.finish();
        scene.add(support);
      } else {
        for(const s of [-1,1]) {
          const x=s*(rim-.168);
          post(x,-.26,top);
          rod(point(x,-.54,-.27),point(x-s*.32,-.176,-.27),.078,wood);
        }
      }
    }
    finish();
    scene.add(group);
    return group;
  }

  return {update(t,j) {
    // Верх площадки и движение опоры всегда совпадают с расчётом прыжков.
    const floors=j.objects(past).floors;
    for(const slot of slots) slot.visible=false;
    for(const p of floors) {
      const top=(j.ground-p.y)/100;
      const slot=slots[p.id] ??= make(p,top);
      slot.visible=true;
      slot.position.set((p.x-640)/100,top,0);
    }
  }};
};
