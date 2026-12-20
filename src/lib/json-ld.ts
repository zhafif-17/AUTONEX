/**
 * Serialisasi JSON-LD yang aman untuk disisipkan lewat
 * `dangerouslySetInnerHTML`. Karakter `<`, `>`, `&`, dan pemisah baris
 * di-escape agar data yang mengandung `</script>` tidak bisa keluar dari
 * blok `<script type="application/ld+json">` (cegah XSS).
 */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
