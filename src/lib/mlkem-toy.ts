/**
 * ML-KEM ning ichki qatlami (K-PKE) — o'quv modeli.
 * Halqa arifmetikasi, NTT, CBD va siqish FIPS 203 dagi algoritmlarga aynan mos (q = 3329, n = 256, ζ = 17).
 * Soddalashtirish: Â matritsa va shovqin SHAKE128/SHAKE256 o'rniga deterministik PSRNG dan olinadi,
 * baytlarga kodlash (ByteEncode) va FO qatlami tushirib qoldirilgan.
 */
export const Q = 3329;
export const N = 256;
const HALF_Q = 1665; // ⌈q/2⌋
const INV128 = 3303; // 128⁻¹ mod q

export type Poly = number[];
export type Rand = () => number;

export const modq = (x: number) => ((x % Q) + Q) % Q;
/** (−q/2, q/2] oralig'idagi vakil. */
export const centeredQ = (x: number) => {
  const r = modq(x);
  return r > Q / 2 ? r - Q : r;
};

export function bitRev7(i: number) {
  let r = 0;
  for (let b = 0; b < 7; b++) r |= ((i >> b) & 1) << (6 - b);
  return r;
}

function powq(b: number, e: number) {
  let r = 1;
  let x = b % Q;
  while (e > 0) {
    if (e & 1) r = (r * x) % Q;
    x = (x * x) % Q;
    e >>= 1;
  }
  return r;
}

/** ζ^BitRev7(i), i = 0…127 — NTT kapalaklari uchun. */
export const ZETAS = Array.from({ length: 128 }, (_, i) => powq(17, bitRev7(i)));
/** γᵢ = ζ^(2·BitRev7(i)+1) — (2.8) dagi kvadratik ko'paytuvchilar ildizlari. */
export const GAMMAS = Array.from({ length: 128 }, (_, i) => powq(17, 2 * bitRev7(i) + 1));
export { powq };

/** FIPS 203, 9-algoritm: 7 qatlamli Cooley–Tukey NTT. */
export function ntt(f: Poly): Poly {
  const a = f.slice();
  let k = 1;
  for (let len = 128; len >= 2; len >>= 1) {
    for (let start = 0; start < N; start += 2 * len) {
      const z = ZETAS[k++];
      for (let j = start; j < start + len; j++) {
        const t = (z * a[j + len]) % Q;
        a[j + len] = (a[j] - t + Q) % Q;
        a[j] = (a[j] + t) % Q;
      }
    }
  }
  return a;
}

/** FIPS 203, 10-algoritm: Gentleman–Sande teskari NTT. */
export function invNtt(f: Poly): Poly {
  const a = f.slice();
  let k = 127;
  for (let len = 2; len <= 128; len <<= 1) {
    for (let start = 0; start < N; start += 2 * len) {
      const z = ZETAS[k--];
      for (let j = start; j < start + len; j++) {
        const t = a[j];
        a[j] = (t + a[j + len]) % Q;
        a[j + len] = (z * ((a[j + len] - t + Q) % Q)) % Q;
      }
    }
  }
  return a.map((x) => (x * INV128) % Q);
}

/** FIPS 203, 11–12-algoritmlar: NTT sohasida 128 ta chiziqli juftlik ko'paytmasi (jami 640 modulli ko'paytirish). */
export function mulNtt(f: Poly, g: Poly): Poly {
  const h = new Array<number>(N);
  for (let i = 0; i < 128; i++) {
    const a0 = f[2 * i];
    const a1 = f[2 * i + 1];
    const b0 = g[2 * i];
    const b1 = g[2 * i + 1];
    h[2 * i] = (a0 * b0 + ((a1 * b1) % Q) * GAMMAS[i]) % Q;
    h[2 * i + 1] = (a0 * b1 + a1 * b0) % Q;
  }
  return h;
}

/** Maktab usuli: Z_q[X]/(X²⁵⁶ + 1) da n² = 65 536 ko'paytirish. */
export function mulSchoolbook(a: Poly, b: Poly): Poly {
  const c = new Array<number>(N).fill(0);
  for (let i = 0; i < N; i++) {
    if (!a[i]) continue;
    for (let j = 0; j < N; j++) {
      const p = a[i] * b[j];
      if (i + j < N) c[i + j] += p;
      else c[i + j - N] -= p;
    }
  }
  return c.map(modq);
}

export const addP = (a: Poly, b: Poly) => a.map((x, i) => (x + b[i]) % Q);
export const subP = (a: Poly, b: Poly) => a.map((x, i) => (x - b[i] + Q) % Q);

/** (2.6): markazlashgan binomial taqsimot CBD_η. */
export function cbd(eta: number, rnd: Rand): number {
  let x = 0;
  for (let i = 0; i < eta; i++) x += (rnd() < 0.5 ? 1 : 0) - (rnd() < 0.5 ? 1 : 0);
  return x;
}
export const cbdPoly = (eta: number, rnd: Rand): Poly => Array.from({ length: N }, () => modq(cbd(eta, rnd)));
export const uniformPoly = (rnd: Rand): Poly => Array.from({ length: N }, () => Math.floor(rnd() * Q));

/** (2.7): Compress_d va Decompress_d. */
export const compress = (x: number, d: number) => Math.round((x * (1 << d)) / Q) % (1 << d);
export const decompress = (y: number, d: number) => Math.round((y * Q) / (1 << d));

export type KpkeParams = { k: number; eta1: number; eta2: number; du: number; dv: number };

export const ML_KEM_PARAMS: Record<512 | 768 | 1024, KpkeParams> = {
  512: { k: 2, eta1: 3, eta2: 2, du: 10, dv: 4 },
  768: { k: 3, eta1: 2, eta2: 2, du: 10, dv: 4 },
  1024: { k: 4, eta1: 2, eta2: 2, du: 11, dv: 5 },
};

export function kpkeKeyGen(p: KpkeParams, rnd: Rand) {
  const A = Array.from({ length: p.k }, () => Array.from({ length: p.k }, () => uniformPoly(rnd))); // Â — NTT ko'rinishida
  const s = Array.from({ length: p.k }, () => cbdPoly(p.eta1, rnd));
  const e = Array.from({ length: p.k }, () => cbdPoly(p.eta1, rnd));
  const sh = s.map(ntt);
  const t = A.map((row, i) => row.reduce((acc, a, j) => addP(acc, mulNtt(a, sh[j])), ntt(e[i])));
  return { A, t, sh, s, e };
}

export function kpkeEncrypt(p: KpkeParams, pk: { A: Poly[][]; t: Poly[] }, m: number[], rnd: Rand) {
  const y = Array.from({ length: p.k }, () => cbdPoly(p.eta1, rnd));
  const e1 = Array.from({ length: p.k }, () => cbdPoly(p.eta2, rnd));
  const e2 = cbdPoly(p.eta2, rnd);
  const yh = y.map(ntt);
  // u = NTT⁻¹(Âᵀ ∘ ŷ) + e₁
  const u = Array.from({ length: p.k }, (_, i) => {
    let acc = new Array<number>(N).fill(0);
    for (let j = 0; j < p.k; j++) acc = addP(acc, mulNtt(pk.A[j][i], yh[j]));
    return addP(invNtt(acc), e1[i]);
  });
  const mu = m.map((bit) => (bit ? HALF_Q : 0));
  const tv = pk.t.reduce((acc, t, j) => addP(acc, mulNtt(t, yh[j])), new Array<number>(N).fill(0));
  const v = addP(addP(invNtt(tv), e2), mu);
  const c1 = u.map((poly) => poly.map((x) => compress(x, p.du)));
  const c2 = v.map((x) => compress(x, p.dv));
  return { c1, c2 };
}

export function kpkeDecrypt(p: KpkeParams, sh: Poly[], c: { c1: number[][]; c2: number[] }) {
  const u = c.c1.map((poly) => poly.map((y) => decompress(y, p.du)));
  const v = c.c2.map((y) => decompress(y, p.dv));
  const su = sh.reduce((acc, s, j) => addP(acc, mulNtt(s, ntt(u[j]))), new Array<number>(N).fill(0));
  const w = subP(v, invNtt(su));
  const m = w.map((x) => compress(x, 1));
  return { w, m };
}
