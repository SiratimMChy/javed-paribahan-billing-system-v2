/**
 * Triggers the browser's print dialog for a single targeted statement card.
 */
function downloadPDF(id) {
    var cards = document.querySelectorAll('.statement-card');
    var targetCard = document.querySelector('.statement-card[data-statement-id="' + id + '"]');
    if (targetCard && cards.length > 1) {
        for (var i = 0; i < cards.length; i++) {
            cards[i].classList.toggle('print-hidden', cards[i] !== targetCard);
        }
        var cleanup = function () {
            for (var j = 0; j < cards.length; j++) {
                cards[j].classList.remove('print-hidden');
            }
            if (window.removeEventListener) {
                window.removeEventListener('afterprint', cleanup);
            }
        };
        if (window.addEventListener) {
            window.addEventListener('afterprint', cleanup);
        }
        window.print();
        setTimeout(cleanup, 1000);
        return;
    }
    window.print();
}

/**
 * Exports all saved billing statements into a 13-column Excel workbook via SheetJS.
 */
function exportToExcel() {
    if (!statements || statements.length === 0) {
        showNotification('No statements found to export.', 'error');
        return;
    }

    if (typeof XLSX === 'undefined') {
        showNotification('Excel library failed to load. Please check your internet connection and reload.', 'error');
        return;
    }

    try {
        const workbook = XLSX.utils.book_new();
        const excelData = [];

        excelData.push([
            'Bill Number',
            'Company Name',
            'Date',
            'Challan Number',
            "Customer's Name",
            'DB Point',
            'Driver Name',
            'Truck Number',
            'Ton',
            'Upload Point',
            'Total Amount',
            'Floating',
            'Solo/Group'
        ]);

        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];

            for (let j = 0; j < statement.entries.length; j++) {
                const entry = statement.entries[j];

                excelData.push([
                    statement.billNumber,
                    statement.companyName,
                    entry.date,
                    entry.challans.join('\n'),
                    entry.customerName,
                    entry.dbPoint,
                    entry.driverName,
                    entry.truckNumber,
                    entry.ton,
                    entry.uploadPoint,
                    entry.totalAmount,
                    entry.floating || '',
                    entry.soloGroup || ''
                ]);
            }
        }

        const worksheet = XLSX.utils.aoa_to_sheet(excelData);

        worksheet['!cols'] = [
            { wch: 15 },  // Bill Number
            { wch: 25 },  // Company Name
            { wch: 12 },  // Date
            { wch: 15 },  // Challan Number
            { wch: 20 },  // Customer's Name
            { wch: 25 },  // DB Point
            { wch: 15 },  // Driver Name
            { wch: 15 },  // Truck Number
            { wch: 10 },  // Ton
            { wch: 12 },  // Upload Point
            { wch: 12 },  // Total Amount
            { wch: 12 },  // Floating
            { wch: 12 }   // Solo/Group
        ];

        const range = XLSX.utils.decode_range(worksheet['!ref']);

        for (let row = range.s.r; row <= range.e.r; row++) {
            for (let col = range.s.c; col <= range.e.c; col++) {
                const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });

                if (!worksheet[cellAddress]) continue;

                worksheet[cellAddress].s = {
                    alignment: {
                        horizontal: 'center',
                        vertical: 'center',
                        wrapText: true
                    },
                    border: {
                        top: { style: 'thin', color: { rgb: '000000' } },
                        bottom: { style: 'thin', color: { rgb: '000000' } },
                        left: { style: 'thin', color: { rgb: '000000' } },
                        right: { style: 'thin', color: { rgb: '000000' } }
                    }
                };

                if (row === 0) {
                    worksheet[cellAddress].s.font = { bold: true, color: { rgb: 'FFFFFF' } };
                    worksheet[cellAddress].s.fill = {
                        patternType: 'solid',
                        fgColor: { rgb: '000000' }
                    };
                }
            }
        }

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Bill Statements');

        const timestamp = new Date().toISOString().slice(0, 10);
        const filename = 'Bill_Statements_' + timestamp + '.xlsx';

        XLSX.writeFile(workbook, filename);

        const totalEntries = statements.reduce((sum, s) => sum + s.entries.length, 0);
        showNotification('✅ Exported ' + totalEntries + ' entries to Excel!', 'success');
    } catch (error) {
        console.error('Excel export error:', error);
        showNotification('❌ Excel export failed: ' + error.message, 'error');
    }
}

/**
 * Posts all saved statements in bulk to the configured Google Apps Script endpoint.
 */
async function exportToGoogleSheets() {
    if (!statements || statements.length === 0) {
        showNotification('No statements found to export.', 'error');
        return;
    }

    const exportBtn = document.querySelector('button[onclick="exportToGoogleSheets()"]');
    const originalHtml = exportBtn.innerHTML;
    exportBtn.textContent = 'Exporting...';
    exportBtn.disabled = true;

    try {
        const totalEntries = statements.reduce((total, statement) =>
            total + statement.entries.length, 0);

        console.log('Exporting', totalEntries, 'entries from', statements.length, 'statements');
        showNotification('Exporting ' + totalEntries + ' entries...', 'success');

        const formData = new URLSearchParams();
        formData.append('action', 'bulk');
        formData.append('statements', JSON.stringify(statements));
        formData.append('totalEntries', totalEntries);

        const response = await fetch(WEB_APP_URL, {
            method: 'POST',
            body: formData
        });

        const text = await response.text();
        console.log('Export response:', text);

        if (text.includes('SUCCESS')) {
            showNotification('✅ Exported ' + totalEntries + ' entries successfully!', 'success');
        } else if (text.includes('ERROR')) {
            const errorMsg = text.replace('ERROR: ', '');
            showNotification('❌ Export failed: ' + errorMsg, 'error');
        } else {
            showNotification('Export completed. Please check your Google Sheet.', 'success');
        }
    } catch (error) {
        console.error('Export failed:', error);
        showNotification('❌ Export failed: ' + error.message, 'error');
    } finally {
        exportBtn.innerHTML = originalHtml;
        exportBtn.disabled = false;
    }
}
