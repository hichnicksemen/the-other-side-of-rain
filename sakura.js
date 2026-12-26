'use strict';

const sakuraModels=[];
function buildSakura(past) {
  const T = THREE, group = new T.Group();
  const tau = 2 * Math.PI;
  let seed = 539;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const pick = n => Math.floor(rand() * n);
  const point = p => new T.Vector3(...p);

  function texture(size, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const c = canvas.getContext('2d');
    paint((x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    });
    const map = new T.CanvasTexture(canvas);
    map.magFilter = map.minFilter = T.NearestFilter;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.colorSpace = T.SRGBColorSpace;
    map.generateMipmaps = false;
    return map;
  }

  const bark = past
    ? ['#29172e','#42223a','#5d3346','#8a474c','#ba6658','#e89266']
    : ['#161229','#221930','#38223e','#51304e','#764662','#aa6678'];
  const wood = texture(64, rect => {
    rect(0, 0, 64, 64, bark[2]);
    for (let i = 0; i < 245; i++) {
      const x = pick(64), y = pick(64), w = 1 + pick(4), h = 2 + pick(14);
      const n = pick(3) + pick(3);
      for (const dy of [0, -64]) {
        rect(x, y + dy, w, h, bark[n]);
        rect(x + 1, y + dy - 1, w, 2, bark[n]);
        if (n > 2) rect(x + w, y + dy + 1, 1, 2, bark[n+1]);
      }
    }
  });

  // Все ветви собраны в одну сетку. Кольца идут по изгибу дерева.
  const positions = [], uvs = [], colors = [], indices = [];
  function branch(path, sides = 6) {
    const points = path.map(point);
    let tangent = new T.Vector3(0, 0, 1), v = rand();
    const repeats = Math.max(1, Math.round(6 * path[0][3]));
    points.forEach((p, i) => {
      const prev = points[i-1] || p;
      const axis = (points[i+1] || p).clone().sub(prev).normalize();
      const binormal = axis.clone().cross(tangent).normalize();
      tangent = binormal.clone().cross(axis);
      v += p.distanceTo(prev);
      for (let j = 0; j <= sides; j++) {
        const a = tau * j / sides;
        const n = tangent.clone().multiplyScalar(Math.cos(a)).addScaledVector(binormal, Math.sin(a));
        const r = path[i][3] * (1 + .085 * Math.sin(3 * a + i * .77));
        const xyz = p.clone().addScaledVector(n, r);
        const l = .32 + .75 * Math.max(0, .28 - .68 * n.x + .26 * n.z + .45 * n.y);
        const k = positions.length / 3;
        positions.push(...xyz.toArray());
        colors.push(l, l, l + .07);
        uvs.push(j / sides * repeats, v);
        if (i && j) indices.push(k-sides-2,k,k-1, k-sides-2,k-sides-1,k);
        if(j>1 && j<sides) {
          if(!i)indices.push(k-j,k,k-1);
          if(i===points.length-1)indices.push(k-j,k-1,k);
        }
      }
    });
  }

  branch([[0,-.06,0,.53],[-.11,.26,0,.35],[-.26,.78,.06,.26],[-.23,1.14,.02,.245],
    [-.14,1.59,-.04,.25],[-.17,2,.02,.22],[-.33,2.38,.04,.217],[-.29,2.69,.06,.20],
    [-.41,3.18,.05,.17],[-.35,3.62,.02,.14],[-.12,3.95,.04,.12],[-.04,4.52,.04,.09],
    [.65,5.47,.1,.016]], 12);
  for (let i = 0; i < 7; i++) {
    const a = tau * i / 7, x = Math.cos(a), z = Math.sin(a);
    branch([[-.17,.73,.02,.12],[-.13+x*.22,.24,z*.22,.155],[x*.45,.09,z*.45,.11],
      [x*.7,.023,z*.68,.059],[x*.74,-.01,z*.84,.01]]);
  }
  branch([[-.17,1.83,.04,.14],[.04,2.32,.06,.149],[.3,2.64,.18,.1],[.51,3.3,.28,.085],
    [1,3.69,.26,.055],[1.68,4.28,.14,.026],[2.25,4.61,.14,.006]]);
  branch([[-.33,2.67,.07,.155],[-.53,2.93,0,.124],[-.63,3.38,-.07,.103],
    [-.89,3.67,-.1,.084],[-1.44,3.86,-.18,.067],[-1.93,3.86,-.21,.055],
    [-2.27,3.97,-.24,.037],[-2.8,3.92,-.27,.028],[-3.29,3.78,-.31,.016],[-3.74,3.72,-.34,.005]]);
  branch([[-.35,3.24,.03,.13],[-.72,3.86,.19,.097],[-1.27,4.27,.23,.079],
    [-1.75,4.4,.31,.05],[-2.15,4.93,.36,.027],[-2.82,5.3,.39,.01]]);
  branch([[-.23,2.18,0,.08],[-.52,2.44,-.09,.054],[-.59,2.56,-.11,.032],[-.62,2.63,-.12,.01]]);
  branch([[-.25,1.15,.02,.089],[-.48,1.28,.02,.064],[-.49,1.43,.04,.034]]);

  // Нижние побеги нависают над крышей остановки.
  const ends = [];
  function twig(a, b, d) {
    const m = a.map((n,k) => (n+b[k])*.5 + .18 * (rand()-.5));
    branch([[...a,d],[...m,Math.max(d*.62,.012)],[...b,.009]], 4);
    ends.push(b);
    if (d < .024) return;
    const sign = b[0] < -.52 ? -1 : 1;
    twig(m,[m[0]+sign*(.27+rand()*.28),m[1]+rand()*.42,m[2]+rand()*.61-.24],d*.57);
    twig(b,[b[0]+sign*rand()*.53,b[1]+rand()*.64,b[2]+rand()*.74-.45],d*.52);
  }
  twig([-1.45,3.86,-.18],[-1.81,3.7,-.31],.026);
  twig([-1.9,3.87,-.21],[-2.47,4.21,.12],.033);
  twig([-2.77,3.94,-.27],[-3.05,4.16,-.19],.026);
  twig([-.62,3.38,-.07],[-.95,3.81,.18],.035);
  twig([-.28,3.73,.02],[-.58,4.34,-.6],.054);
  twig([-.71,3.86,.19],[-1.28,4.03,-.74],.046);
  twig([-1.72,4.39,.31],[-2.45,4.63,.88],.039);
  twig([-.04,4.52,.04],[-.57,5.06,.53],.057);
  twig([.44,3.14,.23],[.33,3.64,.51],.042);
  twig([1,3.69,.26],[1.4,4.34,.69],.054);
  twig([-.07,3.99,.04],[.78,4.63,-.44],.05);
  twig([.04,2.32,.06],[.69,2.72,-.59],.028);
  twig([.43,5.17,.09],[.81,5.42,.51],.054);
  twig([.48,5.21,.09],[.16,5.83,-.4],.042);
  twig([-1.83,3.87,-.21],[-2.17,3.67,-.97],.025);
  twig([-3.29,3.78,-.31],[-3.72,3.66,-.91],.013);
  twig([-1.27,4.27,.23],[-1.42,4.86,.29],.049);
  function mesh(pos, uv, index, map, tint) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
    g.setIndex(index);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({map,vertexColors:true}));
    group.add(m);
  }
  mesh(positions, uvs, indices, wood, colors);

  const pink = past
    ? ['#512648','#8a3962','#cc5379','#fb808c','#ffa89e','#ffc1b5','#ffe6bc']
    : ['#331c46','#643663','#96518d','#cb6ea4','#f38fc5','#ffadd7','#ffdee4'];
  const flowers = texture(128, rect => {
    rect(0,0,128,128,pink[1]);
    for (let tile = 0; tile < 16; tile++) {
      const x0 = tile % 4 * 32 + 16, y0 = (tile >> 2) * 32 + 16;
      for (let i = 0; i < 25; i++) {
        const a = rand()*tau, r = Math.sqrt(rand());
        const x = x0+Math.round(11*r*Math.cos(a)), y = y0+Math.round(8*r*Math.sin(a));
        const light = i < 11 ? pick(2) : 1+pick(3)+(y<y0 ? 1 : 0);
        const s = 2+pick(2);
        rect(x-s-1,y-1,s*2+2,3,pink[light]);
        rect(x-1,y-s,3,s*2+1,pink[light]);
        rect(x-2,y-2,3,3,pink[light+1]);
        rect(x+1,y-1,2,2,pink[light+1]);
        rect(x,y-1,1,1,pink[light+2]);
      }
    }
  });

  // Соцветия на разных глубинах качаются с разной задержкой.
  ends.push([-3.65,3.72,-.33],[-3.34,3.78,-.38],[-2.78,3.91,-.22],[-2.51,3.95,-.29],
    [-2.19,3.85,-.17],[-1.27,3.89,-.27],[-.86,3.7,-.34],[-2.82,5.3,.39],
    [2.25,4.61,.14],[-.62,2.63,-.12],[-.49,1.43,.04]);
  // Излом кромки и смещённые вершины сохраняют неровный силуэт соцветия.
  const petals=[[-.24,.15,1],[.22,-.13,-1]], faces=[];
  for(let i=0;i<6;i++){
    const a=tau*i/6+.19, j=2+i, next=2+(i+1)%6;
    const r=i%2?.83:1;
    petals.push([r*Math.cos(a),r*Math.sin(a),i%2?-.19:.17]);
    faces.push(0,j,next,1,next,j);
  }
  const normal=new T.Vector3(), vertex=new T.Vector3();
  for (let layer = 0; layer < 3; layer++) {
    const pos = [], uv = [], index = [], tint=[];
    ends.forEach(([x,y,z],i) => {
      if (i % 3 !== layer) return;
      const bud = y < 2.7;
      const count = bud ? 1 : y < 4 ? 2 : 3;
      for (let k=0; k<count; k++) {
        const p = point([x,y,z]);
        if (k) p.add(point([rand()*.3-.15,rand()*.24-.1,rand()*.54-.27]));
        const size = bud ? .095 : .19 + rand()*.24;
        if (p.x < -.45 && !bud) p.y = Math.max(p.y, 3.5+size*.76);
        const rotation = new T.Euler(rand()-.5,rand()*2-1.42,rand()-.5);
        const u = pick(4), v = pick(4), j = pos.length / 3;
        for(const [a,b,c] of petals) {
          normal.set(a,b,c).applyEuler(rotation);
          vertex.set(a*.86,b*.67,c*.41).applyEuler(rotation).multiplyScalar(size).add(p);
          pos.push(vertex.x,vertex.y,vertex.z);
          uv.push((u+.5+a*.44+c*.06)*.25,(v+.5+b*.35-c*.04)*.25);
          const light=.94+.28*normal.y-.11*normal.x+.08*normal.z;
          tint.push(light,light,light+.035);
        }
        for(const n of faces)index.push(j+n);
      }
    });
    mesh(pos,uv,index,flowers,tint);
  }
  return group;
}

window.createSakura = function (past) {
  // В переулке деревья делят древесину и соцветия, но качаются независимо.
  const model=sakuraModels[+past]??=buildSakura(past);
  const group=model.clone(), layers=group.children.slice(1);
  function update(t) {
    layers.forEach((layer,i) => {
      const wind = Math.sin(t*1.72+i*.85) + .4*Math.sin(t*3.1+i);
      layer.position.x = .023*wind;
      layer.position.y = .016*Math.sin(t*2.35+i*1.8);
      layer.rotation.z = .004*wind;
    });
  }
  return {group,update};
};
