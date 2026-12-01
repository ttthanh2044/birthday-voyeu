// The HTML media element selects the first playable source. Web Audio is optional.
export class Soundtrack {
  constructor(assets) {
    this.enabled = true;
    this.active = false;
    this.level = 0;
    this.audio = document.createElement('audio');
    this.audio.preload = 'auto';
    this.audio.loop = true;
    this.audio.volume = 0;
    for (const src of [assets.music, assets.originalScore].filter(Boolean)) {
      const source = document.createElement('source');
      source.src = src;
      this.audio.append(source);
    }
    this.audio.load();
  }
  async start() {
    this.active = true;
    if(this.cueGain && this.enabled) this.cueGain.gain.value=1;
    if (!this.enabled) return;
    try {
      if(this.context?.state==='suspended')await this.context.resume();
      await this.audio.play();
      if (!this.active || !this.enabled) this.audio.pause();
    } catch { /* Explicit sound toggle can retry if autoplay is blocked. */ }
  }
  prime() {
    // Called synchronously from the password or playback button gesture.
    try {
      if (!this.context) {
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.cueGain = this.context.createGain();
        this.cueGain.gain.value = 1;
        this.cueGain.connect(this.context.destination);
        this.musicGain=this.context.createGain();
        this.musicGain.gain.value=this.level;
        this.musicSource=this.context.createMediaElementSource(this.audio);
        this.musicSource.connect(this.musicGain).connect(this.context.destination);
        this.audio.volume=1;
      }
      this.context.resume().catch(() => {});
    } catch { /* The music element remains usable without Web Audio. */ }
    this.start();
  }
  pause() {
    this.active = false;
    this.audio.pause();
    if (this.cueGain) this.cueGain.gain.value = 0;
  }
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.audio.pause();
      if (this.cueGain) this.cueGain.gain.value = 0;
    } else if (this.active) this.prime();
    return this.enabled;
  }
  reset() {
    this.pause();
    try { this.audio.currentTime = 0; } catch {}
    this.level = 0;
    if(this.musicGain)this.musicGain.gain.value=0;else this.audio.volume=0;
  }
  update(target, dt) {
    if (!this.enabled || !this.active) return;
    this.level += (target - this.level) * (1 - Math.exp(-Math.max(0, dt) * 2.2));
    const volume=Math.max(0,Math.min(1,this.level));
    if(this.musicGain)this.musicGain.gain.setTargetAtTime(volume,this.context.currentTime,.08);else this.audio.volume=volume;
    if (this.cueGain) this.cueGain.gain.value = 1;
  }
  cue(kind) {
    if (!this.enabled || !this.active || !this.context || this.context.state !== 'running') return;
    const ctx = this.context;
    const notes = {unlock:[523.25,659.25,783.99],cake:[659.25,783.99,1046.5],envelope:[392,523.25],photo:[440],note:[659.25,880],letter:[392],blow:[783.99,1046.5,1318.5]};
    (notes[kind] || []).forEach((freq, i) => {
      const at = ctx.currentTime + i * .11;
      const oscillator = ctx.createOscillator(), gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(.022, at + .035);
      gain.gain.exponentialRampToValueAtTime(.0001, at + .65);
      oscillator.connect(gain).connect(this.cueGain);
      oscillator.start(at);
      oscillator.stop(at + .7);
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
    });
  }
}
