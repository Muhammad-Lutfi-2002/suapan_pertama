import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Field, Textarea, fieldErrorId } from '../ui/Field';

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
  children?: ReactNode;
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
  const reasonId = 'confirm-reason';

  useEffect(() => {
    if (!open) {
      setReason('');
      setErr('');
    }
  }, [open]);

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setErr('Alasan wajib diisi.');
      return;
    }
    onConfirm(reason.trim());
  };

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} className="w-full sm:w-auto">
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={handleConfirm}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}

      {requireReason && (
        <Field
          label={reasonLabel}
          htmlFor={reasonId}
          required
          error={err || undefined}
          className={children ? 'mt-4' : undefined}
        >
          <Textarea
            id={reasonId}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setErr('');
            }}
            rows={3}
            placeholder={reasonPlaceholder}
            aria-invalid={err ? true : undefined}
            aria-describedby={err ? fieldErrorId(reasonId) : undefined}
          />
        </Field>
      )}
    </Dialog>
  );
}
