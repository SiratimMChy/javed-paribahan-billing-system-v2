import { useEffect, useRef } from 'react';

const inputBaseClass =
  'w-full rounded-[10px] border border-slate-300 bg-white px-3 py-[9px] text-[13.5px] text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none';
const inputErrorClass =
  '!border-rose-600 !bg-rose-50 focus:!shadow-[0_0_0_3px_rgba(225,29,72,0.16)]';

function FormField({
  label,
  required = false,
  type = 'text',
  value,
  placeholder,
  step,
  min,
  error,
  errorKey,
  onChange,
}) {
  return (
    <div className="mb-3.5">
      <label className="mb-[5px] block text-[12.5px] font-semibold tracking-[0.01em] text-slate-800">
        {label}
        {required && <span className="text-rose-600"> *</span>}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        step={step}
        min={min}
        data-error-key={errorKey}
        aria-invalid={error ? 'true' : 'false'}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputBaseClass} ${error ? `input-error ${inputErrorClass}` : ''}`}
      />
      {error && <div className="mt-1 text-[12px] font-medium text-rose-600">{error}</div>}
    </div>
  );
}

export default function EntryCard({
  entry,
  index,
  companyName,
  errors = {},
  focusChallanIndex,
  onClearFocusRequest,
  onFieldChange,
  onAddChallan,
  onChallanChange,
  onRemoveChallan,
  onRemoveEntry,
}) {
  const challanRefs = useRef([]);

  useEffect(() => {
    if (
      focusChallanIndex != null &&
      challanRefs.current[focusChallanIndex] &&
      typeof challanRefs.current[focusChallanIndex].focus === 'function'
    ) {
      challanRefs.current[focusChallanIndex].focus();
      onClearFocusRequest();
    }
  }, [focusChallanIndex, onClearFocusRequest]);

  const challanInputsErrs = errors.challanInputs || {};
  const hasChallanError =
    Boolean(errors.challanError) || Object.keys(challanInputsErrs).length > 0;
  const hasCardError =
    Boolean(
      errors.date ||
        errors.customerName ||
        errors.dbPoint ||
        errors.driverName ||
        errors.truckNumber ||
        errors.ton ||
        errors.uploadPoint ||
        errors.totalAmount
    ) || hasChallanError;

  const isFeedMills = companyName === 'Rupshi Feed Mills Ltd';
  const isFoodsLimited = companyName === 'Rupshi Foods Limited';
  const challans = Array.isArray(entry.challans) && entry.challans.length > 0 ? entry.challans : [''];

  return (
    <div
      className={`entry-card mb-4 rounded-[14px] border border-l-4 bg-gradient-to-b from-white to-[#fafcff] p-3.5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] transition hover:shadow-[0_8px_24px_-6px_rgba(15,23,42,0.09)] sm:p-[16px_18px] ${
        hasCardError
          ? 'has-error border-rose-300 border-l-rose-600'
          : 'border-[#dbe4f0] border-l-blue-500'
      }`}
    >
      <div
        className={`-mx-3.5 -mt-3.5 mb-3.5 flex flex-wrap items-center justify-between gap-2.5 rounded-t-[10px] border-b px-3.5 py-2.5 sm:-mx-[18px] sm:-mt-4 sm:mb-4 sm:px-[18px] sm:py-[11px] ${
          hasCardError
            ? 'border-rose-200 bg-gradient-to-r from-rose-50 to-rose-50/40'
            : 'border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50'
        }`}
      >
        <h4
          className={`text-[0.94rem] font-bold tracking-[0.01em] ${
            hasCardError ? 'text-rose-700' : 'text-blue-900'
          }`}
        >
          Entry {index + 1}
        </h4>
        <button
          type="button"
          onClick={() => onRemoveEntry(index)}
          className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-red-600 px-[13px] py-[7px] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(225,29,72,0.30),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-red-700"
        >
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
        <FormField
          label="Date"
          type="date"
          required
          value={entry.date}
          error={errors.date}
          errorKey={`entry-${index}-date`}
          onChange={(val) => onFieldChange(index, 'date', val)}
        />
        <FormField
          label="Customer Name"
          required
          placeholder="Customer name"
          value={entry.customerName}
          error={errors.customerName}
          errorKey={`entry-${index}-customerName`}
          onChange={(val) => onFieldChange(index, 'customerName', val)}
        />
      </div>

      <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
        <FormField
          label="DB Point"
          required
          placeholder="Delivery point"
          value={entry.dbPoint}
          error={errors.dbPoint}
          errorKey={`entry-${index}-dbPoint`}
          onChange={(val) => onFieldChange(index, 'dbPoint', val)}
        />
        <FormField
          label="Driver Name"
          required
          placeholder="Driver name"
          value={entry.driverName}
          error={errors.driverName}
          errorKey={`entry-${index}-driverName`}
          onChange={(val) => onFieldChange(index, 'driverName', val)}
        />
      </div>

      <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
        <FormField
          label="Truck Number"
          required
          placeholder="Truck number"
          value={entry.truckNumber}
          error={errors.truckNumber}
          errorKey={`entry-${index}-truckNumber`}
          onChange={(val) => onFieldChange(index, 'truckNumber', val)}
        />
        <FormField
          label="Tonnage"
          required
          placeholder="0"
          value={entry.ton}
          error={errors.ton}
          errorKey={`entry-${index}-ton`}
          onChange={(val) => onFieldChange(index, 'ton', val)}
        />
      </div>

      {isFeedMills ? (
        <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
          <FormField
            label="Floating"
            placeholder="Floating"
            value={entry.floating || ''}
            errorKey={`entry-${index}-floating`}
            onChange={(val) => onFieldChange(index, 'floating', val)}
          />
          <FormField
            label="Upload Point"
            required
            placeholder="1"
            value={entry.uploadPoint}
            error={errors.uploadPoint}
            errorKey={`entry-${index}-uploadPoint`}
            onChange={(val) => onFieldChange(index, 'uploadPoint', val)}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
          <FormField
            label="Upload Point"
            required
            placeholder="1"
            value={entry.uploadPoint}
            error={errors.uploadPoint}
            errorKey={`entry-${index}-uploadPoint`}
            onChange={(val) => onFieldChange(index, 'uploadPoint', val)}
          />
          {isFoodsLimited ? (
            <FormField
              label="Solo / Group"
              placeholder="Solo or Group"
              value={entry.soloGroup || ''}
              errorKey={`entry-${index}-soloGroup`}
              onChange={(val) => onFieldChange(index, 'soloGroup', val)}
            />
          ) : (
            <div className="hidden sm:block" />
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
        <FormField
          label="Total Amount"
          type="number"
          required
          placeholder="0"
          step="any"
          min="0.01"
          value={entry.totalAmount}
          error={errors.totalAmount}
          errorKey={`entry-${index}-totalAmount`}
          onChange={(val) => onFieldChange(index, 'totalAmount', val)}
        />
        <div className="hidden sm:block" />
      </div>

      <div
        className={`mt-2.5 rounded-xl border px-[15px] py-[13px] ${
          hasChallanError
            ? 'border-rose-300 bg-rose-50/40'
            : 'border-sky-200 bg-gradient-to-br from-slate-50 to-sky-50'
        }`}
      >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <label className="inline text-[13.5px] font-semibold text-slate-800">
              Challan Numbers<span className="text-rose-600"> *</span>
            </label>{' '}
            <span className="text-[11.5px] font-normal text-slate-500">
              (Press Enter to add more)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onAddChallan(index)}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 px-[13px] py-[7px] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(59,130,246,0.34),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-0.5 hover:from-blue-600 hover:to-indigo-700"
          >
            + Add Challan
          </button>
        </div>

        <div className="space-y-2">
          {challans.map((challanVal, cIdx) => {
            const cErr = Boolean(challanInputsErrs[cIdx]);
            return (
              <div key={cIdx} className="flex flex-nowrap items-center gap-2">
                <input
                  ref={(el) => {
                    challanRefs.current[cIdx] = el;
                  }}
                  type="text"
                  value={challanVal}
                  placeholder="Challan number"
                  data-error-key={`entry-${index}-challan-${cIdx}`}
                  aria-invalid={cErr ? 'true' : 'false'}
                  onChange={(e) => onChallanChange(index, cIdx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onAddChallan(index);
                    }
                  }}
                  className={`min-w-0 flex-1 rounded-[10px] border border-slate-300 bg-white px-3 py-[9px] text-[13.5px] text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.16)] focus:outline-none ${
                    cErr ? `input-error ${inputErrorClass}` : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => onRemoveChallan(index, cIdx)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-red-600 px-[13px] py-[7px] text-[12.5px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(225,29,72,0.30),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-red-700"
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>

        {errors.challanError && (
          <div className="mt-1.5 text-[12px] font-medium text-rose-600">{errors.challanError}</div>
        )}
      </div>
    </div>
  );
}
