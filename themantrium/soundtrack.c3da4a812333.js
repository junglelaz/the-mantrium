// All six exports share the same eight-bar downbeat and sample count.
const tracks = [
  "./public/soundtrack/loop-1.332afd6201.m4a",
  "./public/soundtrack/loop-2.c5c0eab351.m4a",
  "./public/soundtrack/loop-3.7d9afbc66f.m4a",
  "./public/soundtrack/loop-4.c05fefc6d7.m4a",
  "./public/soundtrack/loop-5.0cb0bb165d.m4a",
  "./public/soundtrack/loop-6.b4367bf946.m4a"
];
const loopSeconds = 891284 / 44100;
const loopStart = 4096 / 44100;
const mixLevel = 0.35;
const appleTouch = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const cameraSounds = {
  roomRise:   { duration: 0.94, crest: 0.46, startHz: 170,  peakHz: 970,  endHz: 610,  gain: 0.56 },
  roofReveal: { duration: 1.68, crest: 0.30, startHz: 760,  peakHz: 3450, endHz: 1510, gain: 0.36 },
  menuOpen:   { duration: 1.15, crest: 0.37, startHz: 310,  peakHz: 2600, endHz: 1650, gain: 0.37 },
  menuClose:  { duration: 1.05, crest: 0.27, startHz: 2400, peakHz: 1500, endHz: 260,  gain: 0.42 },
  templeEnter:{ duration: 2.65, crest: 0.51, startHz: 190,  peakHz: 2150, endHz: 390,  gain: 0.47 },
  templeExit: { duration: 1.95, crest: 0.36, startHz: 1300, peakHz: 1900, endHz: 230,  gain: 0.38 }
};

export class Score {
  constructor() {
    this.enabled = true;
    this.visited = new Set();
    this.unlocked = new Set([0]);
    this.playing = new Set();
    this.loading = false;
    this.epoch = null;
    this.retryTimer = 0;
    this.retryDelay = 1500;
  }

  async start(gesture = false) {
    if (!this.enabled || (appleTouch && !gesture && !this.ctx)) return;
    if (!this.ctx) {
      if (appleTouch && navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch {}
      }
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = mixLevel;
      this.master.connect(this.ctx.destination);
    }
    const ctx = this.ctx;
    if (appleTouch && gesture && (!this.touchStarted || ctx.state !== 'running')) {
      // Start a source inside the tap, before the soundtrack fetch and decode.
      const pulse = ctx.createBufferSource();
      pulse.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      pulse.connect(this.master);
      pulse.onended = () => pulse.disconnect();
      pulse.start(0);
      this.touchStarted = true;
    }
    const resume = ctx.state !== 'running' ? ctx.resume() : null;
    this.loadUnlocked();
    if (resume) await resume;
    this.loadUnlocked();
  }

  visitTemple(index) {
    if (!Number.isInteger(index) || index < 0 || index > 3 || this.visited.has(index)) return;
    this.visited.add(index);
    this.unlock(this.visited.size);
  }

  unlock(layer) {
    if (this.unlocked.has(layer)) return;
    // Each layer builds on the ones before it, including direct Sanctum entry.
    for (let index = 0; index <= layer; index++) this.unlocked.add(index);
    this.loadUnlocked();
  }

  async loadUnlocked() {
    if (this.loading || !this.enabled || !this.ctx) return;
    this.loading = true;
    clearTimeout(this.retryTimer);
    try {
      // A new visit during a download is picked up by the same iterator.
      for (const layer of this.unlocked) {
        // Prepare only the opening loop while the browser awaits a gesture.
        if (!this.enabled || (layer > 0 && this.ctx.state !== 'running')) break;
        if (this.playing.has(layer)) continue;
        const response = await fetch(new URL(tracks[layer], import.meta.url));
        if (!response.ok) throw new Error('Soundtrack request failed');
        const buffer = await this.ctx.decodeAudioData(await response.arrayBuffer());
        this.join(layer, buffer);
        this.retryDelay = 1500;
      }
    } catch {
      this.retryTimer = setTimeout(() => this.loadUnlocked(), this.retryDelay);
      this.retryDelay = Math.min(30000, this.retryDelay * 2);
    } finally {
      this.loading = false;
    }
  }

  join(layer, buffer) {
    const c = this.ctx;
    const when = c.currentTime + 0.035;
    if (this.epoch === null) this.epoch = when;
    const phase = (when - this.epoch) % loopSeconds;
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loopStart;
    source.loopEnd = loopStart + loopSeconds;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(1, when + (layer === 0 ? 0.06 : loopSeconds / 8));
    source.connect(gain).connect(this.master);
    source.start(when, loopStart + phase);
    this.playing.add(layer);
  }

  mute() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopSweep();
    if (this.master) this.master.gain.setTargetAtTime(this.enabled ? mixLevel : 0, this.ctx.currentTime, 0.06);
    if (this.enabled) this.start(true).catch(() => {});
    return this.enabled;
  }

  cameraSweep(kind) {
    const ctx = this.ctx;
    if (!this.enabled || ctx?.state !== 'running' || document.hidden) return;
    const { duration, crest, startHz, peakHz, endHz, gain } = cameraSounds[kind];
    if (!this.airBuffer) {
      // Reuse a short bed of stereo air for every gesture.
      this.airBuffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 0.65), ctx.sampleRate);
      for (let channel = 0; channel < 2; channel++) {
        const samples = this.airBuffer.getChannelData(channel);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
    }
    this.stopSweep();
    const air = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();
    const release = ctx.createGain();
    const now = ctx.currentTime;
    const peak = now + duration * crest;
    const end = now + duration;
    air.buffer = this.airBuffer;
    air.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(startHz, now);
    filter.frequency.exponentialRampToValueAtTime(peakHz, peak);
    filter.frequency.exponentialRampToValueAtTime(endHz, end);
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(gain, peak);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    air.connect(filter).connect(envelope).connect(release).connect(this.master);
    this.currentSweep = { air, release };
    air.onended = () => {
      if (this.currentSweep?.air === air) this.currentSweep = null;
      for (const node of [air, filter, envelope, release]) node.disconnect();
    };
    air.start(now);
    air.stop(end);
  }

  stopSweep() {
    if (!this.currentSweep) return;
    const { air, release } = this.currentSweep;
    this.currentSweep = null;
    const now = this.ctx.currentTime;
    release.gain.setValueAtTime(1, now);
    release.gain.linearRampToValueAtTime(0, now + 0.035);
    air.stop(now + 0.04);
  }

  cue(kind){if(!this.ctx||!this.master)return;const c=this.ctx,t=c.currentTime,duration=kind==='lowering'?4:2.4,b=c.createBuffer(1,c.sampleRate*duration,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.2;const src=c.createBufferSource();src.buffer=b;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(kind==='lowering'?85:450,t);filter.frequency.exponentialRampToValueAtTime(kind==='lowering'?45:60,t+duration);const gain=c.createGain();gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(kind==='lowering'?.2:.1,t+.4);gain.gain.linearRampToValueAtTime(0,t+duration);src.connect(filter).connect(gain).connect(this.master);src.start(t);src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect()};}
}

// One transport serves the arrival screen, temple interiors and the Sanctum.
export const score = new Score();

export function bindArrivalSound() {
  const button = document.getElementById('sound');
  const preference = 'mantrium.soundMuted';

  try { score.enabled = sessionStorage.getItem(preference) !== '1'; } catch {}
  function render() {
    button.setAttribute('aria-pressed', String(score.enabled));
    button.title = score.enabled ? 'Turn sound off' : 'Turn sound on';
  }
  function startIfEnabled(gesture = false) {
    if (document.hidden || !score.enabled) return;
    score.start(gesture).catch(() => {
      // Some browsers reject an automatic resume. A trusted gesture retries it.
    });
  }
  button.addEventListener('click', () => {
    const on = score.mute();
    try { sessionStorage.setItem(preference, on ? '0' : '1'); } catch {}
    render();
  });

  function onActivation(event) {
    if (!event.isTrusted || event.target?.closest?.('#sound')) return;
    if (appleTouch && event.type === 'pointerdown' && event.pointerType === 'touch') return;
    if (score.ctx?.state !== 'running' || (appleTouch && !score.touchStarted)) startIfEnabled(true);
  }
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(type, onActivation, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      score.stopSweep();
      if (score.ctx?.state === 'running') score.ctx.suspend().catch(() => {});
    } else {
      startIfEnabled();
    }
  });
  render();
  startIfEnabled();
}
