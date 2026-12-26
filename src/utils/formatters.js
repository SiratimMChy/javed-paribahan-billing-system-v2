export function getTodayDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatDateForStorage(isoDate) {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate || '';
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateForInput(storedDate) {
  const str = String(storedDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parts = str.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return '';
}

export function isValidDateString(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function parsePositiveNumber(value) {
  const trimmed = String(value == null ? '' : value).trim();
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num;
}

export function formatCurrency(amount) {
  return (parseFloat(amount) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function convertThreeDigitChunk(num) {
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const parts = [];
  const hundreds = Math.floor(num / 100);
  const remainder = num % 100;

  if (hundreds > 0) {
    parts.push(`${ones[hundreds]} Hundred`);
    if (remainder > 0) {
      parts.push('and');
    }
  }

  if (remainder > 0) {
    if (remainder < 20) {
      parts.push(ones[remainder]);
    } else {
      const t = Math.floor(remainder / 10);
      const u = remainder % 10;
      parts.push(u > 0 ? `${tens[t]}-${ones[u]}` : tens[t]);
    }
  }

  return parts.join(' ');
}

function integerToEnglishWords(n) {
  if (n === 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
  const chunks = [];
  let scaleIndex = 0;

  while (n > 0 && scaleIndex < scales.length) {
    const chunk = n % 1000;
    if (chunk > 0) {
      let chunkWords = convertThreeDigitChunk(chunk);
      if (scales[scaleIndex]) {
        chunkWords += ` ${scales[scaleIndex]}`;
      }
      chunks.unshift(chunkWords);
    }
    n = Math.floor(n / 1000);
    scaleIndex++;
  }

  return chunks.join(' ');
}

export function formatAmountInWords(amount) {
  let parsed = Number(amount);
  if (!Number.isFinite(parsed) || parsed < 0) {
    parsed = 0;
  }
  const totalPaisa = Math.round(parsed * 100);
  const wholeTaka = Math.floor(totalPaisa / 100);
  const paisa = totalPaisa % 100;

  let result = `${integerToEnglishWords(wholeTaka)} Taka`;
  if (paisa > 0) {
    result += ` and ${convertThreeDigitChunk(paisa)} Paisa`;
  }
  return `${result} Only.`;
}
