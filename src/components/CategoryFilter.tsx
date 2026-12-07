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
    <div role="tablist" aria-label={ariaLabel} className="flex flex-wrap items-center gap-2">
      {categories.map((category) => {
        const isActive = category === active;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(category)}
            className={`relative rounded-full border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.13em] transition-all duration-200 ${
              isActive
                ? 'border-[#d6a36d]/50 bg-[#d6a36d]/[0.13] text-[#edc08d]'
                : 'border-white/[0.09] bg-white/[0.025] text-white/50 hover:border-white/20 hover:bg-white/[0.055] hover:text-white/85'
            }`}
          >
            {category}
            {isActive && (
              <motion.span
                layoutId={`active-pill-${ariaLabel}`}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 -z-10 rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
