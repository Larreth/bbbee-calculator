export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--navy)] text-white">
      <div className="max-w-3xl mx-auto px-5 py-8">
        <div className="font-display text-xl">Melsoft</div>
        <p className="text-sm text-gray-300 mt-1">
          QCTO-accredited training partner · Level 1 B-BBEE
        </p>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-3xl mx-auto px-5 py-4 text-xs text-gray-400">
          © {new Date().getFullYear()} Melsoft. This calculator is for
          strategic planning, not for verification.
        </div>
      </div>
    </footer>
  );
}
