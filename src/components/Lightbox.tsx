import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  category?: string;
  storySlug?: string;
}

interface LightboxProps {
  items: LightboxItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({ items, currentIndex, onClose, onNavigate }: LightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        onNavigate((currentIndex + 1) % items.length);
      } else if (event.key === 'ArrowLeft') {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentIndex, items.length, onClose, onNavigate]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || currentIndex === null) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) {
        onNavigate((currentIndex + 1) % items.length);
      } else {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      }
    }
    setTouchStartX(null);
  };

  return (
    <AnimatePresence>
      {isOpen && currentItem && currentIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-void/95 backdrop-blur-md"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-hairline/80 px-4 py-4 sm:px-8">
            <div className="flex items-center gap-4 text-xs uppercase tracking-editorial text-muted">
              <span>
                {String(currentIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              {currentItem.category && (
                <>
                  <span className="h-3 w-px bg-hairline" aria-hidden="true" />
                  <span className="text-copper">{currentItem.category}</span>
                </>
              )}
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-ivory transition-colors hover:border-copper hover:text-copper"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Image Stage */}
          <div
            className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-16"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((currentIndex - 1 + items.length) % items.length)}
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-hairline bg-void/80 text-ivory transition-colors hover:border-copper hover:text-copper sm:inline-flex lg:left-6"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}

            <motion.div
              key={currentItem.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex max-h-[74vh] max-w-6xl items-center justify-center"
            >
              <img
                src={currentItem.src}
                alt={currentItem.alt}
                className="max-h-[74vh] w-auto max-w-full object-contain shadow-2xl"
              />
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % items.length)}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-hairline bg-void/80 text-ivory transition-colors hover:border-copper hover:text-copper sm:inline-flex lg:right-6"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Caption + mobile navigation */}
          <div className="flex flex-col gap-3 border-t border-hairline/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="max-w-2xl">
              <p className="text-sm text-ivory">{currentItem.caption || currentItem.alt}</p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              {items.length > 1 && (
                <div className="flex items-center gap-2 sm:hidden">
                  <button
                    type="button"
                    onClick={() => onNavigate((currentIndex - 1 + items.length) % items.length)}
                    aria-label="Previous photograph"
                    className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate((currentIndex + 1) % items.length)}
                    aria-label="Next photograph"
                    className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-ivory"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {currentItem.storySlug && (
                <Link
                  to={`/stories/${currentItem.storySlug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-copper transition-colors hover:text-ivory"
                >
                  View Story <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
