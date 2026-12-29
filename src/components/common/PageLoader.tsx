export function PageLoader() {
  return (
    <div role="status" aria-label="Memuat halaman" className="max-w-[1200px] mx-auto w-full p-4 md:p-6 min-h-[60vh] space-y-4">
      <div className="skeleton h-8 w-48" />
      <div className="skeleton h-28" />
      <div className="skeleton h-28" />
      <div className="skeleton h-28" />
    </div>
  );
}
