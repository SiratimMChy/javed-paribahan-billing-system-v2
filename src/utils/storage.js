export const STATEMENTS_STORAGE_KEY = 'billStatements';
export const DRAFT_STORAGE_KEY = 'billStatementDraft';
export const DRAFT_TTL_MS = 3600000;

export const DEFAULT_STATEMENTS = [
  {
    id: 1,
    billNumber: 'CEOL-0925-001',
    companyName: 'City Edible Oil Ltd.',
    entries: [
      {
        date: '01/09/2025',
        challans: ['5011036'],
        customerName: 'Matri Store',
        dbPoint: 'Dariapara Road, Jollarpar',
        driverName: 'Emon',
        truckNumber: '11-0255',
        ton: '3',
        uploadPoint: '1',
        totalAmount: 1300,
      },
      {
        date: '01/09/2025',
        challans: ['5011041', '5011040', '5011039'],
        customerName: 'Shah Paran Traders',
        dbPoint: 'Shibganj, Lakripara',
        driverName: 'Selim',
        truckNumber: '11-1419',
        ton: '5.5',
        uploadPoint: '1',
        totalAmount: 2500,
      },
    ],
  },
];

export function loadStatements() {
  const saved = localStorage.getItem(STATEMENTS_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved statements:', e);
    }
  }
  saveStatements(DEFAULT_STATEMENTS);
  return DEFAULT_STATEMENTS;
}

export function saveStatements(statements) {
  localStorage.setItem(STATEMENTS_STORAGE_KEY, JSON.stringify(statements));
}

export function loadDraft() {
  const draftRaw = localStorage.getItem(DRAFT_STORAGE_KEY);
  if (!draftRaw) return null;
  try {
    const data = JSON.parse(draftRaw);
    if (!data || data.statementId !== null || Date.now() - data.timestamp >= DRAFT_TTL_MS) {
      clearDraft();
      return null;
    }
    return data;
  } catch {
    clearDraft();
    return null;
  }
}

export function saveDraft(draft) {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}
