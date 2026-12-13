export default function Loading() {
  return (
    <div
      className="mx-auto grid min-h-64 max-w-7xl place-items-center px-4 py-12"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm font-medium text-brand-400">
        Memuat halaman AUTONEX...
      </p>
    </div>
  );
}
