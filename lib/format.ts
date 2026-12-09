export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  createdAt: string;
}

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_IMAGE_SIZE_LABEL = "2 MB";

/**
 * Format angka harga ke format Rupiah Indonesia yang rapi, misalnya Rp18.000.
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp${new Intl.NumberFormat("id-ID").format(safeAmount)}`;
}

/**
 * Validasi ekstensi dan MIME type file gambar di sisi klien sebelum dibaca sebagai Data URL.
 */
export function validateJpgFile(file: File): string | null {
  const fileName = file.name.toLowerCase();
  const hasValidExt = fileName.endsWith(".jpg") || fileName.endsWith(".jpeg");
  const hasValidMime = file.type === "image/jpeg";

  if (!hasValidExt || !hasValidMime) {
    return "Hanya file gambar berformat JPG/JPEG (.jpg atau .jpeg) yang diperbolehkan.";
  }

  if (file.size <= 0) {
    return "File gambar tidak boleh kosong.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `Ukuran file gambar melebihi batas maksimal ${MAX_IMAGE_SIZE_LABEL}.`;
  }

  return null;
}

/**
 * Validasi Data URL image/jpeg di sisi server termasuk magic bytes JPEG (FF D8 FF).
 */
export function validateJpegDataUrl(dataUrl: string): { valid: true } | { valid: false; error: string } {
  if (typeof dataUrl !== "string") {
    return { valid: false, error: "Format gambar tidak valid." };
  }

  const prefix = "data:image/jpeg;base64,";
  if (!dataUrl.startsWith(prefix)) {
    return { valid: false, error: "Gambar harus berformat Data URL JPEG (image/jpeg)." };
  }

  const base64Payload = dataUrl.slice(prefix.length).trim();
  if (!base64Payload || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64Payload)) {
    return { valid: false, error: "Data gambar JPEG tidak valid atau rusak." };
  }

  const buffer = Buffer.from(base64Payload, "base64");
  if (buffer.byteLength < 3) {
    return { valid: false, error: "File gambar JPEG terlalu kecil atau tidak valid." };
  }

  if (buffer.byteLength > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Ukuran gambar melebihi batas maksimal ${MAX_IMAGE_SIZE_LABEL}.`,
    };
  }

  // Periksa JPEG Start Of Image (SOI) signature: 0xFF 0xD8 0xFF
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
    return {
      valid: false,
      error: "Isi file bukan gambar JPEG yang valid.",
    };
  }

  return { valid: true };
}
