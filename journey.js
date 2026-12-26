'use strict';

const places = [
  ['Набережная', 'quay', 1], ['Парк аттракционов', 'park', .87],
  ['Переулок сакуры', 'sakura', .67], ['Станция у моря', 'station', .48],
  ['Затопленная библиотека', 'library', .29], ['Старый маяк', 'lighthouse', .11]
];
const memories = [
  ['boat', 'Бумажный кораблик', 'У него на дне дырочка. Маша говорит, что так он видит море.'],
  ['photo', 'Фотография', 'С высоты колеса видно даже наш балкон. На обороте Маша нарисовала нас с одинаковыми бантами.'],
  ['key', 'Маленький ключ', 'На зубчике застряла розовая щепка. За пятьдесят лет дерево так и не отпустило ключ.'],
  ['box', 'Музыкальная шкатулка', 'Последняя нота всегда звучит дважды. Бабушка, когда напевает, тоже так делает.'],
  ['letter', 'Письмо из библиотеки', '«Если дождь кончится, зажги фонарь у маяка. Я увижу. Даже если ты по ту сторону».']
];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ease = x => (x = clamp(x, 0, 1)) * x * (3 - 2 * x);
const saveKey = 'rain.seaside.3d.1';

class Journey {
  constructor(resume = true) {
    this.time = 0;
    this.level = 0;
    this.past = false;
    this.flags = {};
    let start = 429;
    if (resume) {
      try {
        const saved = JSON.parse(localStorage.getItem(saveKey));
        if (saved && places[saved.level] && saved.flags && Number.isFinite(saved.x)) {
          this.resumed = true;
          this.flags = saved.flags;
          this.level = saved.level;
          this.past = saved.past;
          start = saved.x;
        }
      } catch {}
    }
    this.spawn(start);
    this.particles = [];
    this.dialog = [];
    this.movie = null;
    this.notice = null;
    this.pour = -20;
    this.repaired = -20;
    if (this.flags.end) this.ending = true;
    if (this.flags.home) this.face=-1;
    if (this.level && !this.ending) this.chapter();
  }
  spawn(x) {
    this.x = clamp(x, 38, 1242);
    this.z = this.level ? .68 : .085;
    this.turn = this.heading = 0;
    this.walkDepth = false;
    this.y = this.ground;
    this.vx = this.vy = this.stride = 0;
    this.face = x > 1100 ? -1 : 1;
    this.floor = 'ground';
    this.grace = this.buffer = this.step = 0;
    this.destination = null;
  }
  save() {
    const { level, past, flags, x } = this;
    try { localStorage.setItem(saveKey, JSON.stringify({level, past, flags, x})); } catch {}
  }
  get ground() { return this.level ? 455 : 428; }
  get height() { return this.level ? 122 : 182; }
  get rain() { return this.flags.home ? 0 : places[this.level][2]; }
  get canLeave() { return this.flags[['boat','seed','key','box','letter'][this.level]]; }
  get target() {
    const f = this.flags, past = this.past;
    if (f.home) return 'Вернись к кофейне слева. Там тебя ждут.';
    if (this.canLeave) return (past ? 'Иди налево • ' : 'Иди направо • ') + places[this.level + 1][0];
    switch (this.level) {
      case 0:
        if (!past) return 'Встань в светящиеся круги и нажми ↓';
        if (!f.met) return 'Познакомься с девочкой в трамвае • E';
        return 'Возьми у Маши бумажный кораблик • E';
      case 1:
        if (!f.drain) return 'Заберись к водостоку справа и открой вентиль';
        if (!past) return 'Прыгни в лужу под водостоком • ↓';
        if (!f.snapshot) return 'Подойди к Маше у карусели и сделайте снимок';
        return f.photo ? 'Покажи Маше снимок у карусели' : 'Доберись до снимка у колеса обозрения справа';
      case 2:
        if (!f.tree) return past ? 'Посади вишнёвую косточку в центре переулка' : 'Найди в прошлом место для косточки';
        return past ? 'Вернись в настоящее и посмотри, что выросло' : 'Прыгай по ветвям к золотому ключику';
      case 3:
        if (!f.power) return past ? 'Поднимись к рычагу над багажом' : 'Когда здесь ещё ходили поезда? Загляни в лужу';
        return past ? 'Вернись в настоящее за шкатулкой' : 'С ящика прыгни на тележку и доберись до шкатулки';
      case 4:
        if (!f.pipe) return past ? 'Перекрой течь под потолком, пока труба цела' : 'В прошлом трубу ещё можно починить';
        return past ? 'Проверь, ушла ли вода в настоящем' : 'Найди Машино письмо под стеллажами справа';
      case 5:
        if (!f.light) return 'Зажги верхний фонарь у маяка';
        if (!past) return 'Найди последнюю лужу в луче маяка';
        return 'Поговори с Машей у моря';
    }
  }
  chapter() {
    this.toast(places[this.level][0], 4.7, this.target);
  }
  toast(text, seconds = 3.4, sub = '') {
    this.notice = {text, sub, until: this.time + seconds};
  }
  tell(lines, after) {
    this.notice = null;
    this.destination = null;
    this.dialog = lines;
    this.z = this.level ? (this.floor==='ground'?.68:.11) : .085;
    this.turn = this.heading = 0;
    this.walkDepth = false;
    this.after = after;
    this.vx = 0;
  }
  next() {
    if (!this.dialog.length) return;
    this.dialog.shift();
    sound.fx('page');
    if (!this.dialog.length) {
      const after = this.after;
      this.after = null;
      if (after) after();
      this.save();
    }
  }
  water() {
    const f = this.flags;
    if (f.home) return null;
    switch (this.level) {
      case 0: return [480, 105];
      case 1: return f.drain ? [818, 91] : null;
      case 2: return [310, 80];
      case 3: return [215, 72];
      case 4: return [522, 62];
      case 5: return f.light ? [626, 55] : null;
    }
  }
  atWater() {
    const pool = this.water();
    return pool && this.floor === 'ground' && Math.abs(this.x - pool[0]) <= pool[1];
  }
  objects(past = this.past) {
    const floors = [], items = [], f = this.flags, g = this.ground, t = this.time;
    const floor = (x, y, w, kind = 'board') => floors.push({x,y,w,kind,id:floors.length});
    const item = (name, x, y, radius = 76) => items.push({name,x,y,radius});
    let friend;
    switch (this.level) {
      case 0:
        if (f.home) item('home', 226, g, 91);
        else {
          item('cat', 141, g, 74);
          if (past) {
            if (!f.met) item('meet', 602, g, 205);
            else {
              friend = 629;
              if (!f.boat) item('boat', 546, g, 169);
              else item('talk', friend, g, 110);
            }
          }
        }
        break;
      case 1:
        if (!past) {
          floor(982, 370, 94, 'crate');
          floor(772, 275, 175);
          if (!f.drain) item('drain', 773, 275);
        } else {
          floor(574, 361, 120);
          floor(367, 296 + 38 * Math.sin(t * 1.65), 140, 'swing');
          floor(164, 201, 140);
          if (f.snapshot && !f.photo) item('photo', 164, 201);
          friend = 1045;
          item(f.photo && !f.seed ? 'seed' : 'talk', friend, g, 106);
        }
        break;
      case 2:
        if (past) {
          if (!f.tree) item('tree', 650, g, 82);
          friend = 834;
          item('talk', friend, g, 94);
        } else if (f.tree) {
          floor(542, 311, 171, 'branch');
          floor(735, 242, 154, 'branch');
          floor(550, 170, 147, 'branch');
          if (!f.key) item('key', 517, 170, 78);
        }
        break;
      case 3:
        floor(398, 366, 98, 'crate');
        if (past) {
          floor(587, 268, 152);
          if (!f.power) item('power', 587, 268);
          friend = 875;
          item('talk', friend, g, 110);
        } else {
          const offset = f.power ? 2*ease(.5 + .64*Math.sin(t*1.03)) - 1 : 1;
          floor(706 + offset * 140, 276, 138, 'cart');
          floor(1047, 189, 166);
          if (!f.box) item('box', 1047, 189);
        }
        break;
      case 4:
        if (past) {
          floor(747, 357, 151);
          floor(935, 272, 134);
          floor(1126, 188, 135);
          if (!f.pipe) item('pipe', 1126, 188);
          friend = 284;
          item('talk', friend, g, 110);
        } else if (f.pipe && !f.letter) item('letter', 1045, g);
        break;
      case 5:
        if (!past) {
          floor(330, 367, 97, 'crate');
          floor(504, 283, 140);
          floor(692, 203, 143);
          if (!f.light) item('light', 693, 203);
        } else {
          friend = 914;
          item('bye', friend, g, 130);
        }
        break;
    }
    if (this.level && !f.home) item('back', 34, g, 50);
    if (this.canLeave && !f.home) item('exit', 1245, g, 57);
    return {floors, items, friend};
  }
  near() {
    return this.objects().items.find(i => Math.abs(this.x-i.x) <= i.radius && Math.abs(this.y-i.y) < 30 && this.floor !== null);
  }
  burst(x, y, n = 15, bright = false) {
    for (let i=0; i<n; i++) this.particles.push({
      x, y, vx: (Math.random()-.5)*n*12, vy: -Math.random()*245-40,
      age: 0, bright, duration: .3+Math.random()*.42
    });
  }
  collect(name, lines, after) {
    this.burst(this.x, this.y-44, 18, true);
    sound.fx(name==='box' ? 'box' : 'chime');
    this.tell(lines, () => {
      this.flags[name] = true;
      if (after) after();
      this.toast('В дневнике • ' + memories.find(m=>m[0]===name)[1], 4, this.target);
    });
  }
  use() {
    if (this.dialog.length) return this.next();
    if (this.movie || this.ending) return;
    const obj = this.near(), f = this.flags;
    if (!obj) {
      if (this.atWater()) this.dive();
      else this.toast(this.target);
      return;
    }
    this.destination = null;
    if (obj.name==='talk' || obj.name==='seed') {
      this.face = this.x>obj.x ? -1 : 1;
      this.x = obj.x - this.face*this.height*.78;
    }
    switch (obj.name) {
      case 'meet':
        this.spawn(455);
        this.movie = {type:'meet', age:0, duration:1.55};
        sound.fx('tram');
        break;
      case 'boat':
        this.spawn(455);
        this.collect('boat', [
          ['Девочка', 'Лови! Только за бортик. На дне дырочка, чтобы он видел море.'],
          ['Ася', 'Ты меня видела? Оттуда, из лужи?'],
          ['Маша', 'Ага. Я тебе уже третью остановку машу! Я Маша. А ты?'],
          ['Ася', 'Ася. Странно… Бабушка говорила, что последний трамвай ушёл отсюда пятьдесят лет назад.'],
          ['Маша', 'Так вот же он! Смотри, уходит. Давай завтра в парк? Покажу тебе весь город с колеса.']
        ], () => { this.depart=this.time; sound.fx('tram'); });
        break;
      case 'drain':
        challenge('drain',()=>{
          f.drain=true;
          this.pour=this.time;
          sound.fx('lever');
          this.toast('Вода бежит на мостовую',4,this.target);
        });
        break;
      case 'photo':
        this.collect('photo', [['Ася','А вот и наш снимок! Маша нарисовала мне бант. И коту тоже.','photo']]);
        break;
      case 'seed':
        this.tell([
          ['Маша','Возьми. Это косточка от самой сладкой вишни. Бабушка всегда оставляет мне последнюю.'],
          ['Ася','Моя тоже! Давай посадим её возле кафе? Я завтра узнаю, какая она через пятьдесят лет.'],
          ['Маша','Тогда я спрячу для тебя кое-что на самой верхней ветке. Только не подглядывай!']
        ], () => { f.seed=true; this.toast(this.target); });
        break;
      case 'tree':
        f.tree=true;
        this.burst(650,this.ground,10,true);
        sound.fx('chime');
        this.tell([['Маша','Полей её из ладошек. А теперь беги смотреть! Я пока здесь посижу.']], () => this.toast(this.target));
        break;
      case 'key':
        this.collect('key', [['Ася','Тёплый… Как будто ты только что держала его в ладони. А на ленточке написано «На вокзале».','key']]);
        break;
      case 'power':
        f.power=true;
        sound.fx('lever');
        this.toast('Багажная тележка тронулась', 4, this.target);
        break;
      case 'box':
        this.collect('box', [
          ['Ася','Ключ подошёл. А в крышку вклеен читательский билет Маши.','box'],
          ['Ася','Эту песенку я знаю. В конце нужно дважды нажать одну и ту же клавишу. Бабушка меня научила.']
        ]);
        break;
      case 'pipe':
        challenge('pipe',()=>{
          f.pipe=true;
          this.repaired=this.time;
          sound.fx('lever');
          this.toast('Труба больше не течёт',4,this.target);
        });
        break;
      case 'letter':
        this.collect('letter', [
          ['Маша','«Асенька, у нас уже третий день сухо. Я всё хожу к остановке. Вдруг от тебя хоть капелька осталась?»','letter'],
          ['Маша','«Если дождь кончится, зажги фонарь у маяка. Я увижу. Даже если ты по ту сторону».'],
          ['Ася','В углу две девочки в одинаковых бантах. И одна маленькая кошачья лапа.']
        ]);
        break;
      case 'light':
        f.light=true;
        sound.fx('bell');
        this.burst(692,152,20,true);
        this.toast('На камнях блеснула последняя лужа', 4, this.target);
        break;
      case 'bye':
        sound.fx('box');
        this.spawn(800);
        this.tell([
          ['Маша','Дай ещё раз послушать. Вот здесь… динь, динь. Когда у меня будет внучка, я научу её играть.'],
          ['Ася','А если она всё время будет промахиваться?'],
          ['Маша','Я нарисую на клавише смешного кота. А что?']
        ],()=>challenge('memory',ask=>{
          const end=[
          ['Ася','У нас на пианино такой есть. Ты его нарисовала, бабушка. Я только теперь поняла.'],
          ['Маша','Бабушка… А я хорошая?'],
          ['Ася','Ты моя лучшая подруга. В обоих городах.'],
          ['Маша','Тогда договорились. Я дождусь тебя у кофейни. А кораблик отпустим? Он уже полвека хочет в море.']
          ];
          if(ask)end.unshift(['Ася','А как ты её будешь звать?'],['Маша','Внучку? Асенькой. Мне теперь очень нравится это имя.']);
          this.tell(end,()=>{
            this.movie={type:'farewell',age:0,duration:3.9};
            sound.fx('splash');
          });
        }));
        break;
      case 'home':
        this.spawn(262);
        this.face=-1;
        this.tell([
          ['Бабушка','Ну наконец-то. Садись к окну. Я тебе последнюю вишенку оставила.'],
          ['Ася','Бабуль, а как ты узнала, что я приду?'],
          ['Бабушка','Утром нашла в луже бумажный кораблик. А на донышке…'],
          ['Ася','Дырочка. Чтобы он видел море.']
        ], () => { f.end=true; this.ending=true; sound.fx('chime'); });
        break;
      case 'talk':
        if (this.level===1 && !f.snapshot) {
          this.spawn(963);
          this.tell([
            ['Маша','Ася! Сюда, пока фотограф не ушёл. Встань поближе.'],
            ['Ася','А вдруг на снимке будет только одна из нас? Вчера в луже я видела только себя.'],
            ['Маша','Тогда я тебя дорисую. Хочешь, с таким же бантом, как у меня?']
          ], () => { this.movie={type:'snapshot', age:0,duration:2.55}; });
          break;
        }
        this.tell([['Маша', [
          'Догони меня у колеса! Отсюда всё время прямо, мимо остановки.',
          f.seed ? 'Посади косточку в переулке. Дождь сам её польёт.' : 'Смотри, наш снимок унесло ветром! Вон он, справа от колеса.',
          f.tree ? 'Ух, как долго ждать! Интересно, кто из нас вырастет выше?' : 'Вот здесь, на солнечном месте. Хочу, чтобы из окна кафе были видны цветы.',
          'У папы на станции всё чинится одним рычагом. Даже то, что сломается через сто лет.',
          'Если опоздаю к трамваю, оставлю тебе письмо под правой полкой. Только бы труба не лопнула!'
        ][this.level]]]);
        break;
      case 'cat':
        sound.fx('cat');
        this.tell([['Ася',this.past ? 'Рыжий, ты и здесь? Или это твой дедушка?' : 'Тише, я тебя не разбужу. Только погляжу, что там в луже.']]);
        break;
      case 'exit': this.travel(1); break;
      case 'back': this.travel(-1); break;
    }
    this.save();
  }
  travel(direction) {
    if (this.movie || this.flags.home) return;
    this.movie = {type:'travel', age:0, duration:.85, direction};
    this.notice=null;
    this.destination=null;
  }
  dive() {
    if (this.movie || this.dialog.length || this.ending) return;
    if (!this.atWater()) {
      if (this.floor !== 'ground' && this.floor !== null) {
        this.floor=null;
        this.y+=5;
        this.vy=30;
        this.grace=0;
      } else this.toast(this.water() ? 'Встань в светящиеся круги на воде' : this.target);
      return;
    }
    this.movie = {type:'dive',age:0,duration:2.26,wasPast:this.past};
    this.destination = this.notice = null;
    this.vx = 0;
    this.face = 1;
    sound.fx('jump');
  }
  animate(dt) {
    const m = this.movie;
    m.age += dt;
    const p = m.age / m.duration;
    if (m.type==='snapshot' && p>=.22 && !m.flash) {
      m.flash=true;
      sound.fx('page');
    }
    if (m.type==='dive' && !m.splash && p>=.31) {
      this.burst(this.x, this.ground, 38);
      m.splash = true;
      sound.fx('splash');
    }
    if (!m.changed && p >= (m.type==='farewell' ? .83 : .5)) {
      m.changed=true;
      if (m.type==='dive') {
        this.past=!this.past;
        this.burst(this.x,this.ground,26,true);
        sound.fx('switch');
      }
      if (m.type==='travel') {
        this.level+=m.direction;
        this.past=false;
        this.spawn(m.direction>0 ? 111 : 1152);
        this.chapter();
      }
      if (m.type==='farewell') {
        this.flags.home=true;
        this.level=0;
        this.past=false;
        this.spawn(467);
        this.face=-1;
        this.toast('Дождь кончился', 5, this.target);
      }
      sound.setScene(this.past, this.rain);
      this.save();
    }
    if (p>=1) {
      this.movie=null;
      if (m.type==='snapshot') {
        this.flags.snapshot=true;
        this.toast('Ветер подхватил снимок!', 4, this.target);
        this.save();
      }
      if (m.type==='meet') {
        this.flags.met=true;
        this.save();
      }
      if (m.type==='dive') {
        this.toast(this.past ? 'Пятьдесят лет назад' : 'Настоящее', 3.6, this.target);
        if (!this.level && this.past && !this.flags.met) sound.fx('tram');
      }
    }
  }
  update(dt, axis) {
    if (this.dialog.length || this.ending) return;
    const old = this.objects().floors;
    this.time+=dt;
    for (const p of this.particles) {
      p.age+=dt; p.x+=dt*p.vx; p.y+=dt*p.vy; p.vy+=dt*670;
    }
    this.particles=this.particles.filter(p=>p.age<p.duration);
    if (this.movie) return this.animate(dt);
    const floors = this.objects().floors;
    if (typeof this.floor==='number') {
      const i=this.floor;
      this.x+=floors[i].x-old[i].x;
      this.y=floors[i].y;
    }
    if (axis) this.destination=null;
    else if (this.destination!==null) {
      const dx=this.destination-this.x;
      if (Math.abs(dx)<9) { this.destination=null; this.vx=0; }
      else axis=Math.sign(dx);
    }
    if (this.floor!==null) this.grace=.105;
    else this.grace-=dt;
    if (this.grace>0 && this.buffer>0) {
      this.vy=-705;
      this.buffer=this.grace=0;
      this.floor=null;
      sound.fx('jump');
      this.burst(this.x,this.y,6);
    }
    this.buffer-=dt;
    const speed = this.level ? 318 : 339;
    const acc = dt * (this.floor===null ? 2250 : 3200);
    this.vx+=clamp(axis*speed-this.vx,-acc,acc);
    if (axis) this.face=axis;
    this.x=clamp(this.x+this.vx*dt,this.flags.home ? 254 : 36,1244);
    if (this.floor!==null && this.vx) {
      const d=Math.abs(this.vx)*dt;
      this.stride+=d/this.height/1.65;
      this.step+=d;
      if (this.step>this.height*90/237) {
        this.step-=this.height*90/237;
        sound.fx('step');
        if (this.atWater()) this.burst(this.x,this.y,5);
      }
    }
    const before=this.y, was=this.floor;
    this.vy+=dt*1570;
    this.y+=dt*this.vy;
    this.floor=null;
    if (this.y>=this.ground) { this.y=this.ground; this.floor='ground'; }
    if (this.vy>=0) for (const p of floors) {
      if (before<=Math.max(p.y,old[p.id].y)+.1 && this.y>=p.y && Math.abs(this.x-p.x)<p.w/2+9) {
        this.y=p.y; this.floor=p.id;
      }
    }
    if (this.floor!==null) {
      if (was===null && this.vy>240) {
        this.burst(this.x,this.y,9);
        sound.fx(this.atWater() ? 'splash' : 'land');
      }
      this.vy=0;
    }
    if (this.floor==='ground' && this.x>=1243 && axis>0) {
      if (this.canLeave) this.travel(1);
      else if (!this.notice || this.notice.until<this.time) this.toast(this.target);
    }
    if (this.floor==='ground' && this.x<=37 && axis<0 && this.level) this.travel(-1);
  }
}
