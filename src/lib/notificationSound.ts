/**
 * Notification sound using Web Audio API.
 * No external files needed — generates a pleasant chime programmatically.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/** Celebratory chime — ascending tones with harmonics */
export function playRecognitionChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Master gain
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.25, now);
    master.gain.linearRampToValueAtTime(0, now + 1.8);
    master.connect(ctx.destination);

    // Ascending notes: C5 → E5 → G5 → C6
    const frequencies = [523.25, 659.25, 783.99, 1046.5];
    const delays = [0, 0.12, 0.24, 0.4];

    frequencies.forEach((freq, i) => {
      // Main oscillator
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0, now + delays[i]);
      env.gain.linearRampToValueAtTime(0.4, now + delays[i] + 0.05);
      env.gain.exponentialRampToValueAtTime(0.001, now + delays[i] + 0.8);

      osc.connect(env);
      env.connect(master);
      osc.start(now + delays[i]);
      osc.stop(now + delays[i] + 0.9);

      // Harmonic shimmer
      const harm = ctx.createOscillator();
      harm.type = "triangle";
      harm.frequency.setValueAtTime(freq * 2, now);

      const harmEnv = ctx.createGain();
      harmEnv.gain.setValueAtTime(0, now + delays[i]);
      harmEnv.gain.linearRampToValueAtTime(0.08, now + delays[i] + 0.03);
      harmEnv.gain.exponentialRampToValueAtTime(0.001, now + delays[i] + 0.5);

      harm.connect(harmEnv);
      harmEnv.connect(master);
      harm.start(now + delays[i]);
      harm.stop(now + delays[i] + 0.6);
    });

    // Final shimmer
    const shimmer = ctx.createOscillator();
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(2093, now + 0.5);

    const shimEnv = ctx.createGain();
    shimEnv.gain.setValueAtTime(0, now + 0.5);
    shimEnv.gain.linearRampToValueAtTime(0.06, now + 0.55);
    shimEnv.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

    shimmer.connect(shimEnv);
    shimEnv.connect(master);
    shimmer.start(now + 0.5);
    shimmer.stop(now + 1.7);
  } catch (e) {
    console.warn("[Sound] Could not play chime:", e);
  }
}

/** Quick applause burst using noise + filtered oscillators */
export function playApplause() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.15, now);
    master.gain.linearRampToValueAtTime(0.2, now + 0.3);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    master.connect(ctx.destination);

    // White noise for clap texture
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass filter to shape noise into "clap" texture
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(3000, now);
    filter.Q.setValueAtTime(0.5, now);

    noise.connect(filter);
    filter.connect(master);
    noise.start(now);
    noise.stop(now + 2.0);
  } catch (e) {
    console.warn("[Sound] Could not play applause:", e);
  }
}
