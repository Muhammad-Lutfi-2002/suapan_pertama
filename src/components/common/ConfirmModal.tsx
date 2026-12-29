import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'primary',
  requireReason = false,
  reasonLabel = 'Alasan',
  reasonPlaceholder = 'Tuliskan alasan tindakan ini...',
  onConfirm,
  onCancel,
  children,
}: ConfirmModalProps) {
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) {
      setReason('');
      setErr('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setErr('Alasan wajib diisi.');
      return;
    }
    onConfirm(reason.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2 }} className="bg-white rounded-t-2xl sm:rounded-xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="text-lg font-bold text-ink">{title}</h3>
          <button
            onClick={onCancel}
            className="text-muted hover:text-ink p-1 rounded-lg"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-muted leading-relaxed mb-4">{description}</p>

        {children}

        {requireReason && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-ink mb-1.5">
              {reasonLabel} <span className="text-[#C0504D]">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setErr('');
              }}
              rows={3}
              placeholder={reasonPlaceholder}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm text-ink focus:outline-none focus:border-primary"
            />
            {err && <p className="text-xs text-[#C0504D] mt-1">{err}</p>}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-semibold text-muted hover:text-ink rounded-md border border-line hover:bg-canvas transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`px-5 py-2 text-sm font-semibold text-white rounded-md transition-colors ${
              variant === 'danger'
                ? 'bg-[#C0504D] hover:bg-[#A13D3A]'
                : 'bg-primary hover:bg-primary-hover'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
