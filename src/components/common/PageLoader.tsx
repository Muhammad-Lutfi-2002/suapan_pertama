import { Skeleton } from '../ui/Skeleton';

export function PageLoader() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      aria-busy="true"
      className="container-page min-h-[60vh] space-y-4 py-6"
    >
      <span className="sr-only">Memuat halaman...</span>
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  );
}
