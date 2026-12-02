import { SoundType, AmbientLayerId, AmbientLayers, AlarmSound } from '../types';

let audioCtx: AudioContext | null = null;
let ambientGainNode: GainNode | null = null;
let currentAmbientNodes: {
  stop: () => void;
} | null = null;

// Multi-layer ambient audio tracking
interface ActiveLayerNode {
  gainNode: GainNode;
  stop: () => void;
}
const activeLayerNodes: Map<AmbientLayerId, ActiveLayerNode> = new Map();
let multiLayerMasterGain: GainNode | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a soothing, rich Tibetan Singing Bowl / Zen chime when timer finishes
 */
export function playChime(volume = 0.6) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.4, now);
    masterGain.connect(ctx.destination);

    // Fundamental frequencies for a harmonic bowl sound (A4 = ~440Hz base harmonic)
    const freqs = [440, 882, 1324, 1770, 2640];
    const decays = [3.5, 2.8, 2.2, 1.6, 1.0];
    const gains = [0.6, 0.3, 0.15, 0.08, 0.04];

    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Slight detune for warmth and shimmer
      osc.frequency.setValueAtTime(freq + (Math.random() * 2 - 1), now);

      gain.gain.setValueAtTime(gains[i], now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decays[i]);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(now);
      osc.stop(now + decays[i] + 0.1);
    });
  } catch (err) {
    console.error('Audio chime error:', err);
  }
}

/**
 * Play a gentle tactile click/tap for button presses
 */
export function playSoftClick(volume = 0.15) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.03);

    gain.gain.setValueAtTime(volume * 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Play gentle tone for breathing cue
 */
export function playBreathingTone(type: 'inhale' | 'exhale', volume = 0.18) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const duration = 1.4;

    if (type === 'inhale') {
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(329.63, now + duration); // A3 to E4
    } else {
      osc.frequency.setValueAtTime(329.63, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + duration); // E4 to A3
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume * 0.25, now + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  } catch {
    // Ignore
  }
}

/**
 * Multi-layer ambient audio mixer
 * Allows simultaneous mixing of rain + lofi + white noise + waves + binaural
 */
export function updateAmbientLayers(layers: AmbientLayers, masterVolume: number) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Ensure master gain exists
    if (!multiLayerMasterGain) {
      multiLayerMasterGain = ctx.createGain();
      multiLayerMasterGain.connect(ctx.destination);
    }
    multiLayerMasterGain.gain.setValueAtTime(Math.max(0.0001, masterVolume * 0.35), now);

    const layerKeys: AmbientLayerId[] = ['rain', 'lofi', 'whiteNoise', 'waves', 'binaural'];

    layerKeys.forEach((key) => {
      const vol = layers[key] || 0;
      const existing = activeLayerNodes.get(key);

      if (vol > 0 && masterVolume > 0) {
        if (!existing) {
          // Create layer gain node
          const layerGain = ctx.createGain();
          layerGain.gain.setValueAtTime(Math.max(0.0001, vol), now);
          layerGain.connect(multiLayerMasterGain!);

          let nodeObj: { stop: () => void } | null = null;
          if (key === 'rain') {
            nodeObj = createRainSound(ctx, layerGain);
          } else if (key === 'lofi') {
            nodeObj = createLofiSound(ctx, layerGain);
          } else if (key === 'whiteNoise') {
            nodeObj = createWhiteNoise(ctx, layerGain);
          } else if (key === 'waves') {
            nodeObj = createOceanWaves(ctx, layerGain);
          } else if (key === 'binaural') {
            nodeObj = createBinauralBeats(ctx, layerGain);
          }

          if (nodeObj) {
            activeLayerNodes.set(key, {
              gainNode: layerGain,
              stop: () => {
                nodeObj?.stop();
                try {
                  layerGain.disconnect();
                } catch {
                  // ignore
                }
              },
            });
          }
        } else {
          // Smoothly adjust layer volume
          existing.gainNode.gain.setValueAtTime(Math.max(0.0001, vol), now);
        }
      } else if (existing) {
        // Stop and disconnect layer
        try {
          existing.stop();
        } catch {
          // ignore
        }
        activeLayerNodes.delete(key);
      }
    });
  } catch (err) {
    console.error('Error updating ambient layers:', err);
  }
}

/**
 * Stop all multi-layer ambient soundscapes
 */
export function stopAllAmbientSounds() {
  activeLayerNodes.forEach((node) => {
    try {
      node.stop();
    } catch {
      // ignore
    }
  });
  activeLayerNodes.clear();

  if (multiLayerMasterGain) {
    try {
      multiLayerMasterGain.disconnect();
    } catch {
      // ignore
    }
    multiLayerMasterGain = null;
  }

  stopAmbientSound();
}

/**
 * Legacy single-sound support for backwards compatibility
 */
export function startAmbientSound(sound: SoundType, volume: number) {
  stopAmbientSound();

  if (sound === 'none' || volume <= 0) return;

  try {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.001, volume * 0.3), ctx.currentTime);
    masterGain.connect(ctx.destination);
    ambientGainNode = masterGain;

    if (sound === 'brownNoise') {
      currentAmbientNodes = createBrownNoise(ctx, masterGain);
    } else if (sound === 'pinkNoise') {
      currentAmbientNodes = createPinkNoise(ctx, masterGain);
    } else if (sound === 'rain') {
      currentAmbientNodes = createRainSound(ctx, masterGain);
    } else if (sound === 'binaural') {
      currentAmbientNodes = createBinauralBeats(ctx, masterGain);
    } else if (sound === 'waves') {
      currentAmbientNodes = createOceanWaves(ctx, masterGain);
    } else if (sound === 'tick') {
      currentAmbientNodes = createGentleTick(ctx, masterGain);
    }
  } catch (err) {
    console.error('Error starting ambient sound:', err);
  }
}

export function setAmbientVolume(volume: number) {
  if (ambientGainNode && audioCtx) {
    ambientGainNode.gain.setValueAtTime(Math.max(0.0001, volume * 0.3), audioCtx.currentTime);
  }
  if (multiLayerMasterGain && audioCtx) {
    multiLayerMasterGain.gain.setValueAtTime(Math.max(0.0001, volume * 0.35), audioCtx.currentTime);
  }
}

export function stopAmbientSound() {
  if (currentAmbientNodes) {
    try {
      currentAmbientNodes.stop();
    } catch {
      // ignore
    }
    currentAmbientNodes = null;
  }
  if (ambientGainNode) {
    try {
      ambientGainNode.disconnect();
    } catch {
      // ignore
    }
    ambientGainNode = null;
  }
}

// ---------------- Helper Synthesizers ----------------

/**
 * Lo-Fi Synthesizer:
 * Warm vinyl crackle and nostalgic Electric Piano 7th chord progressions
 */
function createLofiSound(ctx: AudioContext, destination: AudioNode) {
  let isRunning = true;
  let intervalId: number | null = null;
  const activeOscs: OscillatorNode[] = [];

  // 1. Vinyl surface crackle & tape hum generator
  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    // Occasional subtle vinyl crackle clicks
    const isPop = Math.random() < 0.0015;
    const popVal = isPop ? (Math.random() * 2 - 1) * 2.8 : 0;
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.015 * white) / 1.015 + popVal * 0.12;
    lastOut = data[i];
    data[i] *= 1.2;
  }

  const crackleSource = ctx.createBufferSource();
  crackleSource.buffer = buffer;
  crackleSource.loop = true;

  const vinylFilter = ctx.createBiquadFilter();
  vinylFilter.type = 'bandpass';
  vinylFilter.frequency.setValueAtTime(1400, ctx.currentTime);
  vinylFilter.Q.setValueAtTime(0.8, ctx.currentTime);

  const vinylGain = ctx.createGain();
  vinylGain.gain.setValueAtTime(0.28, ctx.currentTime);

  crackleSource.connect(vinylFilter);
  vinylFilter.connect(vinylGain);
  vinylGain.connect(destination);
  crackleSource.start();

  // 2. Mellow Lo-Fi Rhodes/Electric Piano chord progression
  // Chords (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  const chordProgressions = [
    [174.61, 220.0, 261.63, 329.63], // F3, A3, C4, E4 (Fmaj7)
    [164.81, 196.0, 246.94, 293.66], // E3, G3, B3, D4 (Em7)
    [146.83, 174.61, 220.0, 261.63], // D3, F3, A3, C4 (Dm7)
    [130.81, 164.81, 196.0, 246.94], // C3, E3, G3, B3 (Cmaj7)
  ];

  let chordIndex = 0;

  const playChord = () => {
    if (!isRunning) return;
    try {
      const now = ctx.currentTime;
      const notes = chordProgressions[chordIndex % chordProgressions.length];
      chordIndex++;

      const chordMasterGain = ctx.createGain();
      // Lo-fi low-pass filter to sound mellow and nostalgic
      const chordFilter = ctx.createBiquadFilter();
      chordFilter.type = 'lowpass';
      chordFilter.frequency.setValueAtTime(750, now);
      chordFilter.Q.setValueAtTime(1.2, now);

      chordMasterGain.connect(chordFilter);
      chordFilter.connect(destination);

      const duration = 4.2;

      notes.forEach((freq, i) => {
        // Slight humanized timing offset
        const noteStart = now + i * 0.035;

        // Fundamental tone
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, noteStart);

        // Warm 2nd harmonic
        const osc2 = ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, noteStart);

        const noteGain = ctx.createGain();
        noteGain.gain.setValueAtTime(0.0001, noteStart);
        // Soft mellow attack
        noteGain.gain.linearRampToValueAtTime(0.09, noteStart + 0.12);
        // Long mellow decay
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);

        osc1.connect(noteGain);
        osc2.connect(noteGain);
        noteGain.connect(chordMasterGain);

        osc1.start(noteStart);
        osc2.start(noteStart);
        osc1.stop(noteStart + duration + 0.1);
        osc2.stop(noteStart + duration + 0.1);

        activeOscs.push(osc1, osc2);
      });
    } catch {
      // Ignore
    }
  };

  playChord();
  intervalId = window.setInterval(playChord, 4400);

  return {
    stop: () => {
      isRunning = false;
      if (intervalId) clearInterval(intervalId);
      try {
        crackleSource.stop();
        crackleSource.disconnect();
        vinylFilter.disconnect();
        vinylGain.disconnect();
      } catch {
        // ignore
      }
      activeOscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      });
    },
  };
}

/**
 * Pure White Noise Synthesizer
 */
function createWhiteNoise(ctx: AudioContext, destination: AudioNode) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    // Pure flat spectral density with gentle warmth
    data[i] = (Math.random() * 2 - 1) * 0.22;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  // Gentle lowpass to avoid harsh ear fatigue
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(4500, ctx.currentTime);

  noise.connect(filter);
  filter.connect(destination);
  noise.start();

  return {
    stop: () => {
      try {
        noise.stop();
        noise.disconnect();
        filter.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createBrownNoise(ctx: AudioContext, destination: AudioNode) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0.0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.02 * white) / 1.02;
    lastOut = data[i];
    data[i] *= 3.5; // boost gain
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(450, ctx.currentTime);

  noise.connect(lowpass);
  lowpass.connect(destination);
  noise.start();

  return {
    stop: () => {
      try {
        noise.stop();
        noise.disconnect();
        lowpass.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createPinkNoise(ctx: AudioContext, destination: AudioNode) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    data[i] *= 0.11;
    b6 = white * 0.115926;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1200, ctx.currentTime);

  noise.connect(filter);
  filter.connect(destination);
  noise.start();

  return {
    stop: () => {
      try {
        noise.stop();
        noise.disconnect();
        filter.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createRainSound(ctx: AudioContext, destination: AudioNode) {
  // Pink noise filtered to emulate soft constant rain with droplet dynamics
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.05 * white) / 1.05;
    lastOut = data[i];
    data[i] *= 2.5;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(950, ctx.currentTime);
  bandpass.Q.setValueAtTime(0.8, ctx.currentTime);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(280, ctx.currentTime);

  noise.connect(bandpass);
  bandpass.connect(highpass);
  highpass.connect(destination);
  noise.start();

  return {
    stop: () => {
      try {
        noise.stop();
        noise.disconnect();
        bandpass.disconnect();
        highpass.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createBinauralBeats(ctx: AudioContext, destination: AudioNode) {
  // 14Hz Alpha/Beta wave for calm flow state
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();

  const merger = ctx.createChannelMerger(2);

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(200, ctx.currentTime);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(214, ctx.currentTime);

  const gain1 = ctx.createGain();
  gain1.gain.setValueAtTime(0.35, ctx.currentTime);

  const gain2 = ctx.createGain();
  gain2.gain.setValueAtTime(0.35, ctx.currentTime);

  osc1.connect(gain1);
  osc2.connect(gain2);

  gain1.connect(merger, 0, 0);
  gain2.connect(merger, 0, 1);

  merger.connect(destination);

  osc1.start();
  osc2.start();

  return {
    stop: () => {
      try {
        osc1.stop();
        osc2.stop();
        osc1.disconnect();
        osc2.disconnect();
        merger.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createOceanWaves(ctx: AudioContext, destination: AudioNode) {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.03 * white) / 1.03;
    lastOut = data[i];
    data[i] *= 3.0;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  // LFO to create swelling waves
  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // 8 second wave cycle

  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(300, ctx.currentTime);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, ctx.currentTime);

  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  noise.connect(filter);
  filter.connect(destination);

  noise.start();
  lfo.start();

  return {
    stop: () => {
      try {
        noise.stop();
        lfo.stop();
        noise.disconnect();
        lfo.disconnect();
        filter.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

function createGentleTick(ctx: AudioContext, destination: AudioNode) {
  let isRunning = true;
  let intervalId: number | null = null;

  const playTick = () => {
    if (!isRunning) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.015);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

      osc.connect(gain);
      gain.connect(destination);

      osc.start(now);
      osc.stop(now + 0.02);
    } catch {
      // Ignore
    }
  };

  playTick();
  intervalId = window.setInterval(playTick, 1000);

  return {
    stop: () => {
      isRunning = false;
      if (intervalId) clearInterval(intervalId);
    },
  };
}

/**
 * Play an authentic, tactile mechanical split-flap flip sound
 * Perfectly synchronized with the visual escapement release, backstop slap, and micro-bounce
 */
export function playFlipFlapSound(volume = 0.15) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // 1. Escapement catch release (mechanical spring unlatching at t=0)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(1350, now);
    osc1.frequency.exponentialRampToValueAtTime(320, now + 0.016);
    gain1.gain.setValueAtTime(volume * 0.28, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.02);

    // 2. Physical flap impact & slap (bottom flap hits stopper at t=0.165s)
    const slapTime = now + 0.165;

    // Low body thud of clock housing
    const oscThud = ctx.createOscillator();
    const gainThud = ctx.createGain();
    oscThud.type = 'sine';
    oscThud.frequency.setValueAtTime(260, slapTime);
    oscThud.frequency.exponentialRampToValueAtTime(65, slapTime + 0.035);
    gainThud.gain.setValueAtTime(0, now);
    gainThud.gain.setValueAtTime(volume * 0.38, slapTime);
    gainThud.gain.exponentialRampToValueAtTime(0.0001, slapTime + 0.038);
    oscThud.connect(gainThud);
    gainThud.connect(ctx.destination);
    oscThud.start(slapTime);
    oscThud.stop(slapTime + 0.045);

    // High-frequency crisp plastic contact click
    const oscSnap = ctx.createOscillator();
    const gainSnap = ctx.createGain();
    oscSnap.type = 'triangle';
    oscSnap.frequency.setValueAtTime(1700, slapTime);
    oscSnap.frequency.exponentialRampToValueAtTime(450, slapTime + 0.018);
    gainSnap.gain.setValueAtTime(0, now);
    gainSnap.gain.setValueAtTime(volume * 0.26, slapTime);
    gainSnap.gain.exponentialRampToValueAtTime(0.0001, slapTime + 0.02);
    oscSnap.connect(gainSnap);
    gainSnap.connect(ctx.destination);
    oscSnap.start(slapTime);
    oscSnap.stop(slapTime + 0.025);

    // 3. Micro rebound settling tap (at t=0.205s, synchronized with the bounce)
    const bounceTime = now + 0.205;
    const oscBounce = ctx.createOscillator();
    const gainBounce = ctx.createGain();
    oscBounce.type = 'triangle';
    oscBounce.frequency.setValueAtTime(850, bounceTime);
    oscBounce.frequency.exponentialRampToValueAtTime(240, bounceTime + 0.012);
    gainBounce.gain.setValueAtTime(0, now);
    gainBounce.gain.setValueAtTime(volume * 0.09, bounceTime);
    gainBounce.gain.exponentialRampToValueAtTime(0.0001, bounceTime + 0.014);
    oscBounce.connect(gainBounce);
    gainBounce.connect(ctx.destination);
    oscBounce.start(bounceTime);
    oscBounce.stop(bounceTime + 0.016);
  } catch {
    // Ignore audio context errors
  }
}

/**
 * Play a tactile click for stopwatch start / stop
 */
export function playStopwatchClick(volume = 0.16) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.025);

    gain.gain.setValueAtTime(volume * 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.03);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Play a double mechanical ping for stopwatch lap recording
 */
export function playStopwatchLapSound(volume = 0.2) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Ping 1
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1400, now);
    osc1.frequency.exponentialRampToValueAtTime(800, now + 0.04);
    gain1.gain.setValueAtTime(volume * 0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.05);

    // Ping 2 (higher overtone 40ms later)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2100, now + 0.04);
    osc2.frequency.exponentialRampToValueAtTime(1200, now + 0.09);
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.setValueAtTime(volume * 0.35, now + 0.04);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.04);
    osc2.stop(now + 0.1);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Play a single cycle of an alarm pattern
 */
export function playAlarmPattern(sound: AlarmSound = 'gentle-bell', volume = 0.7) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    if (sound === 'digital-alarm') {
      // 4 rapid digital beeps: Beep-Beep-Beep-Beep
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, t); // A5

        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(volume * 0.28, t);
        gain.gain.setValueAtTime(volume * 0.28, t + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.085);
      }
    } else if (sound === 'marimba') {
      // Cheerful ascending warm acoustic arpeggio (C5 - E5 - G5 - C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(volume * 0.38, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

        // Warm harmonic overtone
        const overtone = ctx.createOscillator();
        const overGain = ctx.createGain();
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, t);
        overGain.gain.setValueAtTime(volume * 0.08, t);
        overGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);

        overtone.connect(overGain);
        overGain.connect(ctx.destination);
        overtone.start(t);
        overtone.stop(t + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    } else if (sound === 'clock-bell') {
      // Classic mechanical two-tone grandfather bell: Ding-Dong (G5 then C5)
      const chimes = [
        { freq: 783.99, time: now, duration: 1.1 },
        { freq: 523.25, time: now + 0.45, duration: 1.6 },
      ];
      chimes.forEach(({ freq, time, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(volume * 0.45, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        // Metallic overtone
        const oscMetal = ctx.createOscillator();
        const gainMetal = ctx.createGain();
        oscMetal.type = 'triangle';
        oscMetal.frequency.setValueAtTime(freq * 2.76, time);
        gainMetal.gain.setValueAtTime(volume * 0.12, time);
        gainMetal.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

        oscMetal.connect(gainMetal);
        gainMetal.connect(ctx.destination);
        oscMetal.start(time);
        oscMetal.stop(time + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + duration + 0.1);
      });
    } else if (sound === 'cosmic-chime') {
      // Celestial harmonic chord (D4, A4, F#5)
      const chord = [293.66, 440.0, 739.99];
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume * 0.25, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.9);
      });
    } else {
      // Default: 'gentle-bell' (Tibetan Singing Bowl)
      playChime(volume);
    }
  } catch {
    // Ignore audio errors
  }
}

/**
 * Preview an alarm sound once
 */
export function previewAlarmSound(sound: AlarmSound = 'gentle-bell', volume = 0.7) {
  playAlarmPattern(sound, volume);
}

/**
 * Start a continuous looping alarm until explicitly stopped
 */
export function startAlarmSound(
  sound: AlarmSound = 'gentle-bell',
  volume = 0.7
): { stop: () => void } {
  let isStopped = false;
  // Play immediately
  playAlarmPattern(sound, volume);

  const intervalDuration = sound === 'digital-alarm' ? 1600 : sound === 'marimba' ? 1800 : 2500;

  const intervalId = window.setInterval(() => {
    if (isStopped) return;
    playAlarmPattern(sound, volume);
  }, intervalDuration);

  return {
    stop: () => {
      isStopped = true;
      window.clearInterval(intervalId);
    },
  };
}


