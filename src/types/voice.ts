export type VoiceRecorderStatus =
  | 'idle'
  | 'unsupported'
  | 'requesting_permission'
  | 'recording'
  | 'transcribing'
  | 'error';

export interface VoiceTranscriptSnapshot {
  combinedText: string;
  finalText: string;
  interimText: string;
}
