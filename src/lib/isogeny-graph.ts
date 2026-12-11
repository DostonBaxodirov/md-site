/**
 * F_(431²) ustidagi supersingulyar elliptik egri chiziqlarning 2-izogeniya grafi.
 * Tugunlar — j-invariantlar a + b·i (i² = −1), qirralar — Φ₂(j, j′) = 0 modul polinomining ildizlari.
 * Graf j = 1728 (≡ 4) dan boshlab Φ₂ ning F_(p²) dagi barcha ildizlarini qidirish orqali oldindan hisoblangan;
 * 37 ta tugun ⌊p/12⌋ + 1 bahosiga mos. Koordinatalar — kuchlar usulidagi joylashuv (0…1).
 */
export const ISO_P = 431;

/** [Re j, Im j, x, y] */
export const ISO_NODES: [number, number, number, number][] = [
  [4, 0, 1.000, 0.877],
  [19, 0, 0.883, 0.795],
  [234, 0, 0.714, 0.918],
  [241, 0, 0.883, 0.567],
  [189, 0, 0.505, 0.922],
  [242, 0, 0.662, 1.000],
  [118, 209, 0.856, 0.397],
  [118, 222, 0.788, 0.430],
  [150, 0, 0.331, 0.808],
  [67, 0, 0.603, 0.873],
  [65, 81, 0.721, 0.392],
  [315, 299, 0.770, 0.252],
  [65, 350, 0.643, 0.436],
  [315, 132, 0.707, 0.270],
  [143, 0, 0.235, 0.609],
  [304, 67, 0.579, 0.728],
  [304, 364, 0.536, 0.762],
  [141, 42, 0.631, 0.233],
  [190, 87, 0.631, 0.556],
  [381, 0, 0.615, 0.337],
  [426, 125, 0.694, 0.110],
  [141, 389, 0.567, 0.267],
  [190, 344, 0.568, 0.596],
  [426, 306, 0.600, 0.134],
  [125, 0, 0.137, 0.668],
  [422, 0, 0.295, 0.374],
  [319, 0, 0.436, 0.724],
  [419, 0, 0.457, 0.269],
  [107, 0, 0.503, 0.499],
  [358, 0, 0.425, 0.460],
  [379, 325, 0.580, 0.000],
  [379, 106, 0.511, 0.002],
  [0, 0, 0.000, 0.715],
  [102, 0, 0.309, 0.624],
  [356, 0, 0.334, 0.223],
  [61, 0, 0.387, 0.370],
  [316, 0, 0.427, 0.052],
];

/** Turli j-invariantlar orasidagi qirralar (takroriy qirralar bittaga birlashtirilgan). */
export const ISO_EDGES: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7], [4, 8], [5, 9], [6, 10], [6, 11], [7, 12], [7, 13], [8, 14], [9, 15], [9, 16], [10, 17], [10, 18], [11, 19], [11, 20], [12, 21], [12, 22], [13, 19], [13, 23], [14, 24], [14, 25], [15, 18], [15, 26], [16, 22], [16, 26], [17, 27], [17, 20], [18, 28], [19, 29], [20, 30], [21, 27], [21, 23], [22, 28], [23, 31], [24, 32], [24, 33], [25, 34], [25, 27], [26, 33], [28, 35], [29, 35], [29, 33], [30, 36], [30, 31], [31, 36], [34, 35], [34, 36]];

/** O'ziga qaytuvchi qirrasi (sirtmog'i) bor tugunlar. */
export const ISO_LOOPS: number[] = [0, 5];

export function isoLabel(i: number) {
  const [a, b] = ISO_NODES[i];
  return b === 0 ? String(a) : `${a}+${b}i`;
}

export const ISO_ADJ: number[][] = ISO_NODES.map((_, i) =>
  ISO_EDGES.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a)),
);
