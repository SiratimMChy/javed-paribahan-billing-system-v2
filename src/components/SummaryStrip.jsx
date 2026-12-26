import { formatCurrency } from '../utils/formatters';

export default function SummaryStrip({ statements }) {
  let totalEntries = 0;
  let totalTon = 0;
  let totalAmount = 0;

  for (let i = 0; i < statements.length; i++) {
    const entries = Array.isArray(statements[i].entries) ? statements[i].entries : [];
    totalEntries += entries.length;
    for (let j = 0; j < entries.length; j++) {
      totalTon += parseFloat(entries[j].ton) || 0;
      totalAmount += parseFloat(entries[j].totalAmount) || 0;
    }
  }

  const cards = [
    {
      label: 'Statements',
      value: String(statements.length),
      cardClass: 'border-blue-100 bg-gradient-to-br from-white to-blue-50',
      barClass: 'bg-gradient-to-r from-blue-500 to-indigo-600',
      iconClass:
        'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_6px_14px_-3px_rgba(59,130,246,0.38),inset_0_1px_0_rgba(255,255,255,0.30)]',
      valueClass: 'text-slate-900',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[21px] w-[21px]">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
    },
    {
      label: 'Truck Trips',
      value: String(totalEntries),
      cardClass: 'border-cyan-100 bg-gradient-to-br from-white to-cyan-50',
      barClass: 'bg-gradient-to-r from-cyan-500 to-sky-600',
      iconClass:
        'bg-gradient-to-br from-cyan-500 to-sky-600 shadow-[0_6px_14px_-3px_rgba(6,182,212,0.36),inset_0_1px_0_rgba(255,255,255,0.30)]',
      valueClass: 'text-slate-900',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[21px] w-[21px]">
          <rect x="1" y="3" width="15" height="13" rx="2" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      label: 'Total Tonnage',
      value: `${totalTon.toFixed(2)} MT`,
      cardClass: 'border-amber-200 bg-gradient-to-br from-white to-amber-50',
      barClass: 'bg-gradient-to-r from-amber-500 to-orange-600',
      iconClass:
        'bg-gradient-to-br from-amber-500 to-orange-600 shadow-[0_6px_14px_-3px_rgba(245,158,11,0.36),inset_0_1px_0_rgba(255,255,255,0.30)]',
      valueClass: 'text-slate-900',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[21px] w-[21px]">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
    },
    {
      label: 'Total Freight Bill',
      value: formatCurrency(totalAmount),
      cardClass: 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50',
      barClass: 'bg-gradient-to-r from-emerald-500 to-teal-600',
      iconClass:
        'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_6px_14px_-3px_rgba(16,185,129,0.38),inset_0_1px_0_rgba(255,255,255,0.30)]',
      valueClass: 'bg-gradient-to-br from-emerald-800 to-teal-700 bg-clip-text text-transparent',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-[21px] w-[21px]">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      ),
    },
  ];

  return (
    <section
      aria-label="Billing Summary"
      className="mb-[18px] grid grid-cols-1 gap-3 min-[540px]:grid-cols-2 min-[960px]:grid-cols-4 min-[960px]:gap-[14px] print:hidden"
    >
      {cards.map((card) => (
        <div
          key={card.label}
          className={`relative flex items-center gap-3.5 overflow-hidden rounded-[14px] border px-[17px] py-[15px] shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-6px_rgba(15,23,42,0.09)] ${card.cardClass}`}
        >
          <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[3px] ${card.barClass}`} />
          <div
            aria-hidden="true"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${card.iconClass}`}
          >
            {card.icon}
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[11px] font-bold tracking-[0.06em] text-slate-500 uppercase">
              {card.label}
            </span>
            <span className={`text-[1.28rem] leading-[1.2] font-extrabold tracking-[-0.02em] tabular-nums ${card.valueClass}`}>
              {card.value}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}
