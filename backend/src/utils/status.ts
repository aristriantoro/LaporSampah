export const REPORT_STATUSES = ['dilaporkan', 'diproses', 'selesai'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

const ALLOWED_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  dilaporkan: ['diproses'],
  diproses: ['selesai', 'dilaporkan'], // maju ke selesai atau koreksi 1 langkah ke dilaporkan (OQ-04)
  selesai: ['diproses'], // koreksi 1 langkah ke diproses (OQ-04)
};

export function isValidReportStatus(value: string): value is ReportStatus {
  return (REPORT_STATUSES as readonly string[]).includes(value);
}

export function validateStatusTransition(
  currentStatus: ReportStatus,
  targetStatus: ReportStatus,
  isVerified: boolean
): { valid: boolean; reason?: string } {
  if (!isValidReportStatus(targetStatus)) {
    return { valid: false, reason: 'Status laporan tidak valid.' };
  }

  if (currentStatus === targetStatus) {
    return { valid: false, reason: 'Status laporan sudah berada pada nilai tersebut.' };
  }

  if (!isVerified && (targetStatus === 'diproses' || targetStatus === 'selesai')) {
    return { valid: false, reason: 'Verifikasi laporan terlebih dahulu.' };
  }

  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(targetStatus)) {
    return {
      valid: false,
      reason: 'Perubahan status hanya boleh satu langkah berurutan dan tidak boleh melompati tahapan.',
    };
  }

  return { valid: true };
}
