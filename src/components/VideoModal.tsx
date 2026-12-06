import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { VideoPlayer } from './VideoPlayer';
import type { FilmItem } from '@/types/content';

interface VideoModalProps {
  film: FilmItem | null;
  onClose: () => void;
}

export function VideoModal({ film, onClose }: VideoModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!film) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [film, onClose]);

  return (
    <AnimatePresence>
      {film && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={film.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/95 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl border border-hairline bg-charcoal"
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest2 text-copper">
                  {film.category}
                </span>
                <h3 className="mt-0.5 font-serif text-xl font-light text-ivory sm:text-2xl">
                  {film.title}
                </h3>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close film modal"
                className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="bg-void p-2 sm:p-4">
              <VideoPlayer
                title={film.title}
                poster={film.poster}
                videoUrl={film.videoUrl}
                sourceType={film.sourceType}
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-hairline px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="max-w-2xl text-sm text-muted">{film.description}</p>
              {film.storySlug && (
                <Link
                  to={`/stories/${film.storySlug}`}
                  onClick={onClose}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs uppercase tracking-editorial text-copper transition-colors hover:text-ivory"
                >
                  <span>Read Full Story</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
