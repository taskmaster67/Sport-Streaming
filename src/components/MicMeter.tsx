import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

/** Live input level for the stream's microphone, so creators know audio is working. */
export function MicMeter({ stream }: { stream: MediaStream }) {
  const [level, setLevel] = useState(0);
  const raf = useRef(0);
  const hasAudio = stream.getAudioTracks().length > 0;

  useEffect(() => {
    if (!hasAudio || typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let last = 0;
    const loop = (t: number) => {
      raf.current = requestAnimationFrame(loop);
      if (t - last < 80) return;
      last = t;
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
      setLevel(Math.min(1, peak / 64));
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      source.disconnect();
      ctx.close().catch(() => undefined);
    };
  }, [stream, hasAudio]);

  if (!hasAudio) {
    return (
      <p className="inline-flex items-center gap-2 text-sm text-amber-200">
        <MicOff className="h-4 w-4" aria-hidden="true" />
        No microphone. Viewers won’t hear you.
      </p>
    );
  }

  const bars = 12;
  const lit = Math.round(level * bars);
  return (
    <div className="flex items-center gap-2.5" role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
      <Mic className="h-4 w-4 text-text-secondary" aria-hidden="true" />
      <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
        {Array.from({ length: bars }, (_, i) => (
          <span
            key={i}
            className={`w-1.5 rounded-sm transition-colors ${i < lit ? (i > 9 ? 'bg-red-400' : i > 6 ? 'bg-amber-300' : 'bg-emerald-400') : 'bg-white/10'}`}
            style={{ height: `${40 + i * 5}%` }}
          />
        ))}
      </div>
      <span className="text-xs text-text-muted">{level > 0.05 ? 'Mic is picking you up' : 'Say something to test'}</span>
    </div>
  );
}
