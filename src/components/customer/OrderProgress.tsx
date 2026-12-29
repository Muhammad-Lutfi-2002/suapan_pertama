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

export function OrderProgress({ status, serviceType }: { status: OrderStatus; serviceType: DeliveryMethodCode }) {
  const meta = ORDER_STATUS_META[status];
  const current = POSITION[status];
  const steps = ['Pembayaran', 'Konfirmasi', 'Diproses', serviceType === 'PICKUP' ? 'Siap diambil' : 'Dikirim', 'Selesai'];

  return (
    <section aria-label="Progres pesanan" className="bg-white rounded-xl border border-line p-5">
      <h2 className="font-editorial text-2xl font-medium text-primary">{meta.label}</h2>
      <p className="mt-1 text-sm text-muted">{meta.description}</p>
      {current !== undefined && (
        <ol className="mt-5 flex flex-col gap-3 sm:grid sm:grid-cols-5 sm:gap-2">
          {steps.map((label, i) => {
            const done = i < current || status === 'SELESAI';
            const active = !done && i === current;
            return (
              <li key={label} aria-current={active ? 'step' : undefined} className="flex items-center gap-3 sm:block">
                <div className={`hidden sm:block h-1.5 rounded-full ${done ? 'bg-primary' : active ? 'bg-terracotta' : 'bg-line'}`} />
                <span className={`sm:hidden flex w-7 h-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-primary text-white' : active ? 'bg-terracotta text-white' : 'bg-tint text-muted'}`}>
                  {done ? <Check className="w-4 h-4" /> : i + 1}
                </span>
                <span className={`block text-sm sm:mt-2 ${done || active ? 'font-semibold text-ink' : 'text-muted'}`}>{label}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
