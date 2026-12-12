import { LOOPS, data, receivers, type LoopId } from './data';
import { fadeCurve, jumpPosition, mod, tileAt, TILE_SEC, TOTAL_SEC, XFADE_SEC } from './timeline';
import type { FreqDevice } from './types';

/**
 * One master loop → receiver-compensation bank (parallel convolvers, one audible)
 * → sum → six parallel device convolvers (one audible) → shared headroom trim → analyser → out.
 * Every switch is a 45 ms equal-power crossfade; the source never restarts on a tile change.
 * Filters keep 0 dB in the 500 Hz–1 kHz anchor band, so no per-device loudness trick is applied.
 */
export class FreqEngine {
  private ctx: AudioContext | null = null;
  private loading: Promise<void> | null = null;
  private buffers = new Map<LoopId, AudioBuffer>();
  private src: { node: AudioBufferSourceNode; gain: GainNode } | null = null;
  private srcStart = 0;
  private anchor = 0;
  private pausedPos = 0;
  private receiverIn!: GainNode;
  private receiverGains: GainNode[] = [];
  private deviceGains: GainNode[] = [];
  private analyser!: AnalyserNode;
  private bins = new Float32Array(0);
  private disposed = false;

  activeTile = 0;
  loop: LoopId = 'band';
  receiver = 0;
  playing = false;

  constructor(private readonly devices: readonly FreqDevice[]) {}

  private ensure(): Promise<void> {
    if (this.loading) return this.loading;
    const ctx = new AudioContext({ sampleRate: data.sampleRate, latencyHint: 'interactive' });
    this.ctx = ctx;
    this.loading = (async () => {
      const decode = async (url: string) => ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      const [loopBufs, recBufs, devBufs] = await Promise.all([
        Promise.all(LOOPS.map((l) => decode(l.file))),
        Promise.all(receivers.map((r) => decode(r.fir))),
        Promise.all(this.devices.map((d) => decode(d.fir))),
      ]);
      LOOPS.forEach((l, i) => this.buffers.set(l.id, loopBufs[i]));

      const master = new GainNode(ctx, { gain: Math.pow(10, data.masterHeadroomDb / 20) });
      this.analyser = new AnalyserNode(ctx, { fftSize: 2048, smoothingTimeConstant: 0.55 });
      this.bins = new Float32Array(this.analyser.frequencyBinCount);
      master.connect(this.analyser).connect(ctx.destination);

      this.receiverIn = new GainNode(ctx);
      const deviceIn = new GainNode(ctx);
      const convolver = (buffer: AudioBuffer) => {
        const c = new ConvolverNode(ctx, { disableNormalization: true });
        c.buffer = buffer;
        return c;
      };
      this.receiverGains = recBufs.map((b, i) => {
        const g = new GainNode(ctx, { gain: i === this.receiver ? 1 : 0 });
        this.receiverIn.connect(convolver(b)).connect(g).connect(deviceIn);
        return g;
      });
      this.deviceGains = devBufs.map((b, i) => {
        const g = new GainNode(ctx, { gain: i === this.activeTile ? 1 : 0 });
        deviceIn.connect(convolver(b)).connect(g).connect(master);
        return g;
      });
      this.startSource(this.loop, 0);
      this.srcStart = ctx.currentTime;
      this.anchor = ctx.currentTime - this.pausedPos;
    })();
    return this.loading;
  }

  private ramp(g: GainNode, to: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const from = g.gain.value;
    g.gain.cancelScheduledValues(now);
    if (Math.abs(from - to) < 1e-4) {
      g.gain.setValueAtTime(to, now);
      return;
    }
    g.gain.setValueCurveAtTime(fadeCurve(from, to), now, XFADE_SEC);
  }

  private startSource(id: LoopId, offset: number) {
    const ctx = this.ctx!;
    const node = new AudioBufferSourceNode(ctx, { buffer: this.buffers.get(id)!, loop: true });
    const gain = new GainNode(ctx, { gain: this.src ? 0 : 1 });
    node.connect(gain).connect(this.receiverIn);
    node.start(ctx.currentTime, offset);
    const prev = this.src;
    this.src = { node, gain };
    if (prev) {
      this.ramp(prev.gain, 0);
      this.ramp(gain, 1);
      prev.node.stop(ctx.currentTime + XFADE_SEC + 0.02);
    }
  }

  private loopPhase() {
    return this.ctx ? mod(this.ctx.currentTime - this.srcStart, TILE_SEC) : 0;
  }

  get position(): number {
    if (!this.ctx || !this.playing) return this.pausedPos;
    return mod(this.ctx.currentTime - this.anchor, TOTAL_SEC);
  }

  async play() {
    if (this.disposed) return;
    this.playing = true;
    await this.ensure();
    if (!this.playing || this.disposed) {
      // paused (e.g. by the video) while loading: a gesture-created context starts running
      await this.ctx?.suspend();
      return;
    }
    await this.ctx!.resume();
    this.anchor = this.ctx!.currentTime - this.pausedPos;
  }

  async pause() {
    if (!this.playing) return;
    this.pausedPos = this.position;
    this.playing = false;
    await this.ctx?.suspend();
  }

  seek(pos: number) {
    this.pausedPos = mod(pos, TOTAL_SEC);
    if (this.ctx) this.anchor = this.ctx.currentTime - this.pausedPos;
    this.sync();
  }

  /** Jump to tile k without resetting the beat. */
  jumpTo(k: number) {
    this.seek(jumpPosition(k, this.playing ? this.loopPhase() : 0));
  }

  setLoop(id: LoopId) {
    if (id === this.loop) return;
    this.loop = id;
    if (this.ctx && this.src) this.startSource(id, this.loopPhase());
  }

  setReceiver(i: number) {
    if (i === this.receiver) return;
    const prev = this.receiver;
    this.receiver = i;
    if (this.receiverGains.length) {
      this.ramp(this.receiverGains[prev], 0);
      this.ramp(this.receiverGains[i], 1);
    }
  }

  /** Call every frame: switches the audible device when the playhead crosses a tile. */
  sync(): number {
    const tile = tileAt(this.position);
    if (tile !== this.activeTile) {
      if (this.deviceGains.length) {
        this.ramp(this.deviceGains[this.activeTile], 0);
        this.ramp(this.deviceGains[tile], 1);
      }
      this.activeTile = tile;
    }
    return tile;
  }

  /** 40–160 Hz energy, 0..1, for the background aura. */
  lowEnergy(): number {
    if (!this.ctx || !this.playing || !this.bins.length) return 0;
    this.analyser.getFloatFrequencyData(this.bins);
    const hzPerBin = this.ctx.sampleRate / this.analyser.fftSize;
    let sum = 0;
    let n = 0;
    for (let i = Math.floor(40 / hzPerBin); i <= Math.ceil(160 / hzPerBin); i++) {
      sum += Math.pow(10, this.bins[i] / 20);
      n++;
    }
    const db = 20 * Math.log10(sum / n + 1e-9);
    return Math.max(0, Math.min(1, (db + 60) / 40));
  }

  dispose() {
    this.disposed = true;
    this.playing = false;
    void this.ctx?.close();
  }
}
