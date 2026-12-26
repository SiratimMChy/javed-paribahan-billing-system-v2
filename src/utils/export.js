import { WEB_APP_URL } from '../constants/companies';

export function triggerStatementPrint(id) {
  const cards = document.querySelectorAll('.statement-card');
  const targetCard = document.querySelector(`.statement-card[data-statement-id="${id}"]`);

  if (targetCard && cards.length > 1) {
    cards.forEach((card) => {
      card.classList.toggle('print-hidden', card !== targetCard);
    });

    const cleanup = () => {
      cards.forEach((card) => card.classList.remove('print-hidden'));
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1000);
    return;
  }

  window.print();
}

export async function exportToExcel(statements, notify) {
  if (!statements || statements.length === 0) {
    notify('No statements found to export.', 'error');
    return;
  }

  try {
    const XLSX = await import('xlsx');
    const workbook = XLSX.utils.book_new();
    const excelData = [
      [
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
        'Solo/Group',
      ],
    ];

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      for (let j = 0; j < statement.entries.length; j++) {
        const entry = statement.entries[j];
        excelData.push([
          statement.billNumber,
          statement.companyName,
          entry.date,
          (entry.challans || []).join('\n'),
          entry.customerName,
          entry.dbPoint,
          entry.driverName,
          entry.truckNumber,
          entry.ton,
          entry.uploadPoint,
          entry.totalAmount,
          entry.floating || '',
          entry.soloGroup || '',
        ]);
      }
    }

    const worksheet = XLSX.utils.aoa_to_sheet(excelData);

    worksheet['!cols'] = [
      { wch: 15 },
      { wch: 25 },
      { wch: 12 },
      { wch: 15 },
      { wch: 20 },
      { wch: 25 },
      { wch: 15 },
      { wch: 15 },
      { wch: 10 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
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
            wrapText: true,
          },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } },
          },
        };

        if (row === 0) {
          worksheet[cellAddress].s.font = { bold: true, color: { rgb: 'FFFFFF' } };
          worksheet[cellAddress].s.fill = {
            patternType: 'solid',
            fgColor: { rgb: '000000' },
          };
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bill Statements');
    const timestamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Bill_Statements_${timestamp}.xlsx`);

    const totalEntries = statements.reduce((sum, s) => sum + s.entries.length, 0);
    notify(`✅ Exported ${totalEntries} entries to Excel!`, 'success');
  } catch (error) {
    console.error('Excel export error:', error);
    notify(`❌ Excel export failed: ${error.message}`, 'error');
  }
}

export async function exportToGoogleSheets(statements, notify) {
  if (!statements || statements.length === 0) {
    notify('No statements found to export.', 'error');
    return;
  }

  const totalEntries = statements.reduce((total, s) => total + s.entries.length, 0);
  notify(`Exporting ${totalEntries} entries...`, 'success');

  const formData = new URLSearchParams();
  formData.append('action', 'bulk');
  formData.append('statements', JSON.stringify(statements));
  formData.append('totalEntries', String(totalEntries));

  const response = await fetch(WEB_APP_URL, {
    method: 'POST',
    body: formData,
  });

  const text = await response.text();
  if (text.includes('SUCCESS')) {
    notify(`✅ Exported ${totalEntries} entries successfully!`, 'success');
  } else if (text.includes('ERROR')) {
    const errorMsg = text.replace('ERROR: ', '');
    notify(`❌ Export failed: ${errorMsg}`, 'error');
  } else {
    notify('Export completed. Please check your Google Sheet.', 'success');
  }
}
