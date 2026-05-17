import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { VoiceRecorderStatus, VoiceTranscriptSnapshot } from '../../types/voice';

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  0: {
    transcript: string;
  };
  length: number;
}

interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: BrowserSpeechRecognitionResult[];
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface ExtendedWindow extends Window {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
}

interface UseVoiceRecorderOptions {
  initialText?: string;
  onTranscript: (snapshot: VoiceTranscriptSnapshot) => void;
  onRecordingChange?: (isRecording: boolean) => void;
  onSupportChange?: (supported: boolean) => void;
  onError?: (message: string | null) => void;
}

function stripTrailingTranscript(text: string, transcript: string) {
  if (!transcript) {
    return text;
  }

  const transcriptWithBreak = `\n${transcript}`;

  if (text.endsWith(transcriptWithBreak)) {
    return text.slice(0, -transcriptWithBreak.length);
  }

  if (text.endsWith(transcript)) {
    return text.slice(0, -transcript.length).replace(/\n$/, '');
  }

  return text;
}

function joinBaseAndTranscript(baseText: string, transcript: string) {
  if (!baseText) {
    return transcript;
  }

  if (!transcript) {
    return baseText;
  }

  return `${baseText}\n${transcript}`;
}

function resolveLatestBaseText(options: {
  latestText: string;
  previousCombinedText: string;
  previousTranscript: string;
}) {
  const { latestText, previousCombinedText, previousTranscript } = options;

  if (!previousTranscript) {
    return latestText;
  }

  const strippedLatestText = stripTrailingTranscript(latestText, previousTranscript);
  if (strippedLatestText !== latestText) {
    return strippedLatestText;
  }

  const strippedPreviousCombined = stripTrailingTranscript(previousCombinedText, previousTranscript);

  if (previousCombinedText && latestText.startsWith(previousCombinedText)) {
    return `${strippedPreviousCombined}${latestText.slice(previousCombinedText.length)}`;
  }

  if (previousCombinedText && latestText.endsWith(previousCombinedText)) {
    return `${latestText.slice(0, latestText.length - previousCombinedText.length)}${strippedPreviousCombined}`;
  }

  return latestText;
}

export function useVoiceRecorder({
  initialText = '',
  onTranscript,
  onRecordingChange,
  onSupportChange,
  onError,
}: UseVoiceRecorderOptions) {
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const levelFrameRef = useRef<number | null>(null);
  const levelDataRef = useRef<Uint8Array | null>(null);
  const baseTextRef = useRef(initialText);
  const latestTextRef = useRef(initialText);
  const elapsedIntervalRef = useRef<number | null>(null);
  const manualStopRef = useRef(false);
  const currentSnapshotRef = useRef<VoiceTranscriptSnapshot>({
    combinedText: initialText,
    finalText: '',
    interimText: '',
  });
  const [status, setStatus] = useState<VoiceRecorderStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);

  const SpeechRecognitionCtor = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const extendedWindow = window as ExtendedWindow;
    return extendedWindow.SpeechRecognition || extendedWindow.webkitSpeechRecognition || null;
  }, []);

  const isSupported = Boolean(SpeechRecognitionCtor && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia);

  const resetTimer = useCallback(() => {
    if (elapsedIntervalRef.current) {
      window.clearInterval(elapsedIntervalRef.current);
      elapsedIntervalRef.current = null;
    }
    setElapsedMs(0);
  }, []);

  const startTimer = useCallback(() => {
    if (elapsedIntervalRef.current) {
      window.clearInterval(elapsedIntervalRef.current);
    }
    const startedAt = Date.now();
    elapsedIntervalRef.current = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 200);
  }, []);

  const stopAudioMetering = useCallback(() => {
    if (levelFrameRef.current) {
      window.cancelAnimationFrame(levelFrameRef.current);
      levelFrameRef.current = null;
    }

    analyserRef.current?.disconnect();
    analyserRef.current = null;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }

    levelDataRef.current = null;
    setAudioLevel(0);
  }, []);

  const startAudioMetering = useCallback((stream: MediaStream) => {
    const AudioContextCtor =
      typeof window !== 'undefined' ? window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : null;

    if (!AudioContextCtor) {
      return;
    }

    stopAudioMetering();

    const audioContext = new AudioContextCtor();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.82;
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    streamRef.current = stream;
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    levelDataRef.current = dataArray;

    const sampleLevel = () => {
      if (!analyserRef.current || !levelDataRef.current) {
        return;
      }

      const sampledData = levelDataRef.current as unknown as Uint8Array<ArrayBuffer>;
      analyserRef.current.getByteTimeDomainData(sampledData);

      let sumSquares = 0;
      for (let index = 0; index < sampledData.length; index += 1) {
        const normalized = (sampledData[index] - 128) / 128;
        sumSquares += normalized * normalized;
      }

      const rms = Math.sqrt(sumSquares / sampledData.length);
      const nextLevel = Math.min(1, Math.max(0, rms * 4.6));

      setAudioLevel((previousLevel) => previousLevel * 0.72 + nextLevel * 0.28);
      levelFrameRef.current = window.requestAnimationFrame(sampleLevel);
    };

    levelFrameRef.current = window.requestAnimationFrame(sampleLevel);
  }, [stopAudioMetering]);

  const pushError = useCallback(
    (message: string | null) => {
      setError(message);
      onError?.(message);
    },
    [onError]
  );

  const stopRecognition = useCallback(() => {
    manualStopRef.current = true;
    recognitionRef.current?.stop();
  }, []);

  useEffect(() => {
    latestTextRef.current = initialText;
  }, [initialText]);

  const startRecognition = useCallback(async () => {
    if (!SpeechRecognitionCtor || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      onSupportChange?.(false);
      pushError('当前浏览器暂不支持语音识别，请改用文字输入。');
      return;
    }

    manualStopRef.current = false;
    pushError(null);
    setStatus('requesting_permission');

    try {
      const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      startAudioMetering(permissionStream);

      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'zh-CN';
      recognition.continuous = true;
      recognition.interimResults = true;

      baseTextRef.current = initialText;
      currentSnapshotRef.current = {
        combinedText: initialText,
        finalText: '',
        interimText: '',
      };

      recognition.onstart = () => {
        setStatus('recording');
        onRecordingChange?.(true);
        startTimer();
      };

      recognition.onresult = (event) => {
        const allResults = Array.from(event.results);
        const finalText = allResults
          .filter((result) => result.isFinal)
          .map((result) => result[0].transcript)
          .join('');
        const interimText = allResults
          .filter((result) => !result.isFinal)
          .map((result) => result[0].transcript)
          .join('');
        const previousTranscript = `${currentSnapshotRef.current.finalText}${currentSnapshotRef.current.interimText}`;
        baseTextRef.current = resolveLatestBaseText({
          latestText: latestTextRef.current,
          previousCombinedText: currentSnapshotRef.current.combinedText,
          previousTranscript,
        });

        const nextTranscript = `${finalText}${interimText}`;
        const combinedText = joinBaseAndTranscript(baseTextRef.current, nextTranscript).trim();

        currentSnapshotRef.current = {
          combinedText,
          finalText,
          interimText,
        };

        setStatus(interimText ? 'recording' : 'transcribing');
        onTranscript(currentSnapshotRef.current);
      };

      recognition.onerror = (event) => {
        if (event.error === 'aborted' && manualStopRef.current) {
          setStatus('idle');
          onRecordingChange?.(false);
          resetTimer();
          stopAudioMetering();
          pushError(null);
          return;
        }

        const errorMap: Record<string, string> = {
          'not-allowed': '未获得麦克风权限，请允许浏览器访问麦克风后重试。',
          'service-not-allowed': '当前设备或浏览器禁止语音识别服务。',
          'audio-capture': '没有检测到可用麦克风设备。',
          network: '语音识别服务暂时不可用，请稍后再试。',
          'no-speech': '没有检测到清晰语音，请再试一次。',
          aborted: '录音已停止。',
        };

        const message = errorMap[event.error] || '语音识别出现异常，请改用文字输入或稍后再试。';
        setStatus(event.error === 'aborted' ? 'idle' : 'error');
        onRecordingChange?.(false);
        resetTimer();
        stopAudioMetering();
        pushError(message);
      };

      recognition.onend = () => {
        onRecordingChange?.(false);
        resetTimer();
        stopAudioMetering();
        if (manualStopRef.current) {
          setStatus('idle');
          onTranscript({
            ...currentSnapshotRef.current,
            combinedText: currentSnapshotRef.current.combinedText || baseTextRef.current,
          });
          manualStopRef.current = false;
          return;
        }

        if (currentSnapshotRef.current.finalText || currentSnapshotRef.current.interimText) {
          setStatus('idle');
          return;
        }

        setStatus('error');
        pushError('录音已结束，但没有识别到文本，请再试一次。');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (permissionError) {
      setStatus('error');
      onRecordingChange?.(false);
      resetTimer();
      stopAudioMetering();
      pushError(
        permissionError instanceof Error
          ? '麦克风权限未开启，请允许访问后再试。'
          : '无法访问麦克风，请检查浏览器权限。'
      );
    }
  }, [
    SpeechRecognitionCtor,
    initialText,
    onError,
    onRecordingChange,
    onSupportChange,
    onTranscript,
    pushError,
    resetTimer,
    startTimer,
    startAudioMetering,
    stopAudioMetering,
  ]);

  useEffect(() => {
    onSupportChange?.(isSupported);
    if (!isSupported) {
      setStatus('unsupported');
    }
  }, [isSupported, onSupportChange]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      resetTimer();
      stopAudioMetering();
    };
  }, [resetTimer, stopAudioMetering]);

  return {
    status,
    error,
    elapsedMs,
    audioLevel,
    isSupported,
    isRecording: status === 'recording' || status === 'transcribing',
    startRecognition,
    stopRecognition,
  };
}
