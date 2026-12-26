import { useEffect, useRef } from 'react';
import { ALLOWED_COMPANIES } from '../constants/companies';
import EntryCard from './EntryCard';

export default function StatementModal({
  isOpen,
  isEditing,
  billNumber,
  companyName,
  entries,
  validationErrors,
  pendingChallanFocus,
  onClearChallanFocus,
  onBillNumberChange,
  onCompanyChange,
  onAddEntry,
  onRemoveEntry,
  onEntryFieldChange,
  onAddChallan,
  onChallanChange,
  onRemoveChallan,
  onClose,
  onSave,
}) {
  const billInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && !isEditing) {
      const timer = setTimeout(() => {
        billInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isEditing]);

  if (!isOpen) return null;

  const totalTon = entries.reduce((sum, entry) => sum + (parseFloat(entry.ton) || 0), 0);
  const totalAmount = entries.reduce((sum, entry) => sum + (parseFloat(entry.totalAmount) || 0), 0);

  return (
    <div
      id="modal"
      className="modal-backdrop-enter fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-slate-900/60 p-2 backdrop-blur-[6px] sm:p-3 print:hidden"
    >
      <div className="modal-panel-enter my-1.5 max-h-[92vh] w-full max-w-[920px] overflow-y-auto rounded-[16px] border border-slate-300/85 bg-white shadow-[0_25px_60px_-12px_rgba(15,23,42,0.35)] sm:my-6 sm:rounded-[20px]">
        <div className="sticky top-0 z-[15] flex items-center justify-between gap-2.5 rounded-t-[16px] border-b border-white/15 bg-[linear-gradient(135deg,#0b132b_0%,#172554_42%,#1e40af_74%,#0f766e_100%)] px-4 py-3.5 text-white shadow-[0_4px_16px_-4px_rgba(15,23,42,0.22)] sm:gap-3 sm:rounded-t-[20px] sm:px-[22px] sm:py-[17px]">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-[13px]">
            <div
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-white/25 bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-[0_4px_12px_rgba(56,189,248,0.35),inset_0_1px_0_rgba(255,255,255,0.30)]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <div>
              <h2 className="text-[1.05rem] font-bold tracking-[-0.01em] text-white sm:text-[1.16rem]">
                {isEditing ? 'Edit Statement' : 'Create New Statement'}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-200/85">
                Fields marked with * are required. Unsaved drafts save automatically.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => onClose(false)}
            className="inline-flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-white/20 bg-white/12 text-[22px] leading-none text-slate-100 transition hover:bg-white/25 hover:text-white"
          >
            &times;
          </button>
        </div>

        <div className="bg-[#fcfdff] p-4 sm:px-[22px] sm:pt-5 sm:pb-[22px]">
          <div className="mb-4 rounded-[14px] border border-[#dbe4f0] bg-gradient-to-br from-[#f8faff] to-slate-100 p-3.5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] sm:mb-5 sm:px-[18px] sm:py-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-[5px] block text-[12.5px] font-semibold tracking-[0.01em] text-slate-800">
                  Bill Number<span className="text-rose-600"> *</span>
                </label>
                <input
                  ref={billInputRef}
                  type="text"
                  id="billNumber"
                  data-error-key="billNumber"
                  value={billNumber}
                  placeholder="e.g., CEOL-0925-001"
                  aria-invalid={validationErrors.billNumber ? 'true' : 'false'}
                  onChange={(e) => onBillNumberChange(e.target.value)}
                  className={`w-full rounded-[10px] border border-slate-300 bg-white px-3 py-[9px] text-[13.5px] text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none ${
                    validationErrors.billNumber
                      ? 'input-error !border-rose-600 !bg-rose-50 focus:!shadow-[0_0_0_3px_rgba(225,29,72,0.16)]'
                      : ''
                  }`}
                />
                {validationErrors.billNumber && (
                  <div className="mt-1 text-[12px] font-medium text-rose-600">
                    {validationErrors.billNumber}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-[5px] block text-[12.5px] font-semibold tracking-[0.01em] text-slate-800">
                  Company Name<span className="text-rose-600"> *</span>
                </label>
                <div className="relative">
                  <select
                    id="companyName"
                    data-error-key="companyName"
                    value={companyName}
                    aria-invalid={validationErrors.companyName ? 'true' : 'false'}
                    onChange={(e) => onCompanyChange(e.target.value)}
                    className={`w-full cursor-pointer appearance-none rounded-[10px] border border-slate-300 bg-white py-[9px] pr-[34px] pl-3 text-[13.5px] text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none ${
                      validationErrors.companyName
                        ? 'input-error !border-rose-600 !bg-rose-50 focus:!shadow-[0_0_0_3px_rgba(225,29,72,0.16)]'
                        : ''
                    }`}
                  >
                    <option value="">-- Select Company --</option>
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
                {validationErrors.companyName && (
                  <div className="mt-1 text-[12px] font-medium text-rose-600">
                    {validationErrors.companyName}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-1">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
              <h3 className="text-base font-bold text-slate-900">Delivery Entries</h3>
              <button
                type="button"
                onClick={onAddEntry}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 px-[13px] py-[7px] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(59,130,246,0.34),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-0.5 hover:from-blue-600 hover:to-indigo-700"
              >
                + Add Entry
              </button>
            </div>

            <div id="entriesContainer">
              {entries.map((entry, idx) => (
                <EntryCard
                  key={entry._uid || idx}
                  entry={entry}
                  index={idx}
                  companyName={companyName}
                  errors={validationErrors.entries?.[idx] || {}}
                  focusChallanIndex={
                    pendingChallanFocus?.entryIndex === idx ? pendingChallanFocus.challanIndex : null
                  }
                  onClearFocusRequest={onClearChallanFocus}
                  onFieldChange={onEntryFieldChange}
                  onAddChallan={onAddChallan}
                  onChallanChange={onChallanChange}
                  onRemoveChallan={onRemoveChallan}
                  onRemoveEntry={onRemoveEntry}
                />
              ))}
            </div>
          </div>

          <div className="mt-[18px] grid grid-cols-1 gap-3 rounded-[14px] border border-blue-900/30 bg-[linear-gradient(135deg,#0b132b_0%,#172554_42%,#1e40af_74%,#0f766e_100%)] px-5 py-4 shadow-[0_12px_26px_-8px_rgba(15,23,42,0.30),inset_0_1px_0_rgba(255,255,255,0.14)] sm:grid-cols-2 sm:gap-6">
            <div className="flex items-center justify-between text-[13px] font-semibold text-slate-300">
              <span>Total Tonnage</span>
              <span className="text-[1.18rem] font-extrabold text-white tabular-nums">
                {totalTon.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[13px] font-semibold text-slate-300">
              <span>Total Payable Amount</span>
              <span className="text-[1.18rem] font-extrabold text-emerald-300 tabular-nums">
                {totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-[18px] flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-2.5">
            <button
              type="button"
              onClick={() => onClose(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-[17px] py-[9px] text-[13px] font-semibold text-slate-700 shadow-[0_2px_6px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-slate-400 hover:from-slate-50 hover:to-slate-200 hover:text-slate-900 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-gradient-to-br from-emerald-500 to-emerald-600 px-[17px] py-[9px] text-[13px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(16,185,129,0.34),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-0.5 hover:from-emerald-600 hover:to-emerald-700 sm:w-auto"
            >
              Save Statement
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
