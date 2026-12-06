import { useRef, useState } from 'react';
import { Maximize2, Pause, Play } from 'lucide-react';

interface VideoPlayerProps {
  title: string;
  poster: string;
  videoUrl?: string;
  sourceType: 'mp4' | 'youtube' | 'vimeo' | 'pending';
  className?: string;
}

function extractYouTubeId(input: string): string {
  const match = input.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/
  );
  return match?.[1] ?? input.trim();
}

function extractVimeoId(input: string): string {
  const match = input.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match?.[1] ?? input.trim();
}

export function VideoPlayer({
  title,
  poster,
  videoUrl,
  sourceType,
  className = '',
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const hasValidSource = Boolean(videoUrl && videoUrl.trim().length > 0 && sourceType !== 'pending');

  if (!hasValidSource) {
    return (
      <div
        className={`relative aspect-video overflow-hidden border border-hairline bg-charcoal ${className}`}
      >
        <img
          src={poster}
          alt={title}
          className="h-full w-full object-cover opacity-55"
          loading="lazy"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-void/65 p-6 text-center">
          <span className="border border-copper/50 px-3 py-1 text-[10px] uppercase tracking-widest2 text-copper">
            Film Pending
          </span>
          <p className="mt-3 font-serif text-2xl font-light text-ivory">{title}</p>
          <p className="mt-1.5 max-w-md text-xs text-muted">
            Video source is not configured yet. Add a YouTube, Vimeo, or MP4 link in{' '}
            <code className="text-ivory/80">src/data/films.ts</code>.
          </p>
        </div>
      </div>
    );
  }

  if (sourceType === 'youtube' || sourceType === 'vimeo') {
    const embedUrl =
      sourceType === 'youtube'
        ? `https://www.youtube-nocookie.com/embed/${extractYouTubeId(videoUrl!)}?autoplay=1&rel=0`
        : `https://player.vimeo.com/video/${extractVimeoId(videoUrl!)}?autoplay=1`;

    return (
      <div
        className={`relative aspect-video overflow-hidden border border-hairline bg-void ${className}`}
      >
        {!started ? (
          <button
            type="button"
            onClick={() => setStarted(true)}
            aria-label={`Play ${title}`}
            className="group relative block h-full w-full"
          >
            <img src={poster} alt={title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-void/45 transition-colors group-hover:bg-void/30" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/50 bg-void/70 text-ivory backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 group-hover:border-copper group-hover:text-copper">
              <Play className="ml-0.5 h-6 w-6" strokeWidth={1.5} />
            </span>
          </button>
        ) : (
          <iframe
            src={embedUrl}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>
    );
  }

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };

  const requestFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  return (
    <div
      className={`group relative aspect-video overflow-hidden border border-hairline bg-void ${className}`}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        poster={poster}
        playsInline
        controls={started}
        preload="metadata"
        onPlay={() => {
          setStarted(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        className="h-full w-full object-cover"
      />

      {!started && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-void/35 transition-colors hover:bg-void/20"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/60 bg-void/75 text-ivory backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-copper hover:text-copper">
            <Play className="ml-0.5 h-6 w-6" strokeWidth={1.5} />
          </span>
        </button>
      )}

      {started && (
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center border border-hairline bg-void/80 text-ivory backdrop-blur-sm hover:border-copper hover:text-copper"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={requestFullscreen}
            aria-label="Enter fullscreen"
            className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center border border-hairline bg-void/80 text-ivory backdrop-blur-sm hover:border-copper hover:text-copper"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
