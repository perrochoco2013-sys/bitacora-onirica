// Música original de la página. La crea el propio navegador (no hay archivo de audio ni derechos de terceros):
// acordes largos y suaves, viento lejano y campanitas con eco. Nunca suena sin un clic del visitante.
const Sonido = (() => {
  const ACORDES = [
    [130.81, 196.00, 246.94, 293.66, 329.63], // Do mayor 9
    [110.00, 164.81, 246.94, 261.63, 329.63], // La menor 9
    [87.31, 174.61, 220.00, 246.94, 329.63],  // Fa lidio
    [98.00, 146.83, 220.00, 261.63, 293.66]   // Sol suspendido
  ];
  const NOTAS = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66];
  const DURA = 12;
  let ctx, maestro, entrada, volumen = .5, encendido = false, reloj, acorde = 0, sigAcorde = 0, sigCampana = 0;
  const guardar = v => { try { localStorage.setItem('sonido', v); } catch { /* sin almacenamiento */ } };
  const recordado = () => { try { return localStorage.getItem('sonido'); } catch { return null; } };
  const avisar = () => document.dispatchEvent(new CustomEvent('sonido', { detail: encendido }));

  function ruido(segundos, forma) {
    const n = Math.floor(ctx.sampleRate * segundos), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * forma(i / n); }
    return b;
  }
  function crear() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    maestro = ctx.createGain(); maestro.gain.value = 0;
    const limite = ctx.createDynamicsCompressor();
    maestro.connect(limite).connect(ctx.destination);
    entrada = ctx.createGain();
    const eco = ctx.createConvolver(), ecoVol = ctx.createGain();
    eco.buffer = ruido(5, x => (1 - x) ** 3); ecoVol.gain.value = .9;
    entrada.connect(maestro); entrada.connect(eco).connect(ecoVol).connect(maestro);
    // Viento
    const viento = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), vol = ctx.createGain(), ola = ctx.createOscillator(), olaVol = ctx.createGain();
    viento.buffer = ruido(7, () => 1); viento.loop = true;
    filtro.type = 'bandpass'; filtro.frequency.value = 420; filtro.Q.value = .6; vol.gain.value = .022;
    ola.frequency.value = .06; olaVol.gain.value = 190; ola.connect(olaVol).connect(filtro.frequency);
    viento.connect(filtro).connect(vol).connect(maestro); viento.start(); ola.start();
  }
  function colchon(notas, t) {
    const filtro = ctx.createBiquadFilter(), vol = ctx.createGain();
    filtro.type = 'lowpass'; filtro.frequency.setValueAtTime(380, t); filtro.frequency.linearRampToValueAtTime(1100, t + DURA * .6); filtro.frequency.linearRampToValueAtTime(420, t + DURA + 7);
    vol.gain.setValueAtTime(0, t); vol.gain.linearRampToValueAtTime(.075, t + 5); vol.gain.setValueAtTime(.075, t + DURA - 1); vol.gain.linearRampToValueAtTime(0, t + DURA + 7);
    filtro.connect(vol).connect(entrada);
    notas.forEach((f, i) => [-5, 5].forEach(desafina => {
      const o = ctx.createOscillator(); o.type = i ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = desafina;
      o.connect(filtro); o.start(t); o.stop(t + DURA + 7.2);
    }));
  }
  function campana(f, t, fuerza) {
    [[1, 1, 3.4], [2.01, .28, 1.8], [3.02, .1, .9]].forEach(([parcial, v, dura]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * parcial; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza * v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
      o.connect(g).connect(entrada); o.start(t); o.stop(t + dura + .1);
    });
  }
  function latido() {
    const t = ctx.currentTime + .1;
    if (t >= sigAcorde) { colchon(ACORDES[acorde++ % ACORDES.length], t); sigAcorde = t + DURA; }
    if (t >= sigCampana) {
      const n = Math.floor(Math.random() * 5);
      campana(NOTAS[n], t, .03); if (Math.random() < .5) campana(NOTAS[n + 2], t + .45, .02);
      sigCampana = t + 3 + Math.random() * 5;
    }
  }
  function subir(v, s) { const g = maestro.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); }
  async function encender() {
    if (encendido) return;
    if (!ctx) crear();
    encendido = true; guardar('si'); avisar();
    try { await ctx.resume(); } catch { encendido = false; avisar(); return; }
    if (!encendido) return;
    subir(volumen, 3); latido(); clearInterval(reloj); reloj = setInterval(latido, 400);
  }
  function apagar() {
    if (!encendido) return;
    encendido = false; guardar('no'); avisar(); subir(0, .8); clearInterval(reloj);
    setTimeout(() => { if (!encendido) ctx.suspend(); }, 900);
  }
  document.addEventListener('visibilitychange', () => { if (encendido) document.hidden ? ctx.suspend() : ctx.resume(); });

  return {
    encender, apagar,
    alternar: () => encendido ? apagar() : encender(),
    activo: () => encendido,
    salida: () => maestro,
    volumen: v => { volumen = Math.min(100, Math.max(0, Number(v) || 0)) / 100; },
    tocar: n => { if (encendido && ctx.state === 'running') campana(NOTAS[n % NOTAS.length], ctx.currentTime, .06); },
    // Si la persona ya lo tenía encendido, vuelve con su primer clic o tecla en la página nueva
    retomar() {
      if (recordado() !== 'si') return;
      const alTocar = e => {
        if (e.target.closest?.('.sonido, .entrada')) return;
        removeEventListener('pointerup', alTocar); removeEventListener('keydown', alTocar);
        if (recordado() === 'si') encender();
      };
      addEventListener('pointerup', alTocar); addEventListener('keydown', alTocar);
    }
  };
})();
