export default function Toast({ toast }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`toast-enter fixed top-5 right-5 z-[10000] max-w-[440px] rounded-[14px] border border-white/15 border-l-4 bg-gradient-to-br from-slate-900 to-slate-800 px-[18px] py-[13px] text-[13px] font-medium text-white shadow-[0_18px_40px_-10px_rgba(15,23,42,0.45)] print:hidden ${
        isError ? 'border-l-rose-500' : 'border-l-emerald-500'
      }`}
    >
      {toast.message}
    </div>
  );
}
