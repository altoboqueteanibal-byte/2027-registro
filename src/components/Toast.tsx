import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastProps {
  toast: ToastState | null;
}

export default function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-[110] no-print pointer-events-none">
      <div
        role="status"
        aria-live="polite"
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border shadow-lg text-sm font-medium transition-all ${
          isError
            ? 'bg-rose-950 text-rose-50 border-rose-800'
            : 'bg-[#0F2C38] text-white border-slate-700'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
