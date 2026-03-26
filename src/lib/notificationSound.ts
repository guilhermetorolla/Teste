/**
 * Notification sounds using Web Audio API.
 * Epic fanfare + crowd applause for new recognitions.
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

/** Epic fanfare — brass-like ascending with reverb tail (~4s) */
export function playRecognitionChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Convolver for reverb effect
    const convolver = ctx.createConvolver();
    const reverbLen = ctx.sampleRate * 2.5;
    const reverbBuf = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = reverbBuf.getChannelData(ch);
      for (let i = 0; i < reverbLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.5);
      }
    }
    convolver.buffer = reverbBuf;

    // Master output
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.35, now);
    master.gain.linearRampToValueAtTime(0.3, now + 2.5);
    master.gain.linearRampToValueAtTime(0, now + 4.5);
    master.connect(ctx.destination);

    // Reverb mix
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.25, now);
    convolver.connect(reverbGain);
    reverbGain.connect(ctx.destination);

    // === DRAMATIC INTRO — deep impact hit ===
    const impactOsc = ctx.createOscillator();
    impactOsc.type = "sawtooth";
    impactOsc.frequency.setValueAtTime(80, now);
    impactOsc.frequency.exponentialRampToValueAtTime(40, now + 0.6);
    const impactEnv = ctx.createGain();
    impactEnv.gain.setValueAtTime(0.5, now);
    impactEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    impactOsc.connect(impactEnv);
    impactEnv.connect(master);
    impactEnv.connect(convolver);
    impactOsc.start(now);
    impactOsc.stop(now + 0.8);

    // Impact noise burst
    const impactNoiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const ind = impactNoiseBuf.getChannelData(0);
    for (let i = 0; i < ind.length; i++) {
      ind[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ind.length, 3);
    }
    const impactNoise = ctx.createBufferSource();
    impactNoise.buffer = impactNoiseBuf;
    const inFilter = ctx.createBiquadFilter();
    inFilter.type = "lowpass";
    inFilter.frequency.setValueAtTime(500, now);
    const inEnv = ctx.createGain();
    inEnv.gain.setValueAtTime(0.4, now);
    inEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    impactNoise.connect(inFilter);
    inFilter.connect(inEnv);
    inEnv.connect(master);
    impactNoise.start(now);
    impactNoise.stop(now + 0.4);

    // === FANFARE — ascending brass-like chords ===
    // Bb4 → D5 → F5 → Bb5 → D6 (heroic Bb major)
    const fanfareNotes = [
      { freq: 466.16, delay: 0.25, dur: 1.2 },  // Bb4
      { freq: 587.33, delay: 0.45, dur: 1.0 },  // D5
      { freq: 698.46, delay: 0.65, dur: 0.9 },  // F5
      { freq: 932.33, delay: 0.9, dur: 1.4 },   // Bb5
      { freq: 1174.66, delay: 1.2, dur: 1.8 },  // D6 (climax)
    ];

    fanfareNotes.forEach(({ freq, delay, dur }) => {
      // Sawtooth for brass timbre
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + delay);

      // Envelope
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, now + delay);
      env.gain.linearRampToValueAtTime(0.22, now + delay + 0.08);
      env.gain.setValueAtTime(0.18, now + delay + 0.15);
      env.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

      // Low-pass to soften the sawtooth
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(freq * 3, now + delay);
      lp.frequency.linearRampToValueAtTime(freq * 1.5, now + delay + dur);

      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      env.connect(convolver);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.1);

      // Octave harmonic for richness
      const harm = ctx.createOscillator();
      harm.type = "sine";
      harm.frequency.setValueAtTime(freq * 2, now + delay);
      const harmEnv = ctx.createGain();
      harmEnv.gain.setValueAtTime(0, now + delay);
      harmEnv.gain.linearRampToValueAtTime(0.06, now + delay + 0.05);
      harmEnv.gain.exponentialRampToValueAtTime(0.001, now + delay + dur * 0.7);
      harm.connect(harmEnv);
      harmEnv.connect(master);
      harm.start(now + delay);
      harm.stop(now + delay + dur);
    });

    // === TRIUMPHANT SUSTAIN — shimmering pad ===
    const padFreqs = [932.33, 1174.66, 1396.91]; // Bb5, D6, F6
    padFreqs.forEach((freq, i) => {
      const pad = ctx.createOscillator();
      pad.type = "triangle";
      pad.frequency.setValueAtTime(freq, now + 1.5);
      // Gentle vibrato
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(4.5, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(3, now);
      lfo.connect(lfoGain);
      lfoGain.connect(pad.frequency);

      const padEnv = ctx.createGain();
      padEnv.gain.setValueAtTime(0, now + 1.5);
      padEnv.gain.linearRampToValueAtTime(0.08, now + 1.8);
      padEnv.gain.linearRampToValueAtTime(0.06, now + 3.0);
      padEnv.gain.exponentialRampToValueAtTime(0.001, now + 4.2);

      pad.connect(padEnv);
      padEnv.connect(master);
      padEnv.connect(convolver);
      pad.start(now + 1.5);
      pad.stop(now + 4.3);
      lfo.start(now + 1.5);
      lfo.stop(now + 4.3);
    });

    // === SPARKLE HITS — high tinkle accents ===
    const sparkles = [2093, 2637, 3136, 2793, 3520];
    sparkles.forEach((freq, i) => {
      const sp = ctx.createOscillator();
      sp.type = "sine";
      sp.frequency.setValueAtTime(freq, now);
      const spEnv = ctx.createGain();
      const t = 0.8 + i * 0.35;
      spEnv.gain.setValueAtTime(0, now + t);
      spEnv.gain.linearRampToValueAtTime(0.07, now + t + 0.02);
      spEnv.gain.exponentialRampToValueAtTime(0.001, now + t + 0.5);
      sp.connect(spEnv);
      spEnv.connect(master);
      spEnv.connect(convolver);
      sp.start(now + t);
      sp.stop(now + t + 0.6);
    });

  } catch (e) {
    console.warn("[Sound] Could not play fanfare:", e);
  }
}

/** Crowd applause with claps and cheers (~3.5s) */
export function playApplause() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const duration = 3.5;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.25, now + 0.3);
    master.gain.setValueAtTime(0.28, now + 1.0);
    master.gain.linearRampToValueAtTime(0.22, now + 2.5);
    master.gain.exponentialRampToValueAtTime(0.001, now + duration);
    master.connect(ctx.destination);

    // Crowd noise base
    const bufferSize = ctx.sampleRate * Math.ceil(duration);
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buffer.getChannelData(ch);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        const envelope = Math.min(t / 0.3, 1) * Math.max(0, 1 - (t - 2.5) / 1.0);
        // Layered noise with slight modulation for realism
        d[i] = (Math.random() * 2 - 1) * 0.4 * envelope *
          (1 + 0.3 * Math.sin(t * 7) * Math.sin(t * 11));
      }
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Bandpass to shape as clapping
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2800, now);
    bp.Q.setValueAtTime(0.4, now);

    // High shelf for brightness
    const hs = ctx.createBiquadFilter();
    hs.type = "highshelf";
    hs.frequency.setValueAtTime(4000, now);
    hs.gain.setValueAtTime(3, now);

    noise.connect(bp);
    bp.connect(hs);
    hs.connect(master);
    noise.start(now);
    noise.stop(now + duration);

    // Individual clap accents
    for (let i = 0; i < 12; i++) {
      const clapTime = now + 0.15 + i * 0.25 + Math.random() * 0.08;
      const clapBuf = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
      const cd = clapBuf.getChannelData(0);
      for (let j = 0; j < cd.length; j++) {
        cd[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / cd.length, 4);
      }
      const clap = ctx.createBufferSource();
      clap.buffer = clapBuf;
      const clapFilter = ctx.createBiquadFilter();
      clapFilter.type = "bandpass";
      clapFilter.frequency.setValueAtTime(1800 + Math.random() * 2000, clapTime);
      clapFilter.Q.setValueAtTime(1.5, clapTime);
      const clapGain = ctx.createGain();
      clapGain.gain.setValueAtTime(0.15 + Math.random() * 0.1, clapTime);
      clap.connect(clapFilter);
      clapFilter.connect(clapGain);
      clapGain.connect(master);
      clap.start(clapTime);
      clap.stop(clapTime + 0.06);
    }

    // "Wooo" cheer tones
    const cheerFreqs = [400, 520, 650];
    cheerFreqs.forEach((freq, i) => {
      const cheer = ctx.createOscillator();
      cheer.type = "sawtooth";
      cheer.frequency.setValueAtTime(freq, now + 0.5);
      cheer.frequency.linearRampToValueAtTime(freq * 1.15, now + 1.0);
      cheer.frequency.linearRampToValueAtTime(freq * 0.95, now + 2.0);

      const cheerLp = ctx.createBiquadFilter();
      cheerLp.type = "lowpass";
      cheerLp.frequency.setValueAtTime(800, now);

      const cheerEnv = ctx.createGain();
      cheerEnv.gain.setValueAtTime(0, now + 0.4 + i * 0.15);
      cheerEnv.gain.linearRampToValueAtTime(0.03, now + 0.7 + i * 0.15);
      cheerEnv.gain.setValueAtTime(0.025, now + 1.5);
      cheerEnv.gain.exponentialRampToValueAtTime(0.001, now + 3.0);

      cheer.connect(cheerLp);
      cheerLp.connect(cheerEnv);
      cheerEnv.connect(master);
      cheer.start(now + 0.4 + i * 0.15);
      cheer.stop(now + 3.2);
    });

  } catch (e) {
    console.warn("[Sound] Could not play applause:", e);
  }
}
