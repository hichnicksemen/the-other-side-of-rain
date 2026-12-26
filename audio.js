window.sound = (() => {
  const music = new Audio('sound/lofi.mp3');
  const rain = new Audio('sound/rain.mp3');
  const overlap = new Audio(rain.src);
  const piano = new Audio('sound/piano.mp3');
  const tracks = [music, rain, overlap, piano];
  for (const track of tracks) {
    track.loop = true;
    track.volume = 0;
  }
  overlap.addEventListener('loadedmetadata', () => { overlap.currentTime = overlap.duration / 2; }, {once: true});

  let enabled = true;
  try { enabled = localStorage.getItem('rain3d:muted') !== '1'; } catch {}
  let started = false, past = false, intensity = 1, ending = false;
  let context, output, noise, fading, rainVolume = 0;

  // Пока браузер возвращает дорожку к началу, дождь звучит из середины той же записи.
  function mixRain() {
    const edge = Math.min(rain.currentTime, rain.duration - rain.currentTime);
    const mix = overlap.readyState >= 2 && !overlap.paused && Number.isFinite(edge)
      ? Math.min(1, Math.max(0, (3 - edge) / 2)) : 0;
    rain.volume = rainVolume * Math.cos(mix * Math.PI / 2);
    overlap.volume = rainVolume * Math.sin(mix * Math.PI / 2);
    rain.muted = !rainVolume || mix === 1;
    overlap.muted = !rainVolume || mix === 0;
  }
  rain.addEventListener('timeupdate', mixRain);

  // Отдельные элементы позволяют открыть игру с диска без сетевых запросов.
  function fade() {
    cancelAnimationFrame(fading);
    if (!started || !enabled || document.hidden) return;
    const current = ending ? piano : music;
    const previous = ending ? music : piano;
    const fromMusic = current.volume, fromRain = rainVolume, fromPrevious = previous.volume;
    const toMusic = ending ? 0.68 : past ? 0.74 : 0.58;
    const toRain = past ? 0 : intensity * 0.55;
    const duration = previous.paused ? (current.currentTime ? 850 : 180) : 1800;
    const t0 = performance.now();
    function update(now) {
      const t = Math.min(1, Math.max(0, now - t0) / duration);
      const k = t * t * (3 - 2 * t);
      previous.volume = fromPrevious * (1 - k) ** 2;
      current.volume = fromMusic + (toMusic - fromMusic) * (previous.paused ? k : k * k);
      rainVolume = fromRain + (toRain - fromRain) * k;
      mixRain();
      if (t < 1) fading = requestAnimationFrame(update);
      else previous.pause();
    }
    fading = requestAnimationFrame(update);
  }

  function play() {
    for (const track of [ending ? piano : music, rain, overlap]) {
      if (track.paused) track.play().catch(() => {});
    }
    if (context) {
      output.gain.setTargetAtTime(1, context.currentTime, 0.015);
      if (context.state !== 'running') context.resume().catch(() => {});
    }
  }

  function start() {
    if (!enabled || document.hidden) return;
    if (!started) {
      started = true;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        context = new AudioContext();
        output = context.createGain();
        output.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      fade();
    }
    play();
  }

  function sync() {
    if (!started) return;
    if (enabled && !document.hidden) {
      play();
      fade();
    } else {
      cancelAnimationFrame(fading);
      for (const track of tracks) track.pause();
      piano.volume = music.volume = rainVolume = 0;
      mixRain();
      if (context) output.gain.setTargetAtTime(0, context.currentTime, 0.015);
    }
  }
  document.addEventListener('visibilitychange', sync);

  function pulse(source, time, duration, level, attack, filter) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(level, time + attack);
    gain.gain.exponentialRampToValueAtTime(0.00001, time + duration);
    (filter ? source.connect(filter) : source).connect(gain).connect(output);
    if (filter) source.start(time, Math.random() * (noise.duration - duration));
    else source.start(time);
    source.stop(time + duration);
  }

  function fx(name) {
    if (!enabled || !context || document.hidden) return;
    const now = context.currentTime;
    function tone(hz, end, duration, level, delay = 0, attack = 0.008) {
      const osc = context.createOscillator();
      osc.frequency.setValueAtTime(hz, now + delay);
      osc.frequency.exponentialRampToValueAtTime(end, now + delay + duration * 0.65);
      pulse(osc, now + delay, duration, level, attack);
    }
    function rustle(hz, duration, level, delay = 0, attack = 0.008) {
      const source = context.createBufferSource();
      source.buffer = noise;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = hz;
      pulse(source, now + delay, duration, level, attack, filter);
    }
    function ring(hz, level, delay = 0) {
      tone(hz, hz, 1.65, level, delay);
      tone(hz * 2.013, hz * 2.013, 1.12, level * 0.42, delay);
      tone(hz * 3.71, hz * 3.71, 0.5, level * 0.19, delay);
    }

    switch (name) {
      case 'step':
      case 'land':
      case 'jump': {
        const level = name === 'step' ? 0.054 : 0.11;
        const pitch = 0.9 + Math.random() * 0.2;
        tone(155 * pitch, 72, 0.16, level);
        rustle(670 * pitch, 0.17, level * 1.8);
        rustle(3800 * pitch, 0.13, level * 0.56, 0.026);
        if (name === 'jump') rustle(1420, 0.35, 0.059, 0.015, 0.067);
        break;
      }
      case 'splash':
        rustle(440, 0.65, 0.32, 0, 0.035);
        rustle(2680, 0.82, 0.17, 0.06, 0.105);
        for (let i = 0; i < 13; i++) {
          const hz = 290 + Math.random() * 900;
          tone(hz, hz * 2.2, 0.086, 0.032, Math.random() * 0.43);
        }
        break;
      case 'switch':
        rustle(290, 1.8, 0.35, 0, 0.44);
        tone(128, 65, 1.55, 0.10, 0, 0.35);
        ring(1046, 0.034, 0.38);
        break;
      case 'chime': ring(1318, 0.033); break;
      case 'bell': ring(523, 0.085); break;
      case 'ivory':
        rustle(1640,.055,.055);
        ring(1046,.056,.012);
        break;
      case 'box':
        for (const delay of [0.09, 0.58]) {
          rustle(1640, 0.055, 0.055, delay);
          ring(1046, 0.056, delay + 0.012);
        }
        break;
      case 'tram':
        rustle(164, 1.9, 0.32, 0, 0.4);
        rustle(2750, 1.1, 0.042, 0.13, 0.1);
        ring(680, 0.057);
        ring(680, 0.064, 0.28);
        break;
      case 'lever':
        for (const delay of [0, 0.16]) {
          rustle(560, 0.22, 0.22, delay);
          tone(250, 130, 0.12, 0.082, delay);
          tone(1820, 1790, 0.21, 0.019, delay);
        }
        break;
      case 'page':
        rustle(2200, 0.26, 0.07, 0, 0.076);
        rustle(940, 0.18, 0.11, 0.065, 0.055);
        break;
      case 'cat':
        for (let n = 1; n <= 5; n++) {
          const osc = context.createOscillator();
          osc.frequency.setValueCurveAtTime([430, 580, 622, 610, 520, 390, 350].map(hz => hz * n), now, 0.5);
          pulse(osc, now, 0.91, 0.047 / n, 0.22);
        }
        break;
    }
  }

  return {
    start,
    fx,
    finale(on = true) {
      if (ending === on) return;
      ending = on;
      if (ending) piano.currentTime = 0;
      sync();
    },
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('rain3d:muted', enabled ? '0' : '1'); } catch {}
      if (!started) start();
      else sync();
      return enabled;
    },
    setScene(isPast, wetness = 1) {
      if (past === isPast && intensity === wetness) return;
      past = isPast;
      intensity = Math.min(1, Math.max(0, wetness));
      fade();
    }
  };
})();
