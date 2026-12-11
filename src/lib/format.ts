/**
 * O'zbekcha son formati: minglar tor bo'sh joy bilan, kasr qismi vergul bilan
 * (dissertatsiyadagi kabi: 261 120; 1,26). Intl ishlatilmaydi — server va
 * brauzerda natija bir xil bo'lishi uchun.
 */
export function fmt(n: number, digits = 0): string {
  if (!Number.isFinite(n)) return "∞";
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(digits);
  const [int, frac] = fixed.split(".");
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : int;
  return (neg ? "−" : "") + grouped + (frac ? "," + frac : "");
}

/** Ilmiy yozuv: 1,26·10¹¹ */
export function sci(n: number, digits = 2): string {
  if (n === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(n)));
  const m = n / Math.pow(10, e);
  return `${fmt(m, digits)}·10${sup(e)}`;
}

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻",
};

export function sup(n: number | string): string {
  return String(n)
    .split("")
    .map((c) => SUP[c] ?? c)
    .join("");
}

/** 2 ning darajasi: 2¹³⁸ */
export function pow2(e: number | string) {
  return `2${sup(e)}`;
}

export function bytes(n: number) {
  if (n >= 1024 * 1024) return `${fmt(n / (1024 * 1024), 2)} MB`;
  if (n >= 10_000) return `${fmt(n / 1024, 1)} KB`;
  return `${fmt(n)} B`;
}

export function toHex(arr: Uint8Array, max?: number) {
  const slice = max ? arr.slice(0, max) : arr;
  return Array.from(slice, (b) => b.toString(16).padStart(2, "0")).join("");
}
