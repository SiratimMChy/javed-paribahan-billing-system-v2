const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbw6LjiQrGb3xMX_H--B9cywmWnBt_6zulILwwMQ0JB2GGpD0sgUDfjVw0USvwPumPXDEg/exec";

// Company mapping for Google Sheets target tabs
const COMPANY_SHEET_MAP = {
    "Rupshi Feed Mills Ltd": "Rupshi Feed",
    "Rupshi Foods Limited": "Rupshi Foods",
    "City Edible Oil Ltd.": "City Edible Oil"
};

const ALLOWED_COMPANIES = Object.keys(COMPANY_SHEET_MAP);

function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function convertThreeDigitChunk(num) {
    var ones = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
        'Seventeen', 'Eighteen', 'Nineteen'
    ];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    var parts = [];
    var hundreds = Math.floor(num / 100);
    var remainder = num % 100;

    if (hundreds > 0) {
        parts.push(ones[hundreds] + ' Hundred');
        if (remainder > 0) {
            parts.push('and');
        }
    }

    if (remainder > 0) {
        if (remainder < 20) {
            parts.push(ones[remainder]);
        } else {
            var t = Math.floor(remainder / 10);
            var u = remainder % 10;
            parts.push(u > 0 ? (tens[t] + '-' + ones[u]) : tens[t]);
        }
    }

    return parts.join(' ');
}

function integerToEnglishWords(n) {
    if (n === 0) return 'Zero';
    var scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
    var chunks = [];
    var scaleIndex = 0;

    while (n > 0 && scaleIndex < scales.length) {
        var chunk = n % 1000;
        if (chunk > 0) {
            var chunkWords = convertThreeDigitChunk(chunk);
            if (scales[scaleIndex]) {
                chunkWords += ' ' + scales[scaleIndex];
            }
            chunks.unshift(chunkWords);
        }
        n = Math.floor(n / 1000);
        scaleIndex++;
    }

    return chunks.join(' ');
}

function formatAmountInWords(amount) {
    var parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < 0) {
        parsed = 0;
    }
    var totalPaisa = Math.round(parsed * 100);
    var wholeTaka = Math.floor(totalPaisa / 100);
    var paisa = totalPaisa % 100;

    var result = integerToEnglishWords(wholeTaka) + ' Taka';
    if (paisa > 0) {
        result += ' and ' + convertThreeDigitChunk(paisa) + ' Paisa';
    }
    return result + ' Only.';
}

function getTodayDate() {
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1).padStart(2, '0');
    var dd = String(today.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
}

function formatDateForStorage(isoDate) {
    var parts = String(isoDate || '').split('-');
    if (parts.length !== 3) return isoDate || '';
    return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function formatDateForInput(storedDate) {
    var str = String(storedDate || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    var parts = str.split('/');
    if (parts.length === 3) {
        return parts[2] + '-' + parts[1].padStart(2, '0') + '-' + parts[0].padStart(2, '0');
    }
    return '';
}

function isValidDateString(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    var parts = dateStr.split('-').map(Number);
    var year = parts[0];
    var month = parts[1];
    var day = parts[2];
    var parsed = new Date(year, month - 1, day);
    return parsed.getFullYear() === year &&
        parsed.getMonth() === month - 1 &&
        parsed.getDate() === day;
}

function parsePositiveNumber(value) {
    var trimmed = String(value == null ? '' : value).trim();
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) return null;
    var num = Number(trimmed);
    if (!Number.isFinite(num) || num <= 0) return null;
    return num;
}

function showNotification(message, type) {
    var notification = document.createElement('div');
    notification.className = 'toast-notification ' + (type === 'success' ? 'success' : 'error');
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => { notification.remove(); }, 4500);
}

function getErrorElement(inputEl) {
    if (!inputEl) return null;
    var formGroup = inputEl.closest('.form-group');
    if (formGroup) return formGroup.querySelector('.field-error');
    var challanSection = inputEl.closest('.challan-section');
    if (challanSection) return challanSection.querySelector('.challan-error');
    return null;
}

function updateEntryCardErrorState(card) {
    if (!card) return;
    var hasInvalidInput = card.querySelector('.input-error') !== null;
    var hasVisibleError = card.querySelector('.field-error.visible') !== null;
    card.classList.toggle('has-error', hasInvalidInput || hasVisibleError);
}

function setFieldError(inputEl, message) {
    if (!inputEl) return;
    inputEl.classList.add('input-error');
    inputEl.setAttribute('aria-invalid', 'true');
    var errEl = getErrorElement(inputEl);
    if (errEl) {
        errEl.textContent = message;
        errEl.classList.add('visible');
    }
    updateEntryCardErrorState(inputEl.closest('.entry-card'));
}

function clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove('input-error');
    inputEl.setAttribute('aria-invalid', 'false');
    var errEl = getErrorElement(inputEl);
    if (errEl) {
        // Keep shared challan error visible until all invalid sibling challan inputs are fixed
        if (errEl.classList.contains('challan-error')) {
            var section = inputEl.closest('.challan-section');
            var remainingInvalid = section ? section.querySelector('.challan-input.input-error') : null;
            if (!remainingInvalid) {
                if (section) section.classList.remove('input-error');
                errEl.textContent = '';
                errEl.classList.remove('visible');
            }
        } else {
            errEl.textContent = '';
            errEl.classList.remove('visible');
        }
    }
    updateEntryCardErrorState(inputEl.closest('.entry-card'));
}

function clearAllValidationErrors() {
    var modal = document.getElementById('modal');
    if (!modal) return;
    var invalidInputs = modal.querySelectorAll('.input-error');
    for (var i = 0; i < invalidInputs.length; i++) {
        invalidInputs[i].classList.remove('input-error');
        invalidInputs[i].setAttribute('aria-invalid', 'false');
    }
    var errorMsgs = modal.querySelectorAll('.field-error');
    for (var j = 0; j < errorMsgs.length; j++) {
        errorMsgs[j].textContent = '';
        errorMsgs[j].classList.remove('visible');
    }
    var cards = modal.querySelectorAll('.entry-card.has-error');
    for (var k = 0; k < cards.length; k++) {
        cards[k].classList.remove('has-error');
    }
}

/**
 * Indexes challan numbers across saved statements (excluding the edited one)
 * to catch duplicate challan billing across statements.
 */
function buildExistingChallanIndex(excludeStatementId) {
    var challanMap = new Map();
    for (var i = 0; i < statements.length; i++) {
        var stmt = statements[i];
        if (stmt.id === excludeStatementId) continue;
        var stmtEntries = Array.isArray(stmt.entries) ? stmt.entries : [];
        for (var j = 0; j < stmtEntries.length; j++) {
            var challans = Array.isArray(stmtEntries[j].challans) ? stmtEntries[j].challans : [];
            for (var k = 0; k < challans.length; k++) {
                var key = String(challans[k] || '').trim().toLowerCase();
                if (key && !challanMap.has(key)) {
                    challanMap.set(key, stmt.billNumber);
                }
            }
        }
    }
    return challanMap;
}

function validateStatementHeader(billInput, companyInput) {
    var errors = [];
    var firstInvalid = null;
    var billNumber = billInput.value.trim();
    var companyName = companyInput.value.trim();

    if (!billNumber) {
        var msg = 'Bill Number is required.';
        setFieldError(billInput, msg);
        errors.push(msg);
        firstInvalid = firstInvalid || billInput;
    } else if (billNumber.length < 2 || billNumber.length > 50) {
        var lenMsg = 'Bill Number must be between 2 and 50 characters.';
        setFieldError(billInput, lenMsg);
        errors.push(lenMsg);
        firstInvalid = firstInvalid || billInput;
    } else if (!/^[A-Za-z0-9][A-Za-z0-9\-_\/ ]*$/.test(billNumber)) {
        var fmtMsg = 'Bill Number may only use letters, numbers, spaces, "-", "_", or "/".';
        setFieldError(billInput, fmtMsg);
        errors.push(fmtMsg);
        firstInvalid = firstInvalid || billInput;
    } else {
        var duplicateBill = statements.find(function (s) {
            return s.id !== currentStatementId &&
                String(s.billNumber || '').trim().toLowerCase() === billNumber.toLowerCase();
        });
        if (duplicateBill) {
            var dupMsg = 'Bill Number "' + billNumber + '" already exists.';
            setFieldError(billInput, dupMsg);
            errors.push(dupMsg);
            firstInvalid = firstInvalid || billInput;
        }
    }

    if (!companyName) {
        var compMsg = 'Company Name is required.';
        setFieldError(companyInput, compMsg);
        errors.push(compMsg);
        firstInvalid = firstInvalid || companyInput;
    } else if (ALLOWED_COMPANIES.indexOf(companyName) === -1) {
        var invalidCompMsg = 'Please select a valid Company Name.';
        setFieldError(companyInput, invalidCompMsg);
        errors.push(invalidCompMsg);
        firstInvalid = firstInvalid || companyInput;
    }

    return {
        errors: errors,
        firstInvalid: firstInvalid,
        billNumber: billNumber,
        companyName: companyName
    };
}

function validateEntryCard(card, entryIndex, trackers) {
    var entryLabel = 'Entry ' + (entryIndex + 1);
    var errors = [];
    var firstInvalid = null;

    function recordError(el, msg) {
        setFieldError(el, msg);
        errors.push(entryLabel + ': ' + msg);
        if (!firstInvalid) firstInvalid = el;
    }

    var dateEl = card.querySelector('.entry-date');
    var customerEl = card.querySelector('.entry-customer');
    var dbPointEl = card.querySelector('.entry-dbpoint');
    var driverEl = card.querySelector('.entry-driver');
    var truckEl = card.querySelector('.entry-truck');
    var tonEl = card.querySelector('.entry-ton');
    var uploadEl = card.querySelector('.entry-upload');
    var amountEl = card.querySelector('.entry-amount');
    var floatingEl = card.querySelector('.entry-floating');
    var soloGroupEl = card.querySelector('.entry-solo-group');

    var dateVal = String(dateEl.value || '').trim();
    var customerVal = String(customerEl.value || '').trim();
    var dbPointVal = String(dbPointEl.value || '').trim();
    var driverVal = String(driverEl.value || '').trim();
    var truckVal = String(truckEl.value || '').trim();
    var tonVal = String(tonEl.value || '').trim();
    var uploadVal = String(uploadEl.value || '').trim();
    var amountVal = String(amountEl.value == null ? '' : amountEl.value).trim();

    if (!dateVal) {
        recordError(dateEl, 'Date is required.');
    } else if (!isValidDateString(dateVal)) {
        recordError(dateEl, 'Enter a valid date.');
    }

    if (!customerVal) {
        recordError(customerEl, 'Customer Name is required.');
    } else if (customerVal.length < 2) {
        recordError(customerEl, 'Customer Name must be at least 2 characters.');
    }

    if (!dbPointVal) {
        recordError(dbPointEl, 'DB Point is required.');
    } else if (dbPointVal.length < 2) {
        recordError(dbPointEl, 'DB Point must be at least 2 characters.');
    }

    if (!driverVal) {
        recordError(driverEl, 'Driver Name is required.');
    } else if (driverVal.length < 2) {
        recordError(driverEl, 'Driver Name must be at least 2 characters.');
    }

    if (!truckVal) {
        recordError(truckEl, 'Truck Number is required.');
    } else if (truckVal.length < 2) {
        recordError(truckEl, 'Truck Number must be at least 2 characters.');
    }

    if (!tonVal) {
        recordError(tonEl, 'Tonnage is required.');
    } else if (parsePositiveNumber(tonVal) === null) {
        recordError(tonEl, 'Tonnage must be a positive number greater than 0.');
    }

    if (!uploadVal) {
        recordError(uploadEl, 'Upload Point is required.');
    } else if (/^-?\d+(\.\d+)?$/.test(uploadVal) && parseFloat(uploadVal) <= 0) {
        recordError(uploadEl, 'Upload Point must be greater than 0.');
    }

    var parsedAmount = parsePositiveNumber(amountVal);
    if (!amountVal) {
        recordError(amountEl, 'Total Amount is required.');
    } else if (parsedAmount === null) {
        recordError(amountEl, 'Total Amount must be a positive number greater than 0.');
    }

    // Duplicate Customer + Date check within the statement
    if (customerVal.length >= 2 && isValidDateString(dateVal)) {
        var customerDateKey = customerVal.toLowerCase() + '|' + dateVal;
        if (trackers.customerDateMap.has(customerDateKey)) {
            var prevEntryNum = trackers.customerDateMap.get(customerDateKey);
            var dupEntryMsg = 'Duplicate entry for "' + customerVal + '" on ' + formatDateForStorage(dateVal) + ' (already in Entry ' + prevEntryNum + ').';
            setFieldError(customerEl, dupEntryMsg);
            setFieldError(dateEl, 'Duplicate date for this customer.');
            errors.push(entryLabel + ': ' + dupEntryMsg);
            if (!firstInvalid) firstInvalid = customerEl;
        } else {
            trackers.customerDateMap.set(customerDateKey, entryIndex + 1);
        }
    }

    // Challan validations: required + intra-entry, intra-statement, and cross-statement uniqueness
    var challanInputs = card.querySelectorAll('.challan-input');
    var challans = [];
    var entryChallanSet = new Set();

    for (var j = 0; j < challanInputs.length; j++) {
        var cInput = challanInputs[j];
        var cVal = cInput.value.trim();
        if (!cVal) continue;

        var cKey = cVal.toLowerCase();
        if (entryChallanSet.has(cKey)) {
            recordError(cInput, 'Duplicate challan "' + cVal + '" within ' + entryLabel + '.');
        } else if (trackers.statementChallanMap.has(cKey)) {
            var usedInEntry = trackers.statementChallanMap.get(cKey);
            recordError(cInput, 'Challan "' + cVal + '" is already used in Entry ' + usedInEntry + '.');
        } else if (trackers.existingChallanMap.has(cKey)) {
            var existingBillNo = trackers.existingChallanMap.get(cKey);
            recordError(cInput, 'Challan "' + cVal + '" already exists in statement "' + existingBillNo + '".');
        } else {
            entryChallanSet.add(cKey);
            trackers.statementChallanMap.set(cKey, entryIndex + 1);
            challans.push(cVal);
        }
    }

    if (challans.length === 0 && card.querySelector('.challan-input.input-error') === null) {
        var targetChallanInput = challanInputs[0] || card.querySelector('.challan-section');
        recordError(targetChallanInput, 'At least one Challan Number is required.');
    }

    var builtEntry = {
        date: formatDateForStorage(dateVal),
        challans: challans,
        customerName: customerVal,
        dbPoint: dbPointVal,
        driverName: driverVal,
        truckNumber: truckVal,
        ton: tonVal,
        uploadPoint: uploadVal,
        totalAmount: parsedAmount || 0
    };

    if (floatingEl) {
        builtEntry.floating = floatingEl.value.trim();
    }
    if (soloGroupEl) {
        builtEntry.soloGroup = soloGroupEl.value.trim();
    }

    return {
        errors: errors,
        firstInvalid: firstInvalid,
        entry: builtEntry
    };
}

function validateStatementForm() {
    clearAllValidationErrors();

    var billInput = document.getElementById('billNumber');
    var companyInput = document.getElementById('companyName');
    var headerResult = validateStatementHeader(billInput, companyInput);

    var allErrors = headerResult.errors.slice();
    var firstInvalid = headerResult.firstInvalid;
    var entryCards = document.querySelectorAll('#entriesContainer .entry-card');

    if (entryCards.length === 0) {
        allErrors.push('Please add at least one delivery entry.');
    }

    var trackers = {
        customerDateMap: new Map(),
        statementChallanMap: new Map(),
        existingChallanMap: buildExistingChallanIndex(currentStatementId)
    };

    var builtEntries = [];
    for (var i = 0; i < entryCards.length; i++) {
        var entryResult = validateEntryCard(entryCards[i], i, trackers);
        allErrors = allErrors.concat(entryResult.errors);
        if (!firstInvalid && entryResult.firstInvalid) {
            firstInvalid = entryResult.firstInvalid;
        }
        builtEntries.push(entryResult.entry);
    }

    return {
        isValid: allErrors.length === 0,
        errors: allErrors,
        firstInvalidElement: firstInvalid,
        billNumber: headerResult.billNumber,
        companyName: headerResult.companyName,
        entries: builtEntries
    };
}
