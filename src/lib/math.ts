/** Deterministik psevdotasodifiy generator (SSR va brauzerda bir xil natija beradi). */
export function mulberry32(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function modPowBig(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;
  let r = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) r = (r * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return r;
}

export function modPow(base: number, exp: number, mod: number): number {
  return Number(modPowBig(BigInt(base), BigInt(exp), BigInt(mod)));
}

export function mod(a: number, m: number) {
  return ((a % m) + m) % m;
}

/** Kengaytirilgan Evklid algoritmi: a^-1 mod m (mavjud bo'lmasa null). */
export function modInverse(a: number, m: number): number | null {
  let [oldR, r] = [mod(a, m), m];
  let [oldS, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(oldR / r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
  }
  if (oldR !== 1) return null;
  return mod(oldS, m);
}

export function isPrime(n: number) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}

export function primesBetween(lo: number, hi: number) {
  const out: number[] = [];
  for (let i = lo; i <= hi; i++) if (isPrime(i)) out.push(i);
  return out;
}

/** a ning N modul bo'yicha multiplikativ tartibi (a^r ≡ 1). */
export function multiplicativeOrder(a: number, N: number): number | null {
  if (gcd(a, N) !== 1) return null;
  let x = a % N;
  for (let r = 1; r <= N; r++) {
    if (x === 1) return r;
    x = (x * a) % N;
  }
  return null;
}

/** Tub p uchun eng kichik ibtidoiy ildiz. */
export function primitiveRoot(p: number): number {
  const phi = p - 1;
  const factors: number[] = [];
  let n = phi;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) {
      factors.push(i);
      while (n % i === 0) n /= i;
    }
  }
  if (n > 1) factors.push(n);
  for (let g = 2; g < p; g++) {
    if (factors.every((f) => modPow(g, phi / f, p) !== 1)) return g;
  }
  return 2;
}

/** Ikkilik entropiya funksiyasi h2(x). */
export function h2(x: number) {
  if (x <= 0 || x >= 1) return 0;
  return -x * Math.log2(x) - (1 - x) * Math.log2(1 - x);
}

/** num/den ning uzluksiz kasr yoyilmasi va konvergentlari. */
export function convergents(num: number, den: number, maxTerms = 20) {
  const terms: number[] = [];
  let a = num;
  let b = den;
  while (b !== 0 && terms.length < maxTerms) {
    const q = Math.floor(a / b);
    terms.push(q);
    [a, b] = [b, a - q * b];
  }
  const convs: { p: number; q: number }[] = [];
  let [p0, q0, p1, q1] = [0, 1, 1, 0];
  for (const t of terms) {
    const p2 = t * p1 + p0;
    const q2 = t * q1 + q0;
    convs.push({ p: p2, q: q2 });
    [p0, q0, p1, q1] = [p1, q1, p2, q2];
  }
  return { terms, convs };
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export function range(n: number) {
  return Array.from({ length: n }, (_, i) => i);
}
