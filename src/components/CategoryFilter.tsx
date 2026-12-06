import { motion } from 'framer-motion';

interface CategoryFilterProps<T extends string> {
  categories: readonly T[];
  active: T;
  onChange: (category: T) => void;
  ariaLabel?: string;
}

export function CategoryFilter<T extends string>({
  categories,
  active,
  onChange,
  ariaLabel = 'Filter categories',
}: CategoryFilterProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-hairline pb-4"
    >
      {categories.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(category)}
            className={`relative pb-2 text-xs font-medium uppercase tracking-editorial transition-colors duration-300 ${
              isActive ? 'text-ivory' : 'text-muted hover:text-ivory/80'
            }`}
          >
            {category}
            {isActive && (
              <motion.span
                layoutId={`active-tab-${ariaLabel}`}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 -bottom-[17px] h-px bg-copper"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
