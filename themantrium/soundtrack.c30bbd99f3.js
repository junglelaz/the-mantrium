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

  async start() {
    if (!this.enabled) return;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = mixLevel;
      this.master.connect(this.ctx.destination);
      this.loadUnlocked();
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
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
    if (this.master) this.master.gain.setTargetAtTime(this.enabled ? mixLevel : 0, this.ctx.currentTime, 0.06);
    if (this.enabled) this.start().catch(() => {});
    return this.enabled;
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
  function startIfEnabled() {
    if (document.hidden || !score.enabled) return;
    score.start().catch(() => {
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
    if (score.ctx?.state !== 'running') startIfEnabled();
  }
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(type, onActivation, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (score.ctx?.state === 'running') score.ctx.suspend().catch(() => {});
    } else {
      startIfEnabled();
    }
  });
  render();
  startIfEnabled();
}
