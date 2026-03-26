import { useState, useCallback, useRef } from "react";
import {
  type RecognitionAudio,
  type AudioConfig,
  DEFAULT_AUDIO_CONFIG,
  DEFAULT_RECOGNITION_AUDIOS,
} from "@/data/audioTypes";

/**
 * Recognition Audio Store
 * 
 * Manages audio configuration, playback, and queue.
 * Currently uses Web Audio API for generated sounds.
 * 
 * FUTURE INTEGRATION POINTS:
 * - Replace localStorage with database persistence
 * - Load audio files from storage bucket
 * - Support per-company/unit configurations
 * - Add voice synthesis for mascot
 */

const STORAGE_KEY_CONFIG = "reconhece_audio_config";
const STORAGE_KEY_AUDIOS = "reconhece_audio_list";

function loadConfig(): AudioConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_CONFIG);
    return stored ? { ...DEFAULT_AUDIO_CONFIG, ...JSON.parse(stored) } : DEFAULT_AUDIO_CONFIG;
  } catch {
    return DEFAULT_AUDIO_CONFIG;
  }
}

function loadAudios(): RecognitionAudio[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_AUDIOS);
    return stored ? JSON.parse(stored) : DEFAULT_RECOGNITION_AUDIOS;
  } catch {
    return DEFAULT_RECOGNITION_AUDIOS;
  }
}

// Procedural audio generation for each slot (unique tone patterns)
function generateToneForAudio(audioCtx: AudioContext, index: number, volume: number) {
  const now = audioCtx.currentTime;
  const vol = volume / 100;

  const master = audioCtx.createGain();
  master.gain.setValueAtTime(vol * 0.3, now);
  master.gain.linearRampToValueAtTime(vol * 0.25, now + 1.5);
  master.gain.linearRampToValueAtTime(0, now + 3.0);
  master.connect(audioCtx.destination);

  // Each audio slot gets a different musical phrase
  const phrases: number[][] = [
    [523, 659, 784, 1047],           // C major ascending
    [587, 740, 880, 1175],           // D major ascending
    [392, 494, 587, 784],            // G major ascending
    [440, 554, 659, 880],            // A major ascending
    [523, 784, 1047, 1319],          // C with 5ths
    [659, 784, 988, 1319],           // E bright
    [494, 659, 784, 988],            // B to E
    [554, 698, 831, 1109],           // Db major
    [466, 587, 698, 932],            // Bb major
    [523, 698, 880, 1047],           // C-F-A-C (F major feel)
  ];

  const notes = phrases[index % phrases.length];
  const delays = [0, 0.15, 0.3, 0.5];

  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i < 2 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now + delays[i]);

    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, now + delays[i]);
    env.gain.linearRampToValueAtTime(0.35, now + delays[i] + 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, now + delays[i] + 1.0);

    osc.connect(env);
    env.connect(master);
    osc.start(now + delays[i]);
    osc.stop(now + delays[i] + 1.1);

    // Harmonic
    const h = audioCtx.createOscillator();
    h.type = "sine";
    h.frequency.setValueAtTime(freq * 2, now + delays[i]);
    const hEnv = audioCtx.createGain();
    hEnv.gain.setValueAtTime(0, now + delays[i]);
    hEnv.gain.linearRampToValueAtTime(0.06, now + delays[i] + 0.04);
    hEnv.gain.exponentialRampToValueAtTime(0.001, now + delays[i] + 0.6);
    h.connect(hEnv);
    hEnv.connect(master);
    h.start(now + delays[i]);
    h.stop(now + delays[i] + 0.7);
  });

  // Sparkle
  const sp = audioCtx.createOscillator();
  sp.type = "sine";
  sp.frequency.setValueAtTime(notes[notes.length - 1] * 2, now + 0.6);
  const spEnv = audioCtx.createGain();
  spEnv.gain.setValueAtTime(0, now + 0.6);
  spEnv.gain.linearRampToValueAtTime(0.05 * vol, now + 0.63);
  spEnv.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
  sp.connect(spEnv);
  spEnv.connect(audioCtx.destination);
  sp.start(now + 0.6);
  sp.stop(now + 1.6);
}

export function useAudioStore() {
  const [config, setConfig] = useState<AudioConfig>(loadConfig);
  const [audios, setAudios] = useState<RecognitionAudio[]>(loadAudios);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isPlayingRef = useRef(false);

  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const updateConfig = useCallback((partial: Partial<AudioConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateAudio = useCallback((id: string, partial: Partial<RecognitionAudio>) => {
    setAudios((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, ...partial } : a));
      localStorage.setItem(STORAGE_KEY_AUDIOS, JSON.stringify(next));
      return next;
    });
  }, []);

  const addAudio = useCallback((audio: RecognitionAudio) => {
    setAudios((prev) => {
      const next = [...prev, audio];
      localStorage.setItem(STORAGE_KEY_AUDIOS, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeAudio = useCallback((id: string) => {
    setAudios((prev) => {
      const next = prev.filter((a) => a.id !== id);
      localStorage.setItem(STORAGE_KEY_AUDIOS, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Play a specific audio by index (for testing) */
  const playAudio = useCallback((index: number) => {
    const ctx = getAudioCtx();
    generateToneForAudio(ctx, index, config.volume);
  }, [config.volume, getAudioCtx]);

  /** Play a random active audio (for recognition events) */
  const playRandomRecognition = useCallback(() => {
    if (!config.enabled) return;
    if (isPlayingRef.current && config.queueMode === 'skip') return;

    const activeAudios = audios.filter((a) => a.active);
    if (activeAudios.length === 0) return;

    const randomIndex = Math.floor(Math.random() * activeAudios.length);
    const selected = activeAudios[randomIndex];
    const originalIndex = audios.findIndex((a) => a.id === selected.id);

    isPlayingRef.current = true;

    // FUTURE: If audioUrl exists, play the file instead
    // if (selected.audioUrl) { playFromUrl(selected.audioUrl); return; }

    const ctx = getAudioCtx();
    generateToneForAudio(ctx, originalIndex, config.volume);

    // Reset playing flag after estimated duration
    setTimeout(() => {
      isPlayingRef.current = false;
    }, 3000);
  }, [config, audios, getAudioCtx]);

  return {
    config,
    audios,
    updateConfig,
    updateAudio,
    addAudio,
    removeAudio,
    playAudio,
    playRandomRecognition,
  };
}
