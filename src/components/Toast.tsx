import { X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed z-50 left-3 right-3 mx-auto top-[calc(var(--header-h,60px)+0.75rem)] max-w-sm sm:mx-0 sm:left-auto sm:top-auto sm:bottom-20 sm:right-5 bg-[var(--chrome-dark)] dark:bg-[var(--chrome-dark-elevated)] text-[var(--brand-cream)] px-4 py-3 rounded-2xl shadow-xl border border-[var(--brand-gold)]/45 flex items-center justify-between gap-3 transition-colors duration-200"
    >
      <p className="text-sm font-medium leading-snug">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="w-11 h-11 -my-2 -mr-2 sm:w-auto sm:h-auto sm:m-0 sm:p-1 inline-flex items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
