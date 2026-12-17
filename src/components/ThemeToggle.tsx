import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme.tsx';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Dark Mode active — Switch to Light Mode' : 'Light Mode active — Switch to Dark Mode'}
      onClick={toggleTheme}
      className="relative inline-flex items-center w-14 h-8 p-1 rounded-full bg-[var(--bg-chip)] border border-[var(--border-subtle)] hover:border-[#F5A623]/60 transition-colors duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]"
    >
      <span className="sr-only">{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</span>

      {/* Subtle track icons */}
      <span className="w-full flex items-center justify-between px-1 pointer-events-none" aria-hidden="true">
        <Sun className={`w-3.5 h-3.5 transition-opacity duration-200 ${isDark ? 'opacity-45 text-[var(--text-muted)]' : 'opacity-0'}`} />
        <Moon className={`w-3.5 h-3.5 transition-opacity duration-200 ${isDark ? 'opacity-0' : 'opacity-45 text-[var(--text-muted)]'}`} />
      </span>

      {/* Sliding active golden-amber thumb */}
      <span
        aria-hidden="true"
        className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-[#F5A623] text-[#0D0D10] shadow-sm flex items-center justify-center transition-transform duration-200 ease-out ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDark ? <Moon className="w-3.5 h-3.5 stroke-[2.25]" /> : <Sun className="w-3.5 h-3.5 stroke-[2.25]" />}
      </span>
    </button>
  );
}
