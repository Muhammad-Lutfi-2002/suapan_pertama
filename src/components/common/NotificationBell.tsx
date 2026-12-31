import { AnimatePresence, motion } from 'motion/react';
import { Bell } from 'lucide-react';
import { cn } from '../../lib/cn';

interface NotificationBellProps {
  unread: number;
  onClick: () => void;
  className?: string;
}

export function NotificationBell({ unread, onClick, className }: NotificationBellProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={unread > 0 ? `Buka pusat notifikasi, ${unread} belum dibaca` : 'Buka pusat notifikasi'}
      className={cn(
        'relative grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-tint active:bg-sunken',
        className
      )}
    >
      <Bell className="h-5 w-5" aria-hidden="true" />
      <AnimatePresence>
        {unread > 0 && (
          <motion.span
            key="badge"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 20 }}
            className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold tabular-nums leading-none text-white ring-2 ring-white"
          >
            {unread > 9 ? '9+' : unread}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
