var statements = [];
var currentStatementId = null;
var entryCounter = 0;

function saveDraft() {
    var modal = document.getElementById('modal');
    if (!modal || !modal.classList.contains('active') || currentStatementId !== null) {
        return;
    }
    var billNumber = document.getElementById('billNumber').value.trim();
    var companyName = document.getElementById('companyName').value.trim();
    var entryCards = document.querySelectorAll('#entriesContainer .entry-card');
    var entries = [];
    var hasMeaningfulInput = Boolean(billNumber || companyName || entryCards.length > 1);

    for (var i = 0; i < entryCards.length; i++) {
        var data = extractEntryCardData(entryCards[i]);
        entries.push(data);
        if (
            data.customerName ||
            data.dbPoint ||
            data.driverName ||
            data.truckNumber ||
            data.ton ||
            data.totalAmount ||
            data.floating ||
            data.soloGroup ||
            data.challans.length > 0
        ) {
            hasMeaningfulInput = true;
        }
    }

    if (hasMeaningfulInput) {
        var draft = {
            statementId: currentStatementId,
            billNumber: billNumber,
            companyName: companyName,
            entries: entries,
            timestamp: new Date().getTime()
        };
        localStorage.setItem('billStatementDraft', JSON.stringify(draft));
    }
}

function loadDraft() {
    var draftRaw = localStorage.getItem('billStatementDraft');
    if (!draftRaw) return;
    try {
        var data = JSON.parse(draftRaw);
        if (!data || data.statementId !== null || new Date().getTime() - data.timestamp >= 3600000) {
            localStorage.removeItem('billStatementDraft');
            return;
        }
        if (confirm('Restore unsaved draft from ' + new Date(data.timestamp).toLocaleString() + '?')) {
            document.getElementById('billNumber').value = data.billNumber || '';
            document.getElementById('companyName').value = data.companyName || '';

            var container = document.getElementById('entriesContainer');
            container.innerHTML = '';
            entryCounter = 0;

            if (Array.isArray(data.entries) && data.entries.length > 0) {
                for (var i = 0; i < data.entries.length; i++) {
                    createEntryCard(data.entries[i], { focusChallan: false });
                }
            } else {
                createEntryCard(null, { focusChallan: false });
            }
            clearAllValidationErrors();
            calculateTotal();
        } else {
            localStorage.removeItem('billStatementDraft');
        }
    } catch (e) {
        localStorage.removeItem('billStatementDraft');
    }
}

function loadData() {
    var saved = localStorage.getItem('billStatements');
    if (saved) {
        try {
            var parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                statements = parsed;
                return;
            }
        } catch (e) {
            console.error('Failed to parse saved statements:', e);
        }
    }
    statements = [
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
                    totalAmount: 1300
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
                    totalAmount: 2500
                },
            ]
        }
    ];
    saveData();
}

function saveData() {
    localStorage.setItem('billStatements', JSON.stringify(statements));
}

function updateDashboardKPIs() {
    var kpiStatements = document.getElementById('kpiStatements');
    var kpiEntries = document.getElementById('kpiEntries');
    var kpiTonnage = document.getElementById('kpiTonnage');
    var kpiAmount = document.getElementById('kpiAmount');
    if (!kpiStatements || !kpiEntries || !kpiTonnage || !kpiAmount) return;

    var totalEntries = 0;
    var totalTon = 0;
    var totalAmount = 0;

    for (var i = 0; i < statements.length; i++) {
        var entries = Array.isArray(statements[i].entries) ? statements[i].entries : [];
        totalEntries += entries.length;
        for (var j = 0; j < entries.length; j++) {
            totalTon += parseFloat(entries[j].ton) || 0;
            totalAmount += parseFloat(entries[j].totalAmount) || 0;
        }
    }

    kpiStatements.textContent = String(statements.length);
    kpiEntries.textContent = String(totalEntries);
    kpiTonnage.textContent = totalTon.toFixed(2) + ' MT';
    kpiAmount.textContent = totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function clearFilters() {
    var searchEl = document.getElementById('searchInput');
    var companyEl = document.getElementById('companyFilter');
    if (searchEl) searchEl.value = '';
    if (companyEl) companyEl.value = '';
    renderStatements();
}

function statementMatchesFilter(statement, query, companyFilter) {
    if (companyFilter && statement.companyName !== companyFilter) {
        return false;
    }
    if (!query) return true;

    if (String(statement.billNumber || '').toLowerCase().indexOf(query) !== -1) return true;
    if (String(statement.companyName || '').toLowerCase().indexOf(query) !== -1) return true;

    var entries = Array.isArray(statement.entries) ? statement.entries : [];
    for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var fields = [e.customerName, e.dbPoint, e.driverName, e.truckNumber, e.date];
        for (var f = 0; f < fields.length; f++) {
            if (String(fields[f] || '').toLowerCase().indexOf(query) !== -1) return true;
        }
        var challans = Array.isArray(e.challans) ? e.challans : [];
        for (var c = 0; c < challans.length; c++) {
            if (String(challans[c] || '').toLowerCase().indexOf(query) !== -1) return true;
        }
    }
    return false;
}

function getJpLogoSvg(className) {
    return '<svg class="' + className + '" viewBox="0 0 130 100" aria-hidden="true">' +
        '<text x="34" y="72" font-family="\'Segoe UI\', \'Arial Black\', Arial, sans-serif" font-weight="900" font-size="60" letter-spacing="-4" fill="#2d2a73">JP</text>' +
        '<path d="M 56 16 C 14 2, 4 28, 22 56 C 40 84, 86 96, 118 78" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"></path>' +
        '<path d="M 60 19 C 24 6, 12 28, 28 53 C 44 78, 86 90, 118 75 C 88 83, 49 69, 34 48 C 20 27, 30 13, 60 19 Z" fill="#b81d7e" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"></path>' +
        '<path d="M 56 16 C 14 2, 4 28, 22 56 C 40 84, 86 96, 118 78" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round"></path>' +
        '<path d="M 60 19 C 24 6, 12 28, 28 53 C 44 78, 86 90, 118 75 C 88 83, 49 69, 34 48 C 20 27, 30 13, 60 19 Z" fill="#b81d7e"></path>' +
        '</svg>';
}

function renderStatements() {
    updateDashboardKPIs();

    var container = document.getElementById('statementsList');
    container.innerHTML = '';

    var searchEl = document.getElementById('searchInput');
    var companyEl = document.getElementById('companyFilter');
    var clearBtn = document.getElementById('clearFiltersBtn');

    var query = searchEl ? searchEl.value.trim().toLowerCase() : '';
    var companyFilter = companyEl ? companyEl.value : '';
    if (clearBtn) {
        clearBtn.style.display = (query || companyFilter) ? 'inline-flex' : 'none';
    }

    var filteredStatements = statements.filter(function (s) {
        return statementMatchesFilter(s, query, companyFilter);
    });

    if (filteredStatements.length === 0) {
        var emptyDiv = document.createElement('div');
        emptyDiv.className = 'empty-state';
        if (statements.length === 0) {
            emptyDiv.innerHTML = '<h3>No Billing Statements Yet</h3>' +
                '<p>Create your first logistics bill payment statement to start tracking challans, tonnage, and payouts.</p>' +
                '<button type="button" class="btn-primary" onclick="openModal()">+ Create First Statement</button>';
        } else {
            emptyDiv.innerHTML = '<h3>No Matching Statements</h3>' +
                '<p>No statements matched your current search or company filter.</p>' +
                '<button type="button" class="btn-secondary" onclick="clearFilters()">Reset Filters</button>';
        }
        container.appendChild(emptyDiv);
        return;
    }

    for (var i = 0; i < filteredStatements.length; i++) {
        var statement = filteredStatements[i];
        var card = document.createElement('div');
        card.className = 'statement-card';
        card.setAttribute('data-statement-id', String(statement.id));

        let totalTon = statement.entries.reduce((sum, entry) => {
            let tonValue = parseFloat(entry.ton) || 0;
            return sum + tonValue;
        }, 0);
        let totalAmount = statement.entries.reduce((sum, entry) => sum + (parseFloat(entry.totalAmount) || 0), 0);
        let formattedAmount = totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        var amountInWords = formatAmountInWords(totalAmount);
        var printDate = formatDateForStorage(getTodayDate());
        var middleColspan = (statement.companyName === 'Rupshi Feed Mills Ltd' || statement.companyName === 'Rupshi Foods Limited') ? 2 : 1;
        var totalDataCols = 9 + middleColspan;

        var printPadHeader = '<div class="print-pad-header">';
        printPadHeader += '<div class="print-pad-brand">';
        printPadHeader += '<div class="print-pad-top-row">';
        printPadHeader += getJpLogoSvg('print-jp-logo');
        printPadHeader += '<div class="print-pad-title-group">';
        printPadHeader += '<div class="print-pad-bn-title">জাবেদ পরিবহন</div>';
        printPadHeader += '<div class="print-pad-bn-sub">(পরিবহন সরবরাহকারী প্রতিষ্ঠান)</div>';
        printPadHeader += '</div>';
        printPadHeader += '</div>';
        printPadHeader += '<div class="print-pad-bn-contact">মোবাইল: ০১৭১২-২৪২৮৬৬, ০১৮৮৯-৪৪৪১৫০, ০১৭১৩-৮৬৮২৬৪</div>';
        printPadHeader += '</div>';
        printPadHeader += '<div class="print-pad-divider"></div>';
        printPadHeader += '<div class="print-pad-date-row"><span class="print-pad-date"><span class="print-pad-date-label">তারিখ:</span> ' + escapeHtml(printDate) + '</span></div>';
        printPadHeader += '<div class="print-pad-billno-row"><span class="print-pad-billno">' + escapeHtml(statement.billNumber) + '</span></div>';
        printPadHeader += '<div class="print-statement-banner">';
        printPadHeader += '<svg class="print-banner-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#111827"></rect></svg>';
        printPadHeader += '<div class="print-banner-content">';
        printPadHeader += '<div class="print-banner-company">' + escapeHtml(statement.companyName) + '</div>';
        printPadHeader += '<div class="print-banner-title">Bill Payment Statement</div>';
        printPadHeader += '</div>';
        printPadHeader += '</div>';
        printPadHeader += '</div>';

        var header = '<div class="statement-header">';
        header += '<div class="statement-meta-row">';
        header += '<span class="transporter-tag">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>' +
            'Javed Paribahan <span class="transporter-sub">&mdash; Transport &amp; Freight Logistics</span></span>';
        header += '<span class="statement-meta-right"><span class="bill-number">Bill No: ' + escapeHtml(statement.billNumber) + '</span>' +
            '<span class="entry-count-text">&bull; ' + statement.entries.length + (statement.entries.length === 1 ? ' Trip' : ' Trips') + '</span></span>';
        header += '</div>';
        header += '<div class="billed-to-label">Billed To</div>';
        header += '<div class="company-name">' + escapeHtml(statement.companyName) + '</div>';
        header += '<div class="statement-title">Freight Bill Payment Statement &nbsp;&mdash;&nbsp; Total Ton: <strong>' + totalTon.toFixed(2) + ' MT</strong> &nbsp;|&nbsp; Total Amount: <strong>' + formattedAmount + '</strong></div>';
        header += '</div>';

        var table = '<div class="table-container"><table class="statement-table">';
        table += '<thead><tr>';
        table += '<th class="center-col">SL</th>';
        table += '<th>Date</th>';
        table += '<th>Challan Number</th>';
        table += '<th>Customer\'s Name</th>';
        table += '<th>DB Point</th>';
        table += '<th>Driver Name</th>';
        table += '<th>Truck Number</th>';
        table += '<th class="num-col">Ton</th>';

        if (statement.companyName === 'Rupshi Feed Mills Ltd') {
            table += '<th>Floating</th>';
        }

        table += '<th class="center-col">Upload Point</th>';

        if (statement.companyName === 'Rupshi Foods Limited') {
            table += '<th>Solo / Group</th>';
        }

        table += '<th class="num-col">Total Amount</th>';
        table += '<th class="center-col col-action">Action</th>';
        table += '</tr></thead><tbody>';

        for (var j = 0; j < statement.entries.length; j++) {
            var entry = statement.entries[j];
            var escapedChallans = (entry.challans || []).map(function (c) {
                return escapeHtml(c);
            }).join('<br>');
            var rowAmount = (parseFloat(entry.totalAmount) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            table += '<tr>';
            table += '<td class="center-col">' + (j + 1) + '</td>';
            table += '<td>' + escapeHtml(entry.date) + '</td>';
            table += '<td class="challan-text">' + escapedChallans + '</td>';
            table += '<td>' + escapeHtml(entry.customerName) + '</td>';
            table += '<td>' + escapeHtml(entry.dbPoint) + '</td>';
            table += '<td>' + escapeHtml(entry.driverName) + '</td>';
            table += '<td>' + escapeHtml(entry.truckNumber) + '</td>';
            table += '<td class="num-col">' + escapeHtml(entry.ton) + '</td>';

            if (statement.companyName === 'Rupshi Feed Mills Ltd') {
                table += '<td>' + escapeHtml(entry.floating || '') + '</td>';
            }

            table += '<td class="center-col">' + escapeHtml(entry.uploadPoint) + '</td>';

            if (statement.companyName === 'Rupshi Foods Limited') {
                table += '<td>' + escapeHtml(entry.soloGroup || '') + '</td>';
            }

            table += '<td class="num-col">' + rowAmount + '</td>';
            table += '<td class="center-col col-action"><button type="button" class="btn-delete-row" title="Delete row" onclick="deleteRow(' + statement.id + ', ' + j + ')">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
                'Delete</button></td>';
            table += '</tr>';
        }

        table += '</tbody>';
        table += '<tfoot>';
        table += '<tr class="table-total-row">';
        table += '<td colspan="7" class="total-label-cell">Total</td>';
        table += '<td class="num-col">' + totalTon.toFixed(2) + '</td>';
        table += '<td colspan="' + middleColspan + '"></td>';
        table += '<td class="num-col">' + formattedAmount + '</td>';
        table += '<td class="col-action"></td>';
        table += '</tr>';
        table += '<tr class="table-words-row">';
        table += '<td colspan="' + totalDataCols + '" class="in-words-cell"><strong>In Words:</strong> ' + escapeHtml(amountInWords) + '</td>';
        table += '<td class="col-action"></td>';
        table += '</tr>';
        table += '</tfoot>';
        table += '</table></div>';

        var actions = '<div class="statement-actions">';
        actions += '<button type="button" class="btn-info btn-small" onclick="downloadPDF(' + statement.id + ')">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>' +
            'Save as PDF</button>';
        actions += '<button type="button" class="btn-indigo btn-small" onclick="editStatement(' + statement.id + ')">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>' +
            'Edit Statement</button>';
        actions += '<button type="button" class="btn-danger btn-small push-right" onclick="deleteStatement(' + statement.id + ')">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>' +
            'Delete Statement</button>';
        actions += '</div>';

        var printFooter = '<div class="print-signature-row">' +
            '<div class="print-signature-note"><strong>Javed Paribahan</strong> &mdash; Transport &amp; Freight Contractor</div>' +
            '<div class="print-signature-line">Authorized Signature</div>' +
            '</div>';

        card.innerHTML = printPadHeader + header + table + printFooter + actions;
        container.appendChild(card);
    }
}

function deleteRow(statementId, rowIndex) {
    if (confirm('Are you sure you want to delete this row? This change will be permanent after saving.')) {
        for (var i = 0; i < statements.length; i++) {
            if (statements[i].id === statementId) {
                statements[i].entries.splice(rowIndex, 1);

                if (statements[i].entries.length === 0) {
                    statements.splice(i, 1);
                }
                break;
            }
        }
        saveData();
        renderStatements();
    }
}

function openModal() {
    currentStatementId = null;
    document.getElementById('modalTitle').textContent = 'Create New Statement';
    document.getElementById('billNumber').value = '';
    document.getElementById('companyName').value = '';
    document.getElementById('entriesContainer').innerHTML = '';
    entryCounter = 0;
    clearAllValidationErrors();
    createEntryCard(null, { focusChallan: false });
    calculateTotal();
    document.getElementById('modal').className = 'modal active';
    loadDraft();
    setTimeout(() => { document.getElementById('billNumber').focus(); }, 100);
}

function closeModal(discardDraft) {
    if (discardDraft) {
        localStorage.removeItem('billStatementDraft');
    } else {
        saveDraft();
    }
    clearAllValidationErrors();
    document.getElementById('modal').className = 'modal';
}

setInterval(saveDraft, 30000);

function buildFieldHtml(config) {
    var wrapperClass = config.required ? 'form-group required-field' : 'form-group';
    var html = '<div class="' + wrapperClass + '">';
    html += '<label>' + escapeHtml(config.label) + '</label>';
    html += '<input type="' + (config.type || 'text') + '" class="' + config.className + '"';
    if (config.placeholder) {
        html += ' placeholder="' + escapeHtml(config.placeholder) + '"';
    }
    if (config.step) {
        html += ' step="' + config.step + '"';
    }
    if (config.min !== undefined) {
        html += ' min="' + config.min + '"';
    }
    html += '>';
    html += '<div class="field-error"></div>';
    html += '</div>';
    return html;
}

function extractEntryCardData(card) {
    var challans = [];
    var challanInputs = card.querySelectorAll('.challan-input');
    for (var j = 0; j < challanInputs.length; j++) {
        var val = challanInputs[j].value.trim();
        if (val) {
            challans.push(val);
        }
    }
    return {
        date: card.querySelector('.entry-date')?.value || '',
        customerName: card.querySelector('.entry-customer')?.value || '',
        dbPoint: card.querySelector('.entry-dbpoint')?.value || '',
        driverName: card.querySelector('.entry-driver')?.value || '',
        truckNumber: card.querySelector('.entry-truck')?.value || '',
        ton: card.querySelector('.entry-ton')?.value || '',
        uploadPoint: card.querySelector('.entry-upload')?.value || '',
        totalAmount: card.querySelector('.entry-amount')?.value ?? '',
        floating: card.querySelector('.entry-floating')?.value || '',
        soloGroup: card.querySelector('.entry-solo-group')?.value || '',
        challans: challans
    };
}

function createEntryCard(initialData, options) {
    var opts = options || {};
    var data = initialData || {};
    entryCounter++;
    var currentId = entryCounter;
    var container = document.getElementById('entriesContainer');
    var entryDiv = document.createElement('div');
    entryDiv.className = 'entry-card';
    entryDiv.id = 'entry-' + currentId;

    var selectedCompany = document.getElementById('companyName').value;

    var html = '<div class="entry-header">';
    html += '<h4>Entry ' + currentId + '</h4>';
    html += '<button type="button" class="btn-danger btn-small" onclick="removeEntry(' + currentId + ')">Remove</button>';
    html += '</div>';

    html += '<div class="form-row">';
    html += buildFieldHtml({ label: 'Date', type: 'date', className: 'entry-date', required: true });
    html += buildFieldHtml({ label: 'Customer Name', className: 'entry-customer', placeholder: 'Customer name', required: true });
    html += '</div>';

    html += '<div class="form-row">';
    html += buildFieldHtml({ label: 'DB Point', className: 'entry-dbpoint', placeholder: 'Delivery point', required: true });
    html += buildFieldHtml({ label: 'Driver Name', className: 'entry-driver', placeholder: 'Driver name', required: true });
    html += '</div>';

    html += '<div class="form-row">';
    html += buildFieldHtml({ label: 'Truck Number', className: 'entry-truck', placeholder: 'Truck number', required: true });
    html += buildFieldHtml({ label: 'Tonnage', className: 'entry-ton', placeholder: '0', required: true });
    html += '</div>';

    if (selectedCompany === 'Rupshi Feed Mills Ltd') {
        html += '<div class="form-row">';
        html += buildFieldHtml({ label: 'Floating', className: 'entry-floating', placeholder: 'Floating', required: false });
        html += buildFieldHtml({ label: 'Upload Point', className: 'entry-upload', placeholder: '1', required: true });
        html += '</div>';
    } else {
        html += '<div class="form-row">';
        html += buildFieldHtml({ label: 'Upload Point', className: 'entry-upload', placeholder: '1', required: true });
        if (selectedCompany === 'Rupshi Foods Limited') {
            html += buildFieldHtml({ label: 'Solo / Group', className: 'entry-solo-group', placeholder: 'Solo or Group', required: false });
        } else {
            html += '<div class="form-group"></div>';
        }
        html += '</div>';
    }

    html += '<div class="form-row">';
    html += buildFieldHtml({ label: 'Total Amount', type: 'number', className: 'entry-amount', placeholder: '0', step: 'any', min: '0.01', required: true });
    html += '<div class="form-group"></div>';
    html += '</div>';

    html += '<div class="challan-section">';
    html += '<div class="required-field challan-section-header">';
    html += '<div><label style="margin: 0; font-size: 13.5px; font-weight: 600; display: inline;">Challan Numbers</label> <span class="challan-hint">(Press Enter to add more)</span></div>';
    html += '<button type="button" class="btn-primary btn-small" onclick="addChallan(' + currentId + ')">+ Add Challan</button>';
    html += '</div>';
    html += '<div class="challans-container"></div>';
    html += '<div class="field-error challan-error"></div>';
    html += '</div>';

    entryDiv.innerHTML = html;
    container.appendChild(entryDiv);

    // Populate values via DOM properties to prevent HTML attribute parsing issues
    entryDiv.querySelector('.entry-date').value = data.date ? formatDateForInput(data.date) : getTodayDate();
    entryDiv.querySelector('.entry-customer').value = data.customerName || '';
    entryDiv.querySelector('.entry-dbpoint').value = data.dbPoint || '';
    entryDiv.querySelector('.entry-driver').value = data.driverName || '';
    entryDiv.querySelector('.entry-truck').value = data.truckNumber || '';
    entryDiv.querySelector('.entry-ton').value = data.ton !== undefined && data.ton !== null ? String(data.ton) : '';
    entryDiv.querySelector('.entry-upload').value = data.uploadPoint !== undefined && data.uploadPoint !== null && data.uploadPoint !== '' ? String(data.uploadPoint) : '1';
    entryDiv.querySelector('.entry-amount').value = data.totalAmount !== undefined && data.totalAmount !== null && data.totalAmount !== '' ? String(data.totalAmount) : '';

    var floatingEl = entryDiv.querySelector('.entry-floating');
    if (floatingEl) floatingEl.value = data.floating || '';

    var soloGroupEl = entryDiv.querySelector('.entry-solo-group');
    if (soloGroupEl) soloGroupEl.value = data.soloGroup || '';

    // Clear field errors and recalculate totals as the user edits
    var trackedInputs = entryDiv.querySelectorAll('input');
    for (var i = 0; i < trackedInputs.length; i++) {
        trackedInputs[i].addEventListener('input', function () {
            clearFieldError(this);
            if (this.classList.contains('entry-ton') || this.classList.contains('entry-amount')) {
                calculateTotal();
            }
        });
        trackedInputs[i].addEventListener('change', function () {
            clearFieldError(this);
            if (this.classList.contains('entry-ton') || this.classList.contains('entry-amount')) {
                calculateTotal();
            }
        });
    }

    var challansContainer = entryDiv.querySelector('.challans-container');
    var challanList = Array.isArray(data.challans) && data.challans.length > 0 ? data.challans : [''];
    for (var j = 0; j < challanList.length; j++) {
        appendChallanInput(currentId, challansContainer, challanList[j], j === 0 && opts.focusChallan);
    }

    return entryDiv;
}

function onCompanyChange() {
    clearFieldError(document.getElementById('companyName'));

    var existingEntries = [];
    var entryCards = document.querySelectorAll('.entry-card');
    for (var i = 0; i < entryCards.length; i++) {
        existingEntries.push(extractEntryCardData(entryCards[i]));
    }

    var container = document.getElementById('entriesContainer');
    container.innerHTML = '';
    entryCounter = 0;

    if (existingEntries.length > 0) {
        for (var k = 0; k < existingEntries.length; k++) {
            createEntryCard(existingEntries[k], { focusChallan: false });
        }
    } else {
        createEntryCard(null, { focusChallan: false });
    }

    calculateTotal();
}

function addEntry() {
    createEntryCard(null, { focusChallan: false });
    calculateTotal();
}

function removeEntry(id) {
    var entry = document.getElementById('entry-' + id);
    if (entry) {
        entry.remove();
        calculateTotal();
    }
}

function appendChallanInput(entryId, container, value, autoFocus) {
    var challanDiv = document.createElement('div');
    challanDiv.className = 'challan-group';

    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'challan-input';
    input.placeholder = 'Challan number';
    input.value = value || '';

    input.addEventListener('input', function () {
        clearFieldError(this);
    });
    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            addChallan(entryId);
        }
    });

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-danger btn-small';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = function () {
        challanDiv.remove();
        var card = document.getElementById('entry-' + entryId);
        if (card) {
            var section = card.querySelector('.challan-section');
            var remainingInvalid = section ? section.querySelector('.challan-input.input-error') : null;
            if (!remainingInvalid) {
                var errEl = section ? section.querySelector('.challan-error') : null;
                if (errEl) {
                    errEl.textContent = '';
                    errEl.classList.remove('visible');
                }
            }
            updateEntryCardErrorState(card);
        }
    };

    challanDiv.appendChild(input);
    challanDiv.appendChild(removeBtn);
    container.appendChild(challanDiv);

    if (autoFocus) {
        setTimeout(() => { input.focus(); }, 0);
    }
}

function addChallan(entryId) {
    var entry = document.getElementById('entry-' + entryId);
    if (!entry) return;
    var section = entry.querySelector('.challan-section');
    if (section && section.classList.contains('input-error')) {
        clearFieldError(section);
    }
    var container = entry.querySelector('.challans-container');
    appendChallanInput(entryId, container, '', true);
}

function calculateTotal() {
    var totalTon = 0;
    var totalAmount = 0;
    var entries = document.querySelectorAll('.entry-card');

    for (var i = 0; i < entries.length; i++) {
        var tonInput = entries[i].querySelector('.entry-ton');
        var amountInput = entries[i].querySelector('.entry-amount');

        var ton = parseFloat(tonInput ? tonInput.value : '0') || 0;
        var amount = parseFloat(amountInput ? amountInput.value : '0') || 0;

        totalTon += ton;
        totalAmount += amount;
    }

    document.getElementById('totalTonnage').textContent = totalTon.toFixed(2);
    document.getElementById('totalAmount').textContent = totalAmount.toFixed(2);
}

function saveStatement() {
    var validation = validateStatementForm();

    if (!validation.isValid) {
        var previewErrors = validation.errors.slice(0, 3).join(' | ');
        var extraCount = validation.errors.length > 3 ? ' (+' + (validation.errors.length - 3) + ' more)' : '';
        showNotification('Please fix ' + validation.errors.length + ' validation error(s): ' + previewErrors + extraCount, 'error');

        if (validation.firstInvalidElement && typeof validation.firstInvalidElement.focus === 'function') {
            validation.firstInvalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            validation.firstInvalidElement.focus();
        }
        return;
    }

    if (currentStatementId) {
        for (var i = 0; i < statements.length; i++) {
            if (statements[i].id === currentStatementId) {
                statements[i].billNumber = validation.billNumber;
                statements[i].companyName = validation.companyName;
                statements[i].entries = validation.entries;
                break;
            }
        }
    } else {
        var newId = statements.length > 0 ? Math.max.apply(Math, statements.map(function (s) { return s.id; })) + 1 : 1;
        statements.push({
            id: newId,
            billNumber: validation.billNumber,
            companyName: validation.companyName,
            entries: validation.entries
        });
    }

    saveData();
    showNotification('Statement saved locally.', 'success');

    closeModal(true);
    renderStatements();
}

function editStatement(id) {
    var statement = statements.find(s => s.id === id);

    if (!statement) return;

    currentStatementId = id;
    clearAllValidationErrors();
    document.getElementById('modalTitle').textContent = 'Edit Statement';
    document.getElementById('billNumber').value = statement.billNumber || '';
    document.getElementById('companyName').value = statement.companyName || '';

    document.getElementById('entriesContainer').innerHTML = '';
    entryCounter = 0;

    var entries = Array.isArray(statement.entries) ? statement.entries : [];
    if (entries.length > 0) {
        for (var i = 0; i < entries.length; i++) {
            createEntryCard(entries[i], { focusChallan: false });
        }
    } else {
        createEntryCard(null, { focusChallan: false });
    }

    calculateTotal();
    document.getElementById('modal').className = 'modal active';
}

function deleteStatement(id) {
    if (confirm('Are you sure you want to delete this ENTIRE statement? This will only remove it locally.')) {
        var index = statements.findIndex(s => s.id === id);
        if (index !== -1) {
            statements.splice(index, 1);
            saveData();
            renderStatements();
            showNotification('Statement deleted locally.', 'success');
        }
    }
}

window.onload = function () {
    var billInput = document.getElementById('billNumber');
    var companyInput = document.getElementById('companyName');
    if (billInput) {
        billInput.addEventListener('input', function () {
            clearFieldError(billInput);
        });
    }
    if (companyInput) {
        companyInput.addEventListener('change', function () {
            clearFieldError(companyInput);
        });
    }
    if (document.addEventListener) {
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                var modal = document.getElementById('modal');
                if (modal && modal.classList.contains('active')) {
                    closeModal(false);
                }
            }
        });
    }
    loadData();
    renderStatements();
    if (document.getElementById('modal').classList.contains('active')) {
        calculateTotal();
    }
};
