export function sanitizePlainText(input: string): string {
  // Hapus karakter kontrol berbahaya dan normalisasi spasi; React meng-escape JSX otomatis.
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}
