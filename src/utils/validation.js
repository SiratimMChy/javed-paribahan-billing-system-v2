import { ALLOWED_COMPANIES } from '../constants/companies';
import {
  formatDateForStorage,
  isValidDateString,
  parsePositiveNumber,
} from './formatters';

export function buildExistingChallanIndex(statements, excludeStatementId) {
  const challanMap = new Map();
  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    if (stmt.id === excludeStatementId) continue;
    const stmtEntries = Array.isArray(stmt.entries) ? stmt.entries : [];
    for (let j = 0; j < stmtEntries.length; j++) {
      const challans = Array.isArray(stmtEntries[j].challans) ? stmtEntries[j].challans : [];
      for (let k = 0; k < challans.length; k++) {
        const key = String(challans[k] || '').trim().toLowerCase();
        if (key && !challanMap.has(key)) {
          challanMap.set(key, stmt.billNumber);
        }
      }
    }
  }
  return challanMap;
}

export function validateStatementData({ billNumber, companyName, entries }, statements, currentStatementId) {
  const allErrors = [];
  let firstInvalidKey = null;

  const trimmedBill = String(billNumber || '').trim();
  const trimmedCompany = String(companyName || '').trim();
  const headerErrors = { billNumber: '', companyName: '' };

  if (!trimmedBill) {
    headerErrors.billNumber = 'Bill Number is required.';
    allErrors.push(headerErrors.billNumber);
    firstInvalidKey = firstInvalidKey || 'billNumber';
  } else if (trimmedBill.length < 2 || trimmedBill.length > 50) {
    headerErrors.billNumber = 'Bill Number must be between 2 and 50 characters.';
    allErrors.push(headerErrors.billNumber);
    firstInvalidKey = firstInvalidKey || 'billNumber';
  } else if (!/^[A-Za-z0-9][A-Za-z0-9\-_\/ ]*$/.test(trimmedBill)) {
    headerErrors.billNumber = 'Bill Number may only use letters, numbers, spaces, "-", "_", or "/".';
    allErrors.push(headerErrors.billNumber);
    firstInvalidKey = firstInvalidKey || 'billNumber';
  } else {
    const duplicateBill = statements.find(
      (s) =>
        s.id !== currentStatementId &&
        String(s.billNumber || '').trim().toLowerCase() === trimmedBill.toLowerCase()
    );
    if (duplicateBill) {
      headerErrors.billNumber = `Bill Number "${trimmedBill}" already exists.`;
      allErrors.push(headerErrors.billNumber);
      firstInvalidKey = firstInvalidKey || 'billNumber';
    }
  }

  if (!trimmedCompany) {
    headerErrors.companyName = 'Company Name is required.';
    allErrors.push(headerErrors.companyName);
    firstInvalidKey = firstInvalidKey || 'companyName';
  } else if (!ALLOWED_COMPANIES.includes(trimmedCompany)) {
    headerErrors.companyName = 'Please select a valid Company Name.';
    allErrors.push(headerErrors.companyName);
    firstInvalidKey = firstInvalidKey || 'companyName';
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    allErrors.push('Please add at least one delivery entry.');
  }

  const trackers = {
    customerDateMap: new Map(),
    statementChallanMap: new Map(),
    existingChallanMap: buildExistingChallanIndex(statements, currentStatementId),
  };

  const entryErrorsList = [];
  const builtEntries = [];

  (entries || []).forEach((entry, entryIndex) => {
    const entryLabel = `Entry ${entryIndex + 1}`;
    const errObj = {
      challanInputs: {},
      challanError: '',
    };

    const recordError = (fieldKey, msg, focusKey) => {
      if (!errObj[fieldKey]) {
        errObj[fieldKey] = msg;
      }
      allErrors.push(`${entryLabel}: ${msg}`);
      if (!firstInvalidKey) {
        firstInvalidKey = focusKey || `entry-${entryIndex}-${fieldKey}`;
      }
    };

    const dateVal = String(entry.date || '').trim();
    const customerVal = String(entry.customerName || '').trim();
    const dbPointVal = String(entry.dbPoint || '').trim();
    const driverVal = String(entry.driverName || '').trim();
    const truckVal = String(entry.truckNumber || '').trim();
    const tonVal = String(entry.ton || '').trim();
    const uploadVal = String(entry.uploadPoint || '').trim();
    const amountVal = String(entry.totalAmount == null ? '' : entry.totalAmount).trim();

    if (!dateVal) {
      recordError('date', 'Date is required.');
    } else if (!isValidDateString(dateVal)) {
      recordError('date', 'Enter a valid date.');
    }

    if (!customerVal) {
      recordError('customerName', 'Customer Name is required.');
    } else if (customerVal.length < 2) {
      recordError('customerName', 'Customer Name must be at least 2 characters.');
    }

    if (!dbPointVal) {
      recordError('dbPoint', 'DB Point is required.');
    } else if (dbPointVal.length < 2) {
      recordError('dbPoint', 'DB Point must be at least 2 characters.');
    }

    if (!driverVal) {
      recordError('driverName', 'Driver Name is required.');
    } else if (driverVal.length < 2) {
      recordError('driverName', 'Driver Name must be at least 2 characters.');
    }

    if (!truckVal) {
      recordError('truckNumber', 'Truck Number is required.');
    } else if (truckVal.length < 2) {
      recordError('truckNumber', 'Truck Number must be at least 2 characters.');
    }

    if (!tonVal) {
      recordError('ton', 'Tonnage is required.');
    } else if (parsePositiveNumber(tonVal) === null) {
      recordError('ton', 'Tonnage must be a positive number greater than 0.');
    }

    if (!uploadVal) {
      recordError('uploadPoint', 'Upload Point is required.');
    } else if (/^-?\d+(\.\d+)?$/.test(uploadVal) && parseFloat(uploadVal) <= 0) {
      recordError('uploadPoint', 'Upload Point must be greater than 0.');
    }

    const parsedAmount = parsePositiveNumber(amountVal);
    if (!amountVal) {
      recordError('totalAmount', 'Total Amount is required.');
    } else if (parsedAmount === null) {
      recordError('totalAmount', 'Total Amount must be a positive number greater than 0.');
    }

    if (customerVal.length >= 2 && isValidDateString(dateVal)) {
      const customerDateKey = `${customerVal.toLowerCase()}|${dateVal}`;
      if (trackers.customerDateMap.has(customerDateKey)) {
        const prevEntryNum = trackers.customerDateMap.get(customerDateKey);
        const dupEntryMsg = `Duplicate entry for "${customerVal}" on ${formatDateForStorage(dateVal)} (already in Entry ${prevEntryNum}).`;
        errObj.customerName = dupEntryMsg;
        errObj.date = 'Duplicate date for this customer.';
        allErrors.push(`${entryLabel}: ${dupEntryMsg}`);
        if (!firstInvalidKey) {
          firstInvalidKey = `entry-${entryIndex}-customerName`;
        }
      } else {
        trackers.customerDateMap.set(customerDateKey, entryIndex + 1);
      }
    }

    const rawChallans = Array.isArray(entry.challans) ? entry.challans : [];
    const challans = [];
    const entryChallanSet = new Set();

    rawChallans.forEach((rawC, cIdx) => {
      const cVal = String(rawC || '').trim();
      if (!cVal) return;

      const cKey = cVal.toLowerCase();
      if (entryChallanSet.has(cKey)) {
        const msg = `Duplicate challan "${cVal}" within ${entryLabel}.`;
        errObj.challanInputs[cIdx] = msg;
        errObj.challanError = msg;
        allErrors.push(`${entryLabel}: ${msg}`);
        if (!firstInvalidKey) firstInvalidKey = `entry-${entryIndex}-challan-${cIdx}`;
      } else if (trackers.statementChallanMap.has(cKey)) {
        const usedInEntry = trackers.statementChallanMap.get(cKey);
        const msg = `Challan "${cVal}" is already used in Entry ${usedInEntry}.`;
        errObj.challanInputs[cIdx] = msg;
        errObj.challanError = msg;
        allErrors.push(`${entryLabel}: ${msg}`);
        if (!firstInvalidKey) firstInvalidKey = `entry-${entryIndex}-challan-${cIdx}`;
      } else if (trackers.existingChallanMap.has(cKey)) {
        const existingBillNo = trackers.existingChallanMap.get(cKey);
        const msg = `Challan "${cVal}" already exists in statement "${existingBillNo}".`;
        errObj.challanInputs[cIdx] = msg;
        errObj.challanError = msg;
        allErrors.push(`${entryLabel}: ${msg}`);
        if (!firstInvalidKey) firstInvalidKey = `entry-${entryIndex}-challan-${cIdx}`;
      } else {
        entryChallanSet.add(cKey);
        trackers.statementChallanMap.set(cKey, entryIndex + 1);
        challans.push(cVal);
      }
    });

    if (challans.length === 0 && Object.keys(errObj.challanInputs).length === 0) {
      const msg = 'At least one Challan Number is required.';
      errObj.challanInputs[0] = msg;
      errObj.challanError = msg;
      allErrors.push(`${entryLabel}: ${msg}`);
      if (!firstInvalidKey) firstInvalidKey = `entry-${entryIndex}-challan-0`;
    }

    const builtEntry = {
      date: formatDateForStorage(dateVal),
      challans,
      customerName: customerVal,
      dbPoint: dbPointVal,
      driverName: driverVal,
      truckNumber: truckVal,
      ton: tonVal,
      uploadPoint: uploadVal,
      totalAmount: parsedAmount || 0,
    };

    if (trimmedCompany === 'Rupshi Feed Mills Ltd') {
      builtEntry.floating = String(entry.floating || '').trim();
    }
    if (trimmedCompany === 'Rupshi Foods Limited') {
      builtEntry.soloGroup = String(entry.soloGroup || '').trim();
    }

    entryErrorsList.push(errObj);
    builtEntries.push(builtEntry);
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    fieldErrors: {
      ...headerErrors,
      entries: entryErrorsList,
    },
    firstInvalidKey,
    billNumber: trimmedBill,
    companyName: trimmedCompany,
    entries: builtEntries,
  };
}
