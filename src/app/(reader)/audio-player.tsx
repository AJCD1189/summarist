"use client";

import { useRef, useState } from "react";

export function formatDuration(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  return `${minutes}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

export function AudioPlayer({ src, onFinished }: { src: string; onFinished: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState(false);

  function skip(seconds: number) {
    const element = audio.current;
    if (!element || !Number.isFinite(element.duration)) return;
    element.currentTime = Math.min(element.duration, Math.max(0, element.currentTime + seconds));
  }

  return (
    <section className="reader-audio" aria-labelledby="audio-title">
      <div className="reader-summary-header">
        <h2 id="audio-title">Audiobook summary</h2>
        {duration !== null && <span>Duration {formatDuration(duration)}</span>}
      </div>
      <audio
        ref={audio}
        controls
        preload="metadata"
        src={src}
        aria-label="Book summary audio"
        onDurationChange={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : null);
        }}
        onError={() => setError(true)}
        onEnded={onFinished}
      />
      {error && <p role="alert">The audio couldn’t load. You can still read the summary below if it’s available.</p>}
      <div className="reader-audio-buttons" role="group" aria-label="Audio skip controls">
        <button type="button" disabled={duration === null || error} onClick={() => skip(-10)}>Back 10 seconds</button>
        <button type="button" disabled={duration === null || error} onClick={() => skip(10)}>Forward 10 seconds</button>
      </div>
    </section>
  );
}
