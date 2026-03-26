/**
 * Types for the Recognition Audio system.
 * 
 * FUTURE INTEGRATION POINTS:
 * - audioUrl will come from storage bucket (Supabase Storage, S3, etc.)
 * - eventType will allow different sounds per event category
 * - companyId/unitId for multi-tenant configuration
 */

export interface RecognitionAudio {
  id: string;
  name: string;
  /** Display label */
  label: string;
  /** URL or path to the audio file. Currently uses Web Audio API generated sounds. */
  audioUrl: string | null;
  /** Whether this audio is active and eligible for random selection */
  active: boolean;
  /** Order for display purposes */
  order: number;
  /** 
   * FUTURE: Event type for per-event audio configuration 
   * e.g., 'feedback_positive', 'feedback_constructive', 'milestone', 'birthday'
   */
  eventType?: string;
  /** FUTURE: Company/unit scope for multi-tenant */
  companyId?: string;
  unitId?: string;
  /** Creation timestamp */
  createdAt: string;
}

export interface AudioConfig {
  /** Master switch for recognition audio */
  enabled: boolean;
  /** Volume level 0-100 */
  volume: number;
  /** Whether to play on mural new feedback */
  playOnMural: boolean;
  /** Whether to play on feedback approval notification */
  playOnApproval: boolean;
  /** FUTURE: Whether to use mascot voice */
  useMascotVoice?: boolean;
  /** FUTURE: Queue behavior to prevent audio overlap */
  queueMode?: 'replace' | 'queue' | 'skip';
}

export const DEFAULT_AUDIO_CONFIG: AudioConfig = {
  enabled: true,
  volume: 70,
  playOnMural: true,
  playOnApproval: true,
  queueMode: 'replace',
};

export const DEFAULT_RECOGNITION_AUDIOS: RecognitionAudio[] = Array.from({ length: 10 }, (_, i) => ({
  id: `audio-${String(i + 1).padStart(2, '0')}`,
  name: `parabens-feedback-${String(i + 1).padStart(2, '0')}`,
  label: `Parabéns Feedback ${String(i + 1).padStart(2, '0')}`,
  audioUrl: null, // Will be replaced with real URLs when backend is ready
  active: i < 5, // First 5 active by default
  order: i + 1,
  eventType: 'feedback_positive',
  createdAt: new Date().toISOString(),
}));
