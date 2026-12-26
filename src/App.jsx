import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import JpLogo from './components/JpLogo';
import StatementCard from './components/StatementCard';
import StatementModal from './components/StatementModal';
import SummaryStrip from './components/SummaryStrip';
import Toast from './components/Toast';
import {
  exportToExcel,
  exportToGoogleSheets,
  triggerStatementPrint,
} from './utils/export';
import { formatDateForInput, getTodayDate } from './utils/formatters';
import {
  clearDraft,
  loadDraft,
  loadStatements,
  saveDraft,
  saveStatements,
} from './utils/storage';
import { validateStatementData } from './utils/validation';

function statementMatchesFilter(statement, query, companyFilter) {
  if (companyFilter && statement.companyName !== companyFilter) {
    return false;
  }
  if (!query) return true;

  if (String(statement.billNumber || '').toLowerCase().includes(query)) return true;
  if (String(statement.companyName || '').toLowerCase().includes(query)) return true;

  const entries = Array.isArray(statement.entries) ? statement.entries : [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const fields = [e.customerName, e.dbPoint, e.driverName, e.truckNumber, e.date];
    for (let f = 0; f < fields.length; f++) {
      if (String(fields[f] || '').toLowerCase().includes(query)) return true;
    }
    const challans = Array.isArray(e.challans) ? e.challans : [];
    for (let c = 0; c < challans.length; c++) {
      if (String(challans[c] || '').toLowerCase().includes(query)) return true;
    }
  }
  return false;
}

function emptyValidationErrors() {
  return { billNumber: '', companyName: '', entries: [] };
}

export default function App() {
  const uidRef = useRef(1);
  const nextUid = useCallback(() => `entry-${uidRef.current++}`, []);

  const createBlankEntry = useCallback(
    (initial = null) => {
      const data = initial || {};
      const challans =
        Array.isArray(data.challans) && data.challans.length > 0 ? [...data.challans] : [''];
      return {
        _uid: nextUid(),
        date: data.date ? formatDateForInput(data.date) : getTodayDate(),
        customerName: data.customerName || '',
        dbPoint: data.dbPoint || '',
        driverName: data.driverName || '',
        truckNumber: data.truckNumber || '',
        ton: data.ton !== undefined && data.ton !== null ? String(data.ton) : '',
        uploadPoint:
          data.uploadPoint !== undefined && data.uploadPoint !== null && data.uploadPoint !== ''
            ? String(data.uploadPoint)
            : '1',
        totalAmount:
          data.totalAmount !== undefined && data.totalAmount !== null && data.totalAmount !== ''
            ? String(data.totalAmount)
            : '',
        floating: data.floating || '',
        soloGroup: data.soloGroup || '',
        challans,
      };
    },
    [nextUid]
  );

  const [statements, setStatements] = useState(() => loadStatements());
  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStatementId, setEditingStatementId] = useState(null);
  const [billNumber, setBillNumber] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [entries, setEntries] = useState([]);
  const [validationErrors, setValidationErrors] = useState(emptyValidationErrors);
  const [pendingChallanFocus, setPendingChallanFocus] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const persistCurrentDraft = useCallback(() => {
    if (!isModalOpen || editingStatementId !== null) return;
    const trimmedBill = billNumber.trim();
    const trimmedCompany = companyName.trim();
    let hasMeaningfulInput = Boolean(trimmedBill || trimmedCompany || entries.length > 1);

    const sanitizedEntries = entries.map((e) => {
      const cleanChallans = (e.challans || []).map((c) => String(c || '').trim()).filter(Boolean);
      if (
        e.customerName ||
        e.dbPoint ||
        e.driverName ||
        e.truckNumber ||
        e.ton ||
        e.totalAmount ||
        e.floating ||
        e.soloGroup ||
        cleanChallans.length > 0
      ) {
        hasMeaningfulInput = true;
      }
      return {
        date: e.date || '',
        customerName: e.customerName || '',
        dbPoint: e.dbPoint || '',
        driverName: e.driverName || '',
        truckNumber: e.truckNumber || '',
        ton: e.ton || '',
        uploadPoint: e.uploadPoint || '',
        totalAmount: e.totalAmount ?? '',
        floating: e.floating || '',
        soloGroup: e.soloGroup || '',
        challans: cleanChallans,
      };
    });

    if (hasMeaningfulInput) {
      saveDraft({
        statementId: null,
        billNumber: trimmedBill,
        companyName: trimmedCompany,
        entries: sanitizedEntries,
        timestamp: Date.now(),
      });
    }
  }, [isModalOpen, editingStatementId, billNumber, companyName, entries]);

  useEffect(() => {
    if (!isModalOpen || editingStatementId !== null) return;
    const interval = setInterval(persistCurrentDraft, 30000);
    return () => clearInterval(interval);
  }, [isModalOpen, editingStatementId, persistCurrentDraft]);

  const handleCloseModal = useCallback(
    (discardDraft) => {
      if (discardDraft) {
        clearDraft();
      } else {
        persistCurrentDraft();
      }
      setValidationErrors(emptyValidationErrors());
      setPendingChallanFocus(null);
      setIsModalOpen(false);
    },
    [persistCurrentDraft]
  );

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseModal(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, handleCloseModal]);

  const handleOpenModal = useCallback(() => {
    setEditingStatementId(null);
    setValidationErrors(emptyValidationErrors());
    setPendingChallanFocus(null);

    const draft = loadDraft();
    if (
      draft &&
      window.confirm(`Restore unsaved draft from ${new Date(draft.timestamp).toLocaleString()}?`)
    ) {
      setBillNumber(draft.billNumber || '');
      setCompanyName(draft.companyName || '');
      const restoredEntries =
        Array.isArray(draft.entries) && draft.entries.length > 0
          ? draft.entries.map((d) => createBlankEntry(d))
          : [createBlankEntry()];
      setEntries(restoredEntries);
    } else {
      if (draft) clearDraft();
      setBillNumber('');
      setCompanyName('');
      setEntries([createBlankEntry()]);
    }
    setIsModalOpen(true);
  }, [createBlankEntry]);

  const handleEditStatement = useCallback(
    (id) => {
      const statement = statements.find((s) => s.id === id);
      if (!statement) return;

      setEditingStatementId(id);
      setValidationErrors(emptyValidationErrors());
      setPendingChallanFocus(null);
      setBillNumber(statement.billNumber || '');
      setCompanyName(statement.companyName || '');

      const existingEntries = Array.isArray(statement.entries) ? statement.entries : [];
      setEntries(
        existingEntries.length > 0
          ? existingEntries.map((e) => createBlankEntry(e))
          : [createBlankEntry()]
      );
      setIsModalOpen(true);
    },
    [statements, createBlankEntry]
  );

  const handleDeleteStatement = useCallback(
    (id) => {
      if (
        window.confirm(
          'Are you sure you want to delete this ENTIRE statement? This will only remove it locally.'
        )
      ) {
        setStatements((prev) => {
          const next = prev.filter((s) => s.id !== id);
          saveStatements(next);
          return next;
        });
        notify('Statement deleted locally.', 'success');
      }
    },
    [notify]
  );

  const handleDeleteRow = useCallback((statementId, rowIndex) => {
    if (
      window.confirm(
        'Are you sure you want to delete this row? This change will be permanent after saving.'
      )
    ) {
      setStatements((prev) => {
        const next = [];
        for (let i = 0; i < prev.length; i++) {
          if (prev[i].id === statementId) {
            const updatedEntries = [...prev[i].entries];
            updatedEntries.splice(rowIndex, 1);
            if (updatedEntries.length > 0) {
              next.push({ ...prev[i], entries: updatedEntries });
            }
          } else {
            next.push(prev[i]);
          }
        }
        saveStatements(next);
        return next;
      });
    }
  }, []);

  const handleSaveStatement = useCallback(() => {
    const result = validateStatementData(
      { billNumber, companyName, entries },
      statements,
      editingStatementId
    );

    if (!result.isValid) {
      setValidationErrors(result.fieldErrors);
      const previewErrors = result.errors.slice(0, 3).join(' | ');
      const extraCount =
        result.errors.length > 3 ? ` (+${result.errors.length - 3} more)` : '';
      notify(
        `Please fix ${result.errors.length} validation error(s): ${previewErrors}${extraCount}`,
        'error'
      );

      if (result.firstInvalidKey) {
        requestAnimationFrame(() => {
          const el = document.querySelector(`[data-error-key="${result.firstInvalidKey}"]`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (typeof el.focus === 'function') el.focus();
          }
        });
      }
      return;
    }

    let updatedStatements;
    if (editingStatementId !== null) {
      updatedStatements = statements.map((s) =>
        s.id === editingStatementId
          ? {
              ...s,
              billNumber: result.billNumber,
              companyName: result.companyName,
              entries: result.entries,
            }
          : s
      );
    } else {
      const newId =
        statements.length > 0 ? Math.max(...statements.map((s) => s.id)) + 1 : 1;
      updatedStatements = [
        ...statements,
        {
          id: newId,
          billNumber: result.billNumber,
          companyName: result.companyName,
          entries: result.entries,
        },
      ];
    }

    setStatements(updatedStatements);
    saveStatements(updatedStatements);
    notify('Statement saved locally.', 'success');
    handleCloseModal(true);
  }, [billNumber, companyName, entries, statements, editingStatementId, notify, handleCloseModal]);

  const handleBillNumberChange = useCallback((val) => {
    setBillNumber(val);
    setValidationErrors((prev) => (prev.billNumber ? { ...prev, billNumber: '' } : prev));
  }, []);

  const handleCompanyChange = useCallback((val) => {
    setCompanyName(val);
    setValidationErrors((prev) => (prev.companyName ? { ...prev, companyName: '' } : prev));
  }, []);

  const handleAddEntry = useCallback(() => {
    setEntries((prev) => [...prev, createBlankEntry()]);
  }, [createBlankEntry]);

  const handleRemoveEntry = useCallback((entryIndex) => {
    setEntries((prev) => prev.filter((_, idx) => idx !== entryIndex));
    setValidationErrors((prev) => ({
      ...prev,
      entries: (prev.entries || []).filter((_, idx) => idx !== entryIndex),
    }));
  }, []);

  const handleEntryFieldChange = useCallback((entryIndex, field, value) => {
    setEntries((prev) =>
      prev.map((entry, idx) => (idx === entryIndex ? { ...entry, [field]: value } : entry))
    );
    setValidationErrors((prev) => {
      const entryErrs = prev.entries?.[entryIndex];
      if (!entryErrs || !entryErrs[field]) return prev;
      const nextEntriesErrs = [...(prev.entries || [])];
      nextEntriesErrs[entryIndex] = { ...entryErrs, [field]: '' };
      return { ...prev, entries: nextEntriesErrs };
    });
  }, []);

  const handleAddChallan = useCallback((entryIndex) => {
    let newIdx = 0;
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== entryIndex) return entry;
        const nextChallans = [...(entry.challans || []), ''];
        newIdx = nextChallans.length - 1;
        return { ...entry, challans: nextChallans };
      })
    );
    setValidationErrors((prev) => {
      const entryErrs = prev.entries?.[entryIndex];
      if (!entryErrs || !entryErrs.challanError) return prev;
      const hasInvalidInputs = Object.keys(entryErrs.challanInputs || {}).length > 0;
      if (hasInvalidInputs) return prev;
      const nextEntriesErrs = [...(prev.entries || [])];
      nextEntriesErrs[entryIndex] = { ...entryErrs, challanError: '' };
      return { ...prev, entries: nextEntriesErrs };
    });
    setPendingChallanFocus({ entryIndex, challanIndex: newIdx });
  }, []);

  const handleChallanChange = useCallback((entryIndex, challanIndex, value) => {
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== entryIndex) return entry;
        const nextChallans = [...(entry.challans || [])];
        nextChallans[challanIndex] = value;
        return { ...entry, challans: nextChallans };
      })
    );
    setValidationErrors((prev) => {
      const entryErrs = prev.entries?.[entryIndex];
      if (!entryErrs) return prev;
      const nextChallanInputs = { ...(entryErrs.challanInputs || {}) };
      if (!nextChallanInputs[challanIndex] && !entryErrs.challanError) return prev;
      delete nextChallanInputs[challanIndex];
      const nextEntriesErrs = [...(prev.entries || [])];
      nextEntriesErrs[entryIndex] = {
        ...entryErrs,
        challanInputs: nextChallanInputs,
        challanError: Object.keys(nextChallanInputs).length === 0 ? '' : entryErrs.challanError,
      };
      return { ...prev, entries: nextEntriesErrs };
    });
  }, []);

  const handleRemoveChallan = useCallback((entryIndex, challanIndex) => {
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== entryIndex) return entry;
        const nextChallans = [...(entry.challans || [])];
        nextChallans.splice(challanIndex, 1);
        return { ...entry, challans: nextChallans };
      })
    );
    setValidationErrors((prev) => {
      const entryErrs = prev.entries?.[entryIndex];
      if (!entryErrs) return prev;
      const nextChallanInputs = {};
      Object.entries(entryErrs.challanInputs || {}).forEach(([key, msg]) => {
        const k = Number(key);
        if (k < challanIndex) nextChallanInputs[k] = msg;
        else if (k > challanIndex) nextChallanInputs[k - 1] = msg;
      });
      const nextEntriesErrs = [...(prev.entries || [])];
      nextEntriesErrs[entryIndex] = {
        ...entryErrs,
        challanInputs: nextChallanInputs,
        challanError: Object.keys(nextChallanInputs).length === 0 ? '' : entryErrs.challanError,
      };
      return { ...prev, entries: nextEntriesErrs };
    });
  }, []);

  const handleSyncSheets = useCallback(async () => {
    if (!statements || statements.length === 0) {
      notify('No statements found to export.', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      await exportToGoogleSheets(statements, notify);
    } catch (error) {
      console.error('Export failed:', error);
      notify(`❌ Export failed: ${error.message}`, 'error');
    } finally {
      setIsSyncing(false);
    }
  }, [statements, notify]);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setCompanyFilter('');
  }, []);

  const filteredStatements = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return statements.filter((s) => statementMatchesFilter(s, query, companyFilter));
  }, [statements, searchQuery, companyFilter]);

  return (
    <>
      <div className="print-page-watermark hidden" aria-hidden="true">
        <JpLogo variant="watermark" />
      </div>

      <div className="container mx-auto max-w-[1380px] rounded-[16px] border border-slate-300/75 bg-white/96 p-3 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_2px_6px_rgba(30,58,138,0.04)] backdrop-blur-[10px] sm:rounded-[20px] sm:p-[22px] lg:px-7 lg:py-[26px]">
        <Header
          onNewStatement={handleOpenModal}
          onExportExcel={() => exportToExcel(statements, notify)}
          onSyncSheets={handleSyncSheets}
          isSyncing={isSyncing}
        />

        <SummaryStrip statements={statements} />

        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          companyFilter={companyFilter}
          onCompanyChange={setCompanyFilter}
          onClearFilters={handleClearFilters}
        />

        <table className="print-page-frame block w-full" role="presentation">
          <thead className="hidden">
            <tr>
              <td>
                <div className="print-header-spacer" aria-hidden="true" />
              </td>
            </tr>
          </thead>
          <tbody className="block w-full">
            <tr className="block w-full">
              <td className="block w-full">
                <div id="statementsList" className="statements-list flex flex-col gap-6">
                  {filteredStatements.length === 0 ? (
                    <div className="rounded-[16px] border-[1.5px] border-dashed border-blue-300 bg-[linear-gradient(145deg,#f8faff_0%,#eef4ff_55%,#ecfeff_100%)] px-6 py-[52px] text-center text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                      {statements.length === 0 ? (
                        <>
                          <h3 className="mb-2 text-[1.12rem] font-bold text-slate-900">
                            No Billing Statements Yet
                          </h3>
                          <p className="mx-auto mb-[18px] max-w-[480px] text-[13.5px] text-slate-600">
                            Create your first logistics bill payment statement to start tracking
                            challans, tonnage, and payouts.
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenModal}
                            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] bg-gradient-to-br from-blue-500 to-indigo-600 px-[17px] py-[9px] text-[13px] font-semibold text-white shadow-[0_4px_12px_-2px_rgba(59,130,246,0.34),inset_0_1px_0_rgba(255,255,255,0.25)] transition hover:-translate-y-0.5 hover:from-blue-600 hover:to-indigo-700"
                          >
                            + Create First Statement
                          </button>
                        </>
                      ) : (
                        <>
                          <h3 className="mb-2 text-[1.12rem] font-bold text-slate-900">
                            No Matching Statements
                          </h3>
                          <p className="mx-auto mb-[18px] max-w-[480px] text-[13.5px] text-slate-600">
                            No statements matched your current search or company filter.
                          </p>
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-slate-300 bg-gradient-to-b from-white to-slate-100 px-[17px] py-[9px] text-[13px] font-semibold text-slate-700 shadow-[0_2px_6px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:border-slate-400 hover:from-slate-50 hover:to-slate-200 hover:text-slate-900"
                          >
                            Reset Filters
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    filteredStatements.map((statement) => (
                      <StatementCard
                        key={statement.id}
                        statement={statement}
                        onDownloadPdf={triggerStatementPrint}
                        onEdit={handleEditStatement}
                        onDeleteStatement={handleDeleteStatement}
                        onDeleteRow={handleDeleteRow}
                      />
                    ))
                  )}
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot className="hidden">
            <tr>
              <td>
                <div className="print-pad-footer">
                  <svg
                    className="print-banner-bg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <rect width="100" height="100" fill="#1e3a8a" />
                  </svg>
                  <div className="print-pad-footer-text">
                    বাসা নং- ০৩, রোড নং- ৪০, ব্লক- সি, শাহজালাল উপশহর, সিলেট ।
                  </div>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <StatementModal
        isOpen={isModalOpen}
        isEditing={editingStatementId !== null}
        billNumber={billNumber}
        companyName={companyName}
        entries={entries}
        validationErrors={validationErrors}
        pendingChallanFocus={pendingChallanFocus}
        onClearChallanFocus={() => setPendingChallanFocus(null)}
        onBillNumberChange={handleBillNumberChange}
        onCompanyChange={handleCompanyChange}
        onAddEntry={handleAddEntry}
        onRemoveEntry={handleRemoveEntry}
        onEntryFieldChange={handleEntryFieldChange}
        onAddChallan={handleAddChallan}
        onChallanChange={handleChallanChange}
        onRemoveChallan={handleRemoveChallan}
        onClose={handleCloseModal}
        onSave={handleSaveStatement}
      />

      <Toast toast={toast} />
    </>
  );
}
