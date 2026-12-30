/**
 * Menormalkan nomor telepon Indonesia ke bentuk lokal 08... agar nomor yang
 * diketik sebagai +62, 62, atau 8... tetap menunjuk ke akun yang sama.
 */
export function normalisasiNomorTelepon(nilai: string): string | null {
  let digit = nilai.replace(/\D/g, "");
  if (!digit) return null;

  if (digit.startsWith("62")) {
    digit = `0${digit.slice(2)}`;
  } else if (digit.startsWith("8")) {
    digit = `0${digit}`;
  }

  if (digit.length < 10 || digit.length > 15) return null;
  return digit;
}

/** Variasi format nomor untuk pencarian akun lama yang tersimpan apa adanya. */
export function variasiNomorTelepon(nomorLokal: string): string[] {
  const hasil = new Set<string>([nomorLokal]);
  if (nomorLokal.startsWith("0")) {
    hasil.add(`62${nomorLokal.slice(1)}`);
    hasil.add(nomorLokal.slice(1));
  }
  return [...hasil];
}
