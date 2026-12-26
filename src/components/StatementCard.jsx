import { Fragment } from 'react';
import JpLogo from './JpLogo';
import {
  formatAmountInWords,
  formatCurrency,
  formatDateForStorage,
  getTodayDate,
} from '../utils/formatters';

export default function StatementCard({
  statement,
  onDownloadPdf,
  onEdit,
  onDeleteStatement,
  onDeleteRow,
}) {
  const entries = Array.isArray(statement.entries) ? statement.entries : [];
  const totalTon = entries.reduce((sum, entry) => sum + (parseFloat(entry.ton) || 0), 0);
  const totalAmount = entries.reduce((sum, entry) => sum + (parseFloat(entry.totalAmount) || 0), 0);
  const formattedAmount = formatCurrency(totalAmount);
  const amountInWords = formatAmountInWords(totalAmount);
  const printDate = formatDateForStorage(getTodayDate());

  const hasFloating = statement.companyName === 'Rupshi Feed Mills Ltd';
  const hasSoloGroup = statement.companyName === 'Rupshi Foods Limited';
  const middleColspan = hasFloating || hasSoloGroup ? 2 : 1;
  const totalDataCols = 9 + middleColspan;

  return (
    <div
      data-statement-id={String(statement.id)}
      className="statement-card relative overflow-hidden rounded-[16px] border border-[#dbe4f0] bg-white shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08),0_1px_4px_rgba(15,23,42,0.04)] transition duration-200 hover:shadow-[0_12px_30px_-8px_rgba(30,58,138,0.14),0_2px_6px_rgba(15,23,42,0.04)]"
    >
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-600 print:hidden"
      />

      {/* Official Javed Paribahan Letterhead Pad Header (Print Only) */}
      <div className="print-pad-header hidden print:block">
        <div className="print-pad-brand">
          <div className="print-pad-top-row">
            <JpLogo className="print-jp-logo" />
            <div className="print-pad-title-group">
              <div className="print-pad-bn-title">জাবেদ পরিবহন</div>
              <div className="print-pad-bn-sub">(পরিবহন সরবরাহকারী প্রতিষ্ঠান)</div>
            </div>
          </div>
          <div className="print-pad-bn-contact">
            মোবাইল: ০১৭১২-২৪২৮৬৬, ০১৮৮৯-৪৪৪১৫০, ০১৭১৩-৮৬৮২৬৪
          </div>
        </div>
        <div className="print-pad-divider" />
        <div className="print-pad-date-row">
          <span className="print-pad-date">
            <span className="print-pad-date-label">তারিখ:</span> {printDate}
          </span>
        </div>
        <div className="print-pad-billno-row">
          <span className="print-pad-billno">{statement.billNumber}</span>
        </div>
        <div className="print-statement-banner">
          <svg
            className="print-banner-bg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="100" height="100" fill="#111827" />
          </svg>
          <div className="print-banner-content">
            <div className="print-banner-company">{statement.companyName}</div>
            <div className="print-banner-title">Bill Payment Statement</div>
          </div>
        </div>
      </div>

      {/* Screen Statement Header */}
      <div className="statement-header border-b border-[#dce6f5] bg-[linear-gradient(135deg,#f8faff_0%,#eef4ff_55%,#ecfeff_100%)] p-3.5 text-slate-900 sm:px-6 sm:py-5 print:hidden">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-300 pb-2.5 text-[12.5px] text-slate-600 sm:mb-3.5 sm:gap-2.5 sm:pb-3">
          <span className="inline-flex flex-wrap items-center gap-x-[6px] gap-y-0.5 font-bold tracking-[0.01em] text-slate-900">
            <JpLogo className="block h-5 w-[26px] shrink-0" />
            Javed Paribahan{' '}
            <span className="text-[12px] font-medium text-slate-500">
              &mdash; Transport &amp; Freight Logistics
            </span>
          </span>
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-100 px-[11px] py-[3px] text-[12px] font-bold tracking-[0.02em] text-blue-800 shadow-[0_1px_2px_rgba(30,64,175,0.06)]">
              Bill No: {statement.billNumber}
            </span>
            <span className="inline-flex items-center rounded-full border border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100 px-2.5 py-[3px] text-[12px] font-bold text-teal-700">
              &bull; {entries.length} {entries.length === 1 ? 'Trip' : 'Trips'}
            </span>
          </span>
        </div>

        <div className="mb-[3px] text-center text-[10.5px] font-bold tracking-[0.14em] text-slate-500 uppercase">
          Billed To
        </div>
        <div className="mb-1.5 bg-gradient-to-br from-slate-900 via-blue-900 to-teal-700 bg-clip-text text-center text-[1.18rem] font-extrabold tracking-[0.02em] text-transparent uppercase sm:text-[1.65rem] lg:text-[1.85rem] lg:tracking-[0.03em]">
          {statement.companyName}
        </div>
        <div className="text-center text-[12px] leading-[1.75] font-medium text-slate-600 tabular-nums sm:text-[13px] sm:leading-[1.5]">
          Freight Bill Payment Statement &nbsp;&mdash;&nbsp; Total Ton:{' '}
          <strong className="mx-0.5 inline-block rounded-full border border-slate-300 bg-white px-2.5 py-0.5 font-bold text-blue-900 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
            {totalTon.toFixed(2)} MT
          </strong>{' '}
          &nbsp;|&nbsp; Total Amount:{' '}
          <strong className="mx-0.5 inline-block rounded-full border border-slate-300 bg-white px-2.5 py-0.5 font-bold text-blue-900 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
            {formattedAmount}
          </strong>
        </div>
      </div>

      {/* Table */}
      <div className="table-container overflow-x-auto [-webkit-overflow-scrolling:touch]">
        <table className="statement-table w-full min-w-[780px] border-collapse">
          <thead className="bg-[linear-gradient(135deg,#0f172a_0%,#1e3a8a_60%,#1d4ed8_100%)]">
            <tr>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-center text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase tabular-nums lg:px-3">
                SL
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                Date
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                Challan Number
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                Customer&apos;s Name
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                DB Point
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                Driver Name
              </th>
              <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                Truck Number
              </th>
              <th className="num-col border-r border-white/12 px-[11px] py-2.5 text-right text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase tabular-nums lg:px-3">
                Ton
              </th>
              {hasFloating && (
                <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                  Floating
                </th>
              )}
              <th className="center-col border-r border-white/12 px-[11px] py-2.5 text-center text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase tabular-nums lg:px-3">
                Upload Point
              </th>
              {hasSoloGroup && (
                <th className="border-r border-white/12 px-[11px] py-2.5 text-left text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase lg:px-3">
                  Solo / Group
                </th>
              )}
              <th className="num-col border-r border-white/12 px-[11px] py-2.5 text-right text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase tabular-nums lg:px-3">
                Total Amount
              </th>
              <th className="col-action center-col sticky right-0 z-[3] w-[98px] min-w-[98px] bg-gradient-to-br from-blue-800 to-blue-700 px-[11px] py-2.5 text-center text-[11.5px] font-bold tracking-[0.04em] whitespace-nowrap text-slate-50 uppercase shadow-[-6px_0_12px_-4px_rgba(15,23,42,0.35)] lg:px-3">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {entries.map((entry, rowIndex) => {
              const isEven = rowIndex % 2 === 1;
              const challans = Array.isArray(entry.challans) ? entry.challans : [];
              const rowAmount = formatCurrency(entry.totalAmount);

              return (
                <tr
                  key={`${statement.id}-row-${rowIndex}`}
                  className={`group transition-colors ${
                    isEven ? 'bg-slate-50' : 'bg-white'
                  } hover:bg-blue-50`}
                >
                  <td className="center-col border-r border-b border-slate-200 px-[11px] py-2.5 text-center text-[12.5px] font-bold text-slate-500 tabular-nums lg:px-3 lg:text-[13px]">
                    {rowIndex + 1}
                  </td>
                  <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                    {entry.date}
                  </td>
                  <td className="challan-text border-r border-b border-slate-200 px-[11px] py-2.5 font-mono text-[12.5px] leading-[1.5] font-semibold text-slate-800 lg:px-3">
                    {challans.map((c, idx) => (
                      <Fragment key={idx}>
                        {c}
                        {idx < challans.length - 1 && <br />}
                      </Fragment>
                    ))}
                  </td>
                  <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                    {entry.customerName}
                  </td>
                  <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                    {entry.dbPoint}
                  </td>
                  <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                    {entry.driverName}
                  </td>
                  <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                    {entry.truckNumber}
                  </td>
                  <td className="num-col border-r border-b border-slate-200 px-[11px] py-2.5 text-right text-[12.5px] font-semibold tabular-nums lg:px-3 lg:text-[13px]">
                    {entry.ton}
                  </td>
                  {hasFloating && (
                    <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                      {entry.floating || ''}
                    </td>
                  )}
                  <td className="center-col border-r border-b border-slate-200 px-[11px] py-2.5 text-center text-[12.5px] tabular-nums lg:px-3 lg:text-[13px]">
                    {entry.uploadPoint}
                  </td>
                  {hasSoloGroup && (
                    <td className="border-r border-b border-slate-200 px-[11px] py-2.5 text-[12.5px] lg:px-3 lg:text-[13px]">
                      {entry.soloGroup || ''}
                    </td>
                  )}
                  <td className="num-col border-r border-b border-slate-200 px-[11px] py-2.5 text-right text-[12.5px] font-bold text-teal-700 tabular-nums lg:px-3 lg:text-[13px]">
                    {rowAmount}
                  </td>
                  <td
                    className={`col-action center-col sticky right-0 z-[2] w-[98px] min-w-[98px] border-b border-slate-200 px-[11px] py-2.5 text-center shadow-[-6px_0_12px_-4px_rgba(15,23,42,0.12)] transition-colors group-hover:bg-blue-50 lg:px-3 ${
                      isEven ? 'bg-slate-50' : 'bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      title="Delete row"
                      onClick={() => onDeleteRow(statement.id, rowIndex)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 px-[11px] py-[5px] text-[12px] font-semibold text-white shadow-[0_2px_6px_rgba(225,29,72,0.24),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-red-700"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-[13px] w-[13px]"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="table-total-row">
              <td
                colSpan={7}
                className="total-label-cell border-t-2 border-r border-b border-t-blue-300 border-r-slate-200 border-b-slate-300 bg-gradient-to-b from-blue-50 to-sky-100 px-[11px] py-2.5 text-right text-[12px] font-extrabold tracking-[0.05em] text-blue-900 uppercase lg:px-3"
              >
                Total
              </td>
              <td className="num-col border-t-2 border-r border-b border-t-blue-300 border-r-slate-200 border-b-slate-300 bg-gradient-to-b from-blue-50 to-sky-100 px-[11px] py-2.5 text-right text-[12.5px] font-extrabold text-slate-900 tabular-nums lg:px-3 lg:text-[13px]">
                {totalTon.toFixed(2)}
              </td>
              <td
                colSpan={middleColspan}
                className="border-t-2 border-r border-b border-t-blue-300 border-r-slate-200 border-b-slate-300 bg-gradient-to-b from-blue-50 to-sky-100 px-[11px] py-2.5 lg:px-3"
              />
              <td className="num-col border-t-2 border-r border-b border-t-blue-300 border-r-slate-200 border-b-slate-300 bg-gradient-to-b from-blue-50 to-sky-100 px-[11px] py-2.5 text-right text-[13.5px] font-extrabold text-emerald-800 tabular-nums lg:px-3">
                {formattedAmount}
              </td>
              <td className="col-action sticky right-0 z-[2] w-[98px] min-w-[98px] border-t-2 border-b border-t-blue-300 border-b-slate-300 bg-sky-100 px-[11px] py-2.5 shadow-[-6px_0_12px_-4px_rgba(15,23,42,0.12)] lg:px-3" />
            </tr>
            <tr className="table-words-row">
              <td
                colSpan={totalDataCols}
                className="in-words-cell border-r border-b border-slate-200 bg-slate-50 px-3 py-[9px] text-[12.5px] text-slate-700"
              >
                <strong className="mr-1 text-blue-900">In Words:</strong> {amountInWords}
              </td>
              <td className="col-action sticky right-0 z-[2] w-[98px] min-w-[98px] border-b border-slate-200 bg-slate-50 px-3 py-[9px] shadow-[-6px_0_12px_-4px_rgba(15,23,42,0.12)]" />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Print Signature Row */}
      <div className="print-signature-row hidden">
        <div className="print-signature-note">
          <strong>Javed Paribahan</strong> &mdash; Transport &amp; Freight Contractor
        </div>
        <div className="print-signature-line">Authorized Signature</div>
      </div>

      {/* Screen Statement Actions Footer */}
      <div className="statement-actions grid grid-cols-1 items-center gap-2 border-t border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100 px-3.5 py-3 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:gap-[9px] sm:px-[18px] sm:py-[13px] print:hidden">
        <button
          type="button"
          onClick={() => onDownloadPdf(statement.id)}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 px-[13px] py-[7px] text-[12.5px] font-semibold whitespace-nowrap text-white shadow-[0_4px_12px_-2px_rgba(14,165,233,0.32),inset_0_1px_0_rgba(255,255,255,0.24)] transition hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-700 sm:w-auto"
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
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Save as PDF
        </button>

        <button
          type="button"
          onClick={() => onEdit(statement.id)}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 px-[13px] py-[7px] text-[12.5px] font-semibold whitespace-nowrap text-white shadow-[0_4px_12px_-2px_rgba(79,70,229,0.32),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:from-indigo-600 hover:to-indigo-800 sm:w-auto"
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
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit Statement
        </button>

        <button
          type="button"
          onClick={() => onDeleteStatement(statement.id)}
          className="inline-flex w-full min-w-0 cursor-pointer items-center justify-center gap-[7px] rounded-lg bg-gradient-to-br from-rose-500 to-red-600 px-[13px] py-[7px] text-[12.5px] font-semibold whitespace-nowrap text-white shadow-[0_4px_12px_-2px_rgba(225,29,72,0.30),inset_0_1px_0_rgba(255,255,255,0.22)] transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-red-700 min-[400px]:col-span-2 sm:col-span-1 sm:ml-auto sm:w-auto"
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
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Delete Statement
        </button>
      </div>
    </div>
  );
}
