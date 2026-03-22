import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger'
}: ConfirmationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2rem] shadow-2xl shadow-zinc-900/20 border border-zinc-100 overflow-hidden"
          >
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg",
                  variant === 'danger' ? "bg-red-50 text-red-500 shadow-red-500/10" :
                  variant === 'warning' ? "bg-amber-50 text-amber-500 shadow-amber-500/10" :
                  "bg-zinc-50 text-zinc-500 shadow-zinc-500/10"
                )}>
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-xl font-bold text-zinc-900 mb-2 tracking-tight">{title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed mb-8 font-medium">
                {message}
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className={cn(
                    "flex-1 py-3.5 rounded-2xl font-bold uppercase tracking-widest transition-all active:scale-[0.98] shadow-lg",
                    variant === 'danger' ? "bg-red-500 text-white hover:bg-red-600 shadow-red-500/20" :
                    variant === 'warning' ? "bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20" :
                    "bg-zinc-900 text-white hover:bg-zinc-800 shadow-zinc-900/20"
                  )}
                >
                  {confirmText}
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3.5 rounded-2xl font-bold uppercase tracking-widest text-zinc-500 border border-zinc-200 hover:bg-zinc-50 transition-all active:scale-[0.98]"
                >
                  {cancelText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
