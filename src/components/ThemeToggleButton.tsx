import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleButtonProps {
  className?: string;
  testId?: string;
  variant?: 'chrome' | 'surface';
  size?: 'sm' | 'md';
}

export function ThemeToggleButton({
  className = '',
  testId = 'theme-toggle-button',
  variant = 'surface',
  size = 'sm',
}: ThemeToggleButtonProps) {
  const sizeClasses = size === 'md' ? 'w-11 h-11' : 'w-9 h-9';
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to Red & White light mode' : 'Switch to dark mode';

  const variantClasses =
    variant === 'chrome'
      ? 'border-[#E5E7EB] dark:border-white/15 bg-[#F7F8FA] dark:bg-white/[0.05] text-[#374151] dark:text-white/85 hover:text-[#C8102E] dark:hover:text-[#FF6B81] hover:border-[#C8102E]/50 hover:bg-[#C8102E]/[0.05]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)]';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      data-testid={testId}
      className={`inline-flex items-center justify-center ${sizeClasses} rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] cursor-pointer shrink-0 active:scale-95 ${variantClasses} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
