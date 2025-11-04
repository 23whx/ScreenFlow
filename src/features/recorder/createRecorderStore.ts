import { create } from 'zustand';
import { getDisplayStream } from './getDisplayStream';
import { mixSystemAndMic } from './mixAudio';
import { downloadBlob } from './download';

type RecorderStatus = 'idle' | 'recording' | 'paused';

type RecorderStore = {
  status: RecorderStatus;
  stream: MediaStream | null;
  recorder: MediaRecorder | null;
  withMic: boolean;
  withSystemAudio: boolean;
  timeLimitMs: number | null;
  scheduledStopAt: number | null;
  setWithMic: (v: boolean) => void;
  setWithSystemAudio: (v: boolean) => void;
  setTimeLimitMs: (ms: number | null) => void;
  startRecording: (opts: { fps: number; videoBitsPerSecond: number }) => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
};

export const useRecorderStore = create<RecorderStore>((set, get) => ({
  status: 'idle',
  stream: null,
  recorder: null,
  withMic: false,
  withSystemAudio: true,
  timeLimitMs: null,
  scheduledStopAt: null,

  setWithMic: (v) => set({ withMic: v }),
  setWithSystemAudio: (v) => set({ withSystemAudio: v }),
  setTimeLimitMs: (ms) => set({ timeLimitMs: ms }),

  startRecording: async ({ fps, videoBitsPerSecond }) => {
    if (get().status !== 'idle') return;
    const { withSystemAudio, withMic, timeLimitMs } = get();
    const baseStream = await getDisplayStream({ withSystemAudio, fps });
    const stream = await mixSystemAndMic(baseStream, withMic);

    const mime = (() => {
      const preferred = 'video/webm;codecs=vp9,opus';
      if (typeof MediaRecorder === 'undefined') return 'video/webm';
      return MediaRecorder.isTypeSupported(preferred) ? preferred : 'video/webm';
    })();

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime });
      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      downloadBlob(blob, `screenflow-${ts}.webm`);
      // cleanup tracks
      stream.getTracks().forEach((t) => t.stop());
      set({ status: 'idle', stream: null, recorder: null, scheduledStopAt: null });
    };

    recorder.start(1000);

    let scheduledStopAt: number | null = null;
    if (timeLimitMs && timeLimitMs > 0) {
      scheduledStopAt = Date.now() + timeLimitMs;
      window.setTimeout(() => {
        try {
          recorder.stop();
        } catch {}
      }, timeLimitMs);
    }

    set({ status: 'recording', stream, recorder, scheduledStopAt });
  },

  pauseRecording: () => {
    const { recorder, status } = get();
    if (!recorder || status !== 'recording') return;
    recorder.pause();
    set({ status: 'paused' });
  },

  resumeRecording: () => {
    const { recorder, status } = get();
    if (!recorder || status !== 'paused') return;
    recorder.resume();
    set({ status: 'recording' });
  },

  stopRecording: () => {
    const { recorder, status } = get();
    if (!recorder || status === 'idle') return;
    try {
      recorder.stop();
    } catch {}
  },
}));


