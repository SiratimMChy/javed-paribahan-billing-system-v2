import { ALLOWED_COMPANIES } from '../constants/companies';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  companyFilter,
  onCompanyChange,
  onClearFilters,
}) {
  const hasActiveFilter = Boolean(searchQuery.trim() || companyFilter);

  return (
    <div className="mb-[18px] flex flex-wrap items-center gap-2 rounded-[14px] border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 px-2.5 py-[9px] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_8px_-2px_rgba(15,23,42,0.06)] sm:mb-[22px] sm:gap-2.5 sm:px-3 sm:py-2.5 print:hidden">
      <div className="group relative min-w-0 flex-[1_1_100%] sm:flex-[1_1_260px]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-blue-600"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          id="searchInput"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search bill no, customer, challan, driver, or truck..."
          className="w-full rounded-[10px] border border-slate-300 bg-white py-[9px] pr-[13px] pl-[37px] text-[13.5px] text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none"
        />
      </div>

      <div className="relative w-full min-w-0 flex-[1_1_100%] sm:w-auto sm:min-w-[190px] sm:flex-[0_1_235px]">
        <select
          id="companyFilter"
          value={companyFilter}
          onChange={(e) => onCompanyChange(e.target.value)}
          className="w-full cursor-pointer appearance-none rounded-[10px] border border-slate-300 bg-white py-[9px] pr-[34px] pl-3 text-[13.5px] font-medium text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none"
        >
          <option value="">All Companies</option>
          {ALLOWED_COMPANIES.map((company) => (
            <option key={company} value={company}>
              {company}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 h-[15px] w-[15px] -translate-y-1/2 text-slate-500"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 px-[13px] py-[7px] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(245,158,11,0.32),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-0.5 hover:from-amber-600 hover:to-orange-700 sm:w-auto"
        >
          Clear
        </button>
      )}
    </div>
  );
}
