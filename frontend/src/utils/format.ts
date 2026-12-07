const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDateWIB(isoString: string, includeTime = false): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';

  // Konversi ke UTC+7 (WIB)
  const wibMs = date.getTime() + 7 * 60 * 60 * 1000;
  const wib = new Date(wibMs);
  const day = wib.getUTCDate();
  const month = SHORT_MONTHS[wib.getUTCMonth()];
  const year = wib.getUTCFullYear();

  if (!includeTime) {
    return `${day} ${month} ${year}`;
  }

  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const mm = String(wib.getUTCMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm} WIB`;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatStatusLabel(status: 'dilaporkan' | 'diproses' | 'selesai'): string {
  switch (status) {
    case 'dilaporkan':
      return 'Dilaporkan';
    case 'diproses':
      return 'Diproses';
    case 'selesai':
      return 'Selesai';
  }
}
