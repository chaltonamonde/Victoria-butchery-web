import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleButtonProps {
  className?: string;
  testId?: string;
  variant?: 'chrome' | 'surface';
}

export function ThemeToggleButton({
  className = '',
  testId = 'theme-toggle-button',
  variant = 'surface',
}: ThemeToggleButtonProps) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const variantClasses =
    variant === 'chrome'
      ? 'border-white/15 bg-white/[0.04] text-[var(--brand-cream)]/85 hover:text-[var(--brand-gold-light)] hover:border-[var(--brand-gold)]/50 hover:bg-white/[0.08]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--brand-gold)]';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      data-testid={testId}
      className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] cursor-pointer shrink-0 active:scale-95 ${variantClasses} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
