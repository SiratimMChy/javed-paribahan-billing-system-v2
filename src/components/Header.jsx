import JpLogo from './JpLogo';

export default function Header({ onNewStatement, onExportExcel, onSyncSheets, isSyncing }) {
  return (
    <header className="relative mb-4 flex flex-col gap-3.5 overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,#0b132b_0%,#172554_42%,#1e40af_74%,#0f766e_100%)] px-3.5 py-4 text-white shadow-[0_14px_32px_-10px_rgba(23,37,84,0.42),inset_0_1px_0_rgba(255,255,255,0.14)] sm:mb-[18px] sm:gap-[18px] sm:rounded-[16px] sm:px-6 sm:py-[22px] lg:flex-row lg:items-center lg:justify-between lg:px-7 lg:py-6 print:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[60px] -right-10 h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.22)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[70px] left-[20%] h-[220px] w-[220px] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.20)_0%,transparent_70%)]"
      />

      <div className="relative z-[1] flex flex-col items-center gap-2.5 text-center sm:flex-row sm:items-stretch sm:gap-4 sm:text-left">
        <div
          aria-hidden="true"
          className="inline-flex h-[54px] w-[68px] shrink-0 items-center justify-center self-center rounded-[13px] border border-white/85 bg-gradient-to-br from-white to-slate-50 px-2 py-1.5 shadow-[0_8px_20px_-4px_rgba(15,23,42,0.42),inset_0_1px_0_#ffffff] sm:h-auto sm:w-[92px] sm:self-stretch sm:rounded-[16px] sm:px-2.5 sm:py-2"
        >
          <JpLogo className="block h-full w-full" />
        </div>

        <div className="flex w-full min-w-0 flex-col items-center justify-between text-center sm:w-auto sm:items-start sm:text-left">
          <div className="mb-[5px] inline-flex max-w-full items-center justify-center rounded-full border border-sky-300/30 bg-sky-400/15 px-[9px] py-[3px] text-center text-[9.5px] leading-[1.3] font-bold tracking-[0.04em] text-sky-200 uppercase sm:mb-1 sm:px-2.5 sm:text-[11px] sm:tracking-[0.08em]">
            Javed Paribahan &bull; Transport &amp; Logistics
          </div>
          <h1 className="mb-1 text-center text-[1.26rem] leading-[1.2] font-extrabold tracking-[-0.02em] text-white [text-shadow:0_1px_2px_rgba(15,23,42,0.25)] sm:mb-0.5 sm:text-left sm:text-[1.62rem] sm:leading-[1.16]">
            Bill Payment Statement Manager
          </h1>
          <p className="max-w-[34ch] text-[12px] leading-[1.38] text-slate-200/90 sm:max-w-none sm:text-[13px] sm:leading-[1.3]">
            Fleet dispatch challans, truck tonnage, driver records, and monthly freight billing.
          </p>
        </div>
      </div>

      <div className="relative z-[1] grid w-full grid-cols-1 items-center gap-2 min-[420px]:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
        <button
          type="button"
          onClick={onNewStatement}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border border-white/22 bg-gradient-to-br from-blue-500 to-indigo-600 px-[17px] py-[9px] text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap text-white shadow-[0_8px_18px_-4px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-[1.5px] hover:from-blue-600 hover:to-indigo-700 active:translate-y-0 sm:w-auto sm:flex-none"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[15px] w-[15px] shrink-0"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Statement
        </button>

        <button
          type="button"
          onClick={onExportExcel}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border border-white/22 bg-gradient-to-br from-emerald-500 to-emerald-600 px-[17px] py-[9px] text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap text-white shadow-[0_8px_18px_-4px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-[1.5px] hover:from-emerald-600 hover:to-emerald-700 active:translate-y-0 sm:w-auto sm:flex-none"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[15px] w-[15px] shrink-0"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export Excel
        </button>

        <button
          type="button"
          disabled={isSyncing}
          onClick={onSyncSheets}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border border-white/22 bg-gradient-to-br from-cyan-500 to-teal-600 px-[17px] py-[9px] text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap text-white shadow-[0_8px_18px_-4px_rgba(15,23,42,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-[1.5px] hover:from-cyan-600 hover:to-teal-700 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 min-[420px]:col-span-2 sm:col-span-1 sm:w-auto sm:flex-none"
        >
          {!isSyncing && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[15px] w-[15px] shrink-0"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="9" y1="21" x2="9" y2="9" />
            </svg>
          )}
          {isSyncing ? 'Exporting...' : 'Sync Google Sheets'}
        </button>
      </div>
    </header>
  );
}
