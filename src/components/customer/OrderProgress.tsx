import { Check } from 'lucide-react';
import { DeliveryMethodCode, OrderStatus } from '../../types';
import { ORDER_STATUS_META } from '../../utils/format';

// Posisi tiap status pada alur normal. Status gagal tidak punya posisi.
const POSITION: Partial<Record<OrderStatus, number>> = {
  MENUNGGU_PEMBAYARAN: 0,
  PEMBAYARAN_BERHASIL: 1,
  DIKONFIRMASI: 1,
  DIPROSES: 2,
  SIAP_DIAMBIL: 3,
  DIKIRIM: 3,
  SELESAI: 4,
};

export function OrderProgress({
  status,
  serviceType,
  compact = false,
}: {
  status: OrderStatus;
  serviceType: DeliveryMethodCode;
  /** Sembunyikan judul & deskripsi saat status sudah ditampilkan di kartu lain. */
  compact?: boolean;
}) {
  const meta = ORDER_STATUS_META[status];
  const current = POSITION[status];
  const steps = ['Pembayaran', 'Konfirmasi', 'Diproses', serviceType === 'PICKUP' ? 'Siap diambil' : 'Dikirim', 'Selesai'];

  return (
    <section aria-label="Progres pesanan" className="rounded-xl border border-line bg-white p-4 sm:p-5">
      {!compact && (
        <>
          <h2 className="font-editorial text-2xl font-medium text-primary">{meta.label}</h2>
          <p className="mt-1 text-sm text-muted">{meta.description}</p>
        </>
      )}
      {current !== undefined && (
        <ol className={`grid grid-cols-5 gap-1 ${compact ? '' : 'mt-5'}`}>
          {steps.map((label, i) => {
            const done = i < current || status === 'SELESAI';
            const active = !done && i === current;
            return (
              <li
                key={label}
                aria-current={active ? 'step' : undefined}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span className="flex w-full items-center" aria-hidden="true">
                  <span
                    className={`h-1 flex-1 rounded-full ${
                      i === 0 ? 'opacity-0' : done || active ? 'bg-primary' : 'bg-line'
                    }`}
                  />
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold transition-colors ${
                      done
                        ? 'bg-primary text-white'
                        : active
                          ? 'bg-terracotta text-white ring-4 ring-terracotta-soft'
                          : 'bg-tint text-muted'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span
                    className={`h-1 flex-1 rounded-full ${
                      i === steps.length - 1 ? 'opacity-0' : done ? 'bg-primary' : 'bg-line'
                    }`}
                  />
                </span>
                <span
                  className={`text-[11px] leading-tight sm:text-xs ${
                    done || active ? 'font-semibold text-ink' : 'text-muted'
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
